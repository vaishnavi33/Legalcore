// The public address of the website, without a trailing slash. Set NEXT_PUBLIC_SITE_URL where the site is built.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://legalcoresolutions.com").replace(/\/$/, "");
