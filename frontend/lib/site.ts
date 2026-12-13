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

// Customer accounts and request tracking (Sign In, Register, Track Request, My account, request history).
// Off for now (owner's decision, 2026-12-13): no sign-up, sign-in or Track Request on the public site.
// After a request is sent, the customer sees the head office phone and WhatsApp instead of a tracking link.
// Staff still sign in at /login. To show them, set NEXT_PUBLIC_ENABLE_ACCOUNTS=true where the site is built and redeploy.
export const ACCOUNTS_ENABLED = process.env.NEXT_PUBLIC_ENABLE_ACCOUNTS === "true";

// Keep public login and registration links hidden until the client portal is ready.
export const PUBLIC_AUTH_LINKS_ENABLED = false;

// Sign In and Create account buttons and links everywhere on the site (header, footer, forms, search, FAQ wording).
// Hidden for now (2026-12-11). Guest tracking still works, and staff can still open /login directly.
// To show them again, set PUBLIC_AUTH_LINKS_ENABLED to true above, or NEXT_PUBLIC_SHOW_SIGNIN=true where the site is built.
export const SIGNIN_ENABLED = ACCOUNTS_ENABLED && (PUBLIC_AUTH_LINKS_ENABLED || process.env.NEXT_PUBLIC_SHOW_SIGNIN === "true");

// Digits only, for tel: links.
export const telHref = (n: string) => `tel:${n.replace(/[^\d+]/g, "")}`;
// wa.me link for a WhatsApp chat (digits only, with country code).
export const waHref = (n: string) => `https://wa.me/${n.replace(/\D/g, "")}`;
