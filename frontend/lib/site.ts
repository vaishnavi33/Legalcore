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

// Digits only, for tel: links.
export const telHref = (n: string) => `tel:${n.replace(/[^\d+]/g, "")}`;
// wa.me link for a WhatsApp chat (digits only, with country code).
export const waHref = (n: string) => `https://wa.me/${n.replace(/\D/g, "")}`;
