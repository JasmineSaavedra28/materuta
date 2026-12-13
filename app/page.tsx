"use client";

import { useCallback, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import RouteMapLive from "./RouteMapLive";
import PlaceSheet from "./PlaceSheet";
import sampleData from "./sample-data.json";
import { GENERIC_NUMBERS, matchZone, type Zone } from "./zone-lib";
import { PHOTOGRAPHY, type Photo } from "./site-content";

type Point = [number, number];

type Sample = {
  slug: string;
  line: string;
  title: string;
  place: string;
  km: number;
  gain: number;
  minutes: string;
  track: Point[];
};

const SAMPLES = sampleData as Sample[];

type Mode = "colectivo" | "bici" | "pie" | "auto";

const MODES: { id: Mode; label: string }[] = [
  { id: "colectivo", label: "Colectivo" },
  { id: "bici", label: "Bici" },
  { id: "pie", label: "A pie" },
  { id: "auto", label: "Auto" },
];

const MODE_TEXT: Record<Mode, string> = {
  colectivo: "Llegás en colectivo",
  bici: "Llegás en bici",
  pie: "Llegás caminando",
  auto: "Llegás en auto",
};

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
  line: string | null;
};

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

function slugify(value: string): string {
  const slug = value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  return slug || "ruta";
}

function ProfileChart({ points }: { points: Point[] }) {
  if (points.length < 2) return null;

  const W = 720;
  const H = 200;
  const padX = 6;
  const padY = 16;
  const eles = points.map((p) => p[1]);
  const min = Math.min(...eles);
  const max = Math.max(...eles);
  const range = max - min || 1;

  const coords = points.map(([t, e]) => {
    const x = padX + t * (W - padX * 2);
    const y = H - padY - ((e - min) / range) * (H - padY * 2);
    return [x, y] as const;
  });

  const line = coords
    .map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`)
    .join(" ");
  const area = `${line} L${(W - padX).toFixed(1)},${H - padY} L${padX},${H - padY} Z`;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="chart-svg"
      role="img"
      aria-label={`Perfil de elevación entre ${Math.round(min)} y ${Math.round(max)} metros`}
    >
      <defs>
        <linearGradient id="terrain" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#005b54" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#005b54" stopOpacity="0.02" />
        </linearGradient>
      </defs>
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
    </svg>
  );
}

function ZoneSection({
  zone,
  onSelect,
}: {
  zone: Zone | null;
  onSelect: (id: string) => void;
}) {
  return (
    <section className="zone-sheet reveal" aria-labelledby="zone-title">
      <div className="zone-head">
        <h2 className="title-medium" id="zone-title">
          {zone ? zone.name : "La zona"}
        </h2>
        <p className="body-small">
          {zone ? zone.kind : "Números útiles en Argentina"}
        </p>
      </div>

      {zone ? (
        <>
          <div className="zone-col">
            <h3 className="label-large">Para ver</h3>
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
            <p className="zone-hint">Tocá un lugar para ver foto y datos.</p>
          </div>

          <div className="zone-col">
            <h3 className="label-large">Para saber</h3>
            <ul className="zone-list">
              {zone.facts.map((fact) => (
                <li key={fact}>{fact}</li>
              ))}
            </ul>
          </div>

          <div className="zone-col zone-em">
            <h3 className="label-large">Si hay una emergencia</h3>
            {zone.emergencies.length ? (
              <ul className="zone-list">
                {zone.emergencies.map((item) => (
                  <li key={item.name}>{item.name}</li>
                ))}
              </ul>
            ) : null}
            <p className="zone-note">{zone.emergencyNote}</p>
            <dl className="zone-numbers">
              {GENERIC_NUMBERS.map((item) => (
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
          <h3 className="label-large">Si hay una emergencia</h3>
          <p className="zone-note">
            Esta ruta no está en las tres zonas con ficha propia. Estos números sirven en todo el
            país.
          </p>
          <dl className="zone-numbers">
            {GENERIC_NUMBERS.map((item) => (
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
          <h3 className="label-large">Dónde comer y comprar</h3>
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
            Datos de OpenStreetMap, pueden cambiar. Para verlos al día:{" "}
            <a
              href={`https://www.google.com/maps/search/restaurantes/@${zone.center[0]},${zone.center[1]},15z?hl=es`}
              target="_blank"
              rel="noreferrer"
            >
              abrí la zona en Google Maps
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

function PhotographySection() {
  const { photos, instagram, venture, ventureName } = PHOTOGRAPHY;
  const ordered = photos.length ? interleavePhotos(photos) : photos;
  if (!photos.length && !instagram && !venture) return null;

  return (
    <section className="gallery" aria-labelledby="gallery-title">
      <div className="gallery-head">
        <h2 className="headline-small" id="gallery-title">
          {photos.length ? "Las salidas, en fotos" : "Fotos de las salidas"}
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
                  alt={photo.alt}
                  width={photo.width}
                  height={photo.height}
                  sizes="(max-width: 720px) 100vw, 33vw"
                />
                <figcaption>
                  <span>{photo.zone}</span>
                  {photo.alt}
                </figcaption>
              </figure>
            ))}
          </div>
          <p className="gallery-credit">
            Fotos de{" "}
            {instagram ? (
              <a href={instagram} target="_blank" rel="noreferrer">
                Jaz Saavedra
              </a>
            ) : (
              "Jaz Saavedra"
            )}{" "}
            en las salidas de{" "}
            {venture ? (
              <a href={venture} target="_blank" rel="noreferrer">
                {ventureName}
              </a>
            ) : (
              ventureName
            )}
            .
            {venture ? (
              <>
                {" "}
                ¿Fuiste? Etiquetá a{" "}
                <a href={venture} target="_blank" rel="noreferrer">
                  @pura.aventura.mdq
                </a>{" "}
                en tus fotos.
              </>
            ) : null}
          </p>
        </>
      ) : (
        <div className="gallery-copy">
          <p>
            Acá van las fotos que saca Jaz Saavedra en las salidas de {ventureName}. Por
            ahora están en{" "}
            {instagram ? (
              <a href={instagram} target="_blank" rel="noreferrer">
                su Instagram
              </a>
            ) : (
              "su Instagram"
            )}
            .
          </p>
          <p>
            Para caminar en grupo,{" "}
            {venture ? (
              <a href={venture} target="_blank" rel="noreferrer">
                {ventureName}
              </a>
            ) : (
              <b>{ventureName}</b>
            )}{" "}
            es el emprendimiento de Fernanda, coordinadora de salidas en Mar del Plata.
          </p>
        </div>
      )}
    </section>
  );
}

