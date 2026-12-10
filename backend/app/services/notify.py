"""Notifications. Each attempt is stored with its true result. When a provider is not configured the attempt is
recorded as `not_configured`; it is never reported to anyone as sent."""

import base64
import json
import smtplib
import urllib.request
from datetime import UTC, timedelta, timezone
from email.message import EmailMessage

from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.models import LegalRequest, Notification

IST = timezone(timedelta(hours=5, minutes=30))
AUDIENCE_LABELS = {"lawyer": "Lawyer", "individual": "Individual", "business": "Business"}


_mail_probe: dict = {"url": "", "ok": False, "at": 0.0}


def webhook_can_mail() -> bool:
    """True when the Google Apps Script at OWNER_ALERT_WEBHOOK is version 2 or later, which can email any address
    (sign-in codes, request updates, feedback). An older script would save such a message as a form row instead,
    so we ask the script first (its doGet names its version) and remember the answer for a while."""
    import time

    url = get_settings().owner_alert_webhook
    if not url:
        return False
    now = time.time()
    if _mail_probe["url"] == url and now - _mail_probe["at"] < (3600 if _mail_probe["ok"] else 300):
        return _mail_probe["ok"]
    ok = False
    try:
        with urllib.request.urlopen(urllib.request.Request(url, method="GET"), timeout=10) as r:
            ok = "legalcore-forms v2" in r.read(2000).decode(errors="replace")
    except OSError:
        ok = False
    _mail_probe.update(url=url, ok=ok, at=now)
    return ok


def email_available() -> bool:
    return get_settings().email_configured or webhook_can_mail()


def _send_email_webhook(to: str, subject: str, body: str, reply_to: str) -> tuple[str, str]:
    payload = {"action": "mail", "to": to, "subject": subject, "body": body, "replyTo": reply_to}
    req = urllib.request.Request(
        get_settings().owner_alert_webhook, data=json.dumps(payload).encode(), headers={"Content-Type": "application/json"}, method="POST"
    )
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            text = r.read(500).decode(errors="replace").strip()
        return ("sent", "") if text.startswith("ok") else ("failed", text[:300] or "No reply from the script")
    except OSError as e:
        return "failed", str(e)[:300]


def _send_email(to: str, subject: str, body: str, *, reply_to: str = "", attachments: list[tuple[str, str, bytes]] | None = None) -> tuple[str, str]:
    s = get_settings()
    if not s.email_configured:
        # No SMTP (Render's free plan blocks it): send from the owner's Gmail through the Google Apps Script when it can.
        if webhook_can_mail():
            return _send_email_webhook(to, subject, body, reply_to)
        return "not_configured", "Email is not set up"
    msg = EmailMessage()
    msg["From"], msg["To"], msg["Subject"] = s.smtp_from, to, subject
    if reply_to:
        msg["Reply-To"] = reply_to
    msg.set_content(body)
    for filename, content_type, data in attachments or []:
        maintype, _, subtype = (content_type or "application/octet-stream").partition("/")
        msg.add_attachment(data, maintype=maintype, subtype=subtype or "octet-stream", filename=filename)
    try:
        with smtplib.SMTP(s.smtp_host, s.smtp_port, timeout=10) as smtp:
            if s.smtp_starttls:
                smtp.starttls()
            if s.smtp_user:
                smtp.login(s.smtp_user, s.smtp_password)
            smtp.send_message(msg)
        return "sent", ""
    except (OSError, smtplib.SMTPException) as e:
        return "failed", str(e)[:300]


def _send_sms(to: str, body: str) -> tuple[str, str]:
    # An Indian SMS gateway needs DLT-registered sender IDs and templates. Until one is integrated we say so.
    return "not_configured", "SMS is not set up"


def _send_whatsapp(to: str, body: str) -> tuple[str, str]:
    return "not_configured", "WhatsApp Business is not set up"


def send(
    db: Session,
    channel: str,
    recipient: str,
    subject: str,
    body: str,
    *,
    request: LegalRequest | None = None,
    user_id=None,
    reply_to: str = "",
    attachments: list[tuple[str, str, bytes]] | None = None,
) -> Notification:
    if channel == "in_app":
        status, error = "delivered", ""
    elif not recipient:
        status, error = "failed", "No address"
    elif channel == "email":
        status, error = _send_email(recipient, subject, body, reply_to=reply_to, attachments=attachments)
    elif channel == "sms":
        status, error = _send_sms(recipient, body)
    elif channel == "whatsapp":
        status, error = _send_whatsapp(recipient, body)
    else:
        raise ValueError(channel)
    n = Notification(
        channel=channel, recipient=recipient, subject=subject, body=body, status=status, error=error, request_id=request.id if request else None, user_id=user_id
    )
    db.add(n)
    return n


def notify_requester(db: Session, req: LegalRequest, subject: str, body: str, *, sms: bool = False) -> list[Notification]:
    """Tell the person who sent a request about an update, on every channel we can."""
    out = []
    if req.user_id:
        out.append(send(db, "in_app", "", subject, body, request=req, user_id=req.user_id))
    if req.contact_email:
        out.append(send(db, "email", req.contact_email, subject, body, request=req))
    if sms:
        out.append(send(db, "sms", req.contact_phone, subject, body, request=req))
    return out


