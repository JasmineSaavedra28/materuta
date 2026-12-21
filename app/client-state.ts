"use client";

import { useEffect, useMemo, useSyncExternalStore } from "react";
import sampleData from "./sample-data.json";
import { copy, fill, isLang, LANG_KEY, type Copy, type Lang } from "./i18n";

export type Point = [number, number];

export type Sample = {
  slug: string;
  line: string;
  title: string;
  titleEn?: string;
  place: string;
  placeEn?: string;
  km: number;
  gain: number | null;
  minutes: string;
  track: Point[];
  waterReferences?: { name: string; lat: number; lon: number }[];
};

export const SAMPLES = sampleData as Sample[];

export type Mode = "colectivo" | "bici" | "pie" | "auto";

export const MODES: { id: Mode }[] = [
  { id: "colectivo" },
  { id: "bici" },
  { id: "pie" },
  { id: "auto" },
];

export type Stats = {
  distanceKm: number;
  elevationGainM: number | null;
  walkingTime: string;
  co2AvoidedKg: number;
  points: number;
};

export type WaterPoint = {
  name: string;
  lat: number;
  lon: number;
  routeKm: number;
  distanceFromRouteKm: number;
  fromPreviousKm: number;
  simulated?: boolean;
};

export type NearbyWiki = {
  title: string;
  extract: string;
  url: string;
  distanceKm: number;
};

export type Analysis = {
  name: string;
  transport: string;
  mode: Mode;
  line: string | null;
  mapUrl: string;
  stats: Stats;
  kitHtml: string;
  profile: Point[];
  track: Point[];
  waterPoints: WaterPoint[];
  nearbyWiki: NearbyWiki | null;
  gpx: string;
  qrSvg: string;
  sampleSlug?: string | null;
};

export type Source = {
  gpx: string;
  name: string;
  nameEn?: string;
  line: string | null;
  sampleSlug?: string;
};

export type NoticeKey = "kit" | "kitMaps" | "kitOpen" | "kitBlocked" | "gpx";

export const MATES_KEY = "materuta_mates";
const MATES_EVENT = "materuta:mates";
export const REWARD_AT = 100;

export function readMates(): number {
  try {
    const raw = window.localStorage.getItem(MATES_KEY);
    return raw ? Math.max(0, Number.parseInt(raw, 10) || 0) : 0;
  } catch {
    return 0;
  }
}

export function addMates(amount: number): void {
  try {
    window.localStorage.setItem(MATES_KEY, String(readMates() + amount));
    window.dispatchEvent(new Event(MATES_EVENT));
  } catch {
    /* almacenamiento no disponible */
  }
}

