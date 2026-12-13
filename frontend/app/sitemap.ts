import type { MetadataRoute } from "next";
import { ARTICLES } from "@/lib/articles";
import { BRANCHES, PUBLIC_SERVICES } from "@/lib/content";
import { AUD_BASE, FORM_PAGES } from "@/lib/forms";
import { SITE_URL } from "@/lib/siteUrl";

// Every public page, so search engines can find them all. Sign-in, dashboard and admin pages are left out on purpose.
export default function sitemap(): MetadataRoute.Sitemap {
  const pages: [string, number][] = [
    ["/", 1],
    ["/services", 0.9],
    ["/individuals", 0.9],
    ["/lawyers", 0.9],
    ["/businesses", 0.9],
    ["/how-it-works", 0.7],
    ["/about", 0.7],
    ["/contact", 0.8],
    ["/locations", 0.8],
    ["/knowledge", 0.7],
    ["/checklists", 0.7],
    ["/faq", 0.6],
    ["/request", 0.8],
    ["/disclaimer", 0.3],
    ["/privacy", 0.3],
    ["/terms", 0.3],
    ["/cookies", 0.2],
    ["/confidentiality", 0.2],
    ["/data-retention", 0.2],
    ["/grievance", 0.2],
  ];
  for (const s of PUBLIC_SERVICES) pages.push([`/services/${s.slug}`, 0.8]);
  for (const aud of Object.keys(AUD_BASE) as (keyof typeof AUD_BASE)[]) {
    for (const p of FORM_PAGES[aud]) pages.push([`${AUD_BASE[aud]}/${p.slug}`, 0.7]);
  }
  for (const b of BRANCHES) pages.push([`/locations/${b.slug}`, 0.7]);
  for (const a of ARTICLES) pages.push([`/knowledge/${a.slug}`, 0.6]);

  const seen = new Set<string>();
  return pages
    .filter(([path]) => !seen.has(path) && seen.add(path))
    .map(([path, priority]) => ({ url: `${SITE_URL}${path === "/" ? "" : path}`, changeFrequency: "weekly", priority }));
}