def _line(label: str, value) -> str:
    return f"{label}: {value}\n" if value not in (None, "") else ""


def owner_alert_body(req: LegalRequest, service_name: str, attached: bool) -> str:
    ist = req.created_at.astimezone(IST) if req.created_at.tzinfo else req.created_at.replace(tzinfo=UTC).astimezone(IST)
    out = "A new request was sent on the website.\n\n"
    out += _line("Reference", req.request_number)
    out += _line("Received", ist.strftime("%d %b %Y, %I:%M %p IST"))
    out += _line("Request from", AUDIENCE_LABELS.get(req.audience.value, req.audience.value))
    out += _line("Service", service_name)
    out += _line("Other service described", req.service_other)
    out += _line("Topic", req.topic)
    out += _line("Needed by", req.needed_by.strftime("%d %b %Y") if req.needed_by else "")
    out += "\nContact\n"
    out += _line("Name", req.contact_name)
    out += _line("Phone", req.contact_phone)
    out += _line("Email", req.contact_email)
    out += _line("Preferred contact", req.preferred_contact)
    out += _line("Business / organisation", req.organisation)
    out += _line("Signed-in account", "yes" if req.user_id else "no (guest)")
    if req.enrolment_number or req.court or req.case_number or req.opposite_party:
        out += "\nMatter\n"
        out += _line("Enrolment number (not verified)", req.enrolment_number)
        out += _line("Court", req.court)
        out += _line("Case number", req.case_number)
        out += _line("Opposite party", req.opposite_party)
    out += f"\nMessage\n{req.message}\n"
    out += _files_text(req.documents, attached) + _admin_link(req.request_number)
    if req.contact_email:
        out += "\nReplying to this email goes to the customer.\n"
    return out


def _attachments(docs) -> list[tuple[str, str, bytes]]:
    """Files to attach to an owner email, or none when they are too large together (they stay listed in the text)."""
    limit = get_settings().owner_alert_attach_mb * 1024 * 1024
    if not docs or not 0 < sum(d.size for d in docs) <= limit:
        return []
    from app.services.storage import get_storage

    storage = get_storage()
    try:
        return [(d.filename, d.content_type, storage.path_for(d.storage_key).read_bytes()) for d in docs]
    except OSError:
        return []


def _files_text(docs, attached: bool) -> str:
    if not docs:
        return ""
    out = f"\nFiles ({len(docs)}){' - attached to this email' if attached else ''}\n"
    return out + "".join(f"- {d.filename} ({max(1, round(d.size / 1024))} KB)\n" for d in docs)


def _admin_link(number: str) -> str:
    url = get_settings().public_site_url
    return f"\nOpen in admin: {url.rstrip('/')}/dashboard/requests/{number}\n" if url else ""


def _now_ist() -> str:
    from datetime import datetime

    return datetime.now(IST).strftime("%d %b %Y, %I:%M %p IST")


def _post_webhook(
    url: str, subject: str, body: str, reply_to: str, attachments: list[tuple[str, str, bytes]], sheet: str, fields: dict
) -> tuple[str, str]:
    payload = {
        "sheet": sheet,
        "fields": fields,
        "subject": subject,
        "body": body,
        "replyTo": reply_to,
        "attachments": [{"name": n, "type": t or "application/octet-stream", "data": base64.b64encode(d).decode()} for n, t, d in attachments],
    }
    data = json.dumps(payload).encode()
    result = ("failed", "")
    for _ in range(2):  # one retry, so a brief Google hiccup doesn't lose the owner's email
        req = urllib.request.Request(url, data=data, headers={"Content-Type": "application/json"}, method="POST")
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                text = r.read(500).decode(errors="replace").strip()
            result = ("sent", "") if text.startswith("ok") else ("failed", text[:300] or "No reply from the script")
        except OSError as e:
            result = ("failed", str(e)[:300])
        if result[0] == "sent":
            break
    return result


def _owner_alerts_on() -> bool:
    s = get_settings()
    return bool(s.owner_alert_webhook or s.owner_alert_list)


def owner_email(
    db: Session,
    subject: str,
    body: str,
    *,
    request: LegalRequest | None = None,
    reply_to: str = "",
    attachments=None,
    sheet: str = "Forms",
    fields: dict | None = None,
) -> list[Notification]:
    """Tell the owner about a form. With OWNER_ALERT_WEBHOOK set, the Google Apps Script saves `fields` as a row in the
    `sheet` tab of their Google Sheet (files go to Google Drive; email is optional there). Otherwise, emails every
    address in OWNER_ALERT_EMAILS by SMTP. Does nothing when neither is set."""
    hook = get_settings().owner_alert_webhook
    if hook:
        status, error = _post_webhook(hook, subject, body, reply_to, attachments or [], sheet, fields or {"Details": body})
        n = Notification(channel="email", recipient="owner (Google Sheet)", subject=subject, body=body, status=status, error=error,
                         request_id=request.id if request else None)
        db.add(n)
        return [n]
    return [
        send(db, "email", to, subject, body, request=request, reply_to=reply_to, attachments=attachments)
        for to in get_settings().owner_alert_list
    ]


