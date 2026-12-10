"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CHECKLISTS } from "@/lib/checklists";

// Ticks are kept in this browser only (nothing is sent anywhere).
const KEY = "lc_checklists_v1";
type Ticks = Record<string, number[]>;

function Ring({ pct }: { pct: number }) {
  const c = 2 * Math.PI * 13;
  return (
    <svg className="ring" viewBox="0 0 34 34" aria-hidden="true">
      <circle className="bg" cx="17" cy="17" r="13" />
      <circle className="fg" cx="17" cy="17" r="13" strokeDasharray={c} strokeDashoffset={c * (1 - pct)} />
    </svg>
  );
}

export default function Checklists() {
  const [cur, setCur] = useState(CHECKLISTS[0].slug);
  const [ticks, setTicks] = useState<Ticks>({});

  useEffect(() => {
    try {
      setTicks(JSON.parse(localStorage.getItem(KEY) || "{}"));
    } catch {
      setTicks({});
    }
    const h = window.location.hash.slice(1);
    if (CHECKLISTS.some((c) => c.slug === h)) setCur(h);
  }, []);

  const update = (next: Ticks) => {
    setTicks(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      // private mode: ticks last for this visit only
    }
  };

  const pick = (slug: string) => {
    setCur(slug);
    history.replaceState(null, "", `#${slug}`);
  };

  const list = CHECKLISTS.find((c) => c.slug === cur)!;
  const mine = ticks[cur] || [];
  const pct = mine.length / list.items.length;
  const toggle = (i: number) => update({ ...ticks, [cur]: mine.includes(i) ? mine.filter((x) => x !== i) : [...mine, i] });

  return (
    <div className="cl-layout">
      <div className="cl-pick" role="group" aria-label="Choose a checklist">
        {CHECKLISTS.map((c) => (
          <button key={c.slug} type="button" aria-pressed={c.slug === cur} onClick={() => pick(c.slug)}>
            <Ring pct={(ticks[c.slug]?.length || 0) / c.items.length} />
            <span>
              {c.title}
              <small>{c.who}</small>
            </span>
          </button>
        ))}
      </div>
      <div className="desk cl-card" key={cur}>
        <div className="cl-top">
          <div style={{ display: "grid", gap: 6 }}>
            <span className="label">{list.who}</span>
            <h2>{list.title}</h2>
            <p className="muted">{list.intro}</p>
          </div>
        </div>
        <div style={{ display: "grid", gap: 6 }}>
          <div className="row-between note">
            <span>
              {mine.length} of {list.items.length} ready
            </span>
            <span>{Math.round(pct * 100)}%</span>
          </div>
          <div className="cl-meter" role="progressbar" aria-valuemin={0} aria-valuemax={list.items.length} aria-valuenow={mine.length} aria-label="Documents ready">
            <i style={{ width: `${pct * 100}%` }} />
          </div>
        </div>
        <ul className="cl-items">
          {list.items.map(([t, hint], i) => (
            <li key={t}>
              <label>
                <input type="checkbox" checked={mine.includes(i)} onChange={() => toggle(i)} />
                <span>
                  <span className="cl-t">{t}</span>
                  {hint && <small>{hint}</small>}
                </span>
              </label>
            </li>
          ))}
        </ul>
        {mine.length === list.items.length && <div className="cl-done">✓ You have everything on this list. You are ready to send your request.</div>}
        <p className="note">This is a general list, not legal advice. Send what you have: the team will tell you if anything else is needed.</p>
        <div className="btns no-print">
          <Link className="btn" href={list.form[1]}>
            {list.form[0]} →
          </Link>
          <button type="button" className="btn ghost" onClick={() => window.print()}>
            Print this list
          </button>
          {mine.length > 0 && (
            <button type="button" className="textbtn" onClick={() => update({ ...ticks, [cur]: [] })}>
              Clear ticks
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
