import Link from "next/link";
import FactCards from "@/components/FactCards";
import { BuildingIcon, PersonIcon, ScaleIcon } from "@/components/Icons";
import SiteSearch from "@/components/SiteSearch";
import { BRANCHES } from "@/lib/content";
import { ACCOUNTS_ENABLED, SITE, waHref } from "@/lib/site";

export default function Home() {
  return (
    <>
      <section className="masthead">
        <div className="mh-glow" aria-hidden="true" />
        <div className="wrap masthead-in">
          <div className="mh-copy">
            <span className="eyebrow">Legal support &amp; coordination · Andhra Pradesh and Telangana</span>
            <h1>
              Your legal work.
              <br />
              <em>Simplified.</em>
            </h1>
            <p className="lead">Professional legal support, documentation and coordination for lawyers, individuals and businesses.</p>
            <div className="btns">
              <Link className="btn gold big" href="/request">
                Submit a request
              </Link>
              <Link className="btn light big" href="/how-it-works">
                How it works
              </Link>
            </div>
            <ul className="mh-points">
              <li>No account needed</li>
              <li>Qualified advocates for advice</li>
              <li>7 languages</li>
            </ul>
          </div>
          <div className="mh-side">
            <div className="search-card">
              <span className="flabel">What do you need help with?</span>
              <SiteSearch big placeholder="Try: legal opinion, rent agreement, cheque bounce" />
              <div className="quick-chips">
                <Link href="/individuals/legal-opinion">Legal opinion</Link>
                <Link href="/individuals/agreement">Agreement drafting</Link>
                <Link href="/individuals/legal-notice">Legal notice</Link>
                <Link href="/lawyers/drafting">Case drafting</Link>
              </div>
              {ACCOUNTS_ENABLED && (
                <p className="note mh-links">
                  <span>Already sent a request?</span>
                  <Link href="/track-request">Track Request</Link>
                  <Link href="/login">Sign in to see your history</Link>
                </p>
              )}
            </div>
          </div>
        </div>
        <div className="wrap stat-strip">
          <div>
            <b>6</b>
            <span>Cities served</span>
          </div>
          <div>
            <b>15+</b>
            <span>Legal services</span>
          </div>
          <div>
            <b>3</b>
            <span>Simple steps</span>
          </div>
          <div>
            <b>7</b>
            <span>Languages</span>
          </div>
        </div>
      </section>

      <section className="blk home-doors">
        <div className="wrap">
          <div className="sec-head center">
            <span className="label">Start here</span>
            <h2>Who are you?</h2>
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
              <p>Clear answers from qualified advocates.</p>
              <span className="door-peek" aria-hidden="true">
                <span>Legal opinion</span>
                <span>Legal notice</span>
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
              <p>We bring in the right professional.</p>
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
            <span className="label">Did you know?</span>
            <h2>Quick legal facts</h2>
            <p className="muted">Tap a card to reveal the answer.</p>
          </div>
          <FactCards />
          <p className="center-link">
            <Link className="more" href="/knowledge">
              Explore the Knowledge Centre →
            </Link>
          </p>
        </div>
      </section>

      <section className="blk slim-b">
        <div className="wrap">
          <div className="cities">
            <div>
              <h2>Six cities. One team.</h2>
              <p>You never need to choose a branch. We route your request for you.</p>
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

      <section className="blk">
        <div className="wrap">
          <div className="finale">
            <div className="mh-glow" aria-hidden="true" />
            <h2>Something legal on your mind?</h2>
            <p>Tell us in your own words. We&apos;ll take it from there.</p>
            <div className="btns">
              <Link className="btn gold big" href="/request">
                Submit a request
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
