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


def _owner(msgs):
    return [m for m in msgs if m["To"] == "owner@example.com"]


def test_owner_gets_registration(api, smtp, monkeypatch):
    monkeypatch.setattr(smtp, "owner_alert_emails", "owner@example.com")
    r = api.post("/api/v1/auth/register", json={"name": "Anita Rao", "mobile": "9876511111", "email": "anita@example.com", "password": "secret123"})
    assert r.status_code == 201
    [m] = _owner(SENT)
    text = m.get_body(("plain",)).get_content()
    assert "Anita Rao" in m["Subject"]
    assert "9876511111" in text and "anita@example.com" in text
    assert "secret123" not in text


def test_owner_gets_customer_followup_not_staff_notes(make_api, smtp, monkeypatch):
    from tests.conftest import admin

    monkeypatch.setattr(smtp, "owner_alert_emails", "owner@example.com")
    client = make_api().login("9000000006")
    num = client.create().json()["request_number"]
    SENT.clear()
    url = f"/api/v1/requests/{num}"
    r = client.post(url + "/notes", data={"body": "Here is the sale deed."}, files=[("files", ("deed.pdf", PDF, "application/pdf"))])
    assert r.status_code == 200
    [m] = _owner(SENT)
    assert num in m["Subject"]
    assert "Here is the sale deed." in m.get_body(("plain",)).get_content()
    assert [a.get_filename() for a in m.iter_attachments()] == ["deed.pdf"]
    SENT.clear()
    a = admin(make_api)
    a.allocate(num)
    a.post(url + "/notes", data={"body": "Thanks, received."})
    assert _owner(SENT) == []


def test_owner_alert_through_google_apps_script(api, monkeypatch):
    """With OWNER_ALERT_WEBHOOK set, alerts go to the owner's Apps Script and no SMTP settings are needed."""
    import json
    import threading
    from http.server import BaseHTTPRequestHandler, HTTPServer

    got = []

    class H(BaseHTTPRequestHandler):
        def do_POST(self):
            got.append(json.loads(self.rfile.read(int(self.headers["Content-Length"]))))
            self.send_response(200)
            self.end_headers()
            self.wfile.write(b"ok")

        def log_message(self, *a):
            pass

    srv = HTTPServer(("127.0.0.1", 0), H)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    try:
        monkeypatch.setattr(get_settings(), "owner_alert_webhook", f"http://127.0.0.1:{srv.server_port}/exec")
        r = api.create(files=[("files", ("lease.pdf", PDF, "application/pdf"))], email="client@example.com")
        assert r.status_code == 201
        [p] = got
        assert r.json()["request_number"] in p["subject"] and "Test Person" in p["body"]
        assert p["replyTo"] == "client@example.com" and p["attachments"][0]["name"] == "lease.pdf"
        assert p["sheet"] == "Requests" and p["fields"]["Name"] == "Test Person" and p["fields"]["Email"] == "client@example.com"
        got.clear()
        api.post("/api/v1/auth/register", json={"name": "Anita Rao", "mobile": "9876511111", "password": "secret123"})
        assert got[0]["sheet"] == "Registrations" and got[0]["fields"]["Name"] == "Anita Rao"
        assert "secret123" not in json.dumps(got[0])
    finally:
        srv.shutdown()


def test_blank_webhook_setting_uses_the_default_script():
    """A .env copied from .env.example has OWNER_ALERT_WEBHOOK= (blank). That must not switch the alerts off."""
    from app.core.config import OWNER_ALERT_WEBHOOK_DEFAULT, Settings

    assert Settings(owner_alert_webhook="").owner_alert_webhook == OWNER_ALERT_WEBHOOK_DEFAULT
    assert Settings(owner_alert_webhook="  ").owner_alert_webhook == OWNER_ALERT_WEBHOOK_DEFAULT
    assert Settings(owner_alert_webhook="off").owner_alert_webhook == ""
    assert Settings(owner_alert_webhook="https://example.org/exec").owner_alert_webhook == "https://example.org/exec"
