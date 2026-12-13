import Link from "next/link";
import { NAV } from "@/lib/nav";
import { POLICIES } from "@/lib/policies";
import { ACCOUNTS_ENABLED, SIGNIN_ENABLED, SITE, telHref, waHref } from "@/lib/site";
import { Logo } from "./Icons";

export default function Footer() {
  return (
    <footer className="site">
      <div className="wrap">
        <div className="foot-top">
          <p className="foot-big">
            Your legal work.
            <br />
            <em>Simplified.</em>
          </p>
          <div className="btns">
            <Link className="btn gold" href="/request">
              Submit a request
            </Link>
            {ACCOUNTS_ENABLED && (
              <Link className="btn light" href="/track-request">
                Track Request
              </Link>
            )}
          </div>
        </div>
        <div className="foot-brand">
          <Link className="brand" href="/" aria-label="Legal Core Solutions home">
            <Logo size={36} />
            <span>
              <b>Legal Core Solutions</b>
            </span>
          </Link>
          <p>Professional legal support, documentation and coordination for lawyers, individuals and businesses.</p>
        </div>
        <div className="cols">
          {NAV.slice(0, 4).map((g) => (
            <div key={g.title}>
              <h4>{g.title}</h4>
              {g.items
                .filter(([, h]) => h !== "/track-request")
                .slice(0, 6)
                .map(([t, h]) => (
                  <Link key={t} href={h}>
                    {t}
                  </Link>
                ))}
            </div>
          ))}
          <div>
            <h4>Legal Core Solutions</h4>
            <Link href="/about">About Us</Link>
            <Link href="/how-it-works">How It Works</Link>
            <Link href="/locations">Our Locations</Link>
            <Link href="/knowledge">Knowledge Centre</Link>
            {ACCOUNTS_ENABLED && <Link href="/track-request">Track Request</Link>}
            {SIGNIN_ENABLED && <Link href="/login">Sign In</Link>}
            {SIGNIN_ENABLED && <Link href="/register">Create account</Link>}
            <Link href="/feedback">Send feedback</Link>
            <Link href="/contact">Contact Us</Link>
            {SITE.phone && (
              <a href={telHref(SITE.phone)}>
                Call <span translate="no">{SITE.phone}</span>
              </a>
            )}
            {SITE.whatsapp && (
              <a href={waHref(SITE.whatsapp)} target="_blank" rel="noopener noreferrer">
                WhatsApp us
              </a>
            )}
            {SITE.email && (
              <a href={`mailto:${SITE.email}`} translate="no">
                {SITE.email}
              </a>
            )}
          </div>
          <div>
            <h4>Resources</h4>
            <Link href="/knowledge">Knowledge Centre</Link>
            <Link href="/checklists">Document checklists</Link>
            <Link href="/faq">Questions and answers</Link>
          </div>
        </div>
        <section className="foot-policies" aria-labelledby="foot-pol-h">
          <p className="foot-pol-kicker">Legal Core Solutions</p>
          <h4 id="foot-pol-h">Privacy &amp; Legal Information</h4>
          <ol>
            {POLICIES.map((p, i) => (
              <li key={p.href}>
                <Link href={p.href}>
                  <span className="n" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <b>{p.title}</b>
                  <span className="d">{p.text}</span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
        <div className="disclaimer">
          <span>© {new Date().getFullYear()} Legal Core Solutions. Serving Anantapur, Puttaparthi, Vijayawada, Visakhapatnam, Kurnool and Hyderabad.</span>
          <span>
            <Link href="/disclaimer">Legal disclaimer</Link>. In line with the Bar Council
            of India Rules, it does not advertise or solicit work for any advocate and does not publish advocates&apos; names, ratings or reviews. Legal advice and representation are given only by advocates, under their own professional rules. Information on
            this website is general and is not legal advice. No outcome is guaranteed.
          </span>
        </div>
        <p className="foot-word" aria-hidden="true" translate="no">
          Legal Core
        </p>
      </div>
    </footer>
  );
}
