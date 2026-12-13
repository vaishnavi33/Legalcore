"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { MailIcon, PhoneIcon, UserIcon } from "@/components/Icons";
import InfoBanner from "@/components/InfoBanner";
import RequireUser from "@/components/RequireUser";
import { useUser } from "@/components/UserProvider";
import { api, ApiError, fmtDate, type RequestSummary, type User } from "@/lib/api";
import { ROLE_LABELS } from "@/lib/content";

function useRun() {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [ok, setOk] = useState("");
  const run = async (fn: () => Promise<string>) => {
    setBusy(true);
    setErr("");
    setOk("");
    try {
      setOk(await fn());
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };
  return { busy, err, ok, run, setErr };
}

function Profile({ user }: { user: User }) {
  const { setUser } = useUser();
  const [f, setF] = useState({ name: user.name, email: user.email || "", mobile: user.mobile || "", current: "" });
  const r = useRun();
  const contactChanged = f.email.trim().toLowerCase() !== (user.email || "") || f.mobile.replace(/\D/g, "").slice(-10) !== (user.mobile || "");

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (f.name.trim().length < 2) return r.setErr("Please enter your name.");
    if (!f.email.trim() && !f.mobile.trim()) return r.setErr("Keep at least a mobile number or an email so you can sign in.");
    if (contactChanged && !f.current) return r.setErr("Enter your current password to change your mobile number or email.");
    await r.run(async () => {
      const body: Record<string, string | null> = { name: f.name.trim() };
      if (contactChanged) Object.assign(body, { email: f.email.trim() || null, mobile: f.mobile.trim() || null, current_password: f.current });
      const u = await api<User>("/auth/me", { method: "PATCH", json: body });
      setUser(u);
      setF({ ...f, current: "" });
      return "Your details are saved.";
    });
  }

  return (
    <form className="desk" onSubmit={save} noValidate>
      <h2 className="h3">Your details</h2>
      <div className="field">
        <label htmlFor="p-name">Full name</label>
        <input id="p-name" autoComplete="name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
      </div>
      <div className="row">
        <div className="field">
          <label htmlFor="p-mobile">Mobile number</label>
          <input id="p-mobile" type="tel" inputMode="numeric" autoComplete="tel-national" value={f.mobile} onChange={(e) => setF({ ...f, mobile: e.target.value })} />
        </div>
        <div className="field">
          <label htmlFor="p-email">Email</label>
          <input id="p-email" type="email" autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
        </div>
      </div>
      {contactChanged && (
        <div className="field">
          <label htmlFor="p-current">Current password</label>
          <input id="p-current" type="password" autoComplete="current-password" value={f.current} onChange={(e) => setF({ ...f, current: e.target.value })} />
          <span className="note">Needed to change how you sign in.</span>
        </div>
      )}
      {r.err && (
        <p className="err" role="alert">
          {r.err}
        </p>
      )}
      {r.ok && (
        <p className="okmsg" role="status">
          {r.ok}
        </p>
      )}
      <button className="btn" type="submit" disabled={r.busy}>
        {r.busy ? "Saving…" : "Save changes"}
      </button>
    </form>
  );
}

function Password() {
  const { setUser } = useUser();
  const [f, setF] = useState({ current: "", next: "", confirm: "" });
  const r = useRun();
  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!f.current) return r.setErr("Please enter your current password.");
    if (f.next.length < 8) return r.setErr("Choose a password with at least 8 characters.");
    if (f.next !== f.confirm) return r.setErr("The two passwords do not match.");
    await r.run(async () => {
      setUser(await api<User>("/auth/password", { method: "POST", json: { current_password: f.current, new_password: f.next } }));
      setF({ current: "", next: "", confirm: "" });
      return "Password changed. Other devices have been signed out.";
    });
  }
  return (
    <form className="desk" onSubmit={save} noValidate>
      <h2 className="h3">Change password</h2>
      <div className="field">
        <label htmlFor="c-cur">Current password</label>
        <input id="c-cur" type="password" autoComplete="current-password" value={f.current} onChange={(e) => setF({ ...f, current: e.target.value })} />
      </div>
      <div className="row">
        <div className="field">
          <label htmlFor="c-new">New password</label>
          <input id="c-new" type="password" autoComplete="new-password" value={f.next} onChange={(e) => setF({ ...f, next: e.target.value })} />
        </div>
        <div className="field">
          <label htmlFor="c-conf">Type the new password again</label>
          <input id="c-conf" type="password" autoComplete="new-password" value={f.confirm} onChange={(e) => setF({ ...f, confirm: e.target.value })} />
        </div>
      </div>
      {r.err && (
        <p className="err" role="alert">
          {r.err}
        </p>
      )}
      {r.ok && (
        <p className="okmsg" role="status">
          {r.ok}
        </p>
      )}
      <button className="btn" type="submit" disabled={r.busy}>
        {r.busy ? "Saving…" : "Change password"}
      </button>
      <p className="note">
        Forgot it? <Link href="/forgot-password">Reset your password</Link>
      </p>
    </form>
  );
}

