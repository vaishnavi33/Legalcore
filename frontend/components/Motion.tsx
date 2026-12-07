"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

// Gentle entrance animations: sections, cards and steps fade up as they scroll into view.
// Nothing is hidden unless this script runs (the "motion" class), and people who ask for reduced motion see no animation.
const TARGETS = "main section .sec-head, main .card, main .path, main .br, main .steps li, main .pillars > div, main .stat, main .desk, main .process li, main .band, main .callout, main .door, main .trio li, main .flip, main .cities, main .finale";

export default function Motion() {
  const pathname = usePathname();
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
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
        (el as HTMLElement).style.setProperty("--d", `${Math.min(i, 6) * 60}ms`);
        el.classList.add("rv");
        io.observe(el);
      });
    };
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.querySelector("main") || document.body, { childList: true, subtree: true });
    // Safety net: anything still hidden after a moment is shown anyway.
    const t = window.setTimeout(() => document.querySelectorAll(".rv:not(.in)").forEach((el) => el.getBoundingClientRect().top < window.innerHeight && el.classList.add("in")), 1200);
    return () => {
      io.disconnect();
      mo.disconnect();
      window.clearTimeout(t);
    };
  }, [pathname]);
  return null;
}
