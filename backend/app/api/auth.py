from datetime import UTC, datetime, timedelta

from fastapi import APIRouter, HTTPException, Request, Response
from sqlalchemy import or_, select, update

from app.api.deps import DB, CurrentUser, OptionalUser
from app.api.serializers import user_out
from app.core.config import get_settings
from app.core.ratelimit import client_ip, limiter
from app.core.security import create_access_token, hash_otp, hash_password, new_otp, otp_matches, verify_password
from app.models import AuthChallenge, LegalRequest, Role, User, UserRole
from app.schemas import CodeStart, CodeStarted, CodeVerify, LoginIn, PasswordChange, ProfileIn, RegisterIn, UserOut, normalize_mobile
from app.services import notify
from app.services.audit import audit

router = APIRouter(prefix="/auth", tags=["auth"])

# A fixed hash so a login for an unknown account takes as long as a wrong password.
_DUMMY_HASH = hash_password("not-a-real-password")


def _set_cookie(response: Response, user: User) -> None:
    s = get_settings()
    response.set_cookie(
        s.cookie_name,
        create_access_token(str(user.id), user.token_version),
        max_age=s.access_token_minutes * 60,
        httponly=True,
        secure=s.cookie_secure,
        samesite="lax",
        path="/",
    )


@router.post("/register", response_model=UserOut, status_code=201)
def register(body: RegisterIn, request: Request, response: Response, db: DB):
    limiter.check(f"register:{client_ip(request)}", get_settings().rate_limit_login_per_min)
    email = body.email.lower() if body.email else None
    conds = ([User.mobile == body.mobile] if body.mobile else []) + ([User.email == email] if email else [])
    if db.scalar(select(User).where(or_(*conds))):
        raise HTTPException(status_code=409, detail="An account with this mobile number or email already exists. Please sign in.")
    user = User(name=body.name, mobile=body.mobile, email=email, password_hash=hash_password(body.password))
    user.roles.append(UserRole(role=Role.CLIENT))
    db.add(user)
    db.flush()
    audit(db, user, "user.register", "user", str(user.id), client_ip(request))
    notify.notify_owner_registration(db, user.name, user.mobile, user.email)
    db.commit()
    db.refresh(user)
    _set_cookie(response, user)
    return user_out(user)


def _find(db, identifier: str) -> User | None:
    ident = identifier.strip()
    if "@" in ident:
        return db.scalar(select(User).where(User.email == ident.lower()))
    try:
        return db.scalar(select(User).where(User.mobile == normalize_mobile(ident)))
    except ValueError:
        return None


@router.post("/login", response_model=UserOut)
def login(body: LoginIn, request: Request, response: Response, db: DB):
    ip = client_ip(request)
    limiter.check(f"login:{ip}", get_settings().rate_limit_login_per_min)
    ident = body.identifier.strip()
    user = _find(db, ident)
    ok = verify_password(body.password, user.password_hash if user else _DUMMY_HASH)
    if not user or not ok or not user.is_active:
        audit(db, user, "user.login_failed", "user", str(user.id) if user else ident[:64], ip)
        db.commit()
        raise HTTPException(status_code=401, detail="Mobile number, email or password is not correct.")
    audit(db, user, "user.login", "user", str(user.id), ip)
    db.commit()
    _set_cookie(response, user)
    return user_out(user)


@router.post("/logout", status_code=204)
def logout(response: Response):
    s = get_settings()
    response.delete_cookie(s.cookie_name, path="/", httponly=True, secure=s.cookie_secure, samesite="lax")
    return Response(status_code=204, headers=response.headers)


@router.post("/logout-everywhere", status_code=204)
def logout_everywhere(user: CurrentUser, response: Response, db: DB):
    user.token_version += 1
    db.commit()
    s = get_settings()
    response.delete_cookie(s.cookie_name, path="/")
    return Response(status_code=204, headers=response.headers)


@router.get("/me", response_model=UserOut)
def me(user: CurrentUser):
    return user_out(user)


@router.get("/session", response_model=UserOut | None)
def session(user: OptionalUser):
    """Like /me, but answers null instead of 401 for visitors who are not signed in."""
    return user_out(user) if user else None


# ---------- one-time codes: sign in without a password, or set a new password ----------


def _mask_email(e: str) -> str:
    name, _, domain = e.partition("@")
    return f"{name[:2]}…@{domain}"


def _aware(dt: datetime) -> datetime:
    return dt if dt.tzinfo else dt.replace(tzinfo=UTC)


def claim_guest_requests(db, user: User, email: str | None = None, mobile: str | None = None) -> int:
    """Add requests sent as a guest to this account's history. Only called after the person proved they own that email
    or mobile with a one-time code, so nobody can collect someone else's requests by typing their details."""
    conds = []
    if email:
        conds.append(LegalRequest.contact_email == email.lower())
    if mobile:
        conds.append(LegalRequest.contact_phone == mobile)
    if not conds:
        return 0
    res = db.execute(update(LegalRequest).where(LegalRequest.user_id.is_(None), or_(*conds)).values(user_id=user.id))
    return res.rowcount or 0


