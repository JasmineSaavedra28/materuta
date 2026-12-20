"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import Image from "next/image";
import RouteMapLive from "./RouteMapLive";
import PlaceSheet from "./PlaceSheet";
import sampleData from "./sample-data.json";
import { copy, fill, isLang, LANGS, LANG_KEY, type Copy, type Lang } from "./i18n";
import { localizeNumbers, localizeZone } from "./zone-i18n";
import { matchZone, ZONES, type Zone } from "./zone-lib";
import { PHOTOGRAPHY, type Photo } from "./site-content";
import { PwaInstallButton, PwaRegister } from "./Pwa";

type Point = [number, number];

type Sample = {
  slug: string;
  line: string;
  title: string;
  titleEn?: string;
  place: string;
  placeEn?: string;
  km: number;
  gain: number;
  minutes: string;
  track: Point[];
};

const SAMPLES = sampleData as Sample[];

const ZONE_SEARCH: Record<string, { es: string[]; en: string[] }> = {
  "laguna-de-los-padres": {
    es: ["laguna", "reserva natural", "museo", "jesuitas", "san ignacio", "ruta 226", "naturaleza"],
    en: ["lagoon", "nature reserve", "museum", "jesuits", "san ignacio", "route 226", "nature"],
  },
  "mar-chiquita": {
    es: ["playa", "albufera", "biosfera", "medanos", "dunas", "balneario", "costa"],
    en: ["beach", "lagoon", "biosphere", "dunes", "coastal", "seaside"],
  },
  "chapadmalal-marquesado": {
    es: [
      "marquesado",
      "san eduardo",
      "playa escondida",
      "acantilados",
      "medanos",
      "camping",
      "corredor costero",
    ],
    en: ["marquesado", "san eduardo", "hidden beach", "cliffs", "dunes", "camping", "coastal"],
  },
};

function normText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

type Mode = "colectivo" | "bici" | "pie" | "auto";

const MODES: { id: Mode }[] = [
  { id: "colectivo" },
  { id: "bici" },
  { id: "pie" },
  { id: "auto" },
];

type Stats = {
  distanceKm: number;
  elevationGainM: number;
  walkingTime: string;
  co2AvoidedKg: number;
  points: number;
};

type Analysis = {
  name: string;
  transport: string;
  mode: Mode;
  line: string | null;
  mapUrl: string;
  stats: Stats;
  kitHtml: string;
  profile: Point[];
  track: Point[];
  gpx: string;
  qrSvg: string;
};

type Source = {
  gpx: string;
  name: string;
  nameEn?: string;
  line: string | null;
};

type NoticeKey = "kit" | "kitMaps" | "kitOpen" | "kitBlocked" | "gpx";

const MATES_KEY = "materuta_mates";
const MATES_EVENT = "materuta:mates";
const REWARD_AT = 30;

