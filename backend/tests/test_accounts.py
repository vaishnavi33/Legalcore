"""Sign up by phone or email, one-time codes, password reset, profile, guest request history and feedback."""

import re

import pytest

from app.services import notify


@pytest.fixture
def outbox(monkeypatch):
    """Pretend email works and keep what would have been sent."""
    sent = []

    def fake(to, subject, body, *, reply_to="", attachments=None):
        sent.append({"to": to, "subject": subject, "body": body})
        return "sent", ""

    monkeypatch.setattr(notify, "_send_email", fake)
    return sent


def code_from(outbox):
    return re.search(r"\b(\d{6})\b", outbox[-1]["body"]).group(1)


def test_register_with_email_only(api):
    r = api.post("/api/v1/auth/register", json={"name": "Email Person", "email": "Email.Person@Example.com", "password": "secret123"})
    assert r.status_code == 201, r.text
    assert r.json()["email"] == "email.person@example.com" and r.json()["mobile"] is None
    api.post("/api/v1/auth/logout")
    assert api.post("/api/v1/auth/login", json={"identifier": "email.person@example.com", "password": "secret123"}).status_code == 200


def test_register_with_phone_only_and_needs_one(api):
    assert api.post("/api/v1/auth/register", json={"name": "Phone Person", "mobile": "98765 11111", "password": "secret123"}).status_code == 201
    r = api.post("/api/v1/auth/register", json={"name": "Nobody", "password": "secret123"})
    assert r.status_code == 422
    assert "mobile number or an email" in r.text


def test_code_sign_in_claims_guest_requests(api, make_api, outbox):
    guest = make_api()
    num = guest.create(email="claim.me@example.com").json()["request_number"]
    api.post("/api/v1/auth/register", json={"name": "Claim Me", "email": "claim.me@example.com", "password": "secret123"})
    # Registering does not prove ownership, so the guest request is not added yet.
    assert api.get("/api/v1/requests?scope=mine").json()["total"] == 0
    api.post("/api/v1/auth/logout")

    r = api.post("/api/v1/auth/code/start", json={"identifier": "claim.me@example.com", "purpose": "login"})
    assert r.status_code == 200, r.text
    assert outbox[-1]["to"] == "claim.me@example.com"
    code = code_from(outbox)
    ch = r.json()["challenge_id"]
    assert api.post("/api/v1/auth/code/verify", json={"challenge_id": ch, "code": "000000" if code != "000000" else "111111"}).status_code == 422
    r = api.post("/api/v1/auth/code/verify", json={"challenge_id": ch, "code": code})
    assert r.status_code == 200, r.text
    mine = api.get("/api/v1/requests?scope=mine").json()
    assert [x["request_number"] for x in mine["items"]] == [num]
    # A code works once.
    assert api.post("/api/v1/auth/code/verify", json={"challenge_id": ch, "code": code}).status_code == 410


def test_code_not_sent_without_email(api):
    api.post("/api/v1/auth/register", json={"name": "Phone Only", "mobile": "9876522222", "password": "secret123"})
    r = api.post("/api/v1/auth/code/start", json={"identifier": "9876522222", "purpose": "login"})
    assert r.status_code == 503
    assert "demo_code" not in r.text
    assert api.post("/api/v1/auth/code/start", json={"identifier": "nobody@example.com", "purpose": "login"}).status_code == 404


def test_password_reset(api, make_api, outbox):
    api.post("/api/v1/auth/register", json={"name": "Forgetful", "email": "forget@example.com", "mobile": "9876533333", "password": "oldpass123"})
    other_device = make_api().login("9876533333", "oldpass123")
    api.post("/api/v1/auth/logout")
    r = api.post("/api/v1/auth/code/start", json={"identifier": "9876533333", "purpose": "reset"})
    assert r.status_code == 200
    ch = r.json()["challenge_id"]
    assert api.post("/api/v1/auth/code/verify", json={"challenge_id": ch, "code": code_from(outbox)}).status_code == 422  # no new password
    r = api.post("/api/v1/auth/code/verify", json={"challenge_id": ch, "code": code_from(outbox), "new_password": "newpass123"})
    assert r.status_code == 200, r.text
    assert api.get("/api/v1/auth/me").status_code == 200
    assert other_device.get("/api/v1/auth/me").status_code == 401
    assert make_api().post("/api/v1/auth/login", json={"identifier": "forget@example.com", "password": "oldpass123"}).status_code == 401
    make_api().login("forget@example.com", "newpass123")
    # The code is never kept in the notification log.
    from app.core.db import SessionLocal
    from app.models import Notification

    with SessionLocal() as db:
        assert all(code_from(outbox) not in (n.body + n.subject) for n in db.query(Notification).all())


def test_profile_and_password_change(api, make_api):
    api.post("/api/v1/auth/register", json={"name": "Profile Person", "mobile": "9876544444", "password": "secret123"})
    assert api.patch("/api/v1/auth/me", json={"name": "New Name"}).json()["name"] == "New Name"
    assert api.patch("/api/v1/auth/me", json={"email": "p@example.com"}).status_code == 403
    r = api.patch("/api/v1/auth/me", json={"email": "p@example.com", "current_password": "secret123"})
    assert r.status_code == 200 and r.json()["email"] == "p@example.com"
    assert api.patch("/api/v1/auth/me", json={"email": None, "mobile": None, "current_password": "secret123"}).status_code == 422
    assert api.patch("/api/v1/auth/me", json={"mobile": "9000000006", "current_password": "secret123"}).status_code == 409
    assert api.post("/api/v1/auth/password", json={"current_password": "wrong", "new_password": "another123"}).status_code == 403
    assert api.post("/api/v1/auth/password", json={"current_password": "secret123", "new_password": "another123"}).status_code == 200
    assert api.get("/api/v1/auth/me").status_code == 200  # this device stays signed in
    make_api().login("p@example.com", "another123")


def test_feedback(api, make_api, outbox, monkeypatch):
    from app.core.config import get_settings

    monkeypatch.setattr(get_settings(), "feedback_email", "dev@example.com")
    r = api.post("/api/v1/feedback", json={"name": "Visitor", "email": "v@example.com", "category": "Suggestion", "rating": 5, "message": "Lovely website, thanks!", "page": "/contact", "language": "te"})
    assert r.status_code == 201, r.text
    assert r.json()["emailed"] is True
    assert outbox[-1]["to"] == "dev@example.com" and "Lovely website" in outbox[-1]["body"]
    assert api.post("/api/v1/feedback", json={"message": "x"}).status_code == 422
    from tests.conftest import admin

    rows = admin(make_api).get("/api/v1/admin/feedback").json()
    assert rows[0]["message"] == "Lovely website, thanks!" and rows[0]["emailed"] == "sent"
    assert make_api().get("/api/v1/admin/feedback").status_code == 401
