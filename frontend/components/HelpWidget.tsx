"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { SITE, telHref, waHref } from "@/lib/site";
import { ArrowUpIcon, ChatIcon, CloseIcon, FileIcon, HelpIcon, PhoneIcon, StarIcon, WhatsAppIcon } from "./Icons";

/** Floating help button (call, WhatsApp, feedback, guides) and a "back to top" button. Shown on every page. */
export default function HelpWidget() {
  const [open, setOpen] = useState(false);
  const [up, setUp] = useState(false);
  const pathname = usePathname();
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const onScroll = () => {
      setUp(window.scrollY > 600);
      const h = document.documentElement;
      const pct = h.scrollHeight > h.clientHeight ? (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100 : 0;
      h.style.setProperty("--scroll", `${pct}%`);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDoc = (e: MouseEvent) => box.current && !box.current.contains(e.target as Node) && setOpen(false);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDoc);
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDoc);
    };
  }, []);

  return (
    <>
      <div className="scroll-progress" aria-hidden="true" />
      <div className="fab-stack" ref={box}>
        <button
          type="button"
          className={`fab up${up ? " show" : ""}`}
          aria-label="Back to top"
          tabIndex={up ? 0 : -1}
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        >
          <ArrowUpIcon />
        </button>
        {open && (
          <div className="help-panel" role="dialog" aria-label="Need help?">
            <div className="hp-head">
              <b>Need help?</b>
              <span>We usually reply within working hours.</span>
            </div>
            {SITE.phone && (
              <a className="hp-item" href={telHref(SITE.phone)}>
                <PhoneIcon />
                <span>
                  <b>Call us</b>
                  <small translate="no">{SITE.phone}</small>
                </span>
              </a>
            )}
            {SITE.whatsapp && (
              <a className="hp-item" href={waHref(SITE.whatsapp)} target="_blank" rel="noopener noreferrer">
                <WhatsAppIcon />
                <span>
                  <b>Chat on WhatsApp</b>
                  <small>Send a message or photos of your papers</small>
                </span>
              </a>
            )}
            <Link className="hp-item" href="/request">
              <FileIcon />
              <span>
                <b>Submit a request</b>
                <small>No account needed</small>
              </span>
            </Link>
            <Link className="hp-item" href="/how-it-works">
              <ChatIcon />
              <span>
                <b>How it works</b>
                <small>Our process, step by step</small>
              </span>
            </Link>
            <Link className="hp-item" href="/feedback">
              <StarIcon size={22} />
              <span>
                <b>Send feedback</b>
                <small>Tell us what to improve</small>
              </span>
            </Link>
          </div>
        )}
        <button type="button" className={`fab help${open ? " on" : ""}`} aria-expanded={open} aria-label={open ? "Close help" : "Need help?"} onClick={() => setOpen((o) => !o)}>
          {open ? <CloseIcon size={22} /> : <HelpIcon size={26} />}
          <span className="fab-label">{open ? "Close" : "Help"}</span>
        </button>
      </div>
    </>
  );
}