function readMates(): number {
  try {
    const raw = window.localStorage.getItem(MATES_KEY);
    return raw ? Math.max(0, Number.parseInt(raw, 10) || 0) : 0;
  } catch {
    return 0;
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

const LANG_EVENT = "materuta:lang";

function readLang(): Lang {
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

function writeLang(next: Lang): void {
  try {
    window.localStorage.setItem(LANG_KEY, next);
  } catch {
    /* almacenamiento no disponible */
  }
  window.dispatchEvent(new Event(LANG_EVENT));
}

function slugify(value: string): string {
  const slug = value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  return slug || "ruta";
}

/** Reemplaza {clave} dentro de un texto por nodos de React (links, negritas). */
function interpolate(template: string, parts: Record<string, ReactNode>): ReactNode[] {
  const out: ReactNode[] = [];
  const regex = /\{(\w+)\}/g;
  let last = 0;
  let match: RegExpExecArray | null;
  let index = 0;
  while ((match = regex.exec(template)) !== null) {
    if (match.index > last) out.push(template.slice(last, match.index));
    const key = match[1];
    out.push(<span key={`p-${index++}`}>{key in parts ? parts[key] : match[0]}</span>);
    last = match.index + match[0].length;
  }
  if (last < template.length) out.push(template.slice(last));
  return out;
}

function modeText(t: Copy, mode: Mode): string {
  return t[`modeText.${mode}`];
}

function accessText(t: Copy, mode: Mode, line: string | null): string {
  if (mode === "colectivo") {
    return line ? fill(t["result.busLine"], { line }) : t["modeText.colectivo"];
  }
  return modeText(t, mode);
}

function ProfileChart({
  points,
  ariaLabel,
  axisLabel,
  startLabel,
  endLabel,
}: {
  points: Point[];
  ariaLabel: string;
  axisLabel: string;
  startLabel: string;
  endLabel: string;
}) {
  if (points.length < 2) return null;

  const W = 720;
  const H = 250;
  const plotL = 58;
  const plotR = 712;
  const plotT = 36;
  const plotB = 204;
  const eles = points.map((p) => p[1]);
  const min = Math.min(...eles);
  const max = Math.max(...eles);
  const floor = Math.max(max, 10);
  const pow = 10 ** Math.floor(Math.log10(floor));
  const n = floor / pow;
  const top = ([1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find((s) => n <= s + 1e-9) ?? 10) * pow;
  const yFor = (e: number) => plotB - (e / top) * (plotB - plotT);

  const coords = points.map(([t, e]) => {
    const x = plotL + t * (plotR - plotL);
    return [x, yFor(e)] as const;
  });

  const line = coords
    .map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`)
    .join(" ");
  const area = `${line} L${plotR},${plotB} L${plotL},${plotB} Z`;
  const first = coords[0];
  const last = coords[coords.length - 1];
  const rough = top / 4;
  const stepPow = 10 ** Math.floor(Math.log10(Math.max(rough, 1)));
  const sn = rough / stepPow;
  const tickStep = Math.max(1, (sn <= 1 ? 1 : sn <= 2 ? 2 : sn <= 5 ? 5 : 10) * stepPow);
  const tickValues: number[] = [];
  for (let v = 0; v <= top + 1e-6; v += tickStep) tickValues.push(v);
  if (tickValues[tickValues.length - 1] < top - 1e-6) tickValues.push(top);
  const ticks = tickValues.map((value) => ({ value, y: yFor(value) }));

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="chart-svg" role="img" aria-label={ariaLabel}>
      <defs>
        <linearGradient id="terrain" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#005b54" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#005b54" stopOpacity="0.02" />
        </linearGradient>
      </defs>
      {ticks.map((tick) => (
        <g key={tick.value}>
          <line x1={plotL} x2={plotR} y1={tick.y} y2={tick.y} className="chart-grid" />
          <text x={plotL - 10} y={tick.y + 4} textAnchor="end" className="chart-tick">
            {Number.isInteger(tick.value) ? tick.value : tick.value.toFixed(1)} m
          </text>
        </g>
      ))}
      <path d={area} fill="url(#terrain)" />
      <path
        d={line}
        fill="none"
        stroke="#005b54"
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        className="chart-line"
        vectorEffect="non-scaling-stroke"
      />
      <circle cx={first[0]} cy={first[1]} r={4.5} className="chart-dot-start" />
      <circle cx={last[0]} cy={last[1]} r={4.5} className="chart-dot-end" />
      <text x={plotL} y={19} className="chart-axis-title">
        {axisLabel}
      </text>
      <text x={plotL} y={H - 12} className="chart-axis-label">
        {startLabel}
      </text>
      <text x={plotR} y={H - 12} textAnchor="end" className="chart-axis-label">
        {endLabel}
      </text>
    </svg>
  );
}

function MenuSheet({
  title,
  closeLabel,
  onClose,
  children,
}: {
  title: string;
  closeLabel: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const close = () => {
    const dialog = dialogRef.current;
    if (dialog?.open) dialog.close();
    else onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      className="menu-sheet"
      aria-labelledby="menu-sheet-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialogRef.current) close();
      }}
    >
      <div className="menu-sheet-body">
        <div className="menu-sheet-head">
          <h2 className="title-medium" id="menu-sheet-title">
            {title}
          </h2>
          <button type="button" className="menu-sheet-close" onClick={close} aria-label={closeLabel}>
            ×
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

function ZoneSection({
  zone,
  numbers,
  lang,
  onSelect,
}: {
  zone: Zone | null;
  numbers: ReturnType<typeof localizeNumbers>;
  lang: Lang;
  onSelect: (id: string) => void;
}) {
  const t = copy(lang);
  return (
    <section className="zone-sheet reveal" aria-labelledby="zone-title">
      <div className="zone-head">
        <h2 className="title-medium" id="zone-title">
          {zone ? zone.name : t["zone.title"]}
        </h2>
        <p className="body-small">{zone ? zone.kind : t["zone.numbersTitle"]}</p>
      </div>

      {zone ? (
        <>
          <div className="zone-col">
            <h3 className="label-large">{t["zone.see"]}</h3>
            <ul className="zone-list">
              {zone.attractions.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    className="zone-place"
                    onClick={() => onSelect(item.id)}
                    aria-haspopup="dialog"
                  >
                    <span className="zone-name">{item.name}</span>
                    <span className="zone-note">{item.note}</span>
                  </button>
                </li>
              ))}
            </ul>
            <p className="zone-hint">{t["zone.hint"]}</p>
          </div>

          <div className="zone-col">
            <h3 className="label-large">{t["zone.know"]}</h3>
            <ul className="zone-list">
              {zone.facts.map((fact) => (
                <li key={fact}>{fact}</li>
              ))}
            </ul>
          </div>

          <div className="zone-col zone-em">
            <h3 className="label-large">{t["zone.emergency"]}</h3>
            {zone.emergencies.length ? (
              <ul className="zone-list">
                {zone.emergencies.map((item) => (
                  <li key={item.name}>{item.name}</li>
                ))}
              </ul>
            ) : null}
            <p className="zone-note">{zone.emergencyNote}</p>
            <dl className="zone-numbers">
              {numbers.map((item) => (
                <div key={item.number}>
                  <dt>{item.label}</dt>
                  <dd>{item.number}</dd>
                </div>
              ))}
            </dl>
          </div>
        </>
      ) : (
        <div className="zone-col zone-em zone-col-wide">
          <h3 className="label-large">{t["zone.emergency"]}</h3>
          <p className="zone-note">{t["zone.noZoneNote"]}</p>
          <dl className="zone-numbers">
            {numbers.map((item) => (
              <div key={item.number}>
                <dt>{item.label}</dt>
                <dd>{item.number}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      {zone && zone.services.length ? (
        <div className="zone-services">
          <h3 className="label-large">{t["zone.services"]}</h3>
          <ul className="zone-list">
            {zone.services.map((item) => (
              <li key={item.id}>
                <span className="zone-name">{item.name}</span>
                <span className="zone-note">
                  {item.kind}
                  {item.hours ? ` · ${item.hours}` : ""}
                  {item.phone ? ` · ${item.phone}` : ""}
                  {item.note ? ` · ${item.note}` : ""}
                </span>
              </li>
            ))}
          </ul>
          <p className="zone-note zone-services-live">
            {t["zone.servicesLive"]}{" "}
            <a
              href={`https://www.google.com/maps/search/restaurantes/@${zone.center[0]},${zone.center[1]},15z?hl=${lang}`}
              target="_blank"
              rel="noreferrer"
            >
              {t["zone.mapsLink"]}
            </a>
            .
          </p>
        </div>
      ) : null}
    </section>
  );
}

/** Reparte las fotos para que las zonas se alternen en la grilla. */
function interleavePhotos(list: Photo[]): Photo[] {
  const groups = new Map<string, Photo[]>();
  for (const photo of list) {
    const group = groups.get(photo.zone) ?? [];
    group.push(photo);
    groups.set(photo.zone, group);
  }
  const queues = [...groups.values()];
  const out: Photo[] = [];
  for (let index = 0; out.length < list.length; index++) {
    for (const queue of queues) {
      if (queue[index]) out.push(queue[index]);
    }
  }
  return out;
}

function PhotographySection({ lang }: { lang: Lang }) {
  const { photos, instagram, venture, ventureName } = PHOTOGRAPHY;
  const ordered = photos.length ? interleavePhotos(photos) : photos;
  const t = copy(lang);
  if (!photos.length && !instagram && !venture) return null;

  const personLink = instagram ? (
    <a href={instagram} target="_blank" rel="noreferrer">
      Jaz Saavedra
    </a>
  ) : (
    "Jaz Saavedra"
  );
  const instagramLink = instagram ? (
    <a href={instagram} target="_blank" rel="noreferrer">
      Instagram
    </a>
  ) : (
    "Instagram"
  );
  const ventureLink = venture ? (
    <a href={venture} target="_blank" rel="noreferrer">
      {ventureName}
    </a>
  ) : (
    <b>{ventureName}</b>
  );

  return (
    <section className="gallery" id="salidas" aria-labelledby="gallery-title">
      <div className="gallery-head">
        <h2 className="headline-small" id="gallery-title">
          {photos.length ? t["gallery.title"] : t["gallery.fallbackTitle"]}
        </h2>
        <div className="gallery-links">
          {instagram ? (
            <a className="btn btn-text" href={instagram} target="_blank" rel="noreferrer">
              Instagram
            </a>
          ) : null}
          {venture ? (
            <a className="btn btn-text" href={venture} target="_blank" rel="noreferrer">
              {ventureName}
            </a>
          ) : null}
        </div>
      </div>

      {photos.length ? (
        <>
          <div className="gallery-grid">
            {ordered.map((photo) => (
              <figure key={photo.src}>
                <Image
                  src={photo.src}
                  alt={lang === "en" ? photo.altEn : photo.alt}
                  width={photo.width}
                  height={photo.height}
                  sizes="(max-width: 720px) 82vw, 33vw"
                />
                <figcaption>
                  <span>{lang === "en" ? photo.zoneEn : photo.zone}</span>
                  {lang === "en" ? photo.altEn : photo.alt}
                </figcaption>
              </figure>
            ))}
          </div>
          <p className="gallery-credit">
            {interpolate(t["gallery.credit"], {
              instagram: personLink,
              venture: ventureLink,
            })}{" "}
            {venture
              ? interpolate(t["gallery.tag"], { venture: ventureLink })
              : null}
          </p>
        </>
      ) : (
        <div className="gallery-copy">
          <p>
            {interpolate(t["gallery.fallback1"], {
              instagram: instagramLink,
              venture: ventureName,
            })}
          </p>
          <p>
            {interpolate(t["gallery.fallback2"], {
              venture: ventureLink,
            })}
          </p>
        </div>
      )}
    </section>
  );
}

export default function Home() {
  const mates = useSyncExternalStore(subscribeMates, readMates, serverMates);
  const lang = useSyncExternalStore(subscribeLang, readLang, serverLang);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [mode, setMode] = useState<Mode>("colectivo");
  const [featured, setFeatured] = useState<string>(SAMPLES[0].slug);
  const [runId, setRunId] = useState(0);
  const [notice, setNotice] = useState<NoticeKey | null>(null);
  const [placeId, setPlaceId] = useState<string | null>(null);
  const [zoneQuery, setZoneQuery] = useState("");
  const [zonePicked, setZonePicked] = useState<string | null>(null);
  const [menu, setMenu] = useState<"files" | "profile" | null>(null);
  const [navActive, setNavActive] = useState<"inicio" | "mates" | "salidas">("inicio");
  const fileRef = useRef<HTMLInputElement>(null);
  const specimenRef = useRef<HTMLElement>(null);
  const sourceRef = useRef<Source | null>(null);
  const modeRef = useRef<Mode>("colectivo");
  const langRef = useRef<Lang>("es");
  const seqRef = useRef(0);
  const runRef = useRef<
    | ((
        source: Source,
        accessMode: Mode,
        key: string,
        award: boolean,
        langOverride?: Lang
      ) => Promise<void>)
    | null
  >(null);

  const t = useMemo(() => copy(lang), [lang]);
  const numbers = useMemo(() => localizeNumbers(lang), [lang]);
  const sample = SAMPLES.find((item) => item.slug === featured) ?? SAMPLES[0];
  const zoneEntries = useMemo(
    () =>
      ZONES.map((base) => {
        const localized = localizeZone(base, lang);
        const zoneSample = SAMPLES.find((item) => item.slug === base.id);
        if (!zoneSample) return null;
        return {
          slug: base.id,
          name: localized.name,
          kind: localized.kind,
          km: zoneSample.km,
          search: normText(
            `${localized.name} ${localized.kind} ${(ZONE_SEARCH[base.id]?.[lang] ?? []).join(" ")}`
          ),
        };
      }).filter((entry): entry is NonNullable<typeof entry> => entry !== null),
    [lang]
  );
  const zoneQueryNorm = normText(zoneQuery);
  const zoneResults = useMemo(() => {
    if (!zoneQueryNorm) return zoneEntries;
    const tokens = zoneQueryNorm.split(/\s+/).filter(Boolean);
    return zoneEntries.filter((entry) => tokens.every((token) => entry.search.includes(token)));
  }, [zoneEntries, zoneQueryNorm]);
  const pickedZone = zonePicked ? zoneEntries.find((entry) => entry.slug === zonePicked) : null;

  const pickZone = useCallback((slug: string) => {
    setFeatured(slug);
    setZonePicked(slug);
    const card = specimenRef.current;
    if (card && window.matchMedia("(max-width: 940px)").matches) {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      card.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    }
  }, []);

  // Mantiene el idioma actual a mano para los handlers y sincroniza el <html lang>.
  useEffect(() => {
    langRef.current = lang;
    document.documentElement.lang = lang;
  }, [lang]);

  const addMates = useCallback((amount: number) => {
    try {
      window.localStorage.setItem(MATES_KEY, String(readMates() + amount));
      window.dispatchEvent(new Event(MATES_EVENT));
    } catch {
      /* almacenamiento no disponible */
    }
  }, []);

  const run = useCallback(
    async (
      source: Source,
      accessMode: Mode,
      key: string,
      award: boolean,
      langOverride?: Lang
    ) => {
      const runLang = langOverride ?? langRef.current;
      const runText = copy(runLang);
      const seq = ++seqRef.current;
      setBusy(key);
      setError(null);
      setNotice(null);
      setPlaceId(null);
      sourceRef.current = source;

      const line = source.line;
      const runName = runLang === "en" && source.nameEn ? source.nameEn : source.name;
      const transport =
        line && accessMode === "colectivo"
          ? runLang === "en"
            ? `line ${line}`
            : `línea ${line}`
          : modeText(runText, accessMode);

      try {
        const res = await fetch("/api/analyze-gpx", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            gpx: source.gpx,
            name: runName,
            transport,
            mode: accessMode,
            lang: runLang,
          }),
        });
        const data: {
          ok?: boolean;
          error?: string;
          name?: string;
          kitHtml?: string;
          stats?: Stats;
          profile?: Point[];
          track?: Point[];
          mode?: Mode;
          mapUrl?: string;
          qrSvg?: string;
        } = await res.json();

        if (seq !== seqRef.current) return;

        if (!res.ok || !data.ok || !data.stats || !data.kitHtml) {
          throw new Error(data.error || runText["err.default"]);
        }

        // Si el usuario cambió el modo o el idioma mientras se procesaba la ruta,
        // se recalcula con la última elección para que el resultado coincida.
        const wantMode = modeRef.current;
        const wantLang = langRef.current;
        if (wantMode !== accessMode || wantLang !== runLang) {
          await runRef.current?.(source, wantMode, "mode", false, wantLang);
          return;
        }

        setAnalysis({
          name: data.name ?? runName,
          transport,
          mode: data.mode ?? accessMode,
          line,
          mapUrl: data.mapUrl ?? "https://www.google.com/maps",
          stats: data.stats,
          kitHtml: data.kitHtml,
          profile: data.profile ?? [],
          track: data.track ?? [],
          gpx: source.gpx,
          qrSvg: data.qrSvg ?? "",
        });
        setRunId((value) => value + 1);
        if (award) addMates(10);
      } catch (err) {
        if (seq !== seqRef.current) return;
        setError(err instanceof Error ? err.message : runText["err.unexpected"]);
      } finally {
        if (seq === seqRef.current) setBusy(null);
      }
    },
    [addMates]
  );

  useEffect(() => {
    runRef.current = run;
  }, [run]);

  const analyzeSample = useCallback(
    async (target: Sample) => {
      setBusy(target.slug);
      setError(null);
      try {
        const res = await fetch(`/samples/${target.slug}.gpx`);
        if (!res.ok) {
          throw new Error(copy(langRef.current)["err.sample"]);
        }
        const gpx = await res.text();
        await run(
          { gpx, name: target.title, nameEn: target.titleEn, line: target.line },
          modeRef.current,
          target.slug,
          true
        );
      } catch (err) {
        setError(err instanceof Error ? err.message : copy(langRef.current)["err.unexpected"]);
        setBusy(null);
      }
    },
    [run]
  );

  const handleFile = useCallback(
    async (file: File | undefined) => {
      if (!file) return;
      if (!file.name.toLowerCase().endsWith(".gpx")) {
        setError(copy(langRef.current)["err.file"]);
        return;
      }
      const text = await file.text();
      await run(
        { gpx: text, name: file.name.replace(/\.gpx$/i, ""), line: null },
        modeRef.current,
        "upload",
        true
      );
    },
    [run]
  );

  const changeMode = useCallback(
    (next: Mode) => {
      if (next === modeRef.current) return;
      modeRef.current = next;
      setMode(next);
      const source = sourceRef.current;
      if (source && analysis) {
        void run(source, next, "mode", false);
      }
      // Si hay un análisis en curso, run() lo detecta al terminar y recalcula.
    },
    [analysis, run]
  );

  const changeLang = useCallback(
    (next: Lang) => {
      if (next === langRef.current) return;
      langRef.current = next;
      writeLang(next);
      const source = sourceRef.current;
      if (source && analysis) {
        void run(source, modeRef.current, "lang", false, next);
      }
    },
    [analysis, run]
  );

  const kitBlobUrl = useCallback((): string => {
    const blob = new Blob([analysis?.kitHtml ?? ""], { type: "text/html;charset=utf-8" });
    return URL.createObjectURL(blob);
  }, [analysis]);

  const downloadKit = useCallback(() => {
    if (!analysis) return;
    const url = kitBlobUrl();
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `kit-offline-${slugify(analysis.name)}.html`;
    anchor.rel = "noopener";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    // Revocar enseguida cancela la descarga en algunos navegadores.
    window.setTimeout(() => URL.revokeObjectURL(url), 10000);
    addMates(10);
    // En el celular, después de bajar el kit, abrimos la ruta en Google Maps.
    const mobile =
      typeof window.matchMedia === "function" && window.matchMedia("(max-width: 720px)").matches;
    let opened = false;
    if (mobile) {
      const win = window.open(analysis.mapUrl, "_blank");
      if (win) {
        try {
          win.opener = null;
        } catch {
          /* sin acceso a la ventana nueva */
        }
        opened = true;
      } else {
        // Si el navegador bloquea la pestaña nueva, abrimos Maps en esta misma.
        window.location.assign(analysis.mapUrl);
        opened = true;
      }
    }
    setNotice(opened ? "kitMaps" : "kit");
  }, [analysis, addMates, kitBlobUrl]);

  const openKit = useCallback(() => {
    if (!analysis) return;
    const url = kitBlobUrl();
    const win = window.open(url, "_blank", "noopener,noreferrer");
    setNotice(win ? "kitOpen" : "kitBlocked");
    window.setTimeout(() => URL.revokeObjectURL(url), 60000);
  }, [analysis, kitBlobUrl]);

  const downloadGpx = useCallback(() => {
    if (!analysis) return;
    const blob = new Blob([analysis.gpx], { type: "application/gpx+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${slugify(analysis.name)}.gpx`;
    anchor.rel = "noopener";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 10000);
    setNotice("gpx");
  }, [analysis]);

  const printKit = useCallback(() => {
    if (!analysis) return;
    window.print();
  }, [analysis]);

  const scrollNow = useCallback((section: "inicio" | "mates" | "salidas") => {
    const reduce =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const behavior: ScrollBehavior = reduce ? "auto" : "smooth";
    if (section === "inicio") {
      window.scrollTo({ top: 0, behavior });
      return;
    }
    document.getElementById(section)?.scrollIntoView({ behavior, block: "start" });
  }, []);

  const goToSection = useCallback(
    (section: "inicio" | "mates" | "salidas") => {
      setNavActive(section);
      if (menu) {
        setMenu(null);
        window.setTimeout(() => scrollNow(section), 80);
      } else {
        scrollNow(section);
      }
    },
    [menu, scrollNow]
  );

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const ids = ["inicio", "mates", "salidas"] as const;
    const targets = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (!targets.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        let best: IntersectionObserverEntry | null = null;
        for (const entry of entries) {
          if (entry.isIntersecting && (!best || entry.intersectionRatio > best.intersectionRatio)) {
            best = entry;
          }
        }
        if (best) {
          const id = best.target.id;
          if (id === "inicio" || id === "mates" || id === "salidas") setNavActive(id);
        }
      },
      { rootMargin: "-35% 0px -50% 0px", threshold: [0, 0.1, 0.25, 0.5] }
    );
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, []);

  const unlocked = mates >= REWARD_AT;
  const progress = Math.min(100, Math.round((mates / REWARD_AT) * 100));
  const profile = analysis?.profile ?? [];
  const eles = profile.map((p) => p[1]);
  const minEle = eles.length ? Math.round(Math.min(...eles)) : 0;
  const maxEle = eles.length ? Math.round(Math.max(...eles)) : 0;
  const recomputing = busy === "mode" || busy === "lang";
  const zoneBase = useMemo(() => (analysis ? matchZone(analysis.track) : null), [analysis]);
  const zone = useMemo(
    () => (zoneBase ? localizeZone(zoneBase, lang) : null),
    [zoneBase, lang]
  );
  const places = useMemo(
    () =>
      zone
        ? zone.attractions.map((item) => ({
            id: item.id,
            name: item.name,
            lat: item.lat,
            lon: item.lon,
          }))
        : [],
    [zone]
  );
  const openPlace = placeId
    ? (zone?.attractions.find((item) => item.id === placeId) ?? null)
    : null;
  const accessLine = analysis ? accessText(t, analysis.mode, analysis.line) : "";
  const busyText = t["busy.analyzing"];

  return (
    <div className="app">
      <PwaRegister />
      <header className="topbar">
        <div className="brand">MateRuta</div>
        <div className="topbar-end">
          <PwaInstallButton label={t["install.label"]} ariaLabel={t["install.aria"]} />
          <div className="segmented segmented-small segmented-lang" role="group" aria-label={t["lang.label"]}>
            {LANGS.map((code) => (
              <button
                key={code}
                type="button"
                className="segment"
                aria-pressed={lang === code}
                onClick={() => changeLang(code)}
              >
                {code === "es" ? "ES" : "EN"}
              </button>
            ))}
          </div>
          <span className="chip-mates" aria-label={fill(t["mates.chipAria"], { n: mates })}>
            <span aria-hidden="true">🧉</span>
            {mates}
          </span>
        </div>
      </header>

      <main>
        <section className="hero" id="inicio">
          <div className="hero-copy">
            <h1 className="display">
              {t["hero.line1"]}
              <span className="display-second">{t["hero.line2"]}</span>
            </h1>
            <p className="supporting">{t["hero.supporting"]}</p>

            <div className="zone-finder">
              <span className="field-label" id="zone-finder-label">
                {t["hero.search"]}
              </span>
              <div className="zone-search">
                <svg
                  className="zone-search-icon"
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  aria-hidden="true"
                  focusable="false"
                >
                  <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" />
                  <path
                    d="M16.5 16.5 21 21"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
                <input
                  type="text"
                  role="searchbox"
                  value={zoneQuery}
                  onChange={(event) => setZoneQuery(event.target.value)}
                  placeholder={t["zoneFinder.placeholder"]}
                  aria-label={t["zoneFinder.searchAria"]}
                  aria-describedby="zone-finder-help"
                  autoComplete="off"
                  enterKeyHint="search"
                />
                {zoneQuery ? (
                  <button
                    type="button"
                    className="zone-clear"
                    onClick={() => {
                      setZoneQuery("");
                      setZonePicked(null);
                    }}
                    aria-label={t["zoneFinder.clear"]}
                  >
                    ×
                  </button>
                ) : null}
              </div>
              <div className="zone-results" role="group" aria-labelledby="zone-finder-label">
                {zoneResults.map((entry) => (
                  <button
                    key={entry.slug}
                    type="button"
                    className="zone-option"
                    aria-pressed={sample.slug === entry.slug}
                    onClick={() => pickZone(entry.slug)}
                  >
                    <span className="zone-option-text">
                      <span className="zone-option-name">{entry.name}</span>
                      <span className="zone-option-meta">
                        {entry.kind} · {entry.km.toFixed(1)} km
                      </span>
                    </span>
                    <span className="zone-option-mark" aria-hidden="true">
                      {sample.slug === entry.slug ? "✓" : "→"}
                    </span>
                  </button>
                ))}
              </div>
              <p className="zone-finder-help" id="zone-finder-help" role="status">
                {zoneQueryNorm && zoneResults.length === 0
                  ? t["zoneFinder.none"]
                  : pickedZone && !zoneQueryNorm
                    ? fill(t["zoneFinder.picked"], { name: pickedZone.name })
                    : t["zoneFinder.help"]}
              </p>
            </div>

            <div className="field">
              <span className="field-label" id="access-label">
                {t["hero.arrive"]}
              </span>
              <div className="segmented" role="group" aria-labelledby="access-label">
                {MODES.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    className="segment"
                    aria-pressed={mode === option.id}
                    onClick={() => changeMode(option.id)}
                  >
                    {t[`mode.${option.id}`]}
                  </button>
                ))}
              </div>
            </div>

            <div className="hero-actions">
              <button
                type="button"
                className="btn btn-tonal"
                onClick={() => fileRef.current?.click()}
                disabled={busy !== null}
              >
                {busy === "upload" ? busyText : t["upload.btn"]}
              </button>
              <span className="hint">{t["upload.hint"]}</span>
              <input
                ref={fileRef}
                className="upload-input"
                type="file"
                accept=".gpx,application/gpx+xml,application/xml,text/xml"
                onChange={(event) => handleFile(event.target.files?.[0])}
              />
            </div>
          </div>

          <aside
            ref={specimenRef}
            className="card card-elevated specimen"
            aria-label={t["specimen.aria"]}
          >
            <div className="specimen-head">
              <div className="segmented segmented-small" role="tablist" aria-label={t["specimen.tabs"]}>
                {SAMPLES.map((item) => (
                  <button
                    key={item.slug}
                    type="button"
                    role="tab"
                    aria-selected={item.slug === sample.slug}
                    className="segment"
                    onClick={() => {
                      setFeatured(item.slug);
                      setZonePicked(item.slug);
                    }}
                  >
                    {item.line}
                  </button>
                ))}
              </div>
              <h2 className="title-medium">
                {lang === "en" && sample.titleEn ? sample.titleEn : sample.title}
              </h2>
              <p className="body-small">
                {lang === "en" && sample.placeEn ? sample.placeEn : sample.place}
              </p>
            </div>

            <div className="specimen-map">
              <RouteMapLive
                track={sample.track}
                name={lang === "en" && sample.titleEn ? sample.titleEn : sample.title}
                interactive={false}
                controls={false}
                lang={lang}
              />
            </div>

            <dl className="specimen-facts">
              <div>
                <dt>{t["specimen.distance"]}</dt>
                <dd>{sample.km.toFixed(1)} km</dd>
              </div>
              <div>
                <dt>{t["specimen.gain"]}</dt>
                <dd>{sample.gain} m</dd>
              </div>
              <div>
                <dt>{t["specimen.onfoot"]}</dt>
                <dd>{sample.minutes}</dd>
              </div>
            </dl>

            <button
              type="button"
              className="btn btn-filled specimen-cta"
              onClick={() => analyzeSample(sample)}
              disabled={busy !== null}
            >
              {busy === sample.slug ? busyText : t["specimen.cta"]}
            </button>
          </aside>
        </section>

        <section className="result" aria-live="polite">
          {error ? (
            <p className="error-card" role="alert">
              {error}
            </p>
          ) : null}

          {!analysis && busy !== null ? (
            <>
              <div className="skeleton" aria-hidden="true">
                <div className="skeleton-map" />
                <div className="skeleton-lines">
                  <span className="skeleton-bar" style={{ width: "45%" }} />
                  <span className="skeleton-bar" style={{ width: "70%" }} />
                  <span className="skeleton-bar" style={{ width: "35%" }} />
                </div>
              </div>
              <p className="sr-only" role="status">
                {t["result.skeleton"]}
              </p>
            </>
          ) : null}

          {!analysis && busy === null && !error ? (
            <p className="empty-card">{t["result.empty"]}</p>
          ) : null}

          {analysis ? (
            <>
              <div className="result-head">
                <div>
                  <h2 className="headline-small">{analysis.name}</h2>
                  <p className="access-line" role="status">
                    {recomputing ? t["busy.recalculating"] : accessLine}
                  </p>
                </div>
                <a className="btn btn-text result-maps" href={analysis.mapUrl} target="_blank" rel="noreferrer">
                  {t["result.maps"]}
                </a>
              </div>

              <div className="visuals reveal">
                <div className="card card-elevated map-card">
                  <RouteMapLive
                    track={analysis.track}
                    name={analysis.name}
                    places={places}
                    onSelect={setPlaceId}
                    lang={lang}
                  />
                </div>

                <div className="card card-elevated chart-card">
                  <div className="card-cap">
                    <span className="label-large">{t["result.elevation"]}</span>
                    <span className="body-small">
                      {fill(t["result.range"], { min: minEle, max: maxEle })}
                    </span>
                  </div>
                  <p className="body-small chart-intro">{t["result.elevationIntro"]}</p>
                  <ProfileChart
                    key={runId}
                    points={profile}
                    ariaLabel={fill(t["map.elevationAria"], { min: minEle, max: maxEle })}
                    axisLabel={t["result.elevationAxis"]}
                    startLabel={t["result.start"]}
                    endLabel={t["result.end"]}
                  />
                  <p className="body-small chart-read">
                    {fill(t["result.gainLine"], {
                      min: minEle,
                      max: maxEle,
                      diff: Math.max(0, maxEle - minEle),
                      gain: Math.round(analysis.stats.elevationGainM),
                      km: analysis.stats.distanceKm.toFixed(1),
                    })}
                  </p>
                </div>
              </div>

              <div className="stats reveal">
                <div className="card card-filled stat">
                  <span className="label-medium">{t["stat.distance"]}</span>
                  <span className="stat-value">
                    {analysis.stats.distanceKm.toFixed(1)} <small>km</small>
                  </span>
                </div>
                <div className="card card-filled stat">
                  <span className="label-medium">{t["stat.gain"]}</span>
                  <span className="stat-value">
                    {Math.round(analysis.stats.elevationGainM)} <small>m</small>
                  </span>
                  <span className="stat-hint">{t["stat.gainHint"]}</span>
                </div>
                <div className="card card-filled stat">
                  <span className="label-medium">{t["stat.time"]}</span>
                  <span className="stat-value">{analysis.stats.walkingTime}</span>
                </div>
                <div className="card card-filled stat stat-co2">
                  <span className="label-medium">{t["stat.co2"]}</span>
                  <span className="stat-value">
                    {analysis.stats.co2AvoidedKg.toFixed(2)} <small>kg</small>
                  </span>
                </div>
              </div>

              <ZoneSection zone={zone} numbers={numbers} lang={lang} onSelect={setPlaceId} />

              {openPlace && zone ? (
                <PlaceSheet
                  key={`${openPlace.id}-${lang}`}
                  place={openPlace}
                  zone={zone}
                  lang={lang}
                  onClose={() => setPlaceId(null)}
                />
              ) : null}

              <div className="result-actions">
                <button type="button" className="btn btn-filled" onClick={printKit}>
                  {t["action.pdf"]}
                </button>
                <button type="button" className="btn btn-tonal" onClick={downloadKit}>
                  {t["action.kit"]}
                </button>
                <button type="button" className="btn btn-text" onClick={downloadGpx}>
                  {t["action.gpx"]}
                </button>
                <button type="button" className="btn btn-text" onClick={openKit}>
                  {t["action.viewKit"]}
                </button>
                <button
                  type="button"
                  className="btn btn-text"
                  onClick={() => {
                    seqRef.current++;
                    setAnalysis(null);
                    setError(null);
                    setNotice(null);
                    setPlaceId(null);
                    setBusy(null);
                    sourceRef.current = null;
                  }}
                >
                  {t["action.other"]}
                </button>
              </div>

              {notice ? (
                <p className="snackbar" role="status">
                  {t[`notice.${notice}`]}
                  {notice === "kitMaps" && (
                    <>
                      {" "}
                      <a href={analysis.mapUrl} target="_blank" rel="noreferrer">
                        {t["action.mapsOpen"]}
                      </a>
                    </>
                  )}
                </p>
              ) : null}

              <div className="print-only">
                {analysis.qrSvg ? (
                  <div
                    className="print-qr"
                    aria-hidden="true"
                    dangerouslySetInnerHTML={{ __html: analysis.qrSvg }}
                  />
                ) : null}
                <p className="body-small">{t["print.qrNote"]}</p>
              </div>

              <p className="body-medium footnote">
                {analysis.mode === "auto" ? t["footnote.auto"] : t["footnote.co2"]}
              </p>

              {PHOTOGRAPHY.venture && PHOTOGRAPHY.instagram ? (
                <p className="body-medium footnote community-note">
                  {t["community.pre"]}{" "}
                  <a href={PHOTOGRAPHY.venture} target="_blank" rel="noreferrer">
                    @pura.aventura.mdq
                  </a>{" "}
                  {t["community.mid"]}{" "}
                  <a href={PHOTOGRAPHY.instagram} target="_blank" rel="noreferrer">
                    @jaz_saavedra
                  </a>
                  {t["community.post"]}
                </p>
              ) : null}
            </>
          ) : null}
        </section>

        <section className="mates-block" id="mates" aria-labelledby="mates-title">
          <div className="mates-head">
            <p className="mates-kicker">{t["mates.kicker"]}</p>
            <h2 className="headline-small" id="mates-title">
              {t["mates.title"]}
            </h2>
            <p className="mates-intro">{fill(t["mates.intro"], { n: REWARD_AT })}</p>
          </div>

          <div className="mates-card">
            <div className="mates-count-row">
              <span className="mates-count">
                {mates} <span>{t["mates.count"]}</span>
              </span>
              <span className="mates-goal">{fill(t["mates.goal"], { n: REWARD_AT })}</span>
            </div>
            <div
              className="progress"
              role="progressbar"
              aria-valuenow={Math.min(mates, REWARD_AT)}
              aria-valuemin={0}
              aria-valuemax={REWARD_AT}
              aria-label={t["mates.progressAria"]}
            >
              <span style={{ width: `${progress}%` }} />
            </div>
            <p className="mates-status">
              {unlocked
                ? t["mates.unlocked"]
                : fill(t["mates.left"], { n: REWARD_AT - mates })}
            </p>
          </div>

          <div className="mates-steps">
            <div>
              <span>+10</span>
              <p>{t["mates.step1"]}</p>
            </div>
            <div>
              <span>+10</span>
              <p>{t["mates.step2"]}</p>
            </div>
            <div>
              <span>{REWARD_AT}</span>
              <p>{t["mates.step3"]}</p>
            </div>
          </div>

          <p className="mates-note">
            {t["mates.note"]}
            {PHOTOGRAPHY.venture ? (
              <>
                {" "}
                <a href={PHOTOGRAPHY.venture} target="_blank" rel="noreferrer">
                  {t["mates.link"]}
                </a>
                .
              </>
            ) : null}
          </p>
        </section>

        <PhotographySection lang={lang} />
      </main>

      <footer className="foot">
        <span>
          <b>MateRuta</b> · {t["foot.version"]}
        </span>
        <span>{t["foot.sandbox"]}</span>
      </footer>

      <nav className="bottom-nav" aria-label={t["nav.aria"]}>
        <a
          className="bottom-nav-item"
          href="#inicio"
          aria-current={navActive === "inicio" ? "location" : undefined}
          onClick={(event) => {
            event.preventDefault();
            goToSection("inicio");
          }}
        >
          <svg
            className="bottom-nav-icon"
            viewBox="0 0 24 24"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M3.5 10.5 12 3.5l8.5 7" />
            <path d="M5.5 9.5V20h13V9.5" />
            <path d="M10 20v-5.5h4V20" />
          </svg>
          <span>{t["nav.home"]}</span>
        </a>
        <a
          className="bottom-nav-item"
          href="#mates"
          aria-current={navActive === "mates" ? "location" : undefined}
          onClick={(event) => {
            event.preventDefault();
            goToSection("mates");
          }}
        >
          <svg
            className="bottom-nav-icon"
            viewBox="0 0 24 24"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M6.5 7.5h11A1.5 1.5 0 0 1 19 9v4.5a4.5 4.5 0 0 1-4.5 4.5h-5A4.5 4.5 0 0 1 5 13.5V9a1.5 1.5 0 0 1 1.5-1.5Z" />
            <path d="M13.5 7.5 16 3.5" />
            <path d="M17.5 5.5 20 6.5" />
          </svg>
          <span>{t["nav.mates"]}</span>
        </a>
        <button
          type="button"
          className="bottom-nav-item"
          aria-haspopup="dialog"
          aria-expanded={menu === "files"}
          onClick={() => setMenu("files")}
        >
          <svg
            className="bottom-nav-icon"
            viewBox="0 0 24 24"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M12 3.5v11.5" />
            <path d="m7.5 10.5 4.5 4.5 4.5-4.5" />
            <path d="M4.5 19.5h15" />
          </svg>
          <span>{t["nav.files"]}</span>
        </button>
        <a
          className="bottom-nav-item"
          href="#salidas"
          aria-current={navActive === "salidas" ? "location" : undefined}
          onClick={(event) => {
            event.preventDefault();
            goToSection("salidas");
          }}
        >
          <svg
            className="bottom-nav-icon"
            viewBox="0 0 24 24"
            aria-hidden="true"
            focusable="false"
          >
            <rect x="3.5" y="7" width="17" height="13" rx="2.5" />
            <circle cx="12" cy="13.5" r="3.5" />
            <path d="M8.5 7 10 4.5h4L15.5 7" />
          </svg>
          <span>{t["nav.outings"]}</span>
        </a>
        <button
          type="button"
          className="bottom-nav-item"
          aria-haspopup="dialog"
          aria-expanded={menu === "profile"}
          onClick={() => setMenu("profile")}
        >
          <svg
            className="bottom-nav-icon"
            viewBox="0 0 24 24"
            aria-hidden="true"
            focusable="false"
          >
            <circle cx="12" cy="8" r="3.5" />
            <path d="M4.5 20c.8-4 3.6-6 7.5-6s6.7 2 7.5 6" />
          </svg>
          <span>{t["nav.profile"]}</span>
        </button>
      </nav>

      {menu === "files" ? (
        <MenuSheet
          title={t["files.title"]}
          closeLabel={t["menu.close"]}
          onClose={() => setMenu(null)}
        >
          {analysis ? (
            <>
              <p className="menu-sheet-note">{t["files.intro"]}</p>
              <div>
                <p className="menu-sheet-route">{analysis.name}</p>
                <p className="menu-sheet-sub">
                  {fill(t["files.summary"], {
                    km: analysis.stats.distanceKm.toFixed(1),
                    mode: accessLine,
                  })}
                </p>
              </div>
              <div className="menu-actions">
                <button
                  type="button"
                  className="btn btn-filled"
                  onClick={() => {
                    setMenu(null);
                    downloadKit();
                  }}
                >
                  {t["action.kit"]}
                </button>
                <button
                  type="button"
                  className="btn btn-tonal"
                  onClick={() => {
                    setMenu(null);
                    downloadGpx();
                  }}
                >
                  {t["action.gpx"]}
                </button>
                <button
                  type="button"
                  className="btn btn-text"
                  onClick={() => {
                    setMenu(null);
                    window.setTimeout(() => printKit(), 80);
                  }}
                >
                  {t["action.pdf"]}
                </button>
                <a
                  className="btn btn-text"
                  href={analysis.mapUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  {t["action.mapsOpen"]}
                </a>
              </div>
              <p className="menu-sheet-foot">{t["files.kitNote"]}</p>
            </>
          ) : (
            <>
              <p className="menu-sheet-note">{t["files.empty"]}</p>
              <div className="menu-actions">
                <button
                  type="button"
                  className="btn btn-tonal"
                  onClick={() => goToSection("inicio")}
                >
                  {t["files.choose"]}
                </button>
              </div>
            </>
          )}
        </MenuSheet>
      ) : null}

      {menu === "profile" ? (
        <MenuSheet
          title={t["profile.title"]}
          closeLabel={t["menu.close"]}
          onClose={() => setMenu(null)}
        >
          <p className="menu-sheet-note">{t["profile.intro"]}</p>
          <div className="profile-mates">
            <div className="mates-count-row">
              <span className="mates-count">
                {mates} <span>{t["mates.count"]}</span>
              </span>
              <span className="mates-goal">{fill(t["mates.goal"], { n: REWARD_AT })}</span>
            </div>
            <div
              className="progress"
              role="progressbar"
              aria-valuenow={Math.min(mates, REWARD_AT)}
              aria-valuemin={0}
              aria-valuemax={REWARD_AT}
              aria-label={t["mates.progressAria"]}
            >
              <span style={{ width: `${progress}%` }} />
            </div>
            <p className="mates-status">
              {unlocked ? t["mates.unlocked"] : fill(t["mates.left"], { n: REWARD_AT - mates })}
            </p>
          </div>
          <dl className="profile-facts">
            <div>
              <dt>{t["profile.route"]}</dt>
              <dd>{analysis ? analysis.name : t["profile.noRoute"]}</dd>
            </div>
            <div>
              <dt>{t["profile.lang"]}</dt>
              <dd>{lang === "en" ? "English" : "Español"}</dd>
            </div>
            <div>
              <dt>{t["profile.install"]}</dt>
              <dd>{t["profile.installValue"]}</dd>
            </div>
          </dl>
          <div className="menu-actions">
            <button type="button" className="btn btn-tonal" onClick={() => goToSection("mates")}>
              {t["profile.seeMates"]}
            </button>
            <button type="button" className="btn btn-text" onClick={() => goToSection("salidas")}>
              {t["profile.seeOutings"]}
            </button>
          </div>
        </MenuSheet>
      ) : null}
    </div>
  );
}
