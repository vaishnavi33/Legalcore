"use client";

import { useEffect, useRef, useState } from "react";
import { AutoIcon, MoonIcon, SlidersIcon, SunIcon } from "./Icons";

// Display settings for everyone: light or dark look, bigger text, and less movement.
// Saved in this browser only. The script in app/layout.tsx applies them before the page first paints.
type Theme = "light" | "auto" | "dark";
type Size = "m" | "l" | "xl";

const read = (k: string, d: string) => {
  try {
    return localStorage.getItem(k) || d;
  } catch {
    return d;
  }
};
const save = (k: string, v: string) => {
  try {
    localStorage.setItem(k, v);
  } catch {
    // private mode: the choice lasts for this visit only
  }
};

function applyTheme(t: Theme) {
  const dark = t === "dark" || (t === "auto" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
}

export default function DisplayPrefs() {
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState<Theme>("auto");
  const [size, setSize] = useState<Size>("m");
  const [still, setStill] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setTheme(read("lc_theme", "auto") as Theme);
    setSize(read("lc_size", "m") as Size);
    setStill(read("lc_still", "0") === "1");
    const onDoc = (e: MouseEvent) => box.current && !box.current.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  // In Auto, follow the device when it switches between light and dark.
  useEffect(() => {
    if (theme !== "auto") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const on = () => applyTheme("auto");
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [theme]);

  const pickTheme = (t: Theme) => {
    setTheme(t);
    save("lc_theme", t);
    applyTheme(t);
  };
  const pickSize = (s: Size) => {
    setSize(s);
    save("lc_size", s);
    if (s === "m") delete document.documentElement.dataset.size;
    else document.documentElement.dataset.size = s;
  };
  const toggleStill = () => {
    const v = !still;
    setStill(v);
    save("lc_still", v ? "1" : "0");
    document.documentElement.classList.toggle("still", v);
  };

  return (
    <div className="prefs" ref={box}>
      <button type="button" className="prefs-btn" aria-expanded={open} aria-label="Display settings" title="Display settings" onClick={() => setOpen((o) => !o)}>
        <SlidersIcon />
      </button>
      {open && (
        <div className="prefs-menu" role="dialog" aria-label="Display settings">
          <div className="prefs-group">
            <span className="flabel">Appearance</span>
            <div className="prefs-seg">
              <button type="button" aria-pressed={theme === "light"} onClick={() => pickTheme("light")}>
                <SunIcon />
                Light
              </button>
              <button type="button" aria-pressed={theme === "auto"} onClick={() => pickTheme("auto")}>
                <AutoIcon />
                Auto
              </button>
              <button type="button" aria-pressed={theme === "dark"} onClick={() => pickTheme("dark")}>
                <MoonIcon />
                Dark
              </button>
            </div>
          </div>
          <div className="prefs-group">
            <span className="flabel">Text size</span>
            <div className="prefs-seg">
              <button type="button" className="a1" aria-pressed={size === "m"} aria-label="Normal text" onClick={() => pickSize("m")}>
                A
              </button>
              <button type="button" className="a2" aria-pressed={size === "l"} aria-label="Large text" onClick={() => pickSize("l")}>
                A
              </button>
              <button type="button" className="a3" aria-pressed={size === "xl"} aria-label="Extra large text" onClick={() => pickSize("xl")}>
                A
              </button>
            </div>
          </div>
          <label className="check">
            <input type="checkbox" checked={still} onChange={toggleStill} />
            <span>Turn off animations</span>
          </label>
        </div>
      )}
    </div>
  );
}