function History() {
  const [list, setList] = useState<RequestSummary[] | null>(null);
  const [total, setTotal] = useState(0);
  useEffect(() => {
    api<{ items: RequestSummary[]; total: number }>("/requests?scope=mine&page_size=5")
      .then((r) => (setList(r.items), setTotal(r.total)))
      .catch(() => setList([]));
  }, []);
  return (
    <div className="desk">
      <div className="row-between">
        <h2 className="h3">Request history</h2>
        <span className="pill">{total} in total</span>
      </div>
      {list === null ? (
        <p className="muted">Loading…</p>
      ) : list.length === 0 ? (
        <div className="empty-state">
          <p className="muted">No requests yet. Everything you send while signed in is saved here, with its messages and documents.</p>
          <Link className="btn" href="/request">
            Start a request
          </Link>
        </div>
      ) : (
        <ul className="hist">
          {list.map((r) => (
            <li key={r.request_number}>
              <Link href={`/dashboard/requests/${r.request_number}`}>
                <span className="mono" translate="no">
                  {r.request_number}
                </span>
                <b>{r.service_other || r.service}</b>
                <span className="note">{fmtDate(r.created_at)}</span>
                <span className={`pill${r.status === "COMPLETED" ? " done" : ""}`}>{r.status_label}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {total > 0 && (
        <Link className="more" href="/dashboard?tab=mine">
          See all your requests →
        </Link>
      )}
    </div>
  );
}

export default function AccountPage() {
  const { logout } = useUser();
  const [busy, setBusy] = useState(false);
  return (
    <RequireUser>
      {(user) => (
        <>
          <div className="wrap hero page-head">
            <span className="label">My account</span>
            <div className="acct-head">
              <span className="avatar big" aria-hidden="true">
                {user.name.trim().charAt(0).toUpperCase()}
              </span>
              <div>
                <h1 className="h-dash" translate="no">
                  {user.name}
                </h1>
                <p className="muted acct-meta">
                  {user.mobile && (
                    <span>
                      <PhoneIcon size={16} /> <span translate="no">+91 {user.mobile}</span>
                    </span>
                  )}
                  {user.email && (
                    <span>
                      <MailIcon size={16} /> <span translate="no">{user.email}</span>
                    </span>
                  )}
                  <span>
                    <UserIcon size={16} /> {user.roles.map((r) => ROLE_LABELS[r] || r).join(" · ")}
                  </span>
                </p>
                {user.created_at && <p className="note">Member since {fmtDate(user.created_at)}</p>}
              </div>
            </div>
          </div>
          <section className="blk" style={{ paddingTop: 0 }}>
            <div className="wrap acct-grid">
              <div className="side">
                {!user.email && (
                  <InfoBanner id="acct-add-email" tone="help" title="Add an email address">
                    With an email on your account you can reset your password yourself and get updates by email.
                  </InfoBanner>
                )}
                <Profile user={user} />
                <Password />
              </div>
              <div className="side">
                <History />
                <div className="desk">
                  <h2 className="h3">Security</h2>
                  <p className="muted">Lost a phone or used a shared computer? Sign out of every device, including this one.</p>
                  <div className="btns">
                    <button
                      type="button"
                      className="btn ghost"
                      disabled={busy}
                      onClick={async () => {
                        setBusy(true);
                        try {
                          await api("/auth/logout-everywhere", { method: "POST" });
                        } finally {
                          await logout("/login");
                        }
                      }}
                    >
                      Sign out everywhere
                    </button>
                    <button
                      type="button"
                      className="btn ghost"
                      onClick={() => logout("/")}
                    >
                      Sign out
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </>
      )}
    </RequireUser>
  );
}
