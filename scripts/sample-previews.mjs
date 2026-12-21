/**
 * Genera app/sample-data.json a partir de los .gpx de public/samples.
 * Uso: node scripts/sample-previews.mjs
 * Los recorridos son fijos, así que el JSON se versiona con el repo.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = "C:/materuta";
const samples = [
  {
    slug: "laguna-de-los-padres",
    line: "717",
    title: "Laguna de los Padres",
    place: "Reserva Natural, acceso por Ruta 226",
  },
  {
    slug: "mar-chiquita",
    line: "221",
    title: "Balneario Parque Mar Chiquita",
    place: "Reserva de Biósfera, Partido de Mar Chiquita",
  },
  {
    slug: "chapadmalal-marquesado",
    line: "511",
    title: "El Marquesado y San Eduardo",
    place: "Corredor costero de Chapadmalal",
  },
];

function haversine(a, b) {
  const R = 6371.0088;
  const rad = Math.PI / 180;
  const dLat = (b[0] - a[0]) * rad;
  const dLon = (b[1] - a[1]) * rad;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function walkTime(km) {
  const total = Math.round((km / 4.5) * 60);
  if (total < 60) return `${total} min`;
  return `${Math.floor(total / 60)} h ${String(total % 60).padStart(2, "0")} min`;
}

const out = [];

for (const sample of samples) {
  const xml = readFileSync(join(root, "public", "samples", `${sample.slug}.gpx`), "utf8");
  const points = [];
  for (const tag of xml.match(/<trkpt\b[^>]*>[\s\S]*?<\/trkpt>/gi) ?? []) {
    const lat = tag.match(/lat="(-?\d+(?:\.\d+)?)"/i);
    const lon = tag.match(/lon="(-?\d+(?:\.\d+)?)"/i);
    const ele = tag.match(/<ele>(-?\d+(?:\.\d+)?)<\/ele>/i);
    if (lat && lon) points.push([Number(lat[1]), Number(lon[1]), ele ? Number(ele[1]) : null]);
  }

  const hasElevation = points.every((point) => point[2] !== null);
  let km = 0;
  let gain = 0;
  for (let i = 1; i < points.length; i += 1) {
    km += haversine(points[i - 1], points[i]);
    if (hasElevation) gain += Math.max(0, points[i][2] - points[i - 1][2]);
  }

  const step = Math.max(1, Math.ceil(points.length / 120));
  const track = points
    .filter((_, i) => i % step === 0 || i === points.length - 1)
    .map(([lat, lon]) => [Number(lat.toFixed(5)), Number(lon.toFixed(5))]);

  out.push({
    ...sample,
    km: Number(km.toFixed(2)),
    gain: hasElevation ? Math.round(gain) : null,
    minutes: walkTime(km),
    track,
  });
}

writeFileSync(join(root, "app", "sample-data.json"), `${JSON.stringify(out, null, 2)}\n`, "utf8");
console.log(
  out.map((s) => `${s.line} ${s.title}: ${s.km} km, ${s.gain} m, ${s.track.length} pts`).join("\n")
);
