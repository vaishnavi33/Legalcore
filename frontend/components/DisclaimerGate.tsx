"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import LanguageSwitcher from "./LanguageSwitcher";

// Bar Council of India Rules, Part VI, Chapter II, Rules 36 and 37: advocates may not solicit work or advertise, or let their
// services be used by a lay agency to practise law. Like Indian law-firm websites, visitors confirm this notice before entering.
// The answer is kept in this browser only. The Privacy Policy and Terms stay readable without agreeing.
const KEY = "lc_bci_ok_v1";
const OPEN_PAGES = ["/privacy", "/terms", "/disclaimer", "/confidentiality", "/cookies", "/data-retention", "/grievance"];

export default function DisclaimerGate() {
  const pathname = usePathname();
  const [show, setShow] = useState(false);
  const [declined, setDeclined] = useState(false);
  const agreeBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let ok = false;
    try {
      ok = localStorage.getItem(KEY) === "yes";
    } catch {
      ok = false;
    }
    setShow(!ok && !OPEN_PAGES.includes(pathname));
  }, [pathname]);

  useEffect(() => {
    if (!show) return;
    document.documentElement.classList.add("gated");
    agreeBtn.current?.focus();
    return () => document.documentElement.classList.remove("gated");
  }, [show]);

  if (!show) return null;

  const agree = () => {
    try {
      localStorage.setItem(KEY, "yes");
    } catch {
      // private mode: agree for this visit only
    }
    setShow(false);
  };

  return (
    <div className="gate" role="dialog" aria-modal="true" aria-labelledby="gate-title">
      <div className="gate-card">
        <div className="gate-top">
          <span className="label">Before you continue</span>
          <LanguageSwitcher compact />
        </div>
        <h2 id="gate-title">Disclaimer and confirmation</h2>
        {declined ? (
          <>
            <p>Thank you. You can close this page now.</p>
            <div className="btns">
              <button type="button" className="btn ghost" onClick={() => setDeclined(false)}>
                Go back
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="gate-main">I agree to the Privacy Policy and Confidentiality Policy of Legal Core Solutions.</p>
            <p className="note">
              <Link href="/privacy">Privacy Policy</Link> · <Link href="/confidentiality">Confidentiality Policy</Link>
            </p>
            <details className="gate-more">
              <summary>Read more</summary>
              <div className="gate-scroll" tabIndex={0}>
                <p>The Bar Council of India does not permit advocates to solicit work or advertise. By choosing &quot;I agree&quot;, you also confirm that:</p>
                <ul className="gate-list">
                  <li>You are visiting this website on your own initiative. No one from Legal Core Solutions has advertised to you or invited you to visit it.</li>
                  <li>Nothing on this website is legal advice, and using it does not create an advocate and client relationship.</li>
                  <li>Legal Core Solutions is not responsible for any action you take only on the basis of information on this website.</li>
                </ul>
                <p className="note">
                  <Link href="/disclaimer">Disclaimer</Link> · <Link href="/terms">Terms of Use</Link> · <Link href="/cookies">Cookie Policy</Link>
                </p>
              </div>
            </details>
            <div className="btns">
              <button type="button" className="btn gold" ref={agreeBtn} onClick={agree}>
                I agree
              </button>
              <button type="button" className="btn ghost" onClick={() => setDeclined(true)}>
                I do not agree
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
