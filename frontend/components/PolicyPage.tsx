import Link from "next/link";
import { Crumbs } from "@/components/Blocks";
import EnglishOnlyNote from "@/components/EnglishOnlyNote";
import { POLICIES } from "@/lib/policies";

/** Shared layout for the Privacy & Legal Information pages. The detailed text stays in English (see EnglishOnlyNote). */
export default function PolicyPage({ title, lead, updated = "12 December 2026", children }: { title: string; lead: string; updated?: string; children: React.ReactNode }) {
  return (
    <>
      <Crumbs items={[[title]]} />
      <EnglishOnlyNote />
      <article className="wrap article">
        <header className="page-head">
          <span className="label">Privacy &amp; Legal Information</span>
          <h1>{title}</h1>
          <p className="lead">{lead}</p>
          <p className="meta">
            Last updated {updated} · <span className="pending">Draft: to be reviewed by a qualified advocate</span>
          </p>
        </header>
        <div className="prose" style={{ maxWidth: "72ch" }}>
          {children}
          <h2>Related policies</h2>
          <ul>
            {POLICIES.filter((p) => p.title !== title).map((p) => (
              <li key={p.href}>
                <Link href={p.href}>{p.title}</Link>: {p.text}
              </li>
            ))}
          </ul>
        </div>
      </article>
    </>
  );
}

/** A fact the owner still has to fill in. Shown highlighted so it is not mistaken for a final statement. */
export function Fill({ children }: { children: React.ReactNode }) {
  return <span className="placeholder">[{children}]</span>;
}
