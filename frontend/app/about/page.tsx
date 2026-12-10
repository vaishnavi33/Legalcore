import Link from "next/link";
import { BranchTiles, Crumbs } from "@/components/Blocks";

export const metadata = { title: "About Us" };

export default function About() {
  return (
    <>
      <Crumbs items={[["About Us"]]} />
      <div className="wrap hero page-head">
        <span className="label">About Legal Core Solutions</span>
        <h1>A legal support and documentation agency.</h1>
        <p className="lead">
          Legal Core Solutions is a legal support and coordination agency operating in India. We help lawyers and advocates, individuals and businesses with the
          drafting, documentation and paperwork around their legal work.
        </p>
      </div>
      <section className="blk" style={{ paddingTop: 0 }}>
        <div className="wrap split">
          <div className="prose" style={{ maxWidth: "68ch" }}>
            <h2>What we do</h2>
            <p>
              Legal Core Solutions receives requests for legal support, understands what is needed, organises the drafting, research and documentation work, manages the
              documents, keeps track of progress and keeps you informed until the requested work is completed.
            </p>
            <h2>What we are not</h2>
            <p>
              Legal Core Solutions is not a law firm and does not practise law. It is not a directory or marketplace of lawyers, and not everyone who works here is an
              advocate. We do not give legal advice or opinions, and we do not arrange consultations. Legal advice, opinions and representation come only from an
              advocate, whom you are free to choose yourself. We do not promise or guarantee any outcome.
            </p>
            <h2>The Bar Council of India Rules</h2>
            <ul>
              <li>
                <b>Rule 36.</b> This website does not advertise or solicit work for any advocate. It does not publish advocates&apos; names, photos, profiles, ratings,
                reviews or case results, and it does not recommend or refer anyone to a particular advocate.
              </li>
              <li>
                <b>Rule 37.</b> No advocate&apos;s name or professional services are used to let Legal Core Solutions practise law. Any work sent in an advocate&apos;s
                name is that advocate&apos;s own work and responsibility.
              </li>
              <li>
                <b>Rule 39.</b> If an advocate already represents you in a case, our work supports that advocate. We never arrange for another advocate to take over or
                appear in that case without your advocate&apos;s consent.
              </li>
            </ul>
            <p>
              Read the full <Link href="/disclaimer">legal disclaimer</Link>.
            </p>
            <h2>How we protect your matter</h2>
            <ul>
              <li>Only staff assigned to your request can see its papers. Access to another branch&apos;s matters must be authorised and is recorded.</li>
              <li>Before a matter is assigned, staff carry out a conflict-of-interest check.</li>
              <li>Documents are stored privately and opened only through short-lived, permission-checked links.</li>
              <li>Internal notes are never shown to customers.</li>
            </ul>
          </div>
          <div style={{ display: "grid", gap: 20, alignContent: "start" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className="about-badge"
              src="/brand/logo-full.jpg"
              width={1536}
              height={1024}
              alt="Legal Core logo: the letters L and C formed by a pillar and an arc, around the scales of justice."
            />
            <div className="card">
              <span className="label">Start here</span>
              <h3>Have a legal requirement?</h3>
              <p className="muted">Submit a request online. You do not need an account.</p>
              <Link className="btn" href="/request">
                Submit a request
              </Link>
              <Link href="/how-it-works">How it works →</Link>
            </div>
          </div>
        </div>
      </section>
      <section className="blk">
        <div className="wrap">
          <div className="sec-head">
            <span className="label">Offices</span>
            <h2>Our locations</h2>
          </div>
          <BranchTiles />
        </div>
      </section>
    </>
  );
}
