// Head-office contact details shown on the Contact page. Leave a value empty to show a placeholder.
// Branch addresses and phone numbers are edited from the dashboard (Branch details), not here.
export const SITE = {
  phone: process.env.NEXT_PUBLIC_CONTACT_PHONE || "+91 96181 82224",
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "legalcoresolutions8@gmail.com",
  whatsapp: process.env.NEXT_PUBLIC_CONTACT_WHATSAPP || "+91 96181 82224",
  hours: process.env.NEXT_PUBLIC_CONTACT_HOURS || "",
  grievanceOfficer: process.env.NEXT_PUBLIC_GRIEVANCE_OFFICER || "",
  grievanceEmail: process.env.NEXT_PUBLIC_GRIEVANCE_EMAIL || "legalcoresolutions8@gmail.com",
};

// Customer accounts and request tracking (Sign In, Register, Track Request, the "Open/Track this request" links).
// Off while the site runs without a lasting database: accounts and request statuses would vanish on every restart.
// To turn them back on, set NEXT_PUBLIC_ENABLE_ACCOUNTS=true where the site is built (for example in Render's
// environment settings) and redeploy, or change the fallback below to true. No code was removed.
export const ACCOUNTS_ENABLED = process.env.NEXT_PUBLIC_ENABLE_ACCOUNTS === "true";

// Digits only, for tel: links.
export const telHref = (n: string) => `tel:${n.replace(/[^\d+]/g, "")}`;
// wa.me link for a WhatsApp chat (digits only, with country code).
export const waHref = (n: string) => `https://wa.me/${n.replace(/\D/g, "")}`;
