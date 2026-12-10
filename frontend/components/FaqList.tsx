"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { SearchIcon } from "./Icons";

export interface QA {
  cat: string;
  q: string;
  a: React.ReactNode;
  text: string; // plain words used by the search box
}

/** Questions and answers with a search box and topic filters. */
export default function FaqList({ items }: { items: QA[] }) {
  const cats = useMemo(() => ["All", ...Array.from(new Set(items.map((i) => i.cat)))], [items]);
  const [cat, setCat] = useState("All");
  const [q, setQ] = useState("");
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = items.filter((i) => (cat === "All" || i.cat === cat) && words.every((w) => `${i.q} ${i.text}`.toLowerCase().includes(w)));

  return (
    <>
      <div className="faq-tools">
        <div className="search">
          <span className="icon">
            <SearchIcon />
          </span>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search the questions" aria-label="Search the questions" />
        </div>
        <div className="faq-cats" role="group" aria-label="Topics">
          {cats.map((c) => (
            <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(c)}>
              {c}
            </button>
          ))}
        </div>
      </div>
      <div className="faq-list" aria-live="polite">
        {shown.map((i) => (
          <details className="qa" key={i.q}>
            <summary>{i.q}</summary>
            <div className="qa-a">
              <span className="qa-cat">{i.cat}</span>
              {i.a}
            </div>
          </details>
        ))}
        {!shown.length && (
          <div className="card empty-state">
            <b>No question matches that.</b>
            <p className="muted">
              Try other words, or <Link href="/contact">contact us</Link>.
            </p>
          </div>
        )}
      </div>
    </>
  );
}