@router.post("/code/start", response_model=CodeStarted)
def code_start(body: CodeStart, request: Request, db: DB):
    s = get_settings()
    ip = client_ip(request)
    limiter.check(f"login:{ip}", s.rate_limit_login_per_min)
    user = _find(db, body.identifier)
    if not user or not user.is_active:
        raise HTTPException(404, "We could not find an account with that mobile number or email. Please check it or create an account.")
    limiter.check(f"authcode:{user.id}", s.rate_limit_otp_per_hour, window=3600)
    code = new_otp()
    what = "sign-in code" if body.purpose == "login" else "code to set a new password"
    text = (
        f"Your Legal Core Solutions {what} is {code}. It expires in {s.otp_minutes} minutes.\n\n"
        "If you did not ask for this, you can ignore this message. Never share this code with anyone, including our staff."
    )
    subject = f"Legal Core Solutions {what}: {code}"
    sent = []
    if user.mobile:
        sent.append(notify.send(db, "sms", user.mobile, subject, text, user_id=user.id))
    if user.email:
        sent.append(notify.send(db, "email", user.email, subject, text, user_id=user.id))
    for n in sent:  # never keep the code in the notification log
        n.body = n.body.replace(code, "••••••")
        n.subject = n.subject.replace(code, "••••••")
    ok = [n for n in sent if n.status == "sent"]
    if not ok:
        db.commit()
        hint = "" if user.email else " Your account has no email address, so add one from your profile after signing in with your password."
        raise HTTPException(503, "We could not send a code right now. Please sign in with your password, or call us to reset it." + hint)
    ch = AuthChallenge(
        user_id=user.id, purpose=body.purpose, channel=ok[0].channel, code_hash="", expires_at=datetime.now(UTC) + timedelta(minutes=s.otp_minutes)
    )
    db.add(ch)
    db.flush()
    ch.code_hash = hash_otp(code, str(ch.id))
    audit(db, user, f"user.code_sent.{body.purpose}", "user", str(user.id), ip, channel=ch.channel)
    db.commit()
    sent_to = [f"mobile ending {n.recipient[-4:]}" if n.channel == "sms" else f"email {_mask_email(n.recipient)}" for n in ok]
    return CodeStarted(challenge_id=ch.id, sent_to=sent_to, expires_in=s.otp_minutes * 60)


@router.post("/code/verify", response_model=UserOut)
def code_verify(body: CodeVerify, request: Request, response: Response, db: DB):
    s = get_settings()
    ip = client_ip(request)
    limiter.check(f"login:{ip}", s.rate_limit_login_per_min)
    ch = db.get(AuthChallenge, body.challenge_id)
    if not ch or ch.used_at or _aware(ch.expires_at) < datetime.now(UTC) or ch.attempts >= s.otp_max_attempts:
        raise HTTPException(410, "This code has expired. Please ask for a new one.")
    if ch.purpose == "reset" and not body.new_password:
        raise HTTPException(422, "Choose a new password with at least 8 characters.")
    ch.attempts += 1
    if not otp_matches(body.code, str(ch.id), ch.code_hash):
        db.commit()
        left = s.otp_max_attempts - ch.attempts
        raise HTTPException(422, f"That code is not right. {left} attempt{'s' if left != 1 else ''} left." if left else "Too many wrong codes. Please ask for a new one.")
    ch.used_at = datetime.now(UTC)
    user = db.get(User, ch.user_id)
    if not user or not user.is_active:
        raise HTTPException(410, "This code has expired. Please ask for a new one.")
    if ch.purpose == "reset":
        user.password_hash = hash_password(body.new_password)
        user.token_version += 1  # sign out every other device
    claim_guest_requests(db, user, email=user.email if ch.channel == "email" else None, mobile=user.mobile if ch.channel == "sms" else None)
    audit(db, user, "user.password_reset" if ch.purpose == "reset" else "user.login_code", "user", str(user.id), ip)
    db.commit()
    db.refresh(user)
    _set_cookie(response, user)
    return user_out(user)


# ---------- profile ----------


@router.patch("/me", response_model=UserOut)
def update_me(body: ProfileIn, user: CurrentUser, request: Request, db: DB):
    changes = body.model_fields_set
    new_email = (body.email or "").lower() or None if "email" in changes else user.email
    new_mobile = (body.mobile or None) if "mobile" in changes else user.mobile
    contact_changed = new_email != user.email or new_mobile != user.mobile
    if contact_changed:
        if not verify_password(body.current_password or "", user.password_hash):
            raise HTTPException(403, "Enter your current password to change your mobile number or email.")
        if not new_email and not new_mobile:
            raise HTTPException(422, "Keep at least a mobile number or an email so you can sign in.")
        for col, val in ((User.email, new_email), (User.mobile, new_mobile)):
            if val and db.scalar(select(User).where(col == val, User.id != user.id)):
                raise HTTPException(409, "Another account already uses that mobile number or email.")
        user.email, user.mobile = new_email, new_mobile
    if body.name:
        user.name = body.name.strip()
    audit(db, user, "user.profile_update", "user", str(user.id), client_ip(request))
    db.commit()
    db.refresh(user)
    return user_out(user)


@router.post("/password", response_model=UserOut)
def change_password(body: PasswordChange, user: CurrentUser, request: Request, response: Response, db: DB):
    limiter.check(f"login:{client_ip(request)}", get_settings().rate_limit_login_per_min)
    if not verify_password(body.current_password, user.password_hash):
        raise HTTPException(403, "Your current password is not correct.")
    user.password_hash = hash_password(body.new_password)
    user.token_version += 1  # other devices are signed out; this one gets a fresh session below
    audit(db, user, "user.password_change", "user", str(user.id), client_ip(request))
    db.commit()
    db.refresh(user)
    _set_cookie(response, user)
    return user_out(user)
