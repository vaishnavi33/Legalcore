"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { isAdmin, isManager, isStaff } from "@/lib/api";
import { ROLE_LABELS } from "@/lib/content";
import { MAIN_LINKS, MEGA, RESOURCES } from "@/lib/nav";
import { ACCOUNTS_ENABLED, PUBLIC_AUTH_LINKS_ENABLED } from "@/lib/site";
import DisplayPrefs from "./DisplayPrefs";
import { BookIcon, BuildingIcon, ChecklistIcon, Chevron, Logo, PersonIcon, QuestionIcon, ScaleIcon, SearchIcon, ShieldIcon } from "./Icons";
import LanguageSwitcher from "./LanguageSwitcher";
import SiteSearch from "./SiteSearch";
import { useUser } from "./UserProvider";

function Dropdown({
  id,
  title,
  open,
  onToggle,
  children,
  right,
  current,
  mega,
  res,
}: {
  id: string;
  title: React.ReactNode;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
  right?: boolean;
  current?: boolean;
  mega?: boolean;
  res?: boolean;
}) {
  return (
    <div className={`dd${open ? " open" : ""}${right ? " right" : ""}${current ? " cur" : ""}`}>
      <button type="button" aria-expanded={open} aria-controls={id} onClick={onToggle}>
        {title}
        <Chevron />
      </button>
      <div className={`panel${mega ? " mega" : ""}${res ? " res" : ""}`} id={id} hidden={!open}>
        {children}
      </div>
    </div>
  );
}

const ICONS = { lawyer: <ScaleIcon />, individual: <PersonIcon />, business: <BuildingIcon /> };
const RES_ICONS = { book: <BookIcon size={22} />, list: <ChecklistIcon size={22} />, faq: <QuestionIcon size={22} />, shield: <ShieldIcon /> };

export default function Header() {
  const [openDd, setOpenDd] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const nav = useRef<HTMLElement>(null);
  const { user, logout } = useUser();

  useEffect(() => {
    setOpenDd(null);
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (nav.current && !nav.current.contains(e.target as Node)) setOpenDd(null);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenDd(null);
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const toggle = (k: string) => setOpenDd((c) => (c === k ? null : k));
  const close = () => {
    setOpenDd(null);
    setMenuOpen(false);
  };

  const here = (h: string) => (h === "/" ? pathname === "/" : pathname === h || pathname.startsWith(`${h}/`));

  return (
    <header className="site">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <div className="wrap bar">
        <Link className="brand" href="/" aria-label="Legal Core Solutions home">
          <Logo />
          <span>
            <b>Legal Core Solutions</b>
            <small>Legal support &amp; coordination</small>
          </span>
        </Link>
        <div className="bar-tools mobile-bar">
          <DisplayPrefs />
          <LanguageSwitcher compact />
        </div>
        <button className="burger" aria-expanded={menuOpen} aria-controls="menu" onClick={() => setMenuOpen((m) => !m)}>
          <span className="burger-lines" aria-hidden="true" />
          <span className="burger-label">{menuOpen ? "Close" : "Menu"}</span>
        </button>
        <nav className={`menu${menuOpen ? " show" : ""}`} id="menu" aria-label="Main" ref={nav}>
          <div className="mobile-only" style={{ paddingBlock: 6 }} hidden={!menuOpen}>
            <SiteSearch onGo={close} />
          </div>
          <Dropdown id="dd-services" title="Services" mega open={openDd === "services"} onToggle={() => toggle("services")} current={["/services", "/lawyers", "/individuals", "/businesses", "/locations"].some(here)}>
            <div className="mega-cols">
              {MEGA.map((g) => (
                <div className="mega-col" key={g.href}>
                  <Link className="mega-head" href={g.href} onClick={close}>
                    <span className="mega-ico">{ICONS[g.icon]}</span>
                    <span>
                      <b>{g.title}</b>
                      <small>{g.hint}</small>
                    </span>
                  </Link>
                  {g.items.map(([t, h]) => (
                    <Link key={h} href={h} onClick={close}>
                      {t}
                    </Link>
                  ))}
                </div>
              ))}
            </div>
            <div className="mega-foot">
              <Link href="/services" onClick={close}>
                All services →
              </Link>
              <Link href="/locations" onClick={close}>
                Our Locations →
              </Link>
              {ACCOUNTS_ENABLED && (
                <Link href="/track-request" onClick={close}>
                  Track Request →
                </Link>
              )}
            </div>
          </Dropdown>
          <Dropdown id="dd-res" title="Resources" res open={openDd === "res"} onToggle={() => toggle("res")} current={["/knowledge", "/faq", "/checklists", "/disclaimer"].some(here)}>
            {RESOURCES.map((r) => (
              <Link key={r.href} className="res-item" href={r.href} onClick={close}>
                {RES_ICONS[r.icon]}
                <span>
                  <b>{r.title}</b>
                  <small>{r.hint}</small>
                </span>
              </Link>
            ))}
          </Dropdown>
          {MAIN_LINKS.map(([t, h]) => (
            <Link key={h} href={h} onClick={close} aria-current={here(h) ? "page" : undefined}>
              {t}
            </Link>
          ))}
          <Link className="mobile-only-link" href="/feedback" onClick={close}>
            Feedback
          </Link>
          <Link className="search-link" href="/search" aria-label="Search">
            <SearchIcon />
          </Link>
          <span className="prefs-desk">
            <DisplayPrefs />
          </span>
          <span className="lang-desk">
            <LanguageSwitcher compact />
          </span>
          {user ? (
            <Dropdown
              id="dd-user"
              right
              open={openDd === "user"}
              onToggle={() => toggle("user")}
              title={
                <>
                  <span className="avatar" aria-hidden="true">
                    {user.name.trim().charAt(0).toUpperCase()}
                  </span>
                  <span>{user.name.split(" ")[0]}</span>
                </>
              }
            >
              <div className="who">
                <b>{user.name}</b>
                <span className="note">{user.roles.map((r) => ROLE_LABELS[r] || r).join(" · ")}</span>
              </div>
              <Link href="/dashboard" onClick={close}>
                My dashboard
              </Link>
              <Link href="/account" onClick={close}>
                My account
              </Link>
              <Link href="/dashboard?tab=mine" onClick={close}>
                My requests
              </Link>
              <Link href="/dashboard?tab=notifications" onClick={close}>
                Notifications
              </Link>
              {isStaff(user) && (
                <Link href="/dashboard?tab=work" onClick={close}>
                  Work queue
                </Link>
              )}
              {isManager(user) && (
                <Link href="/admin" onClick={close}>
                  Reports
                </Link>
              )}
              {isAdmin(user) && (
                <Link href="/admin/advocates" onClick={close}>
                  Advocate verification
                </Link>
              )}
              <button
                type="button"
                className="all"
                onClick={async () => {
                  close();
                  await logout("/");
                }}
              >
                Sign out
              </button>
            </Dropdown>
          ) : ACCOUNTS_ENABLED && PUBLIC_AUTH_LINKS_ENABLED ? (
            <span className="auth-btns">
              <Link className="signin" href={`/login${pathname && !["/", "/login", "/register", "/forgot-password"].includes(pathname) ? `?next=${encodeURIComponent(pathname)}` : ""}`}>
                Sign In
              </Link>
              <Link className="register mobile-only-link" href="/register">
                Register
              </Link>
            </span>
          ) : null}
          <Link className="btn gold nav-cta" href="/request" onClick={close}>
            Submit a request
          </Link>
        </nav>
      </div>
    </header>
  );
}