function subscribeMates(onChange: () => void): () => void {
  window.addEventListener(MATES_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(MATES_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function serverMates(): number {
  return 0;
}

export function useMates(): number {
  return useSyncExternalStore(subscribeMates, readMates, serverMates);
}

const LANG_EVENT = "materuta:lang";
const THEME_KEY = "materuta_theme";
const THEME_EVENT = "materuta:theme";

export type Theme = "light" | "dark";

function readTheme(): Theme {
  try {
    return window.localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}

function subscribeTheme(onChange: () => void): () => void {
  window.addEventListener(THEME_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(THEME_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function writeTheme(next: Theme): void {
  try {
    window.localStorage.setItem(THEME_KEY, next);
  } catch {
    /* almacenamiento no disponible */
  }
  window.dispatchEvent(new Event(THEME_EVENT));
}

export function useTheme(): Theme {
  const theme = useSyncExternalStore(subscribeTheme, readTheme, (): Theme => "light");
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  return theme;
}

export function readLang(): Lang {
  try {
    const saved = window.localStorage.getItem(LANG_KEY);
    if (isLang(saved)) return saved;
    if ((navigator.language || "").toLowerCase().startsWith("en")) return "en";
  } catch {
    /* almacenamiento no disponible */
  }
  return "es";
}

function subscribeLang(onChange: () => void): () => void {
  window.addEventListener(LANG_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(LANG_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function serverLang(): Lang {
  return "es";
}

export function writeLang(next: Lang): void {
  try {
    window.localStorage.setItem(LANG_KEY, next);
  } catch {
    /* almacenamiento no disponible */
  }
  window.dispatchEvent(new Event(LANG_EVENT));
}

export function useLang(): Lang {
  const lang = useSyncExternalStore(subscribeLang, readLang, serverLang);
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  return lang;
}

export function slugify(value: string): string {
  const slug = value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  return slug || "ruta";
}

export function modeText(t: Copy, mode: Mode): string {
  return t[`modeText.${mode}`];
}

export function accessText(t: Copy, mode: Mode, line: string | null): string {
  if (mode === "colectivo") {
    return line ? fill(t["result.busLine"], { line }) : t["modeText.colectivo"];
  }
  return modeText(t, mode);
}

export function routeDisplayName(analysis: Analysis, lang: Lang): string {
  if (analysis.sampleSlug) {
    const sample = SAMPLES.find((item) => item.slug === analysis.sampleSlug);
    if (sample) return lang === "en" && sample.titleEn ? sample.titleEn : sample.title;
  }
  return analysis.name;
}

const ROUTE_KEY = "materuta_route";
const ROUTE_EVENT = "materuta:route";
let memoryRoute: string | null = null;
let memoryRouteActive = false;

function routeRaw(): string {
  if (memoryRouteActive && memoryRoute !== null) return memoryRoute;
  try {
    return window.localStorage.getItem(ROUTE_KEY) ?? "";
  } catch {
    return memoryRoute ?? "";
  }
}

function parseStoredRoute(raw: string): Analysis | null {
  if (!raw) return null;
  try {
    const data = JSON.parse(raw) as Partial<Analysis> | null;
    if (!data || typeof data !== "object") return null;
    if (
      typeof data.name !== "string" ||
      typeof data.kitHtml !== "string" ||
      typeof data.gpx !== "string" ||
      typeof data.mapUrl !== "string" ||
      !data.stats ||
      typeof data.stats.distanceKm !== "number" ||
      (typeof data.stats.elevationGainM !== "number" && data.stats.elevationGainM !== null) ||
      typeof data.stats.walkingTime !== "string" ||
      typeof data.stats.co2AvoidedKg !== "number" ||
      !Array.isArray(data.profile) ||
      !Array.isArray(data.track)
    ) {
      return null;
    }
    const mode: Mode =
      data.mode === "bici" || data.mode === "pie" || data.mode === "auto"
        ? data.mode
        : "colectivo";
    return {
      name: data.name,
      transport: typeof data.transport === "string" ? data.transport : "",
      mode,
      line: typeof data.line === "string" ? data.line : null,
      mapUrl: data.mapUrl,
      stats: {
        distanceKm: data.stats.distanceKm,
        elevationGainM: data.stats.elevationGainM,
        walkingTime: data.stats.walkingTime,
        co2AvoidedKg: data.stats.co2AvoidedKg,
        points: typeof data.stats.points === "number" ? data.stats.points : 0,
      },
      kitHtml: data.kitHtml,
      profile: data.profile as Point[],
      track: data.track as Point[],
      waterPoints: Array.isArray(data.waterPoints)
        ? data.waterPoints.filter(
            (point): point is WaterPoint =>
              Boolean(point) &&
              typeof point === "object" &&
              typeof point.name === "string" &&
              typeof point.lat === "number" &&
              typeof point.lon === "number" &&
              typeof point.routeKm === "number" &&
              typeof point.distanceFromRouteKm === "number"
          )
        : [],
      nearbyWiki:
        data.nearbyWiki &&
        typeof data.nearbyWiki.title === "string" &&
        typeof data.nearbyWiki.extract === "string" &&
        typeof data.nearbyWiki.url === "string" &&
        typeof data.nearbyWiki.distanceKm === "number"
          ? data.nearbyWiki
          : null,
      gpx: data.gpx,
      qrSvg: typeof data.qrSvg === "string" ? data.qrSvg : "",
      sampleSlug: typeof data.sampleSlug === "string" ? data.sampleSlug : null,
    };
  } catch {
    return null;
  }
}

export function readStoredRoute(): Analysis | null {
  return parseStoredRoute(routeRaw());
}

export function writeStoredRoute(analysis: Analysis): void {
  const raw = JSON.stringify(analysis);
  try {
    window.localStorage.setItem(ROUTE_KEY, raw);
    memoryRoute = raw;
    memoryRouteActive = false;
  } catch {
    // Si el navegador no deja guardar, la ruta sigue viva en memoria.
    memoryRoute = raw;
    memoryRouteActive = true;
  }
  window.dispatchEvent(new Event(ROUTE_EVENT));
}

export function clearStoredRoute(): void {
  try {
    window.localStorage.removeItem(ROUTE_KEY);
    memoryRoute = null;
    memoryRouteActive = false;
  } catch {
    memoryRoute = "";
    memoryRouteActive = true;
  }
  window.dispatchEvent(new Event(ROUTE_EVENT));
}

function storedRouteSnapshot(): string {
  return routeRaw();
}

function serverStoredRouteSnapshot(): string | null {
  return null;
}

function subscribeStoredRoute(onChange: () => void): () => void {
  window.addEventListener(ROUTE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(ROUTE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function useStoredRoute(): { loaded: boolean; route: Analysis | null } {
  const raw = useSyncExternalStore(
    subscribeStoredRoute,
    storedRouteSnapshot,
    serverStoredRouteSnapshot
  );
  return useMemo(
    () =>
      raw === null
        ? { loaded: false, route: null }
        : { loaded: true, route: parseStoredRoute(raw) },
    [raw]
  );
}
