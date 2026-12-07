"""Website feedback for the developer: saved in the database, added to the owner's Google Sheet and emailed."""

from fastapi import APIRouter, Request
from pydantic import BaseModel
from sqlalchemy import select

from app.api.deps import DB, AdminUser, OptionalUser
from app.core.config import get_settings
from app.core.ratelimit import client_ip, limiter
from app.models import Feedback
from app.schemas import FeedbackIn
from app.services import notify

router = APIRouter(tags=["feedback"])


class FeedbackSent(BaseModel):
    ok: bool
    emailed: bool


@router.post("/feedback", response_model=FeedbackSent, status_code=201)
def send_feedback(body: FeedbackIn, request: Request, db: DB, user: OptionalUser):
    limiter.check(f"feedback:{client_ip(request)}", get_settings().rate_limit_create_per_min)
    fb = Feedback(
        user_id=user.id if user else None,
        name=(body.name or (user.name if user else "")).strip(),
        email=str(body.email or (user.email if user else "") or "").lower(),
        phone=(body.phone or (user.mobile if user else "") or "").strip(),
        category=body.category.strip() or "General",
        rating=body.rating,
        message=body.message.strip(),
        page=body.page.strip(),
        language=body.language.strip(),
    )
    db.add(fb)
    db.flush()
    sent = notify.notify_feedback(db, fb)
    fb.emailed = "sent" if any(n.status == "sent" for n in sent) else (sent[0].status if sent else "not_configured")
    db.commit()
    return FeedbackSent(ok=True, emailed=fb.emailed == "sent")


class FeedbackOut(BaseModel):
    id: int
    name: str
    email: str
    phone: str
    category: str
    rating: int | None
    message: str
    page: str
    language: str
    emailed: str
    created_at: str


@router.get("/admin/feedback", response_model=list[FeedbackOut])
def list_feedback(db: DB, _: AdminUser):
    rows = db.scalars(select(Feedback).order_by(Feedback.created_at.desc()).limit(200)).all()
    return [
        FeedbackOut(**{k: getattr(f, k) for k in FeedbackOut.model_fields if k != "created_at"}, created_at=f.created_at.isoformat()) for f in rows
    ]
