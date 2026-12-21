"use client";

import {
  useEffect,
  useSyncExternalStore,
  type AnchorHTMLAttributes,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import { PwaInstallButton, PwaRegister } from "./Pwa";
import { copy, fill, LANGS, type Lang } from "./i18n";
import { useLang, useMates, useTheme, writeLang, writeTheme } from "./client-state";

/**
 * Enlace interno con navegación completa para que el service worker pueda
 * servir cada ruta cacheada cuando no hay señal.
 */
export function ReloadLink({
  href,
  children,
  ...rest
}: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  return (
    <a href={href} {...rest}>
      {children}
    </a>
  );
}

export function ThemeToggle() {
  const lang = useLang();
  const theme = useTheme();
  const t = copy(lang);
  const nextTheme = theme === "dark" ? "light" : "dark";
  const label = t[theme === "dark" ? "theme.toLight" : "theme.toDark"];

  return (
    <button
      type="button"
      className="theme-toggle"
      aria-label={label}
      aria-pressed={theme === "dark"}
      title={label}
      onClick={() => writeTheme(nextTheme)}
    >
      <svg
        viewBox="0 0 24 24"
        width="18"
        height="18"
        aria-hidden="true"
        focusable="false"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {theme === "dark" ? (
          <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.65 17.65l1.42 1.42M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.65 6.35l1.42-1.42" />
          </>
        ) : (
          <path d="M21 12.8A8.5 8.5 0 1 1 11.2 3a6.6 6.6 0 0 0 9.8 9.8Z" />
        )}
      </svg>
    </button>
  );
}

type NavIconId = "home" | "mates" | "files" | "outings" | "profile";

const NAV_ITEMS: {
  href: string;
  key: "nav.home" | "nav.mates" | "nav.files" | "nav.outings" | "nav.profile";
  icon: NavIconId;
}[] = [
  { href: "/app", key: "nav.home", icon: "home" },
  { href: "/mates", key: "nav.mates", icon: "mates" },
  { href: "/archivos", key: "nav.files", icon: "files" },
  { href: "/salidas", key: "nav.outings", icon: "outings" },
  { href: "/perfil", key: "nav.profile", icon: "profile" },
];

function isActive(pathname: string | null, href: string): boolean {
  if (!pathname) return false;
  const path = pathname.replace(/\/+$/, "") || "/";
  if (href === "/") return path === "/";
  return path === href || path.startsWith(`${href}/`);
}

function NavIcon({ id }: { id: NavIconId }) {
  return (
    <svg className="nav-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {id === "home" ? (
        <>
          <path d="M3.5 10.5 12 3.5l8.5 7" />
          <path d="M5.5 9.5V20h13V9.5" />
          <path d="M10 20v-5.5h4V20" />
        </>
      ) : null}
      {id === "mates" ? (
        <>
          <ellipse cx="12" cy="10.5" rx="5.5" ry="2" />
          <path d="M6.5 10.5v4c0 3 2.5 5.5 5.5 5.5s5.5-2.5 5.5-5.5v-4" />
          <path d="M14 8.5 17.5 4l1.5 1" />
        </>
      ) : null}
      {id === "files" ? (
        <>
          <path d="M12 3.5v11.5" />
          <path d="m7.5 10.5 4.5 4.5 4.5-4.5" />
          <path d="M4.5 19.5h15" />
        </>
      ) : null}
      {id === "outings" ? (
        <>
          <rect x="3.5" y="7" width="17" height="13" rx="2.5" />
          <circle cx="12" cy="13.5" r="3.5" />
          <path d="M8.5 7 10 4.5h4L15.5 7" />
        </>
      ) : null}
      {id === "profile" ? (
        <>
          <circle cx="12" cy="8" r="3.5" />
          <path d="M4.5 20c.8-4 3.6-6 7.5-6s6.7 2 7.5 6" />
        </>
      ) : null}
    </svg>
  );
}

const SIDEBAR_KEY = "materuta_sidebar";
const SIDEBAR_EVENT = "materuta:sidebar";

function readSidebarCollapsed(): boolean {
  try {
    return window.localStorage.getItem(SIDEBAR_KEY) === "rail";
  } catch {
    return false;
  }
}

function serverSidebarCollapsed(): boolean {
  return false;
}

