import type { Metadata, Viewport } from "next";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import DisclaimerGate from "@/components/DisclaimerGate";
import HelpWidget from "@/components/HelpWidget";
import { I18nProvider } from "@/components/I18nProvider";
import Motion from "@/components/Motion";
import { UserProvider } from "@/components/UserProvider";
import "./globals.css";

export const metadata: Metadata = {
  // Link previews (WhatsApp, social media) need the full site address to find the logo image.
  metadataBase: process.env.NEXT_PUBLIC_SITE_URL ? new URL(process.env.NEXT_PUBLIC_SITE_URL) : undefined,
  title: { default: "Legal Core Solutions · Your legal work, simplified", template: "%s · Legal Core Solutions" },
  description:
    "Legal Core Solutions is a legal support and coordination agency in India. Professional legal support, documentation and coordination for lawyers, individuals and businesses.",
  openGraph: { images: [{ url: "/brand/logo-full.jpg", width: 1536, height: 1024, alt: "Legal Core Solutions" }] },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0b1f3a" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=IBM+Plex+Mono:wght@400;500&family=Noto+Sans+Telugu:wght@400;600&family=Noto+Sans+Devanagari:wght@400;600&family=Noto+Naskh+Arabic:wght@400;600&family=Noto+Sans+Kannada:wght@400;600&family=Noto+Sans+Tamil:wght@400;600&family=Noto+Sans+Malayalam:wght@400;600&display=swap"
        />
      </head>
      <body>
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
