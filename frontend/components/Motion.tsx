"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

// Calm motion for the whole site:
// - sections, cards and steps fade up as they scroll into view (nothing is hidden unless this script runs);
// - a soft light follows the pointer across cards and the home banner;
// - the header gains a shadow once the page scrolls.
// Nothing moves for people who ask their device for reduced motion, or who turn animations off in Display settings.
const TARGETS =
  "main section .sec-head, main .card, main .path, main .br, main .steps li, main .pillars > div, main .stat, main .desk, main .process li, main .band, main .callout, main .door, main .trio li, main .flip, main .cities, main .finale, main .tool, main .qa, main .disc-item, main .cl-card";
const SPOT = ".card, .door, .tool, .spot, .masthead";

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("still");

export default function Motion() {
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => document.documentElement.classList.toggle("scrolled", window.scrollY > 8);
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || calm()) return;
      const el = (e.target as Element | null)?.closest?.(SPOT) as HTMLElement | null;
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - r.left}px`);
      el.style.setProperty("--my", `${e.clientY - r.top}px`);
      // a gentle tilt on the home search card
      const card = el.classList.contains("masthead") ? (el.querySelector(".search-card") as HTMLElement | null) : null;
      if (card) {
        const c = card.getBoundingClientRect();
        const x = (e.clientX - (c.left + c.width / 2)) / window.innerWidth;
        const y = (e.clientY - (c.top + c.height / 2)) / window.innerHeight;
        card.style.setProperty("--ry", `${(x * 6).toFixed(2)}deg`);
        card.style.setProperty("--rx", `${(-y * 6).toFixed(2)}deg`);
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("pointermove", onMove);
    };
  }, []);

  useEffect(() => {
    if (calm() || !("IntersectionObserver" in window)) return;
    document.documentElement.classList.add("motion");
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.06 },
    );
    const seen = new WeakSet<Element>();
    const scan = () => {
      const groups = new Map<Element | null, number>();
      document.querySelectorAll(TARGETS).forEach((el) => {
        if (seen.has(el)) return;
        seen.add(el);
        const i = groups.get(el.parentElement) ?? 0;
        groups.set(el.parentElement, i + 1);
        (el as HTMLElement).style.setProperty("--d", `${Math.min(i, 6) * 70}ms`);
        el.classList.add("rv");
        io.observe(el);
      });
    };
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.querySelector("main") || document.body, { childList: true, subtree: true });
    // Safety net: anything on screen that is still hidden after a moment is shown anyway.
    const t = window.setTimeout(() => document.querySelectorAll(".rv:not(.in)").forEach((el) => el.getBoundingClientRect().top < window.innerHeight && el.classList.add("in")), 1200);
    return () => {
      io.disconnect();
      mo.disconnect();
      window.clearTimeout(t);
    };
  }, [pathname]);
  return null;
}
