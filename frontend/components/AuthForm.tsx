"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api, ApiError, type User } from "@/lib/api";
import { SIGNIN_ENABLED, SITE, telHref } from "@/lib/site";
import { MailIcon, PhoneIcon } from "./Icons";
import InfoBanner from "./InfoBanner";
import { loadConfig } from "./Live";
import { useUser } from "./UserProvider";

type Mode = "login" | "register" | "forgot";
type Via = "mobile" | "email";

function safeNext(): string {
  const n = new URLSearchParams(window.location.search).get("next") || "";
  return n.startsWith("/") && !n.startsWith("//") ? n : "/dashboard";
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const mobileOk = (v: string) => /^[6-9]\d{9}$/.test(v.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, ""));

function ViaToggle({ via, setVia, label }: { via: Via; setVia: (v: Via) => void; label: string }) {
  return (
    <div className="seg" role="group" aria-label={label}>
      <button type="button" aria-pressed={via === "mobile"} onClick={() => setVia("mobile")}>
        <PhoneIcon size={18} /> Mobile number
      </button>
      <button type="button" aria-pressed={via === "email"} onClick={() => setVia("email")}>
        <MailIcon size={18} /> Email
      </button>
    </div>
  );
}

export default function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const { user, setUser, loading } = useUser();
  const [via, setVia] = useState<Via>("mobile");
  const [f, setF] = useState({ name: "", mobile: "", email: "", password: "", confirm: "", code: "" });
  const [show, setShow] = useState(false);
  const [err, setErr] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);
  const [useCode, setUseCode] = useState(false); // login with a one-time code instead of a password
  const [challenge, setChallenge] = useState<{ id: string; sentTo: string[] } | null>(null);
  const [codesOn, setCodesOn] = useState<boolean | null>(null);

  useEffect(() => {
    loadConfig().then((c) => setCodesOn(!!c?.email_codes));
  }, []);
  useEffect(() => {
    if (!loading && user && mode !== "forgot") router.replace(safeNext());
  }, [loading, user, router, mode]);

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });
  const identifier = via === "mobile" ? f.mobile : f.email.trim();
  const switchVia = (v: Via) => {
    setVia(v);
    setErr("");
  };

  function checkIdentifier(): string {
    if (via === "mobile" && !mobileOk(f.mobile)) return "Please enter your 10-digit mobile number.";
    if (via === "email" && !EMAIL_RE.test(f.email.trim())) return "Please enter a valid email address.";
    return "";
  }

  async function run(fn: () => Promise<void>) {
    setErr("");
    setInfo("");
    setBusy(true);
    try {
      await fn();
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  const done = (u: User) => {
    setUser(u);
    router.replace(mode === "forgot" ? "/dashboard" : safeNext());
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const idErr = checkIdentifier();
    if (mode === "register") {
      if (f.name.trim().length < 2) return setErr("Please enter your name.");
      if (idErr) return setErr(idErr);
      const other = via === "mobile" ? f.email.trim() : f.mobile.trim();
      if (other && via === "mobile" && !EMAIL_RE.test(other)) return setErr("Enter a valid email address, or leave it blank.");
      if (other && via === "email" && !mobileOk(other)) return setErr("Enter a valid 10-digit Indian mobile number, or leave it blank.");
      if (f.password.length < 8) return setErr("Choose a password with at least 8 characters.");
      if (f.password !== f.confirm) return setErr("The two passwords do not match.");
      return run(async () =>
        done(
          await api<User>("/auth/register", {
            method: "POST",
            json: { name: f.name, mobile: f.mobile.trim() || null, email: f.email.trim() || null, password: f.password },
          }),
        ),
      );
    }
    if (idErr) return setErr(idErr);
    const purpose = mode === "forgot" ? "reset" : "login";
    if (mode === "login" && !useCode) {
      if (!f.password) return setErr("Please enter your password.");
      return run(async () => done(await api<User>("/auth/login", { method: "POST", json: { identifier, password: f.password } })));
    }
    // One-time code: first send it, then check it.
    if (!challenge) {
      return run(async () => {
        const r = await api<{ challenge_id: string; sent_to: string[] }>("/auth/code/start", { method: "POST", json: { identifier, purpose } });
        setChallenge({ id: r.challenge_id, sentTo: r.sent_to });
      });
    }
    if (!/^\d{6}$/.test(f.code.trim())) return setErr("Enter the 6-digit code.");
    if (mode === "forgot") {
      if (f.password.length < 8) return setErr("Choose a password with at least 8 characters.");
      if (f.password !== f.confirm) return setErr("The two passwords do not match.");
    }
    return run(async () =>
      done(
        await api<User>("/auth/code/verify", {
          method: "POST",
          json: { challenge_id: challenge.id, code: f.code.trim(), new_password: mode === "forgot" ? f.password : null },
        }),
      ),
    );
  }

  const resend = () =>
    run(async () => {
      const r = await api<{ challenge_id: string; sent_to: string[] }>("/auth/code/start", {
        method: "POST",
        json: { identifier, purpose: mode === "forgot" ? "reset" : "login" },
      });
      setChallenge({ id: r.challenge_id, sentTo: r.sent_to });
      setF({ ...f, code: "" });
      setInfo("A new code is on its way.");
    });

  const title = mode === "register" ? "Create your account" : mode === "forgot" ? "Reset your password" : "Welcome back";
  const lead =
    mode === "register"
      ? "Sign up with your mobile number or email. Your requests, messages and documents stay together in one place."
      : mode === "forgot"
        ? "We will send a 6-digit code to the email on your account. Then choose a new password."
        : "Sign in with your mobile number or email to see all your requests and their full history.";

  const codeStep = !!challenge && (useCode || mode === "forgot");
  const pwField = (id: string, label: string, auto: string, k: "password" | "confirm") => (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input id={id} type={show ? "text" : "password"} autoComplete={auto} value={f[k]} onChange={set(k)} />
    </div>
  );

  return (
    <section className="blk auth-wrap">
      <div className="wrap auth-grid">
        <aside className="auth-side" aria-hidden="true">
          <span className="label">One account for everyone</span>
          <h2>Your legal work, in one secure place.</h2>
          <ul className="ticks">
            <li>See every request you have sent, with its full history</li>
            <li>Messages and documents from our team</li>
            <li>Updates as your work moves forward</li>
            <li>Sign in with mobile number or email</li>
          </ul>
        </aside>
        <div className="desk auth-card">
          <div className="sec-head" style={{ margin: 0 }}>
            <h1 className="auth-title">{title}</h1>
            <p className="muted">{lead}</p>
          </div>
          {mode === "forgot" && codesOn === false && (
            <InfoBanner tone="warn" title="Password reset by email is not available right now">
              Please call us on <a href={telHref(SITE.phone)}>{SITE.phone}</a> and we will reset it after checking who you are.
            </InfoBanner>
          )}
          <form onSubmit={submit} noValidate>
            {mode === "register" && (
              <div className="field">
                <label htmlFor="a-name">Full name</label>
                <input id="a-name" autoComplete="name" value={f.name} onChange={set("name")} />
              </div>
            )}
            {!codeStep && (
              <>
                <ViaToggle via={via} setVia={switchVia} label={mode === "register" ? "Sign up with" : "Sign in with"} />
                {via === "mobile" ? (
                  <div className="field">
                    <label htmlFor="a-mobile">Mobile number</label>
                    <div className="prefix">
                      <span translate="no">+91</span>
                      <input id="a-mobile" type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="10-digit mobile number" value={f.mobile} onChange={set("mobile")} />
                    </div>
                  </div>
                ) : (
                  <div className="field">
                    <label htmlFor="a-email">Email</label>
                    <input id="a-email" type="email" autoComplete="email" placeholder="you@example.com" value={f.email} onChange={set("email")} />
                  </div>
                )}
                {mode === "register" && (
                  <div className="field">
                    {via === "mobile" ? (
                      <>
                        <label htmlFor="a-email2">
                          Email <small>(optional, lets you reset your password yourself)</small>
                        </label>
                        <input id="a-email2" type="email" autoComplete="email" value={f.email} onChange={set("email")} />
                      </>
                    ) : (
                      <>
                        <label htmlFor="a-mobile2">
                          Mobile number <small>(optional)</small>
                        </label>
                        <input id="a-mobile2" type="tel" inputMode="numeric" autoComplete="tel-national" value={f.mobile} onChange={set("mobile")} />
                      </>
                    )}
                  </div>
                )}
              </>
            )}
            {codeStep && (
              <>
                <InfoBanner tone="success" title="Code sent">
                  We sent a 6-digit code to your {challenge.sentTo.join(" and ")}. It expires in 10 minutes. Check your spam folder if you cannot see it.
                </InfoBanner>
                <div className="field">
                  <label htmlFor="a-code">6-digit code</label>
                  <input
                    id="a-code"
                    className="otp"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    value={f.code}
                    onChange={(e) => setF({ ...f, code: e.target.value.replace(/\D/g, "") })}
                    autoFocus
                  />
                </div>
              </>
            )}
            {mode === "login" && !useCode && pwField("a-pass", "Password", "current-password", "password")}
            {mode === "register" && (
              <>
                {pwField("a-pass", "Password (at least 8 characters)", "new-password", "password")}
                {pwField("a-confirm", "Type the password again", "new-password", "confirm")}
              </>
            )}
            {mode === "forgot" && codeStep && (
              <>
                {pwField("a-pass", "New password (at least 8 characters)", "new-password", "password")}
                {pwField("a-confirm", "Type the new password again", "new-password", "confirm")}
              </>
            )}
            {(mode === "register" || (mode === "login" && !useCode) || (mode === "forgot" && codeStep)) && (
              <label className="check" htmlFor="a-show">
                <input type="checkbox" id="a-show" checked={show} onChange={(e) => setShow(e.target.checked)} />
                <span>Show password</span>
              </label>
            )}
            {mode === "register" && (
              <p className="note">
                By creating an account you agree to our <Link href="/terms">Terms of Service</Link> and <Link href="/privacy">Privacy Notice</Link>.
              </p>
            )}
            {err && (
              <p className="err" role="alert">
                {err}
              </p>
            )}
            {info && (
              <p className="okmsg" role="status">
                {info}
              </p>
            )}
            <button className="btn block" type="submit" disabled={busy || (mode === "forgot" && codesOn === false)}>
              {busy
                ? "Please wait…"
                : mode === "register"
                  ? "Create account"
                  : codeStep
                    ? mode === "forgot"
                      ? "Save new password and sign in"
                      : "Verify and sign in"
                    : useCode || mode === "forgot"
                      ? "Send me a code"
                      : "Sign in"}
            </button>
            {codeStep && (
              <div className="auth-links">
                <button type="button" className="textbtn" onClick={resend} disabled={busy}>
                  Send a new code
                </button>
                <button type="button" className="textbtn" onClick={() => (setChallenge(null), setF({ ...f, code: "" }))}>
                  Use a different mobile number or email
                </button>
              </div>
            )}
          </form>
          {mode === "login" && (
            <div className="auth-links">
              <Link href="/forgot-password">Forgot password?</Link>
              {codesOn && (
                <button
                  type="button"
                  className="textbtn"
                  onClick={() => {
                    setUseCode(!useCode);
                    setChallenge(null);
                    setErr("");
                  }}
                >
                  {useCode ? "Sign in with password instead" : "Sign in with a one-time code instead"}
                </button>
              )}
            </div>
          )}
          <div className="auth-foot">
            {mode === "register" ? (
              <>
                Already have an account? <Link href="/login">Sign in</Link>
              </>
            ) : mode === "forgot" ? (
              <>
                Remembered it? <Link href="/login">Back to sign in</Link>
              </>
            ) : SIGNIN_ENABLED ? (
              <>
                New here? <Link href="/register">Create a free account</Link>
              </>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
