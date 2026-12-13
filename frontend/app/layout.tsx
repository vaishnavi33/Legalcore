import type { Metadata, Viewport } from "next";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import DisclaimerGate from "@/components/DisclaimerGate";
import HelpWidget from "@/components/HelpWidget";
import { I18nProvider } from "@/components/I18nProvider";
import Motion from "@/components/Motion";
import { UserProvider } from "@/components/UserProvider";
import { SITE } from "@/lib/site";
import { SITE_URL } from "@/lib/siteUrl";
import "./globals.css";

const THEME_SCRIPT = `try{var d=document.documentElement,t=localStorage.getItem("lc_theme")||"auto",z=localStorage.getItem("lc_size");d.dataset.theme=t==="auto"?(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"):t;if(z)d.dataset.size=z;if(localStorage.getItem("lc_still")==="1")d.classList.add("still")}catch(e){}`;

export const metadata: Metadata = {
  // Link previews (WhatsApp, social media) need the full site address to find the logo image.
  metadataBase: new URL(SITE_URL),
  // What Google shows as the blue link and the text under it. Kept factual (no taglines) for the Bar Council rules.
  title: { default: "Legal Core Solutions · Law Office in Anantapur, Andhra Pradesh", template: "%s · Legal Core Solutions" },
  description:
    "Legal Core Solutions, law office at Municipal/Revenue Colony, Anantapur, Andhra Pradesh. Civil, criminal, corporate, family, intellectual property and trademark, and tax matters.",
  // Each page points Google at its own address on the main domain, so www and the .in domain don't count as copies.
  alternates: { canonical: "./" },
  openGraph: { images: [{ url: "/brand/logo-full.jpg", width: 1536, height: 1024, alt: "Legal Core Solutions" }] },
};

const ORG_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "LegalService",
  name: "Legal Core Solutions",
  url: SITE_URL,
  logo: `${SITE_URL}/brand/logo-full.jpg`,
  image: `${SITE_URL}/brand/logo-full.jpg`,
  telephone: SITE.phone.replace(/\s/g, ""),
  email: SITE.email,
  address: {
    "@type": "PostalAddress",
    streetAddress: "Door No. 13-638, Municipal/Revenue Colony, Ward 13",
    addressLocality: "Anantapur",
    addressRegion: "Andhra Pradesh",
    postalCode: "515001",
    addressCountry: "IN",
  },
  areaServed: "IN",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0a0e24" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <head>
        {/* Applies the saved theme (light, dark or auto) and text size before the first paint, so the page never flashes. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Manrope:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500&family=Noto+Sans+Telugu:wght@400;600&family=Noto+Sans+Devanagari:wght@400;600&family=Noto+Naskh+Arabic:wght@400;600&family=Noto+Sans+Kannada:wght@400;600&family=Noto+Sans+Tamil:wght@400;600&family=Noto+Sans+Malayalam:wght@400;600&display=swap"
        />
      </head>
      <body>
        {/* Facts about the office for search engines (name, address, phone). Shown to no one on the page. */}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ORG_JSON_LD) }} />
        <I18nProvider>
          <UserProvider>
            <Header />
            <main id="main">{children}</main>
            <Footer />
            <HelpWidget />
            <Motion />
            <DisclaimerGate />
          </UserProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
