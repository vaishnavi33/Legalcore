// Languages the website can be shown in. English is the source text; the others come from lib/translations.ts.
export const LANGS = [
  { code: "en", name: "English", native: "English" },
  { code: "te", name: "Telugu", native: "తెలుగు" },
  { code: "hi", name: "Hindi", native: "हिन्दी" },
  { code: "ur", name: "Urdu", native: "اردو", rtl: true },
  { code: "kn", name: "Kannada", native: "ಕನ್ನಡ" },
  { code: "ta", name: "Tamil", native: "தமிழ்" },
  { code: "ml", name: "Malayalam", native: "മലയാളം" },
] as const;

export type Lang = (typeof LANGS)[number]["code"];
export const LANG_CODES = LANGS.map((l) => l.code) as Lang[];
// Order of the translations in each dictionary entry.
export const TR_ORDER: Exclude<Lang, "en">[] = ["te", "hi", "ur", "kn", "ta", "ml"];
export const isRtl = (l: Lang) => l === "ur";
export const STORAGE_KEY = "lc_lang";
