"use client";

import { LANGS } from "@/lib/i18n";
import { useI18n } from "./I18nProvider";
import InfoBanner from "./InfoBanner";

/** On pages with detailed legal text that is not translated, tell readers of other languages that it stays in English. */
export default function EnglishOnlyNote() {
  const { lang } = useI18n();
  if (lang === "en") return null;
  const name = LANGS.find((l) => l.code === lang)?.native;
  return (
    <div className="wrap en-only">
      <InfoBanner tone="info" title="Detailed text in English">
        <span translate="no">{name}: </span>
        The menus and buttons are translated. The detailed legal text on this page is shown in English so that its meaning stays exact.
      </InfoBanner>
    </div>
  );
}
