"""Notifications. Each attempt is stored with its true result. When a provider is not configured the attempt is
recorded as `not_configured`; it is never reported to anyone as sent."""

import smtplib
from datetime import UTC, timedelta, timezone
from email.message import EmailMessage

from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.models import LegalRequest, Notification

IST = timezone(timedelta(hours=5, minutes=30))
AUDIENCE_LABELS = {"lawyer": "Lawyer", "individual": "Individual", "business": "Business"}


def _send_email(to: str, subject: str, body: str, *, reply_to: str = "", attachments: list[tuple[str, str, bytes]] | None = None) -> tuple[str, str]:
    s = get_settings()
    if not s.email_configured:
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
    s = get_settings()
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
    if req.documents:
        out += f"\nFiles ({len(req.documents)}){' - attached to this email' if attached else ''}\n"
        for d in req.documents:
            out += f"- {d.filename} ({max(1, round(d.size / 1024))} KB)\n"
    if s.public_site_url:
        out += f"\nOpen in admin: {s.public_site_url.rstrip('/')}/dashboard/requests/{req.request_number}\n"
    if req.contact_email:
        out += "\nReplying to this email goes to the customer.\n"
    return out


def notify_owner(db: Session, req: LegalRequest, service_name: str) -> list[Notification]:
    """Email the site owner(s) the full details of a new request. Recipients come from OWNER_ALERT_EMAILS."""
    s = get_settings()
    recipients = s.owner_alert_list
    if not recipients:
        return []
    attachments: list[tuple[str, str, bytes]] = []
    limit = s.owner_alert_attach_mb * 1024 * 1024
    if req.documents and 0 < sum(d.size for d in req.documents) <= limit:
        from app.services.storage import get_storage

        storage = get_storage()
        try:
            attachments = [(d.filename, d.content_type, storage.path_for(d.storage_key).read_bytes()) for d in req.documents]
        except OSError:
            attachments = []
    who = req.organisation or req.contact_name
    subject = f"New request {req.request_number}: {service_name} from {who}"
    body = owner_alert_body(req, service_name, bool(attachments))
    return [
        send(db, "email", to, subject, body, request=req, reply_to=req.contact_email, attachments=attachments)
        for to in recipients
    ]


def delivered(ns: list[Notification]) -> list[str]:
    """Channels that actually went out (in-app always counts)."""
    return [n.channel for n in ns if n.status in ("sent", "delivered")]
