"use client";

import { useEffect, useRef, useState } from "react";
import { LANGS } from "@/lib/i18n";
import { useI18n } from "./I18nProvider";
import { Chevron, GlobeIcon } from "./Icons";

export default function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { lang, setLang } = useI18n();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const current = LANGS.find((l) => l.code === lang) ?? LANGS[0];

  useEffect(() => {
    const onDoc = (e: MouseEvent) => box.current && !box.current.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <div className={`lang${open ? " open" : ""}${compact ? " compact" : ""}`} ref={box}>
      <button type="button" className="lang-btn" aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen((o) => !o)} aria-label="Change language">
        <GlobeIcon />
        <span translate="no">{current.native}</span>
        <Chevron />
      </button>
      {open && (
        <ul className="lang-menu" role="listbox" aria-label="Language" translate="no">
          {LANGS.map((l) => (
            <li key={l.code} role="option" aria-selected={l.code === lang}>
              <button
                type="button"
                lang={l.code}
                onClick={() => {
                  setLang(l.code);
                  setOpen(false);
                }}
              >
                <b>{l.native}</b>
                {l.code !== "en" && <small>{l.name}</small>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