export default function Home() {
  const mates = useSyncExternalStore(subscribeMates, readMates, serverMates);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [mode, setMode] = useState<Mode>("colectivo");
  const [featured, setFeatured] = useState<string>(SAMPLES[0].slug);
  const [runId, setRunId] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);
  const [placeId, setPlaceId] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const sourceRef = useRef<Source | null>(null);

  const sample = SAMPLES.find((item) => item.slug === featured) ?? SAMPLES[0];

  const addMates = useCallback((amount: number) => {
    try {
      window.localStorage.setItem(MATES_KEY, String(readMates() + amount));
      window.dispatchEvent(new Event(MATES_EVENT));
    } catch {
      /* almacenamiento no disponible */
    }
  }, []);

  const run = useCallback(
    async (source: Source, accessMode: Mode, key: string, award: boolean) => {
      setBusy(key);
      setError(null);
      setNotice(null);
      setPlaceId(null);
      sourceRef.current = source;

      const transport = source.line ? `línea ${source.line}` : MODE_TEXT[accessMode];

      try {
        const res = await fetch("/api/analyze-gpx", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ gpx: source.gpx, name: source.name, transport, mode: accessMode }),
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

        if (!res.ok || !data.ok || !data.stats || !data.kitHtml) {
          throw new Error(data.error || "No pudimos analizar la ruta.");
        }

        setAnalysis({
          name: data.name ?? source.name,
          transport,
          mode: data.mode ?? accessMode,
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
        setError(err instanceof Error ? err.message : "Error inesperado.");
      } finally {
        setBusy(null);
      }
    },
    [addMates]
  );

  const analyzeSample = useCallback(
    async (target: Sample) => {
      setBusy(target.slug);
      setError(null);
      try {
        const res = await fetch(`/samples/${target.slug}.gpx`);
        if (!res.ok) {
          throw new Error("No pudimos cargar el recorrido de ejemplo. Probá de nuevo en un momento.");
        }
        const gpx = await res.text();
        await run({ gpx, name: target.title, line: target.line }, mode, target.slug, true);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Error inesperado.");
        setBusy(null);
      }
    },
    [mode, run]
  );

  const handleFile = useCallback(
    async (file: File | undefined) => {
      if (!file) return;
      if (!file.name.toLowerCase().endsWith(".gpx")) {
        setError("Subí un archivo .gpx exportado de Wikiloc o Strava.");
        return;
      }
      const text = await file.text();
      await run({ gpx: text, name: file.name.replace(/\.gpx$/i, ""), line: null }, mode, "upload", true);
    },
    [mode, run]
  );

  const changeMode = useCallback(
    (next: Mode) => {
      setMode(next);
      const source = sourceRef.current;
      if (source && analysis) {
        void run(source, next, "mode", false);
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
    setNotice("Kit descargado. Está en tu carpeta de descargas y funciona sin señal.");
  }, [analysis, addMates, kitBlobUrl]);

  const openKit = useCallback(() => {
    if (!analysis) return;
    const url = kitBlobUrl();
    const win = window.open(url, "_blank", "noopener,noreferrer");
    if (win) {
      setNotice("Kit abierto en otra pestaña. Guardalo con Ctrl+S si querés tenerlo a mano.");
    } else {
      setNotice("El navegador bloqueó la pestaña nueva. Habilitala o usá el botón de descarga.");
    }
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
    setNotice("Recorrido .gpx descargado. Abrilo en Wikiloc, OsmAnd o Google Earth.");
  }, [analysis]);

  const printKit = useCallback(() => {
    if (!analysis) return;
    window.print();
  }, [analysis]);

  const unlocked = mates >= REWARD_AT;
  const progress = Math.min(100, Math.round((mates / REWARD_AT) * 100));
  const profile = analysis?.profile ?? [];
  const eles = profile.map((p) => p[1]);
  const minEle = eles.length ? Math.round(Math.min(...eles)) : 0;
  const maxEle = eles.length ? Math.round(Math.max(...eles)) : 0;
  const recomputing = busy === "mode";
  const zone = analysis ? matchZone(analysis.track) : null;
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

  const accessLine = analysis
    ? analysis.mode === "colectivo"
      ? analysis.transport.startsWith("línea")
        ? `Colectivo, línea ${analysis.transport.replace(/^línea\s*/i, "")}`
        : "Llegás en colectivo"
      : MODE_TEXT[analysis.mode]
    : "";

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">MateRuta</div>
        <div className="topbar-end">
          <span className="chip-mates" aria-label={`${mates} Mates`}>
            <span aria-hidden="true">🧉</span>
            {mates}
          </span>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <h1 className="display">
              Caminá más.
              <span className="display-second">Dejá menos huella.</span>
            </h1>
            <p className="supporting">
              Tres recorridos reales de la zona, con el mapa y los números antes de salir. Elegí
              cómo llegás y mirá cuánto caminás y cuánto CO₂ evitás. Sin registro.
            </p>

            <div className="field">
              <span className="field-label" id="access-label">
                ¿Cómo llegás?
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
                    {option.label}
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
                {busy === "upload" ? "Analizando…" : "Subir tu .gpx"}
              </button>
              <span className="hint">Se procesa y no se guarda.</span>
              <input
                ref={fileRef}
                className="upload-input"
                type="file"
                accept=".gpx,application/gpx+xml,application/xml,text/xml"
                onChange={(event) => handleFile(event.target.files?.[0])}
              />
            </div>
          </div>

          <aside className="card card-elevated specimen" aria-label="Recorrido de ejemplo">
            <div className="specimen-head">
              <div className="segmented segmented-small" role="tablist" aria-label="Elegí un recorrido">
                {SAMPLES.map((item) => (
                  <button
                    key={item.slug}
                    type="button"
                    role="tab"
                    aria-selected={item.slug === sample.slug}
                    className="segment"
                    onClick={() => setFeatured(item.slug)}
                  >
                    {item.line}
                  </button>
                ))}
              </div>
              <h2 className="title-medium">{sample.title}</h2>
              <p className="body-small">{sample.place}</p>
            </div>

            <div className="specimen-map">
              <RouteMapLive
                track={sample.track}
                name={sample.title}
                interactive={false}
                controls={false}
              />
            </div>

            <dl className="specimen-facts">
              <div>
                <dt>Distancia</dt>
                <dd>{sample.km.toFixed(1)} km</dd>
              </div>
              <div>
                <dt>Desnivel</dt>
                <dd>{sample.gain} m</dd>
              </div>
              <div>
                <dt>A pie</dt>
                <dd>{sample.minutes}</dd>
              </div>
            </dl>

            <button
              type="button"
              className="btn btn-filled specimen-cta"
              onClick={() => analyzeSample(sample)}
              disabled={busy !== null}
            >
              {busy === sample.slug ? "Analizando…" : "Analizar este recorrido"}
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
                Analizando el recorrido.
              </p>
            </>
          ) : null}

          {!analysis && busy === null && !error ? (
            <p className="empty-card">
              El mapa de arriba es el recorrido real: abrilo y ves el trazado completo, el tiempo a
              pie, el desnivel y el CO₂ que ahorrás. También podés subir tu propio archivo.
            </p>
          ) : null}

          {analysis ? (
            <>
              <div className="result-head">
                <div>
                  <h2 className="headline-small">{analysis.name}</h2>
                  <p className="access-line">
                    {recomputing ? "Recalculando con este acceso…" : accessLine}
                  </p>
                </div>
                <a className="btn btn-text" href={analysis.mapUrl} target="_blank" rel="noreferrer">
                  Ver en Google Maps
                </a>
              </div>

              <div className="visuals reveal">
                <div className="card card-elevated map-card">
                  <RouteMapLive
                    track={analysis.track}
                    name={analysis.name}
                    places={places}
                    onSelect={setPlaceId}
                  />
                </div>

                <div className="card card-elevated chart-card">
                  <div className="card-cap">
                    <span className="label-large">Perfil de elevación</span>
                    <span className="body-small">
                      {minEle} a {maxEle} m
                    </span>
                  </div>
                  <ProfileChart key={runId} points={profile} />
                  <p className="body-small">
                    {Math.round(analysis.stats.elevationGainM)} m de desnivel en{" "}
                    {analysis.stats.distanceKm.toFixed(1)} km.
                  </p>
                </div>
              </div>

              <div className="stats reveal">
                <div className="card card-filled stat">
                  <span className="label-medium">Distancia</span>
                  <span className="stat-value">
                    {analysis.stats.distanceKm.toFixed(1)} <small>km</small>
                  </span>
                </div>
                <div className="card card-filled stat">
                  <span className="label-medium">Desnivel</span>
                  <span className="stat-value">
                    {Math.round(analysis.stats.elevationGainM)} <small>m</small>
                  </span>
                </div>
                <div className="card card-filled stat">
                  <span className="label-medium">Tiempo a pie</span>
                  <span className="stat-value">{analysis.stats.walkingTime}</span>
                </div>
                <div className="card card-filled stat stat-co2">
                  <span className="label-medium">CO₂ evitado</span>
                  <span className="stat-value">
                    {analysis.stats.co2AvoidedKg.toFixed(2)} <small>kg</small>
                  </span>
                </div>
              </div>

              <ZoneSection zone={zone} onSelect={setPlaceId} />

              {openPlace && zone ? (
                <PlaceSheet
                  key={openPlace.id}
                  place={openPlace}
                  zone={zone}
                  onClose={() => setPlaceId(null)}
                />
              ) : null}

              <div className="result-actions">
                <button type="button" className="btn btn-filled" onClick={printKit}>
                  Guardar PDF con el mapa
                </button>
                <button type="button" className="btn btn-tonal" onClick={downloadKit}>
                  Descargar kit offline
                </button>
                <button type="button" className="btn btn-text" onClick={downloadGpx}>
                  Descargar .gpx
                </button>
                <button type="button" className="btn btn-text" onClick={openKit}>
                  Ver kit
                </button>
                <button
                  type="button"
                  className="btn btn-text"
                  onClick={() => {
                    setAnalysis(null);
                    setError(null);
                    setNotice(null);
                    setPlaceId(null);
                    sourceRef.current = null;
                  }}
                >
                  Analizar otra ruta
                </button>
              </div>

              {notice ? (
                <p className="snackbar" role="status">
                  {notice}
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
                <p className="body-small">
                  Escaneá el QR para abrir el recorrido en el celular. El archivo .gpx completo se
                  descarga desde el kit offline.
                </p>
              </div>

              <p className="body-medium footnote">
                {analysis.mode === "auto"
                  ? "Yendo en auto no evitás CO₂: el número queda en cero y sirve como comparación. Probá colectivo, bici o a pie para ver la diferencia."
                  : "El CO₂ evitado compara este viaje con el auto particular: 0,12 kg por km, y el 75% de los turistas de Mar del Plata llega en auto."}
              </p>

              {PHOTOGRAPHY.venture && PHOTOGRAPHY.instagram ? (
                <p className="body-medium footnote community-note">
                  ¿Saliste a caminar? Subí tu foto y etiquetá a{" "}
                  <a href={PHOTOGRAPHY.venture} target="_blank" rel="noreferrer">
                    @pura.aventura.mdq
                  </a>{" "}
                  o{" "}
                  <a href={PHOTOGRAPHY.instagram} target="_blank" rel="noreferrer">
                    @jaz_saavedra
                  </a>
                  . Las buscamos ahí.
                </p>
              ) : null}
            </>
          ) : null}
        </section>

        <section className="mates-block" aria-labelledby="mates-title">
          <div className="mates-head">
            <p className="mates-kicker">Programa de Mates</p>
            <h2 className="headline-small" id="mates-title">
              Tus Mates
            </h2>
            <p className="mates-intro">
              Caminar suma. Cada ruta que analizás o kit que descargás te da Mates, y a los{" "}
              {REWARD_AT} se canjean por un beneficio en las salidas de Pura Aventura MDQ, el
              emprendimiento de Fernanda en Mar del Plata. Se guardan en este navegador, sin
              cuenta.
            </p>
          </div>

          <div className="mates-card">
            <div className="mates-count-row">
              <span className="mates-count">
                {mates} <span>Mates</span>
              </span>
              <span className="mates-goal">Meta {REWARD_AT}</span>
            </div>
            <div
              className="progress"
              role="progressbar"
              aria-valuenow={Math.min(mates, REWARD_AT)}
              aria-valuemin={0}
              aria-valuemax={REWARD_AT}
              aria-label="Progreso hacia el beneficio"
            >
              <span style={{ width: `${progress}%` }} />
            </div>
            <p className="mates-status">
              {unlocked
                ? "Llegaste a la meta. Escribile a Pura Aventura por Instagram para coordinar el beneficio."
                : `Te faltan ${REWARD_AT - mates} Mates para el beneficio.`}
            </p>
          </div>

          <div className="mates-steps">
            <div>
              <span>+10</span>
              <p>Por cada ruta que analizás.</p>
            </div>
            <div>
              <span>+10</span>
              <p>Por cada kit offline que descargás.</p>
            </div>
            <div>
              <span>{REWARD_AT}</span>
              <p>Para canjear en Pura Aventura MDQ.</p>
            </div>
          </div>

          <p className="mates-note">
            Los descuentos los está definiendo Fernanda. Cuando estén, se canjean en una salida
            mostrando este contador.
            {PHOTOGRAPHY.venture ? (
              <>
                {" "}
                <a href={PHOTOGRAPHY.venture} target="_blank" rel="noreferrer">
                  Conocé Pura Aventura MDQ
                </a>
                .
              </>
            ) : null}
          </p>
        </section>

        <PhotographySection />
      </main>

      <footer className="foot">
        <span>
          <b>MateRuta</b> · versión 1 · General Pueyrredón
        </span>
        <span>Rutas procesadas en un sandbox Linux de Luxor</span>
      </footer>
    </div>
  );
}
