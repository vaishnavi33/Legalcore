import Link from "next/link";
import { Crumbs } from "@/components/Blocks";
import { servicesFor } from "@/lib/content";

export const metadata = { title: "About Us" };

const GROUPS = [
  { aud: "individual" as const, title: "For individuals and families", path: "/individuals" },
  { aud: "business" as const, title: "For businesses", path: "/businesses" },
  { aud: "lawyer" as const, title: "For lawyers and advocates", path: "/lawyers" },
];

export default function About() {
  return (
    <>
      <Crumbs items={[["About Us"]]} />
      <div className="wrap hero page-head">
        <span className="label">About Legal Core Solutions</span>
        <h1>We help with the paperwork of legal work.</h1>
        <p className="lead">
          Legal Core Solutions prepares legal documents, drafts and notices, organises papers and keeps you updated until the work is done. Here is exactly what we
          do.
        </p>
      </div>
      <section className="blk" style={{ paddingTop: 0 }}>
        <div className="wrap about-svc">
          {GROUPS.map((g) => (
            <div className="card" key={g.aud}>
              <h2>{g.title}</h2>
              <ul className="about-list">
                {servicesFor(g.aud)
                  .filter((s) => s.slug !== "other")
                  .map((s) => (
                    <li key={s.slug}>
                      <Link href={`/services/${s.slug}`}>
                        <b>{s.name}</b>
                      </Link>
                      <span className="muted">{s.short}</span>
                    </li>
                  ))}
              </ul>
              <Link href={g.path}>See all →</Link>
            </div>
          ))}
        </div>
      </section>
      <section className="blk" style={{ paddingTop: 0 }}>
        <div className="wrap prose" style={{ maxWidth: "68ch" }}>
          <h2>Good to know</h2>
          <ul>
            <li>We are not a law firm, and we do not give legal advice. Advice and court work come only from an advocate of your choice.</li>
            <li>You can write to us in your own language, and you do not need an account to send a request.</li>
          </ul>
          <p>
            <Link className="btn" href="/request">
              Submit a request
            </Link>{" "}
            <Link className="btn ghost" href="/disclaimer">
              Legal disclaimer
            </Link>
          </p>
        </div>
      </section>
    </>
  );
}
