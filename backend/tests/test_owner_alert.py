"""The site owner gets an email with the full details of every new request."""

import pytest

from app.core.config import get_settings
from app.services import notify
from tests.conftest import PDF

SENT = []


class FakeSMTP:
    def __init__(self, host, port, timeout=None):
        pass

    def __enter__(self):
        return self

    def __exit__(self, *a):
        return False

    def starttls(self):
        pass

    def login(self, user, password):
        pass

    def send_message(self, msg):
        SENT.append(msg)


@pytest.fixture
def smtp(monkeypatch):
    SENT.clear()
    s = get_settings()
    monkeypatch.setattr(s, "smtp_host", "smtp.example.com")
    monkeypatch.setattr(s, "smtp_from", "site@example.com")
    monkeypatch.setattr(s, "public_site_url", "https://legalcore.example")
    monkeypatch.setattr(notify.smtplib, "SMTP", FakeSMTP)
    return s


def test_owner_gets_full_details(api, smtp, monkeypatch):
    monkeypatch.setattr(smtp, "owner_alert_emails", "owner@example.com, office@example.com")
    r = api.create(
        files=[("files", ("lease.pdf", PDF, "application/pdf"))],
        email="client@example.com",
        topic="Tenancy",
        message="My landlord is not returning the deposit.",
    )
    assert r.status_code == 201, r.text
    number = r.json()["request_number"]
    owner = [m for m in SENT if m["To"] in ("owner@example.com", "office@example.com")]
    assert sorted(m["To"] for m in owner) == ["office@example.com", "owner@example.com"]
    m = owner[0]
    assert number in m["Subject"] and "Test Person" in m["Subject"]
    assert m["Reply-To"] == "client@example.com"
    text = m.get_body(("plain",)).get_content()
    for part in (number, "Test Person", "9876543210", "client@example.com", "Tenancy", "landlord is not returning", "lease.pdf",
                 f"https://legalcore.example/dashboard/requests/{number}"):
        assert part in text
    files = [a.get_filename() for a in m.iter_attachments()]
    assert files == ["lease.pdf"]
    # The customer still gets their own acknowledgement
    assert any(x["To"] == "client@example.com" for x in SENT)


def test_no_owner_email_when_not_set(api, smtp):
    r = api.create()
    assert r.status_code == 201
    assert SENT == []


def test_owner_alert_logged_when_email_not_set_up(api, monkeypatch):
    monkeypatch.setattr(get_settings(), "owner_alert_emails", "owner@example.com")
    r = api.create()
    assert r.status_code == 201
    admin = api.__class__().login("9000000001")
    log = admin.get("/api/v1/admin/notifications").json()
    assert any(n["recipient"] == "owner@example.com" and n["status"] == "not_configured" for n in log)
