"use client";

// Shows the website in the visitor's chosen language.
//
// English is written in the components as usual. When another language is chosen, every piece of text on the page
// that has a translation in lib/translations.ts is swapped in place (text, placeholders, labels and titles). React
// keeps working normally: when it changes a piece of text, the new text is translated again. Text people typed
// (request messages, names) never matches the dictionary, so it is left alone. Mark anything that must never be
// translated with translate="no".

import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { isRtl, type Lang, LANG_CODES, STORAGE_KEY, TR_ORDER } from "@/lib/i18n";
import { DICT } from "@/lib/translations";

interface Ctx {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (english: string) => string;
}

const I18nContext = createContext<Ctx>({ lang: "en", setLang: () => {}, t: (s) => s });

const ATTRS = ["placeholder", "aria-label", "title"] as const;
const SKIP = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEXTAREA", "CODE", "PRE"]);

function lookup(english: string, lang: Lang): string | null {
  if (lang === "en") return null;
  const i = TR_ORDER.indexOf(lang as Exclude<Lang, "en">);
  const hit = (k: string) => DICT[k]?.[i] || null;
  const direct = hit(english);
  if (direct) return direct;
  // "Lawyer services →", "Sign in ›" and "Full name *": translate the words, keep the mark.
  const m = english.match(/^(.*?)(\s*(?:→|›|\*|:|…))$/);
  if (m) {
    const base = hit(m[1]);
    if (base) return base + m[2];
  }
  return null;
}

export function translate(english: string, lang: Lang): string {
  return lookup(english.trim(), lang) ?? english;
}

// Original English for each text node and attribute we changed, so switching language (or back to English) works.
const origText = new WeakMap<Text, string>();
const shownText = new WeakMap<Text, string>();
const origAttr = new WeakMap<Element, Record<string, string>>();
const shownAttr = new WeakMap<Element, Record<string, string>>();

function skipped(el: Element | null): boolean {
  for (let e = el; e; e = e.parentElement) {
    if (SKIP.has(e.tagName) || e.getAttribute("translate") === "no" || (e as HTMLElement).isContentEditable) return true;
  }
  return false;
}

function doText(n: Text, lang: Lang) {
  const cur = n.nodeValue ?? "";
  if (shownText.get(n) !== cur) origText.set(n, cur); // new node, or React changed it
  const src = origText.get(n) ?? cur;
  const key = src.trim();
  let out = src;
  if (key && /[A-Za-z]/.test(key)) {
    const tr = lookup(key, lang);
    if (tr) out = src.replace(key, tr);
  }
  if (out !== cur) n.nodeValue = out;
  shownText.set(n, out);
}

function doAttrs(el: Element, lang: Lang) {
  const o = origAttr.get(el) ?? {};
  const s = shownAttr.get(el) ?? {};
  for (const a of ATTRS) {
    const cur = el.getAttribute(a);
    if (cur == null) continue;
    if (s[a] !== cur) o[a] = cur;
    const src = o[a] ?? cur;
    const out = lookup(src.trim(), lang) ?? src;
    if (out !== cur) el.setAttribute(a, out);
    s[a] = out;
  }
  origAttr.set(el, o);
  shownAttr.set(el, s);
}

function walk(root: Node, lang: Lang) {
  if (root.nodeType === Node.TEXT_NODE) {
    if (!skipped(root.parentElement)) doText(root as Text, lang);
    return;
  }
  if (root.nodeType !== Node.ELEMENT_NODE) return;
  const el = root as Element;
  if (skipped(el)) return;
  doAttrs(el, lang);
  const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {
    acceptNode: (n) =>
      n.nodeType === Node.ELEMENT_NODE && (SKIP.has((n as Element).tagName) || (n as Element).getAttribute("translate") === "no")
        ? NodeFilter.FILTER_REJECT
        : NodeFilter.FILTER_ACCEPT,
  });
  for (let n = tw.nextNode(); n; n = tw.nextNode()) {
    if (n.nodeType === Node.TEXT_NODE) doText(n as Text, lang);
    else doAttrs(n as Element, lang);
  }
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");
  const langRef = useRef<Lang>("en");
  const pathname = usePathname();

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY) as Lang | null;
    if (saved && LANG_CODES.includes(saved)) setLangState(saved);
  }, []);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try {
      localStorage.setItem(STORAGE_KEY, l);
    } catch {
      /* private mode */
    }
  }, []);

  // Apply the language to the whole page, and keep applying it as React adds or changes content.
  useEffect(() => {
    langRef.current = lang;
    const html = document.documentElement;
    html.lang = lang;
    html.dir = isRtl(lang) ? "rtl" : "ltr";
    html.dataset.lang = lang;
    walk(document.body, lang);
    const mo = new MutationObserver((list) => {
      const l = langRef.current;
      for (const m of list) {
        if (m.type === "characterData") walk(m.target, l);
        else if (m.type === "attributes") {
          if (m.target.nodeType === Node.ELEMENT_NODE && !skipped(m.target as Element)) doAttrs(m.target as Element, l);
        } else m.addedNodes.forEach((n) => walk(n, l));
      }
    });
    mo.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: [...ATTRS] });
    return () => mo.disconnect();
  }, [lang]);

  // New pages render fresh nodes; the observer covers them, and this catches anything rendered before it attached.
  useEffect(() => {
    const id = window.setTimeout(() => walk(document.body, langRef.current), 0);
    return () => window.clearTimeout(id);
  }, [pathname]);

  const t = useCallback((s: string) => translate(s, lang), [lang]);
  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export const useI18n = () => useContext(I18nContext);