def notify_owner(db: Session, req: LegalRequest, service_name: str) -> list[Notification]:
    """A new request from any form on the website (lawyers, individuals, businesses, general request form)."""
    if not _owner_alerts_on():
        return []
    attachments = _attachments(req.documents)
    who = req.organisation or req.contact_name
    subject = f"New request {req.request_number}: {service_name} from {who}"
    fields = {
        "Received": _now_ist(),
        "Reference": req.request_number,
        "Request from": AUDIENCE_LABELS.get(req.audience.value, req.audience.value),
        "Service": service_name,
        "Other service described": req.service_other,
        "Topic": req.topic,
        "Needed by": req.needed_by.strftime("%d %b %Y") if req.needed_by else "",
        "Name": req.contact_name,
        "Phone": req.contact_phone,
        "Email": req.contact_email,
        "Preferred contact": req.preferred_contact,
        "Business / organisation": req.organisation,
        "Signed-in account": "yes" if req.user_id else "no (guest)",
        "Enrolment number (not verified)": req.enrolment_number,
        "Court": req.court,
        "Case number": req.case_number,
        "Opposite party": req.opposite_party,
        "Message": req.message,
        "File names": ", ".join(d.filename for d in req.documents),
        "Status": "New",
    }
    return owner_email(
        db, subject, owner_alert_body(req, service_name, bool(attachments)), request=req, reply_to=req.contact_email,
        attachments=attachments, sheet="Requests", fields=fields,
    )


def notify_owner_followup(db: Session, req: LegalRequest, author: str, message: str, docs) -> list[Notification]:
    """The customer added a message or files to a request they already sent."""
    if not _owner_alerts_on():
        return []
    attachments = _attachments(docs)
    what = "message" if message and not docs else "files" if not message else "message and files"
    subject = f"New {what} on request {req.request_number} from {author or req.contact_name}"
    body = f"The customer added to request {req.request_number} ({req.service.name if req.service else ''}).\n\n"
    body += _line("Received", _now_ist())
    body += _line("From", author or req.contact_name)
    body += _line("Phone", req.contact_phone)
    body += _line("Email", req.contact_email)
    if message:
        body += f"\nMessage\n{message}\n"
    body += _files_text(docs, bool(attachments)) + _admin_link(req.request_number)
    fields = {
        "Received": _now_ist(),
        "Reference": req.request_number,
        "From": author or req.contact_name,
        "Phone": req.contact_phone,
        "Email": req.contact_email,
        "Message": message,
        "File names": ", ".join(d.filename for d in docs),
    }
    return owner_email(db, subject, body, request=req, reply_to=req.contact_email, attachments=attachments, sheet="Follow-ups", fields=fields)


def notify_owner_registration(db: Session, name: str, mobile: str, email: str | None) -> list[Notification]:
    """Someone created an account on the website."""
    body = "A new account was created on the website.\n\n"
    body += _line("Registered", _now_ist()) + _line("Name", name) + _line("Mobile", mobile) + _line("Email", email or "")
    fields = {"Registered": _now_ist(), "Name": name, "Mobile": mobile, "Email": email or ""}
    return owner_email(db, f"New account: {name}", body, reply_to=email or "", sheet="Registrations", fields=fields)


def notify_feedback(db: Session, fb) -> list[Notification]:
    """Website feedback: a row in the Feedback tab of the owner's Google Sheet (emailed to the owner by the script),
    plus an email to FEEDBACK_EMAIL when that is a different address and email can be sent."""
    s = get_settings()
    stars = f"{fb.rating} of 5" if fb.rating else ""
    subject = f"Website feedback: {fb.category or 'General'}{f' ({stars})' if stars else ''}"
    body = "Someone sent feedback from the website.\n\n"
    body += _line("Received", _now_ist()) + _line("Type", fb.category) + _line("Rating", stars) + _line("Name", fb.name)
    body += _line("Email", fb.email) + _line("Phone", fb.phone) + _line("Page", fb.page) + _line("Language", fb.language)
    body += _line("Signed in", "yes" if fb.user_id else "no") + f"\nMessage\n{fb.message}\n"
    fields = {"Received": _now_ist(), "Type": fb.category, "Rating": stars, "Name": fb.name, "Email": fb.email, "Phone": fb.phone,
              "Page": fb.page, "Language": fb.language, "Message": fb.message}
    out = owner_email(db, subject, body, reply_to=fb.email, sheet="Feedback", fields=fields) if _owner_alerts_on() else []
    owner_set = {e.lower() for e in s.owner_alert_list} | ({s.webhook_notify_email.lower()} if s.owner_alert_webhook else set())
    if s.feedback_email and s.feedback_email.lower() not in owner_set:
        out.append(send(db, "email", s.feedback_email, subject, body, reply_to=fb.email))
    return out


def delivered(ns: list[Notification]) -> list[str]:
    """Channels that actually went out (in-app always counts)."""
    return [n.channel for n in ns if n.status in ("sent", "delivered")]
