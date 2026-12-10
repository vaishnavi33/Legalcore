import Link from "next/link";
import FactCards from "@/components/FactCards";
import { BookIcon, BuildingIcon, ChecklistIcon, PersonIcon, QuestionIcon, RouteIcon, ScaleIcon } from "@/components/Icons";
import SiteSearch from "@/components/SiteSearch";
import { BRANCHES } from "@/lib/content";
import { ACCOUNTS_ENABLED, SITE, waHref } from "@/lib/site";

// Service names only, as a moving ribbon under the banner. Plain information: no claims, numbers or names of people.
const RIBBON = [
  "Case Drafting",
  "Legal Research",
  "Legal Documentation",
  "Agreement Drafting",
  "Legal Notice Assistance",
  "Document Review",
  "Property Documentation Assistance",
  "Contract Drafting Assistance",
  "Employment Documentation",
  "Case Preparation Assistance",
];

export default function Home() {
  return (
    <>
      <section className="masthead">
        <div className="aurora" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
        <div className="wrap masthead-in">
          <div className="mh-copy">
            <span className="eyebrow">Legal support &amp; coordination · Andhra Pradesh and Telangana</span>
            <h1>
              <span className="w" style={{ "--i": 0 } as React.CSSProperties}>
                Your legal work.
              </span>
              <br />
              <em className="w" style={{ "--i": 2 } as React.CSSProperties}>
                Simplified.
              </em>
            </h1>
            <p className="lead">Professional legal support, documentation and coordination for lawyers, individuals and businesses.</p>
            <div className="btns">
              <Link className="btn gold big" href="/request">
                Submit a request <span className="arr">→</span>
              </Link>
              <Link className="btn light big" href="/how-it-works">
                How it works
              </Link>
            </div>
            <ul className="mh-points">
              <li>No account needed</li>
              <li>Help in your language</li>
              {ACCOUNTS_ENABLED && <li>Track every step</li>}
            </ul>
          </div>
          <div className="mh-side">
            <div className="glass search-card">
              <span className="flabel">What do you need help with?</span>
              <SiteSearch big placeholder="Try: rent agreement, legal notice, cheque bounce" />
              <div className="quick-chips">
                <Link href="/individuals/agreement">Agreement drafting</Link>
                <Link href="/individuals/legal-notice">Legal notice</Link>
                <Link href="/individuals/property">Property papers</Link>
                <Link href="/lawyers/drafting">Case drafting</Link>
              </div>
              {ACCOUNTS_ENABLED ? (
                <div className="mh-track">
                  <span>Already sent a request?</span>
                  <Link href="/track-request">Track Request →</Link>
                </div>
              ) : (
                <div className="mh-track">
                  <span>Not sure what to gather?</span>
                  <Link href="/checklists">Document checklists →</Link>
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="ribbon" aria-label="Services">
          <div className="ribbon-track">
            {RIBBON.map((s) => (
              <span key={s}>{s}</span>
            ))}
            {RIBBON.map((s) => (
              <span key={`${s}-2`} aria-hidden="true">
                {s}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="blk">
        <div className="wrap">
          <div className="sec-head center">
            <span className="label">Start here</span>
            <h2>Who are you?</h2>
            <p className="muted">Pick the door that fits. Each one shows the forms and services made for you.</p>
          </div>
          <div className="doors">
            <Link className="door" href="/lawyers">
              <span className="door-ico">
                <ScaleIcon />
              </span>
              <h3>I&apos;m a lawyer</h3>
              <p>Drafts and research, ready for you to file.</p>
              <span className="door-peek" aria-hidden="true">
                <span>Case drafting</span>
                <span>Legal research</span>
                <span>Case preparation</span>
              </span>
              <span className="door-go">Explore →</span>
            </Link>
            <Link className="door alt" href="/individuals">
              <span className="door-ico">
                <PersonIcon />
              </span>
              <h3>I need legal help</h3>
              <p>Notices, agreements and property papers.</p>
              <span className="door-peek" aria-hidden="true">
                <span>Legal notice</span>
                <span>Agreements</span>
                <span>Property papers</span>
              </span>
              <span className="door-go">Explore →</span>
            </Link>
            <Link className="door biz" href="/businesses">
              <span className="door-ico">
                <BuildingIcon />
              </span>
              <h3>I run a business</h3>
              <p>Contracts and paperwork, handled.</p>
              <span className="door-peek" aria-hidden="true">
                <span>Contracts</span>
                <span>Employment papers</span>
                <span>Recovery notices</span>
              </span>
              <span className="door-go">Explore →</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="blk tint">
        <div className="wrap">
          <div className="sec-head center">
            <span className="label">How it works</span>
            <h2>Three steps. That&apos;s it.</h2>
          </div>
          <ol className="trio">
            <li>
              <span className="trio-n">1</span>
              <h3>Tell us</h3>
              <p>Describe it in your own words and language.</p>
            </li>
            <li>
              <span className="trio-n">2</span>
              <h3>We coordinate</h3>
              <p>Our team reviews it and organises the work.</p>
            </li>
            <li>
              <span className="trio-n">3</span>
              <h3>It&apos;s done</h3>
              <p>Follow the progress and receive your work.</p>
            </li>
          </ol>
          <p className="center-link">
            <Link className="more" href="/how-it-works">
              See the full journey →
            </Link>
          </p>
        </div>
      </section>

      <section className="blk">
        <div className="wrap">
          <div className="sec-head center">
            <span className="label">Free tools</span>
            <h2>
              Get ready <em>before</em> you start
            </h2>
            <p className="muted">Simple tools and plain-language guides. No sign-in needed.</p>
          </div>
          <div className="bento">
            {ACCOUNTS_ENABLED ? (
              <Link className="tool dark b-wide" href="/track-request">
                <span className="tool-ico">
                  <RouteIcon />
                </span>
                <h3>Track your request</h3>
                <p>Enter your reference number and see exactly where your work is, step by step.</p>
                <ul className="mini-track" aria-hidden="true">
                  <li className="ok">Request received</li>
                  <li className="ok">Information and document review</li>
                  <li className="now">Work in progress</li>
                  <li>Completion and delivery</li>
                </ul>
                <span className="more">Track Request →</span>
              </Link>
            ) : (
              <Link className="tool dark b-wide" href="/how-it-works">
                <span className="tool-ico">
                  <RouteIcon />
                </span>
                <h3>See every step</h3>
                <p>From your request to completed work, here is what happens and when.</p>
                <span className="more">See the full journey →</span>
              </Link>
            )}
            <Link className="tool b-tall" href="/checklists">
              <span className="tool-ico">
                <ChecklistIcon />
              </span>
              <h3>Document checklists</h3>
              <p>Tick off the papers you need for common matters. Your ticks stay on this device, and you can print the list.</p>
              <ul className="mini-check" aria-hidden="true">
                <li className="ok">Identity proof of both parties</li>
                <li className="ok">Property address and details</li>
                <li>Agreed rent and deposit</li>
                <li>Start date and duration</li>
              </ul>
              <span className="more">Open checklists →</span>
            </Link>
            <Link className="tool" href="/knowledge">
              <span className="tool-ico">
                <BookIcon />
              </span>
              <h3>Knowledge Centre</h3>
              <p>Plain-language guides to common legal topics.</p>
              <span className="more">Read guides →</span>
            </Link>
            <Link className="tool" href="/faq">
              <span className="tool-ico">
                <QuestionIcon />
              </span>
              <h3>Questions and answers</h3>
              <p>Accounts, tracking, privacy and what we do.</p>
              <span className="more">Read answers →</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="blk tint">
        <div className="wrap">
          <div className="sec-head center">
            <span className="label">Did you know?</span>
            <h2>Quick legal facts</h2>
            <p className="muted">Tap a card to reveal the answer.</p>
          </div>
          <FactCards />
        </div>
      </section>

      <section className="blk">
        <div className="wrap">
          <div className="cities spot">
            <div>
              <h2>Our offices</h2>
              <p>You never need to choose an office. Requests are allocated internally.</p>
            </div>
            <div className="city-pills">
              {BRANCHES.map((b) => (
                <Link key={b.slug} href={`/locations/${b.slug}`}>
                  {b.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="blk" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="finale">
            <div className="mh-glow" aria-hidden="true" />
            <h2>Something legal on your mind?</h2>
            <p>Tell us in your own words. We&apos;ll take it from there.</p>
            <div className="btns">
              <Link className="btn gold big" href="/request">
                Submit a request <span className="arr">→</span>
              </Link>
              {SITE.whatsapp && (
                <a className="btn light big" href={waHref(SITE.whatsapp)} target="_blank" rel="noopener noreferrer">
                  WhatsApp us
                </a>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
