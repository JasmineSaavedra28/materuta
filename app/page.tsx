"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import RouteMapLive from "./RouteMapLive";
import PlaceSheet from "./PlaceSheet";
import ProfileChart from "./ProfileChart";
import { AppFrame, ReloadLink } from "./AppChrome";
import { copy, fill, type Lang } from "./i18n";
import { localizeNumbers, localizeZone } from "./zone-i18n";
import { matchZone, ZONES, type Zone } from "./zone-lib";
import { PHOTOGRAPHY, TRANSIT_LINES } from "./site-content";
import {
  accessText,
  addMates,
  clearStoredRoute,
  MODES,
  modeText,
  SAMPLES,
  useLang,
  useStoredRoute,
  writeLang,
  writeStoredRoute,
  type Analysis,
  type Mode,
  type NearbyWiki,
  type NoticeKey,
  type Point,
  type Sample,
  type Source,
  type Stats,
  type WaterPoint,
} from "./client-state";
import {
  consumePrintRequest,
  downloadGpxFile,
  downloadKitFile,
  openKitTab,
  printPage,
} from "./file-actions";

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

export function AppHome() {
  const lang = useLang();
  const { route: analysis } = useStoredRoute();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [manualMode, setManualMode] = useState<Mode | null>(null);
  const [manualFeatured, setManualFeatured] = useState<string | null>(null);
  const [runId, setRunId] = useState(0);
  const [notice, setNotice] = useState<NoticeKey | null>(null);
  const [placeId, setPlaceId] = useState<string | null>(null);
  const [zoneQuery, setZoneQuery] = useState("");
  const [zonePicked, setZonePicked] = useState<string | null>(null);
  const [transitLineFilter, setTransitLineFilter] = useState("");
  const [showSamples, setShowSamples] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const resultRef = useRef<HTMLElement>(null);
  const specimenRef = useRef<HTMLElement>(null);
  const sourceRef = useRef<Source | null>(null);
  const mode: Mode = manualMode ?? analysis?.mode ?? "colectivo";
  const modeRef = useRef<Mode>(mode);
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
  const sampleSlug =
    manualFeatured ??
    (analysis?.sampleSlug && SAMPLES.some((item) => item.slug === analysis.sampleSlug)
      ? analysis.sampleSlug
      : SAMPLES[0].slug);
  const sample = SAMPLES.find((item) => item.slug === sampleSlug) ?? SAMPLES[0];
  const hasCustomRoute = Boolean(analysis && !analysis.sampleSlug);
  const hasActiveRoute = Boolean(analysis);
  const waterPoints = analysis?.waterPoints ?? [];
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
          line: zoneSample.line,
          search: normText(
            `${localized.name} ${localized.kind} ${zoneSample.line} ${(ZONE_SEARCH[base.id]?.[lang] ?? []).join(" ")}`
          ),
        };
      }).filter((entry): entry is NonNullable<typeof entry> => entry !== null),
    [lang]
  );
  const zoneQueryNorm = normText(zoneQuery);
  const zoneResults = useMemo(() => {
    const lineEntries = transitLineFilter
      ? zoneEntries.filter((entry) => entry.line === transitLineFilter)
      : zoneEntries;
    if (!zoneQueryNorm) return lineEntries;
    const tokens = zoneQueryNorm.split(/\s+/).filter(Boolean);
    return lineEntries.filter((entry) => tokens.every((token) => entry.search.includes(token)));
  }, [transitLineFilter, zoneEntries, zoneQueryNorm]);
  const typedTransitLine = zoneQueryNorm
    .split(/\s+/)
    .find((token) => TRANSIT_LINES.some((line) => normText(line.number) === token));
  const requestedTransitLine = transitLineFilter || typedTransitLine || "";
  const noSampleLine =
    requestedTransitLine && !SAMPLES.some((item) => item.line === requestedTransitLine)
      ? requestedTransitLine
      : null;
  const pickedZone = zonePicked ? zoneEntries.find((entry) => entry.slug === zonePicked) : null;

  const pickZone = useCallback((slug: string) => {
    setManualFeatured(slug);
    setZonePicked(slug);
    setShowSamples(true);
    const card = specimenRef.current;
    if (card && window.matchMedia("(max-width: 940px)").matches) {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      card.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    }
  }, []);

  // Mantiene el idioma y el modo actuales a mano para los handlers.
  useEffect(() => {
    langRef.current = lang;
  }, [lang]);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  // Recupera la fuente del último recorrido guardado para recalcular modo o idioma.
  useEffect(() => {
    if (!analysis) return;
    const savedSample = analysis.sampleSlug
      ? SAMPLES.find((item) => item.slug === analysis.sampleSlug)
      : undefined;
    sourceRef.current = {
      gpx: analysis.gpx,
      name: savedSample?.title ?? analysis.name,
      nameEn: savedSample?.titleEn,
      line: analysis.line,
      sampleSlug: analysis.sampleSlug ?? undefined,
    };
  }, [analysis]);

  // Si se pidió el PDF desde Archivos, espera el mapa y abre la impresión.
  useEffect(() => {
    if (!consumePrintRequest()) return;
    const timer = window.setTimeout(() => window.print(), 900);
    return () => window.clearTimeout(timer);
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
            sampleSlug: source.sampleSlug,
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
          waterPoints?: WaterPoint[];
          nearbyWiki?: NearbyWiki | null;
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

        const next: Analysis = {
          name: data.name ?? runName,
          transport,
          mode: data.mode ?? accessMode,
          line,
          mapUrl: data.mapUrl ?? "https://www.google.com/maps",
          stats: data.stats,
          kitHtml: data.kitHtml,
          profile: data.profile ?? [],
          track: data.track ?? [],
          waterPoints: data.waterPoints ?? [],
          nearbyWiki: data.nearbyWiki ?? null,
          gpx: source.gpx,
          qrSvg: data.qrSvg ?? "",
          sampleSlug: source.sampleSlug ?? null,
        };
        writeStoredRoute(next);
        setRunId((value) => value + 1);
        if (key === "upload") {
          const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "auto"
            : "smooth";
          window.setTimeout(
            () => resultRef.current?.scrollIntoView({ behavior, block: "start" }),
            0
          );
        }
        if (award) addMates(10);
      } catch (err) {
        if (seq !== seqRef.current) return;
        setError(err instanceof Error ? err.message : runText["err.unexpected"]);
      } finally {
        if (seq === seqRef.current) setBusy(null);
      }
    },
    []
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
          { gpx, name: target.title, nameEn: target.titleEn, line: target.line, sampleSlug: target.slug },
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
      setShowSamples(false);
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
      setManualMode(next);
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

  const downloadKit = useCallback(() => {
    if (!analysis) return;
    setNotice(downloadKitFile(analysis));
  }, [analysis]);

  const openKit = useCallback(() => {
    if (!analysis) return;
    setNotice(openKitTab(analysis));
  }, [analysis]);

  const downloadGpx = useCallback(() => {
    if (!analysis) return;
    downloadGpxFile(analysis);
    setNotice("gpx");
  }, [analysis]);

  const printKit = useCallback(() => {
    if (!analysis) return;
    printPage();
  }, [analysis]);

  const profile = analysis?.profile ?? [];
  const eles = profile.map((p) => p[1]);
  const gainM = analysis?.stats.elevationGainM ?? null;
  const hasElevation = gainM !== null && eles.length >= 2;
  const isSampleRoute = Boolean(analysis?.sampleSlug);
  const minEle = hasElevation ? Math.round(Math.min(...eles)) : null;
  const maxEle = hasElevation ? Math.round(Math.max(...eles)) : null;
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
    <AppFrame onLangChange={changeLang}>
      <main>
        <section
          className={`hero${hasCustomRoute ? " hero-custom-route" : ""}${
            hasActiveRoute ? " hero-active-route" : ""
          }`}
          id="inicio"
        >
          <div className="hero-copy">
            {!hasActiveRoute ? (
              <>
                <h1 className="display">
                  {hasCustomRoute ? t["upload.readyTitle"] : t["hero.line1"]}
                  {!hasCustomRoute ? <span className="display-second">{t["hero.line2"]}</span> : null}
                </h1>
                <p className="supporting">
                  {hasCustomRoute ? t["upload.readyText"] : t["hero.supporting"]}
                </p>
              </>
            ) : null}
            {!hasActiveRoute && !hasCustomRoute ? (
              <div className="hero-features" aria-label="MateRuta features">
                <span>{t["hero.featureMap"]}</span>
                <span>{t["hero.featureOffline"]}</span>
                <span>{t["hero.featureNoAccount"]}</span>
              </div>
            ) : null}

            <div className="zone-finder">
              <span className="field-label" id="zone-finder-label">
                {t["hero.search"]}
              </span>
              <div className="zone-search-row">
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
                <label className="zone-transit-filter">
                  <span className="sr-only">{t["zoneFinder.transitFilter"]}</span>
                  <select
                    value={transitLineFilter}
                    aria-label={t["zoneFinder.transitFilter"]}
                    onChange={(event) => {
                      const line = event.target.value;
                      setTransitLineFilter(line);
                      const match = SAMPLES.find((item) => item.line === line);
                      if (match) pickZone(match.slug);
                      else if (line) {
                        setShowSamples(false);
                        setManualFeatured(null);
                        setZonePicked(null);
                      }
                    }}
                  >
                    <option value="">{t["zoneFinder.allTransit"]}</option>
                    {TRANSIT_LINES.map((line) => {
                      const hasSample = SAMPLES.some((item) => item.line === line.number);
                      return (
                        <option key={line.number} value={line.number}>
                          {t["zoneFinder.lineOption"]} {line.number}
                          {hasSample ? "" : ` · ${t["zoneFinder.lineSoon"]}`}
                        </option>
                      );
                    })}
                  </select>
                </label>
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
                {noSampleLine
                  ? fill(t["zoneFinder.noSampleLine"], { line: noSampleLine })
                  : zoneQueryNorm && zoneResults.length === 0
                  ? t["zoneFinder.none"]
                  : pickedZone && !zoneQueryNorm
                    ? fill(t["zoneFinder.picked"], { name: pickedZone.name })
                    : t["zoneFinder.help"]}
              </p>
              <ReloadLink className="zone-transit-link" href="/transporte">
                {t["zoneFinder.moreTransit"]}
              </ReloadLink>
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
              {hasCustomRoute ? (
                <button
                  type="button"
                  className="btn btn-text upload-samples-toggle"
                  aria-expanded={showSamples}
                  onClick={() => setShowSamples((visible) => !visible)}
                >
                  {showSamples ? t["upload.samplesHide"] : t["upload.samplesShow"]}
                </button>
              ) : null}
              <input
                ref={fileRef}
                className="upload-input"
                type="file"
                accept=".gpx,application/gpx+xml,application/xml,text/xml"
                onChange={(event) => handleFile(event.target.files?.[0])}
              />
            </div>
          </div>

          {!hasCustomRoute || showSamples ? (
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
                      setManualFeatured(item.slug);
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
                interactive
                controls
                lang={lang}
                waterPoints={sample.waterReferences?.map((point) => ({ ...point, simulated: true }))}
              />
            </div>

            <dl className="specimen-facts">
              <div>
                <dt>{t["specimen.distance"]}</dt>
                <dd>{sample.km.toFixed(1)} km</dd>
              </div>
              <div>
                <dt>{t["specimen.gain"]}</dt>
                <dd>{sample.gain === null ? t["elevation.unavailable"] : `${sample.gain} m`}</dd>
              </div>
              <div>
                <dt>{t["specimen.onfoot"]}</dt>
                <dd>{sample.minutes}</dd>
              </div>
            </dl>
            {sample.gain !== null ? <p className="specimen-note">{t["elevation.sampleNote"]}</p> : null}

            <button
              type="button"
              className="btn btn-filled specimen-cta"
              onClick={() => analyzeSample(sample)}
              disabled={busy !== null}
            >
              {busy === sample.slug ? busyText : t["specimen.cta"]}
            </button>
            </aside>
          ) : null}
        </section>

        <section className="result" aria-live="polite" ref={resultRef}>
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
                    waterPoints={waterPoints}
                    onSelect={setPlaceId}
                    lang={lang}
                  />
                </div>

                <div className="card card-elevated chart-card">
                  <div className="card-cap">
                    <span className="label-large">{t["result.elevation"]}</span>
                    <span className="body-small">
                      {hasElevation && minEle !== null && maxEle !== null
                        ? fill(t["result.range"], { min: minEle, max: maxEle })
                        : t["result.rangeUnavailable"]}
                    </span>
                  </div>
                  <p className="body-small chart-intro">
                    {hasElevation
                      ? isSampleRoute
                        ? t["result.elevationIntroSample"]
                        : t["result.elevationIntro"]
                      : t["result.elevationUnavailable"]}
                  </p>
                  {hasElevation && gainM !== null && minEle !== null && maxEle !== null ? (
                    <>
                      <ProfileChart
                        key={runId}
                        points={profile}
                        ariaLabel={fill(t["map.elevationAria"], { min: minEle, max: maxEle })}
                        axisLabel={t["result.elevationAxis"]}
                        startLabel={t["result.start"]}
                        endLabel={t["result.end"]}
                      />
                      <p className="body-small chart-read">
                        {fill(isSampleRoute ? t["result.gainLineSample"] : t["result.gainLine"], {
                          min: minEle,
                          max: maxEle,
                          diff: Math.max(0, maxEle - minEle),
                          gain: Math.round(gainM),
                          km: analysis.stats.distanceKm.toFixed(1),
                        })}
                      </p>
                    </>
                  ) : null}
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
                  {gainM !== null ? (
                    <span className="stat-value">
                      {Math.round(gainM)} <small>m</small>
                    </span>
                  ) : (
                    <span className="stat-value stat-missing">{t["elevation.unavailable"]}</span>
                  )}
                  <span className="stat-hint">
                    {gainM !== null
                      ? isSampleRoute
                        ? t["stat.gainHintSample"]
                        : t["stat.gainHint"]
                      : t["stat.gainHintUnavailable"]}
                  </span>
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

              <section className="result-kit reveal" aria-labelledby="result-kit-title">
                <div>
                  <h3 id="result-kit-title">{t["result.kitTitle"]}</h3>
                  <p>{t["files.kitNote"]}</p>
                </div>
                <button type="button" className="btn btn-filled" onClick={downloadKit}>
                  {t["action.kit"]}
                </button>
              </section>

              <section className="water-points reveal" aria-labelledby="water-points-title">
                <div className="water-points-head">
                  <h3 id="water-points-title">{t["result.waterTitle"]}</h3>
                  <p>
                    {waterPoints.some((point) => point.simulated)
                      ? t["result.waterSimulated"]
                      : waterPoints.length
                        ? t["result.waterGpx"]
                        : t["result.waterNone"]}
                  </p>
                </div>
                {waterPoints.length ? (
                  <ol>
                    {waterPoints.map((point, index) => (
                      <li key={`${point.name}-${point.routeKm}`}>
                        <span className="water-point-name">{point.name}</span>
                        <span className="water-point-distance">
                          {fill(t["result.waterAt"], { km: point.routeKm.toFixed(2) })}
                          {index
                            ? ` · ${fill(t["result.waterFromPrevious"], {
                                km: point.fromPreviousKm.toFixed(2),
                              })}`
                            : ` · ${t["result.waterFromStart"]}`}
                        </span>
                        {point.simulated ? (
                          <span className="water-point-tag">{t["result.waterSimulatedTag"]}</span>
                        ) : null}
                      </li>
                    ))}
                  </ol>
                ) : null}
              </section>

              <ZoneSection zone={zone} numbers={numbers} lang={lang} onSelect={setPlaceId} />

              {!zone && analysis.nearbyWiki ? (
                <section className="nearby-wiki reveal" aria-labelledby="nearby-wiki-title">
                  <div className="nearby-wiki-heading">
                    <h3 id="nearby-wiki-title">{t["result.nearbyTitle"]}</h3>
                    <p>
                      {fill(t["result.nearbyDistance"], {
                        km: analysis.nearbyWiki.distanceKm.toFixed(1),
                      })}
                    </p>
                  </div>
                  <h4>{analysis.nearbyWiki.title}</h4>
                  <p className="nearby-wiki-extract">{analysis.nearbyWiki.extract}</p>
                  <a href={analysis.nearbyWiki.url} target="_blank" rel="noreferrer">
                    {t["result.nearbySource"]}
                  </a>
                </section>
              ) : null}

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
                    clearStoredRoute();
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

        <section className="faq-block home-faq" aria-labelledby="faq-title">
          <h2 className="headline-small" id="faq-title">
            {t["faq.title"]}
          </h2>
          <div className="faq-list">
            {([1, 2, 3, 4, 5] as const).map((number) => (
              <details key={number} className="faq-item">
                <summary>{t[`faq.q${number}`]}</summary>
                <p>{t[`faq.a${number}`]}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
    </AppFrame>
  );
}

export { default } from "./LandingPage";
