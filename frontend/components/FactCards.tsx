"use client";

import Link from "next/link";
import { useState } from "react";

// "Did you know?" cards. The question shows first; tapping the card turns it over to show the answer.
// Answers are short summaries of the Knowledge Centre articles they link to.
const FACTS: { q: string; a: string; href: string }[] = [
  {
    q: "Can a bounced cheque lead to jail?",
    a: "Yes. Under Section 138 it can mean up to two years in prison, a fine of up to twice the cheque amount, or both.",
    href: "/knowledge/cheque-bounce",
  },
  {
    q: "Is a promissory note valid without the right stamp?",
    a: "It may not be accepted as evidence in court, and this usually cannot be fixed later. Stamp it before signing.",
    href: "/knowledge/promissory-note",
  },
  {
    q: "Can you safely ignore a legal notice?",
    a: "Silence does not decide the dispute, but it can be pointed to later. Get advice and reply in time.",
    href: "/knowledge/legal-notice",
  },
  {
    q: "Does an Encumbrance Certificate show everything about a property?",
    a: "No. It lists only registered transactions. Unregistered deals and many court cases will not appear.",
    href: "/knowledge/land-documents",
  },
];

export default function FactCards() {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <div className="facts flips">
      {FACTS.map((f, i) => {
        const on = open === i;
        return (
          <div className={`flip${on ? " on" : ""}`} key={f.href}>
            <div className="flip-in">
              <button type="button" className="flip-face front" aria-expanded={on} onClick={() => setOpen(on ? null : i)} tabIndex={on ? -1 : 0}>
                <span className="flip-q" aria-hidden="true">?</span>
                <b>{f.q}</b>
                <span className="flip-hint">Tap to reveal</span>
              </button>
              <div className="flip-face back" aria-hidden={!on}>
                <p>{f.a}</p>
                <span className="flip-links">
                  <Link href={f.href} tabIndex={on ? 0 : -1}>
                    Read more →
                  </Link>
                  <button type="button" onClick={() => setOpen(null)} tabIndex={on ? 0 : -1}>
                    Flip back
                  </button>
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
