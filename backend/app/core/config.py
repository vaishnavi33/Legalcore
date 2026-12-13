from functools import lru_cache
from pathlib import Path

from pydantic import Field, field_validator, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


OWNER_ALERT_WEBHOOK_DEFAULT = (
    "https://script.google.com/macros/s/AKfycbwUOcVtMbGW5Ooh6gF5Km6UIIflIChdnMnE7mBv3udXCopXDukdRCC3zJ3JPsqXpyqI/exec"
)


class Settings(BaseSettings):
    """All settings come from environment variables (or a .env file)."""

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    environment: str = "development"  # development | staging | production
    database_url: str = "postgresql+psycopg://legalcore:legalcore@localhost:5432/legalcore"
    # When set (docker-compose passes it in) and DATABASE_URL has no password, it is put into DATABASE_URL, safely encoded, so the API always
    # uses the same password as the database container, even if it has characters such as @ : / # %.
    postgres_password: str = ""
    secret_key: str = Field(default="change-me-in-production-please-use-64-random-chars")
    access_token_minutes: int = 60 * 12
    cookie_name: str = "lc_session"
    cookie_secure: bool = False  # set true behind HTTPS
    cors_origins: list[str] = ["http://localhost:3000"]

    upload_dir: Path = Path("./uploads")
    max_upload_mb: int = 10
    max_files_per_request: int = 10
    # Optional virus scanning through a ClamAV daemon (clamd). Without it, files are marked "not scanned".
    clamd_host: str = ""
    clamd_port: int = 3310

    # Demo mode: shows a warning banner and, only when no SMS/email provider is set up, shows one-time codes on screen.
    demo_mode: bool = False

    # Notifications. Leave blank when not configured; the system then records "not configured" instead of pretending.
    smtp_host: str = ""
    smtp_port: int = 587
    smtp_user: str = ""
    smtp_password: str = ""
    smtp_from: str = ""
    smtp_starttls: bool = True
    # Who gets an email with the full details of every new request. Comma-separated, e.g. "owner@example.com,office@example.com".
    owner_alert_emails: str = ""
    # Attach the customer's uploaded files to the owner alert while their total stays under this size (0 = never attach).
    owner_alert_attach_mb: int = 15
    # Alternative to SMTP: a Google Apps Script web app URL (ends in /exec) that emails the owner from their own Gmail
    # and logs each form in a Google Sheet. When set, owner alerts go there and OWNER_ALERT_EMAILS/SMTP are not needed.
    # Defaults to the Legal Core Solutions script (legalcoresolutions8@gmail.com). Set OWNER_ALERT_WEBHOOK to another URL to
    # override, or to "off" to turn it off. Left blank (as in a .env copied from .env.example), the default is used.
    owner_alert_webhook: str = OWNER_ALERT_WEBHOOK_DEFAULT
    # Where website feedback goes (the "Send feedback" form). Saved in the Feedback tab of the Google Sheet as well.
    feedback_email: str = "legalcoresolutions8@gmail.com"
    # The address the Google Apps Script already emails for every form (NOTIFY_EMAIL in the script).
    webhook_notify_email: str = "legalcoresolutions8@gmail.com"
    # Public address of the website, used for the "open in admin" link in owner alerts, e.g. https://legalcore.in
    public_site_url: str = ""
    sms_provider: str = ""  # not yet integrated; reserved for an Indian SMS gateway (DLT-registered templates)
    whatsapp_provider: str = ""  # not yet integrated; reserved for WhatsApp Business API
    otp_minutes: int = 10
    otp_max_attempts: int = 5
    track_session_minutes: int = 30

    # First super admin, created by `python -m app.seed` if no admin exists yet.
    admin_email: str = "admin@legalcore.in"
    admin_password: str = ""
    admin_name: str = "Legal Core Solutions Admin"

    # Simple in-process rate limits (per client IP). Use a shared store such as Redis when running several API instances.
    rate_limit_login_per_min: int = 10
    rate_limit_track_per_min: int = 20
    rate_limit_create_per_min: int = 10
    rate_limit_otp_per_hour: int = 6

    @field_validator("owner_alert_webhook", mode="before")
    @classmethod
    def _webhook(cls, v):
        # A blank OWNER_ALERT_WEBHOOK used to switch alerts off without anyone noticing. Blank now means the default.
        v = (v or "").strip()
        if not v:
            return OWNER_ALERT_WEBHOOK_DEFAULT
        return "" if v.lower() in ("off", "none", "false", "0") else v

    @field_validator("database_url")
    @classmethod
    def _driver(cls, v: str) -> str:
        # Hosts such as Render give postgres:// or postgresql:// URLs; SQLAlchemy needs the psycopg driver named.
        for prefix in ("postgres://", "postgresql://"):
            if v.startswith(prefix):
                return "postgresql+psycopg://" + v[len(prefix):]
        return v

    @model_validator(mode="after")
    def _db_password(self):
        # Only fills in an address that has no password of its own, so a full DATABASE_URL (Render, Neon) is never changed.
        if self.postgres_password and self.database_url.startswith("postgresql"):
            from sqlalchemy.engine import make_url

            url = make_url(self.database_url)
            if url.password is None:
                self.database_url = url.set(password=self.postgres_password).render_as_string(hide_password=False)
        return self

    @property
    def is_production(self) -> bool:
        return self.environment == "production"

    @property
    def owner_alert_list(self) -> list[str]:
        return [e.strip() for e in self.owner_alert_emails.split(",") if e.strip()]

    @property
    def email_configured(self) -> bool:
        return bool(self.smtp_host and self.smtp_from)


@lru_cache
def get_settings() -> Settings:
    s = Settings()
    if s.is_production and (s.secret_key.startswith("change-me") or len(s.secret_key) < 32):
        raise RuntimeError("SECRET_KEY must be set to a long random value in production")
    if s.is_production and s.demo_mode:
        raise RuntimeError("DEMO_MODE cannot be switched on in production")
    return s
