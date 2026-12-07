import Link from "next/link";
import { ArticleCards, Band, BranchTiles, Fork, Steps } from "@/components/Blocks";
import { ClockIcon, FileIcon, GlobeIcon, ShieldIcon } from "@/components/Icons";
import InfoBanner from "@/components/InfoBanner";
import SiteSearch from "@/components/SiteSearch";
import { ARTICLES } from "@/lib/articles";
import { ACCOUNTS_ENABLED } from "@/lib/site";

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
            <b>9</b>
            <span>Clear steps, start to finish</span>
          </div>
          <div>
            <b>7</b>
            <span>Languages</span>
          </div>
        </div>
      </section>

      <section className="blk slim">
        <div className="wrap">
          <InfoBanner id="home-welcome" tone="help" title="New here?">
            Pick your language with the globe button at the top. Then search for what you need, or press Submit a request and describe your situation in your own words. Our team will guide you from there.
          </InfoBanner>
        </div>
      </section>

      <section className="blk">
        <div className="wrap">
          <div className="sec-head center">
            <span className="label">Who we serve</span>
            <h2>One platform for three kinds of legal work</h2>
          </div>
          <Fork />
        </div>
      </section>

      <section className="blk tint">
        <div className="wrap">
          <div className="sec-head">
            <span className="label">How Legal Core Solutions works</span>
            <h2>A managed service, not a marketplace</h2>
            <p className="muted">
              You do not browse or hire lawyers here. You tell us what you need; we understand the requirement, coordinate the right drafting professional or qualified
              advocate, manage the documents, and keep you informed until the work is complete.
            </p>
          </div>
          <div className="pillars">
            <div>
              <span className="p-ico">
                <FileIcon />
              </span>
              <h3>One request, one record</h3>
              <p>Every message, document and status change is kept against your request reference.</p>
            </div>
            <div>
              <span className="p-ico">
                <ShieldIcon />
              </span>
              <h3>Qualified advocates for advice</h3>
              <p>Legal opinions, advice and representation are provided only by appropriately qualified advocates.</p>
            </div>
            <div>
              <span className="p-ico">
                <ClockIcon />
              </span>
              <h3>Clear progress</h3>
              <p>See where your request stands at each step, from screening to delivery.</p>
            </div>
            <div>
              <span className="p-ico">
                <GlobeIcon size={26} />
              </span>
              <h3>In your language</h3>
              <p>Read the website in English, Telugu, Hindi, Urdu, Kannada, Tamil or Malayalam.</p>
            </div>
          </div>
          <div style={{ marginTop: 40 }}>
            <Steps short />
          </div>
          <p style={{ marginTop: 24 }}>
            <Link className="more" href="/how-it-works">
              See all nine steps →
            </Link>
          </p>
        </div>
      </section>

      <section className="blk">
        <div className="wrap">
          <div className="sec-head">
            <span className="label">Knowledge Centre</span>
            <h2>Understand the basics</h2>
          </div>
          <ArticleCards list={ARTICLES.slice(0, 3)} />
          <p style={{ marginTop: 22 }}>
            <Link className="more" href="/knowledge">
              All articles →
            </Link>
          </p>
        </div>
      </section>

      <section className="blk">
        <div className="wrap">
          <div className="sec-head">
            <span className="label">Our locations</span>
            <h2>Serving six cities from one platform</h2>
            <p className="muted">You never need to choose a branch. Our team allocates each request internally.</p>
          </div>
          <BranchTiles />
        </div>
      </section>
      <Band />
    </>
  );
}