function subscribeSidebar(onChange: () => void): () => void {
  window.addEventListener(SIDEBAR_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(SIDEBAR_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** Menú lateral de escritorio, estilo Instagram: se colapsa a una barra de íconos. */
export function SideNav() {
  const lang = useLang();
  const t = copy(lang);
  const pathname = usePathname();
  const collapsed = useSyncExternalStore(
    subscribeSidebar,
    readSidebarCollapsed,
    serverSidebarCollapsed
  );

  useEffect(() => {
    document.documentElement.dataset.sidebar = collapsed ? "rail" : "wide";
  }, [collapsed]);

  const toggle = () => {
    try {
      window.localStorage.setItem(SIDEBAR_KEY, collapsed ? "wide" : "rail");
    } catch {
      /* almacenamiento no disponible */
    }
    window.dispatchEvent(new Event(SIDEBAR_EVENT));
  };

  return (
    <aside className="sidenav" aria-label={t["nav.sections"]}>
      <ReloadLink className="sidenav-brand" href="/app" aria-label="MateRuta">
        <span className="sidenav-brand-mark" aria-hidden="true">
          🧉
        </span>
        <span className="sidenav-brand-name">MateRuta</span>
      </ReloadLink>
      <nav className="sidenav-nav" aria-label={t["nav.sections"]}>
        {NAV_ITEMS.map((item) => (
          <ReloadLink
            key={item.href}
            className="sidenav-item"
            href={item.href}
            aria-current={isActive(pathname, item.href) ? "page" : undefined}
            title={t[item.key]}
          >
            <NavIcon id={item.icon} />
            <span className="sidenav-label">{t[item.key]}</span>
          </ReloadLink>
        ))}
      </nav>
      <button
        type="button"
        className="sidenav-toggle"
        onClick={toggle}
        aria-label={collapsed ? t["nav.expand"] : t["nav.collapse"]}
        title={collapsed ? t["nav.expand"] : t["nav.collapse"]}
      >
        <svg className="nav-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path d={collapsed ? "m9 5 7 7-7 7" : "m15 5-7 7 7 7"} />
        </svg>
        <span className="sidenav-label">{collapsed ? t["nav.expand"] : t["nav.collapse"]}</span>
      </button>
    </aside>
  );
}

export function Topbar({ onLangChange }: { onLangChange?: (next: Lang) => void }) {
  const lang = useLang();
  const mates = useMates();
  const t = copy(lang);

  const chooseLang = (next: Lang) => {
    if (onLangChange) onLangChange(next);
    else writeLang(next);
  };

  return (
    <header className="topbar">
      <ReloadLink className="brand" href="/app">
        MateRuta
      </ReloadLink>
      <div className="topbar-end">
        <PwaInstallButton label={t["install.label"]} ariaLabel={t["install.aria"]} />
        <div
          className="segmented segmented-small segmented-lang"
          role="group"
          aria-label={t["lang.label"]}
        >
          {LANGS.map((code) => (
            <button
              key={code}
              type="button"
              className="segment"
              aria-pressed={lang === code}
              onClick={() => chooseLang(code)}
            >
              {code === "es" ? "ES" : "EN"}
            </button>
          ))}
        </div>
        <span className="chip-mates" aria-label={fill(t["mates.chipAria"], { n: mates })}>
          <span aria-hidden="true">🧉</span>
          {mates}
        </span>
        <ReloadLink
          className="topbar-landing-link"
          href="/"
          aria-label={t["nav.landing"]}
          title={t["nav.landing"]}
        >
          <span aria-hidden="true">↖</span>
          <span className="topbar-landing-label">{t["nav.landing"]}</span>
        </ReloadLink>
        <ThemeToggle />
      </div>
    </header>
  );
}

/** Menú inferior: solo aparece en el celular o en la app instalada en pantalla chica. */
export function BottomNav() {
  const lang = useLang();
  const t = copy(lang);
  const pathname = usePathname();

  return (
    <nav className="bottom-nav" aria-label={t["nav.aria"]}>
      {NAV_ITEMS.map((item) => (
        <ReloadLink
          key={item.href}
          className="bottom-nav-item"
          href={item.href}
          aria-current={isActive(pathname, item.href) ? "page" : undefined}
        >
          <NavIcon id={item.icon} />
          <span>{t[item.key]}</span>
        </ReloadLink>
      ))}
    </nav>
  );
}

export function SiteFoot() {
  const lang = useLang();
  const t = copy(lang);
  return (
    <footer className="foot">
      <div className="foot-row">
        <span>
          <b>MateRuta</b> · {t["foot.version"]}
        </span>
        <span>{t["foot.sandbox"]}</span>
      </div>
      <div className="foot-row foot-meta">
        <span>{t["foot.author"]}</span>
        <ReloadLink href="/legal">{t["foot.legal"]}</ReloadLink>
      </div>
    </footer>
  );
}

/** Envoltura común: menú lateral en compu, menú inferior en celular. */
export function AppFrame({
  children,
  onLangChange,
}: {
  children: ReactNode;
  onLangChange?: (next: Lang) => void;
}) {
  return (
    <div className="app-shell">
      <PwaRegister />
      <SideNav />
      <div className="site-main">
        <div className="app">
          <Topbar onLangChange={onLangChange} />
          {children}
          <SiteFoot />
        </div>
      </div>
      <BottomNav />
    </div>
  );
}
