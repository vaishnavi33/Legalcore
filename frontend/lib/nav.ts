import { BRANCHES } from "./content";
import { AUD_BASE, FORM_PAGES } from "./forms";
import { ACCOUNTS_ENABLED } from "./site";

type Item = [string, string];
export interface NavGroup {
  title: string;
  items: Item[];
  all: Item;
}

const pick = (aud: "lawyer" | "individual" | "business", slugs: string[]): Item[] =>
  slugs.map((s) => {
    const p = FORM_PAGES[aud].find((x) => x.slug === s)!;
    return [p.title, `${AUD_BASE[aud]}/${p.slug}`];
  });

const TRACK: Item[] = ACCOUNTS_ENABLED ? [["Track Request", "/track-request"]] : [];

// Purpose-based menus, in the order the business asked for.
export const NAV: NavGroup[] = [
  {
    title: "Legal Services",
    items: [
      ["Case Drafting", "/services/case-drafting"],
      ["Legal Research", "/services/legal-research"],
      ["Legal Documentation", "/services/legal-documentation"],
      ["Agreement Drafting", "/services/agreement-drafting"],
      ["Legal Notices", "/services/legal-notices"],
      ["Document Assistance", "/services/document-assistance"],
      ["Advocate Consultation", "/services/advocate-consultation"],
      ["Other Services", "/services/other"],
    ],
    all: ["All services", "/services"],
  },
  {
    title: "For Lawyers",
    items: [...pick("lawyer", ["drafting", "research", "documents", "case-preparation", "document-review"]), ...TRACK],
    all: ["Lawyer services", "/lawyers"],
  },
  {
    title: "For Individuals",
    items: [...pick("individual", ["request", "legal-opinion", "legal-notice", "agreement", "property", "document-review", "consultation"]), ...TRACK],
    all: ["Help for individuals", "/individuals"],
  },
  {
    title: "For Businesses",
    items: pick("business", ["agreements", "contracts", "documentation", "employment", "support", "legal-notice", "other"]),
    all: ["Business services", "/businesses"],
  },
  { title: "Our Locations", items: BRANCHES.map((b) => [b.name, `/locations/${b.slug}`]), all: ["All locations", "/locations"] },
];

// Plain links, shown in the top bar on wide screens and inside the menu on small screens.
export const UTILITY: Item[] = [
  ["Home", "/"],
  ["About Us", "/about"],
  ["How It Works", "/how-it-works"],
  ["Knowledge Centre", "/knowledge"],
  ["Contact Us", "/contact"],
];

// The simpler header (hanish_UI): one "Services" menu grouped by who it is for, then a few plain links.
export interface MegaGroup {
  title: string;
  hint: string;
  href: string;
  icon: "lawyer" | "individual" | "business";
  items: Item[];
}
export const MEGA: MegaGroup[] = [
  { title: "For Lawyers", hint: "Drafting and research support", href: "/lawyers", icon: "lawyer", items: pick("lawyer", ["drafting", "research", "documents", "case-preparation"]) },
  { title: "For Individuals", hint: "Notices, agreements and papers", href: "/individuals", icon: "individual", items: pick("individual", ["legal-opinion", "legal-notice", "agreement", "property"]) },
  { title: "For Businesses", hint: "Contracts and documentation", href: "/businesses", icon: "business", items: pick("business", ["agreements", "contracts", "employment", "support"]) },
];
export const MAIN_LINKS: Item[] = [
  ["How It Works", "/how-it-works"],
  ["About Us", "/about"],
  ["Contact Us", "/contact"],
];

// Free, general information (no advertising): the Resources menu.
export const RESOURCES: { title: string; hint: string; href: string; icon: "book" | "list" | "faq" | "shield" }[] = [
  { title: "Knowledge Centre", hint: "Plain-language guides to common legal topics", href: "/knowledge", icon: "book" },
  { title: "Document checklists", hint: "What papers to gather before you start", href: "/checklists", icon: "list" },
  { title: "Questions and answers", hint: "How requests, tracking and privacy work", href: "/faq", icon: "faq" },
  { title: "Legal disclaimer", hint: "What we are, and what we are not", href: "/disclaimer", icon: "shield" },
];
