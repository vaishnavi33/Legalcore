"use client";

import { useState } from "react";
import { api, ApiError } from "@/lib/api";
import { useI18n } from "./I18nProvider";
import { CheckCircleIcon, StarIcon } from "./Icons";
import { useUser } from "./UserProvider";

const TYPES = ["Suggestion", "Something is not working", "Compliment", "Question", "Other"];
const RATING_WORDS = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];

export default function FeedbackForm() {
  const { user } = useUser();
  const { lang } = useI18n();
  const [f, setF] = useState({ category: "Suggestion", rating: 0, message: "", name: "", email: "", phone: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [hover, setHover] = useState(0);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (f.message.trim().length < 5) return setErr("Please write a few words of feedback.");
    if (f.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) return setErr("Enter a valid email address, or leave it blank.");
    setErr("");
    setBusy(true);
    try {
      await api("/feedback", {
        method: "POST",
        json: {
          category: f.category,
          rating: f.rating || null,
          message: f.message,
          name: f.name,
          email: f.email || null,
          phone: f.phone,
          page: document.referrer ? new URL(document.referrer).pathname.slice(0, 200) : "",
          language: lang,
        },
      });
      setDone(true);
    } catch (e2) {
      setErr(e2 instanceof ApiError ? e2.message : "Could not send your feedback. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (done)
    return (
      <div className="success-card" role="status">
        <span className="success-ico">
          <CheckCircleIcon size={44} />
        </span>
        <h2>Thank you for your feedback</h2>
        <p className="muted">It has been sent to our team. We read every message and use it to improve the website.</p>
        <button type="button" className="btn ghost" onClick={() => (setDone(false), setF({ ...f, message: "", rating: 0 }))}>
          Send more feedback
        </button>
      </div>
    );

  const shown = hover || f.rating;
  return (
    <form onSubmit={submit} noValidate className="desk">
      <fieldset className="field">
        <legend className="flabel">What is your feedback about?</legend>
        <div className="chips">
          {TYPES.map((t) => (
            <label key={t}>
              <input type="radio" name="fb-type" checked={f.category === t} onChange={() => setF({ ...f, category: t })} />
              {t}
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset className="field">
        <legend className="flabel">
          How would you rate the website? <small>(optional)</small>
        </legend>
        <div className="stars" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              className={n <= shown ? "on" : ""}
              aria-label={`${n} of 5`}
              aria-pressed={f.rating === n}
              onMouseEnter={() => setHover(n)}
              onClick={() => setF({ ...f, rating: f.rating === n ? 0 : n })}
            >
              <StarIcon filled={n <= shown} size={30} />
            </button>
          ))}
          {shown > 0 && <span className="note">{RATING_WORDS[shown]}</span>}
        </div>
      </fieldset>
      <div className="field">
        <label htmlFor="fb-msg">Your feedback *</label>
        <textarea id="fb-msg" value={f.message} maxLength={4000} onChange={(e) => setF({ ...f, message: e.target.value })} placeholder="Tell us what you liked, what was difficult, or what we should add." />
      </div>
      {!user && (
        <div className="row">
          <div className="field">
            <label htmlFor="fb-name">
              Name <small>(optional)</small>
            </label>
            <input id="fb-name" autoComplete="name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="fb-email">
              Email <small>(optional)</small>
            </label>
            <input id="fb-email" type="email" autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="fb-phone">
              Mobile number <small>(optional)</small>
            </label>
            <input id="fb-phone" type="tel" inputMode="numeric" autoComplete="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} />
          </div>
        </div>
      )}
      <p className="note">{user ? "We will attach your account details so we can reply if needed." : "Leave your email or mobile number if you would like a reply."}</p>
      {err && (
        <p className="err" role="alert">
          {err}
        </p>
      )}
      <button className="btn" type="submit" disabled={busy}>
        {busy ? "Sending…" : "Send feedback"}
      </button>
    </form>
  );
}
