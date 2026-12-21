/**
 * Static map for the offline kit.
 *
 * Fetches a small set of OpenStreetMap raster tiles around the route and embeds
 * them as base64 inside an inline SVG, so the downloaded HTML keeps its map with
 * no internet connection. Route line, start and end dots are drawn on top in the
 * same pixel space. Attribution is rendered inside the map.
 */

type LatLon = [number, number];
type WaterMarker = { point: LatLon; simulated?: boolean };

const TILE = 256;
const MAP_W = 640;
const MAP_H = 400;
const PAD = 54;
const MIN_ZOOM = 3;
const MAX_ZOOM = 17;
const MAX_TILES = 16;
const TILE_TIMEOUT_MS = 7000;
const USER_AGENT = "MateRuta/2.0 (+https://materuta.vercel.app/)";

function project(lat: number, lon: number, zoom: number): [number, number] {
  const scale = TILE * 2 ** zoom;
  const clamped = Math.max(-85.05112878, Math.min(85.05112878, lat));
  const sin = Math.sin((clamped * Math.PI) / 180);
  const x = ((lon + 180) / 360) * scale;
  const y = (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * scale;
  return [x, y];
}

function bounds(xs: number[], ys: number[]) {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (let i = 0; i < xs.length; i += 1) {
    if (xs[i] < minX) minX = xs[i];
    if (xs[i] > maxX) maxX = xs[i];
    if (ys[i] < minY) minY = ys[i];
    if (ys[i] > maxY) maxY = ys[i];
  }
  return { minX, maxX, minY, maxY };
}

function pickZoom(points: LatLon[]) {
  for (let z = MAX_ZOOM; z >= MIN_ZOOM; z -= 1) {
    const pts = points.map(([lat, lon]) => project(lat, lon, z));
    const xs = pts.map((p) => p[0]);
    const ys = pts.map((p) => p[1]);
    const b = bounds(xs, ys);
    if (b.maxX - b.minX <= MAP_W - PAD * 2 && b.maxY - b.minY <= MAP_H - PAD * 2) {
      return { zoom: z, pts };
    }
  }
  return { zoom: MIN_ZOOM, pts: points.map(([lat, lon]) => project(lat, lon, MIN_ZOOM)) };
}

async function fetchTile(z: number, x: number, y: number): Promise<string | null> {
  try {
    const res = await fetch(`https://tile.openstreetmap.org/${z}/${x}/${y}.png`, {
      headers: {
        "User-Agent": USER_AGENT,
        Accept: "image/png,image/*;q=0.8",
      },
      signal: AbortSignal.timeout(TILE_TIMEOUT_MS),
    });
    if (!res.ok) return null;
    const type = res.headers.get("content-type") ?? "";
    if (!type.startsWith("image/")) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    if (!buf.length) return null;
    return `data:${type};base64,${buf.toString("base64")}`;
  } catch {
    return null;
  }
}

export async function buildRouteMapSvg(
  track: LatLon[],
  waterPoints: WaterMarker[] = []
): Promise<string> {
  if (track.length < 2) throw new Error("route too short for map");

  const { zoom } = pickZoom([...track, ...waterPoints.map((item) => item.point)]);
  const pts = track.map(([lat, lon]) => project(lat, lon, zoom));
  const markerPts = waterPoints.map((item) => project(item.point[0], item.point[1], zoom));
  const allPts = [...pts, ...markerPts];
  const xs = allPts.map((p) => p[0]);
  const ys = allPts.map((p) => p[1]);
  const b = bounds(xs, ys);
  const cx = (b.minX + b.maxX) / 2;
  const cy = (b.minY + b.maxY) / 2;
  const left = cx - MAP_W / 2;
  const top = cy - MAP_H / 2;

  const maxIndex = 2 ** zoom - 1;
  const minTileX = Math.floor(left / TILE);
  const maxTileX = Math.floor((left + MAP_W - 1) / TILE);
  const minTileY = Math.max(0, Math.floor(top / TILE));
  const maxTileY = Math.min(maxIndex, Math.floor((top + MAP_H - 1) / TILE));

  const jobs: { x: number; y: number; px: number; py: number }[] = [];
  for (let ty = minTileY; ty <= maxTileY; ty += 1) {
    for (let tx = minTileX; tx <= maxTileX; tx += 1) {
      const wrapped = ((tx % (maxIndex + 1)) + (maxIndex + 1)) % (maxIndex + 1);
      jobs.push({
        x: wrapped,
        y: ty,
        px: tx * TILE - left,
        py: ty * TILE - top,
      });
    }
  }

  const limited = jobs.slice(0, MAX_TILES);
  const tiles = await Promise.all(
    limited.map(async (job) => ({
      ...job,
      href: await fetchTile(zoom, job.x, job.y),
    }))
  );

  const tileSvg = tiles
    .filter((tile) => tile.href)
    .map(
      (tile) =>
        `<image href="${tile.href}" x="${tile.px.toFixed(1)}" y="${tile.py.toFixed(
          1
        )}" width="${TILE}" height="${TILE}" preserveAspectRatio="none"/>`
    )
    .join("");

  const points = pts
    .map(([px, py]) => `${(px - left).toFixed(1)},${(py - top).toFixed(1)}`)
    .join(" ");
  const start = pts[0];
  const end = pts[pts.length - 1];
  const sx = (start[0] - left).toFixed(1);
  const sy = (start[1] - top).toFixed(1);
  const ex = (end[0] - left).toFixed(1);
  const ey = (end[1] - top).toFixed(1);
  const markersSvg = markerPts
    .map((point, index) => {
      const fill = waterPoints[index].simulated ? "#f6c445" : "#0c5b4b";
      const x = point[0] - left - 8;
      const y = point[1] - top - 18;
      return `<path d="M8 1C6 5 2 9 2 13a6 6 0 0 0 12 0c0-4-4-8-6-12Z" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" fill="${fill}" stroke="#ffffff" stroke-width="2.5"/>`;
    })
    .join("");

  const attr = "© OpenStreetMap contributors";
  const attrW = 186;
  const attrH = 20;

  return [
    `<svg viewBox="0 0 ${MAP_W} ${MAP_H}" width="100%" height="auto" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Mapa del recorrido con el trazado sobre OpenStreetMap">`,
    `<defs><clipPath id="kit-map-clip"><rect x="0" y="0" width="${MAP_W}" height="${MAP_H}"/></clipPath></defs>`,
    `<rect x="0" y="0" width="${MAP_W}" height="${MAP_H}" fill="#dfe7dc"/>`,
    `<g clip-path="url(#kit-map-clip)">`,
    tileSvg,
    `<polyline points="${points}" fill="none" stroke="#ffffff" stroke-opacity="0.92" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`,
    `<polyline points="${points}" fill="none" stroke="#e4572e" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>`,
    `<circle cx="${sx}" cy="${sy}" r="6.5" fill="#1c2a22" stroke="#ffffff" stroke-width="2.4"/>`,
    `<circle cx="${ex}" cy="${ey}" r="6.5" fill="#dc4820" stroke="#ffffff" stroke-width="2.4"/>`,
    markersSvg,
    `</g>`,
    `<rect x="${MAP_W - attrW - 6}" y="${MAP_H - attrH - 6}" width="${attrW}" height="${attrH}" rx="3" fill="#ffffff" fill-opacity="0.82"/>`,
    `<text x="${MAP_W - 14}" y="${MAP_H - 13}" text-anchor="end" font-family="Trebuchet MS, Arial, sans-serif" font-size="11" fill="#1c2a22">${attr}</text>`,
    `</svg>`,
  ].join("");
}
