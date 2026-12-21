import { NextResponse } from "next/server";
import { LuxorSandbox } from "@luxorai/sandbox";
import QRCode from "qrcode";
import { copy, fill, isLang, type Lang } from "../../i18n";
import { localizeNumbers, localizeZone } from "../../zone-i18n";
import { matchZone, type Zone } from "../../zone-lib";
import { buildRouteMapSvg } from "../../static-map";

export const runtime = "nodejs";
export const maxDuration = 60;

/**
 * Python analysis. Runs inside the Luxor Linux sandbox.
 * Standard library only (xml, math, json, html, datetime) so it stays fast.
 */
const PY_SCRIPT = `import json, math, os, datetime, base64
import xml.etree.ElementTree as ET

def local(tag):
    return tag.rsplit('}', 1)[-1]

with open('/home/tenki/route.gpx', 'r', encoding='utf-8') as f:
    gpx_text = f.read()
with open('/home/tenki/meta.json', 'r', encoding='utf-8') as f:
    meta = json.load(f)

root = ET.fromstring(gpx_text)
def read_points(point_tag):
  points = []
  for el in root.iter():
    if local(el.tag) == point_tag:
      try:
        lat = float(el.get('lat'))
        lon = float(el.get('lon'))
      except (TypeError, ValueError):
        continue
      ele = None
      for child in el:
        if local(child.tag) == 'ele' and child.text:
          try:
            value = float(child.text)
            if math.isfinite(value):
              ele = value
          except ValueError:
            ele = None
      points.append((lat, lon, ele))
  return points

pts = read_points('trkpt')
if len(pts) < 2:
  pts = read_points('rtept')

if len(pts) < 2:
  print(json.dumps({'ok': False, 'error': 'points'}))
  raise SystemExit(0)

def haversine(a, b):
    R = 6371.0088
    lat1, lon1 = a[0], a[1]
    lat2, lon2 = b[0], b[1]
    p1 = math.radians(lat1)
    p2 = math.radians(lat2)
    dp = math.radians(lat2 - lat1)
    dl = math.radians(lon2 - lon1)
    h = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * R * math.asin(math.sqrt(h))

distance = sum(haversine(pts[i], pts[i + 1]) for i in range(len(pts) - 1))
cum = [0.0]
for i in range(1, len(pts)):
    cum.append(cum[-1] + haversine(pts[i - 1], pts[i]))

water_words = ('agua', 'water', 'drinking', 'fountain', 'fuente', 'potable', 'refill', 'hydration', 'hidrat')
water_points = []
for el in root.iter():
  if local(el.tag) != 'wpt':
    continue
  try:
    lat = float(el.get('lat'))
    lon = float(el.get('lon'))
  except (TypeError, ValueError):
    continue
  fields = {}
  for child in el:
    key = local(child.tag)
    if key in ('name', 'desc', 'type') and child.text:
      fields[key] = child.text.strip()
  searchable = ' '.join(fields.values()).casefold()
  if not any(word in searchable for word in water_words):
    continue
  nearest_index = min(range(len(pts)), key=lambda index: haversine(pts[index], (lat, lon)))
  water_points.append({
    'name': fields.get('name') or fields.get('type') or 'Water point',
    'lat': lat,
    'lon': lon,
    'routeKm': round(cum[nearest_index], 2),
    'distanceFromRouteKm': round(min(haversine(point, (lat, lon)) for point in pts), 3),
  })
water_points.sort(key=lambda point: point['routeKm'])

WALK_KMH = 4.5
minutes = int(round(distance / WALK_KMH * 60))
if minutes < 60:
    walk = str(minutes) + ' min'
else:
    walk = str(minutes // 60) + ' h ' + str(minutes % 60).zfill(2) + ' min'

# Compare the chosen access mode against a private car.
# Average car: 0.12 kg CO2/km, and 75% of Mar del Plata tourists arrive by car.
CAR_KG_PER_KM = 0.12
SHARE_CAR = 0.75
MODE_EMISSION = {'colectivo': 0.04, 'bici': 0.0, 'pie': 0.0, 'auto': 0.12}
MODE_LABEL = {
    'es': {'colectivo': 'colectivo', 'bici': 'bici', 'pie': 'a pie', 'auto': 'auto'},
    'en': {'colectivo': 'bus', 'bici': 'bike', 'pie': 'on foot', 'auto': 'car'},
}
mode = str(meta.get('mode') or 'colectivo')
if mode not in MODE_EMISSION:
    mode = 'colectivo'
lang = str(meta.get('lang') or 'es')
if lang not in MODE_LABEL:
    lang = 'es'
mode_label = MODE_LABEL[lang][mode]
co2 = max(0.0, distance * (CAR_KG_PER_KM - MODE_EMISSION[mode]) * SHARE_CAR)

name = str(meta.get('name') or 'Recorrido')
transport = str(meta.get('transport') or '')

gpx_b64 = base64.b64encode(gpx_text.encode('utf-8')).decode('ascii')
gpx_slug = ''.join(c if c.isalnum() else '-' for c in name.lower()).strip('-') or 'ruta'

# Elevation profile, resampled along cumulative distance (80 samples) and
# lightly smoothed so single-point GPS/terrain noise does not fake hills.
# Only computed when every track point has a valid <ele>; missing elevations
# are never turned into 0 m.
start = pts[0]
end = pts[-1]
cum = [0.0]
for i in range(1, len(pts)):
    cum.append(cum[-1] + haversine(pts[i - 1], pts[i]))
total_d = cum[-1] or 1.0
has_elevation = all(p[2] is not None for p in pts)
profile = []
profile_svg = ''
gain = None
if has_elevation:
    SAMPLES_N = 80
    raw_eles = []
    j = 0
    for k in range(SAMPLES_N):
        target = total_d * k / (SAMPLES_N - 1)
        while j < len(cum) - 2 and cum[j + 1] < target:
            j += 1
        seg = cum[j + 1] - cum[j]
        frac = 0.0 if seg <= 0 else (target - cum[j]) / seg
        frac = max(0.0, min(1.0, frac))
        raw_eles.append(pts[j][2] + (pts[j + 1][2] - pts[j][2]) * frac)

    sm_eles = []
    for i in range(SAMPLES_N):
        a = max(0, i - 1)
        b = min(SAMPLES_N, i + 2)
        sm_eles.append(sum(raw_eles[a:b]) / (b - a))

    # Total climb counts sustained ups of at least 3 m (ignores micro noise).
    gain = 0.0
    low = sm_eles[0]
    high = sm_eles[0]
    for v in sm_eles[1:]:
        if v < low:
            low = v
            high = v
        elif v > high:
            high = v
            if high - low >= 3.0:
                gain += high - low
                low = v
                high = v

    min_e = min(sm_eles)
    max_e = max(sm_eles)
    for k in range(SAMPLES_N):
        profile.append([round(k / (SAMPLES_N - 1), 4), round(sm_eles[k], 1)])

    def nice_axis_top(v):
        v = max(float(v), 10.0)
        p = 10.0 ** math.floor(math.log10(v))
        n = v / p
        for step in (1.0, 1.2, 1.5, 2.0, 2.5, 3.0, 4.0, 5.0, 6.0, 8.0, 10.0):
            if n <= step + 1e-9:
                return step * p
        return 10.0 * p

    # The vertical scale starts at sea level (0 m) so flat routes stay flat.
    axis_top = nice_axis_top(max_e)
    W, H = 620, 150
    coords = []
    n = len(sm_eles)
    for i, e in enumerate(sm_eles):
        x = W * i / (n - 1)
        y = H - 18 - (e / axis_top) * (H - 36)
        coords.append(str(round(x, 1)) + ',' + str(round(y, 1)))
    KIT_AXIS = {
        'es': ('Altura', 'a', 'Salida', 'Llegada'),
        'en': ('Height', 'to', 'Start', 'Finish'),
    }
    axis_word, join_word, start_word, end_word = KIT_AXIS[lang]
    def round_m(v):
        return int(math.floor(v + 0.5))
    profile_svg = ''.join([
        '<svg viewBox="0 0 ', str(W), ' ', str(H), '" width="100%" height="auto" xmlns="http://www.w3.org/2000/svg">',
        '<rect x="0" y="0" width="', str(W), '" height="', str(H), '" fill="#e9e5d8"/>',
        '<line x1="0" y1="', str(H - 18), '" x2="', str(W), '" y2="', str(H - 18), '" stroke="#1c2a22" stroke-opacity="0.18"/>',
        '<line x1="0" y1="18" x2="', str(W), '" y2="18" stroke="#1c2a22" stroke-opacity="0.10" stroke-dasharray="3 5"/>',
        '<polygon fill="#17565e" fill-opacity="0.16" points="', ' '.join(coords), ' ', str(W), ',', str(H - 18), ' 0,', str(H - 18), '"/>',
        '<polyline fill="none" stroke="#17565e" stroke-width="2.4" stroke-linejoin="round" points="', ' '.join(coords), '"/>',
        '<text x="6" y="15" font-family="Georgia, serif" font-size="12" fill="#1c2a22" fill-opacity="0.62">',
        axis_word + ': ' + str(round_m(min(p[1] for p in profile))) + ' ' + join_word + ' ' + str(round_m(max(p[1] for p in profile))) + ' m</text>',
        '<text x="6" y="145" font-family="Georgia, serif" font-size="12" fill="#1c2a22" fill-opacity="0.62">', start_word, '</text>',
        '<text x="614" y="145" text-anchor="end" font-family="Georgia, serif" font-size="12" fill="#1c2a22" fill-opacity="0.62">', end_word, '</text>',
        '</svg>',
    ])


# Normalized route for the mini map (north up, aspect preserved).
lats = [p[0] for p in pts]
lons = [p[1] for p in pts]
min_lat, max_lat = min(lats), max(lats)
min_lon, max_lon = min(lons), max(lons)
cos_lat = math.cos(math.radians((min_lat + max_lat) / 2)) or 1.0
span_x = (max_lon - min_lon) * cos_lat
span_y = max_lat - min_lat
span = max(span_x, span_y) or 1.0
route = []
for (lat, lon, ele) in pts:
    x = ((lon - min_lon) * cos_lat) / span
    y = 1.0 - ((lat - min_lat) / span)
    route.append([round(x, 4), round(y, 4)])

# Mini map for the kit, drawn from the real GPX coordinates.
MW = MH = 240
MPAD = 14
mpts = []
for (x, y) in route:
    mpts.append(str(round(MPAD + x * (MW - MPAD * 2), 1)) + ',' + str(round(MPAD + y * (MH - MPAD * 2), 1)))
msx, msy = mpts[0].split(',')
mex, mey = mpts[-1].split(',')
route_svg = ''.join([
    '<svg viewBox="0 0 ', str(MW), ' ', str(MH), '" width="100%" height="auto" xmlns="http://www.w3.org/2000/svg">',
    '<rect x="0" y="0" width="', str(MW), '" height="', str(MH), '" fill="#e9e5d8"/>',
    '<rect x="0.5" y="0.5" width="', str(MW - 1), '" height="', str(MH - 1), '" fill="none" stroke="#1c2a22" stroke-opacity="0.18"/>',
    '<polyline fill="none" stroke="#e4572e" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" points="', ' '.join(mpts), '"/>',
    '<circle cx="', msx, '" cy="', msy, '" r="4.5" fill="#1c2a22"/>',
    '<circle cx="', mex, '" cy="', mey, '" r="4.5" fill="#17565e"/>',
    '</svg>',
])

def fmt_coord(p):
    return str(round(p[0], 5)) + ', ' + str(round(p[1], 5))

print(json.dumps({
    'ok': True,
    'name': name,
    'transport': transport,
    'stats': {
        'distanceKm': round(distance, 2),
        'elevationGainM': round(gain, 1) if gain is not None else None,
        'walkingTime': walk,
        'co2AvoidedKg': round(co2, 2),
        'points': len(pts),
    },
    'mode': mode,
    'modeLabel': mode_label,
    'waterPoints': water_points,
    'profile': profile,
    'profileSvg': profile_svg,
    'routeSvg': route_svg,
    'start': fmt_coord(start),
    'end': fmt_coord(end),
    'gpxB64': gpx_b64,
    'gpxSlug': gpx_slug,
    'date': datetime.date.today().isoformat(),
}))
`;

type AnalyzeBody = {
  gpx?: string;
  name?: string;
  transport?: string;
  mode?: string;
  lang?: string;
  sampleSlug?: string;
};

const ACCESS_MODES = ["colectivo", "bici", "pie", "auto"] as const;
type AccessMode = (typeof ACCESS_MODES)[number];

type Stats = {
  distanceKm: number;
  elevationGainM: number | null;
  walkingTime: string;
  co2AvoidedKg: number;
  points: number;
};

type WaterPoint = {
  name: string;
  lat: number;
  lon: number;
  routeKm: number;
  distanceFromRouteKm: number;
  fromPreviousKm?: number;
  simulated?: boolean;
};

type NearbyWiki = {
  title: string;
  extract: string;
  url: string;
  distanceKm: number;
};

function distanceKm(a: [number, number], b: [number, number]): number {
  const radius = 6371.0088;
  const radians = Math.PI / 180;
  const dLat = (b[0] - a[0]) * radians;
  const dLon = (b[1] - a[1]) * radians;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(a[0] * radians) * Math.cos(b[0] * radians) * Math.sin(dLon / 2) ** 2;
  return 2 * radius * Math.asin(Math.sqrt(h));
}

function locateOnRoute(point: [number, number], track: [number, number][]) {
  let routeKm = 0;
  let bestDistance = Number.POSITIVE_INFINITY;
  let bestRouteKm = 0;
  let distanceAlong = 0;
  for (let index = 0; index < track.length; index += 1) {
    const currentDistance = distanceKm(point, track[index]);
    if (currentDistance < bestDistance) {
      bestDistance = currentDistance;
      bestRouteKm = distanceAlong;
    }
    if (index < track.length - 1) {
      routeKm = distanceKm(track[index], track[index + 1]);
      distanceAlong += routeKm;
    }
  }
  return { routeKm: bestRouteKm, distanceFromRouteKm: bestDistance };
}

function decode(bytes: Uint8Array | undefined): string {
  return bytes ? new TextDecoder().decode(bytes).trim() : "";
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

type KitCopy = {
  title: string;
  kicker: string;
  intro: string;
  distance: string;
  gain: string;
  gainHint: string;
  gainUnavailable: string;
  gainHintUnavailable: string;
  walk: string;
  co2: string;
  hRoute: string;
  hElevation: string;
  hElevationNote: string;
  hElevationNoteSample: string;
  hElevationUnavailable: string;
  hZone: string;
  hWater: string;
  hNearby: string;
  nearbyDistance: string;
  nearbySource: string;
  waterSimulated: string;
  waterGpx: string;
  waterNone: string;
  waterFromStart: string;
  waterFromPrevious: string;
  hNavigate: string;
  gpxBtn: string;
  gpxNote: string;
  pdfBtn: string;
  hArrive: string;
  access: string;
  start: string;
  end: string;
  pointsNote: string;
  hQr: string;
  qrNote: string;
  footer1: string;
  footer2Pre: string;
  footer2Mid: string;
  footer2Post: string;
  zoneSee: string;
  zoneKnow: string;
  zoneServices: string;
  zoneEmergency: string;
  zoneNumbers: string;
  zoneNoGuide: string;
  zoneNoServices: string;
  zoneCredit: string;
};

const KIT: Record<Lang, KitCopy> = {
  es: {
    title: "Kit Offline",
    kicker: "MateRuta · kit offline",
    intro: "Guardá esta página en el celular y abrila sin señal.",
    distance: "Distancia",
    gain: "Subida acumulada",
    gainHint: "suma de repechos",
    gainUnavailable: "No disponible",
    gainHintUnavailable: "el GPX no trae alturas",
    walk: "Caminata estimada",
    co2: "CO₂ evitado vs. auto",
    hRoute: "El recorrido",
    hElevation: "Perfil de elevación",
    hElevationNote:
      "Altura: de {min} a {max} m ({diff} m de diferencia). La subida acumulada ({gain} m) suma cada repecho del camino; no es una subida seguida.",
    hElevationNoteSample:
      "Alturas estimadas con GLO-30 (30 m), no medidas en campo. De {min} a {max} m ({diff} m de diferencia). La subida acumulada ({gain} m) suma cada repecho del camino; no es una subida seguida.",
    hElevationUnavailable:
      "Este GPX no trae datos de elevación; no calculamos perfil ni subida acumulada.",
    hZone: "La zona",
    hWater: "Agua y referencias de recarga",
    hNearby: "Contexto cercano · Wikipedia",
    nearbyDistance: "A {km} km del centro aproximado del recorrido. Referencia general, no guía de seguridad.",
    nearbySource: "Leer en Wikipedia",
    waterSimulated: "Referencia simulada; no confirma que haya agua disponible. Verificá antes de salir.",
    waterGpx: "Puntos incluidos en el GPX; verificá que sigan disponibles antes de salir.",
    waterNone: "Este GPX no incluye waypoints de agua.",
    waterFromStart: "desde la salida",
    waterFromPrevious: "{km} km desde el anterior",
    hNavigate: "Navegar",
    gpxBtn: "Descargar el recorrido (.gpx)",
    gpxNote:
      "Abrilo en Wikiloc, OsmAnd o cualquier app de mapas sin conexión: tiene el trazado completo, no el resumen del dibujo.",
    pdfBtn: "Guardar como PDF",
    hArrive: "Cómo llegar",
    access: "Acceso: {mode}",
    start: "Inicio: {value}",
    end: "Fin: {value}",
    pointsNote: "{n} puntos GPS registrados. Imprimí esta página si preferís el papel.",
    hQr: "QR del recorrido",
    qrNote:
      "Escaneá para abrir la ruta en mapas y compartirla. Sin señal, este kit ya tiene todo lo importante.",
    footer1:
      "El CO₂ evitado estima el auto particular que no usaste (0,12 kg CO₂/km; 75% de los turistas de Mar del Plata llega en auto).",
    footer2Pre: "Si subís fotos de la salida, etiquetá a",
    footer2Mid: "y a",
    footer2Post: "en Instagram.",
    zoneSee: "Para ver",
    zoneKnow: "Para saber",
    zoneServices: "Dónde comer y comprar",
    zoneEmergency: "Si hay una emergencia",
    zoneNumbers: "Números útiles en Argentina",
    zoneNoGuide:
      "Esta ruta queda fuera de las tres zonas con ficha propia (Laguna de los Padres, Mar Chiquita y Chapadmalal), así que van solo los números generales.",
    zoneNoServices: "OpenStreetMap no tiene comercios con datos cargados en esta zona.",
    zoneCredit: "Datos de OpenStreetMap (ODbL); los horarios pueden cambiar.",
  },
  en: {
    title: "Offline Kit",
    kicker: "MateRuta · offline kit",
    intro: "Save this page on your phone and open it without a signal.",
    distance: "Distance",
    gain: "Total climb",
    gainHint: "sum of every rise",
    gainUnavailable: "Not available",
    gainHintUnavailable: "no heights in the GPX",
    walk: "Estimated walk",
    co2: "CO₂ avoided vs. car",
    hRoute: "The route",
    hElevation: "Elevation profile",
    hElevationNote:
      "Height: {min} to {max} m ({diff} m difference). The {gain} m cumulative climb adds up every small rise along the way; it is not one continuous climb.",
    hElevationNoteSample:
      "Heights estimated with GLO-30 (30 m), not measured on the ground. {min} to {max} m ({diff} m difference). The {gain} m cumulative climb adds up every small rise along the way; it is not one continuous climb.",
    hElevationUnavailable:
      "This GPX has no elevation data; no profile or cumulative climb was calculated.",
    hZone: "The area",
    hWater: "Water and refill references",
    hNearby: "Nearby context · Wikipedia",
    nearbyDistance: "{km} km from the approximate route center. General reference, not safety guidance.",
    nearbySource: "Read on Wikipedia",
    waterSimulated: "Simulated reference; water availability is not confirmed. Check before setting out.",
    waterGpx: "Points included in the GPX; verify they are still available before setting out.",
    waterNone: "This GPX does not include water waypoints.",
    waterFromStart: "from the start",
    waterFromPrevious: "{km} km from the previous point",
    hNavigate: "Navigate",
    gpxBtn: "Download the route (.gpx)",
    gpxNote:
      "Open it in Wikiloc, OsmAnd or any offline map app: it has the full track, not just the preview drawing.",
    pdfBtn: "Save as PDF",
    hArrive: "How to get there",
    access: "Access: {mode}",
    start: "Start: {value}",
    end: "Finish: {value}",
    pointsNote: "{n} GPS points recorded. Print this page if you prefer paper.",
    hQr: "Route QR",
    qrNote:
      "Scan to open the route in maps and share it. Without a signal, this kit already has everything important.",
    footer1:
      "Avoided CO₂ estimates the private car you didn't use (0.12 kg CO₂/km; 75% of Mar del Plata tourists arrive by car).",
    footer2Pre: "If you post photos from the outing, tag",
    footer2Mid: "and",
    footer2Post: "on Instagram.",
    zoneSee: "See",
    zoneKnow: "Good to know",
    zoneServices: "Where to eat and shop",
    zoneEmergency: "In an emergency",
    zoneNumbers: "Useful numbers in Argentina",
    zoneNoGuide:
      "This route is outside the three areas with a local guide (Laguna de los Padres, Mar Chiquita and Chapadmalal), so only general numbers are included.",
    zoneNoServices: "OpenStreetMap has no shops with loaded details in this area.",
    zoneCredit: "OpenStreetMap data (ODbL); hours may change.",
  },
};

function numbersHtml(lang: Lang): string {
  return `<div class="nums">${localizeNumbers(lang)
    .map(
      (item) =>
        `<div class="num"><span class="num-label">${escapeHtml(item.label)}</span><span class="num-value">${escapeHtml(
          item.number
        )}</span></div>`
    )
    .join("")}</div>`;
}

async function findNearbyWiki(track: [number, number][], lang: Lang): Promise<NearbyWiki | null> {
  if (!track.length) return null;
  const center = track.reduce<[number, number]>(
    (sum, point) => [sum[0] + point[0] / track.length, sum[1] + point[1] / track.length],
    [0, 0]
  );
  const host = lang === "en" ? "en.wikipedia.org" : "es.wikipedia.org";
  const search = new URL(`https://${host}/w/api.php`);
  search.search = new URLSearchParams({
    action: "query",
    list: "geosearch",
    gscoord: `${center[0]}|${center[1]}`,
    gsradius: "10000",
    gslimit: "1",
    format: "json",
  }).toString();

  try {
    const searchResponse = await fetch(search, { signal: AbortSignal.timeout(5000) });
    if (!searchResponse.ok) return null;
    const searchData = (await searchResponse.json()) as {
      query?: { geosearch?: { title?: string; dist?: number }[] };
    };
    const nearest = searchData.query?.geosearch?.[0];
    if (!nearest?.title) return null;

    const title = nearest.title.replaceAll(" ", "_");
    const summaryResponse = await fetch(
      `https://${host}/api/rest_v1/page/summary/${encodeURIComponent(title)}`,
      { signal: AbortSignal.timeout(5000) }
    );
    if (!summaryResponse.ok) return null;
    const summary = (await summaryResponse.json()) as {
      title?: string;
      extract?: string;
      content_urls?: { desktop?: { page?: string } };
    };
    if (!summary.extract) return null;

    return {
      title: summary.title ?? nearest.title,
      extract: summary.extract.slice(0, 700),
      url: summary.content_urls?.desktop?.page ?? `https://${host}/wiki/${encodeURIComponent(title)}`,
      distanceKm: Number(((nearest.dist ?? 0) / 1000).toFixed(1)),
    };
  } catch {
    return null;
  }
}

/** Bloque de "La zona" que viaja adentro del kit offline. `zone` ya viene traducida. */
function zoneBlock(zone: Zone | null, lang: Lang): string {
  const k = KIT[lang];
  const numbers = numbersHtml(lang);

  if (!zone) {
    return `<div class="zone">
      <div class="zone-kind">${escapeHtml(k.zoneNumbers)}</div>
      <p class="fine">${escapeHtml(k.zoneNoGuide)}</p>
      ${numbers}
    </div>`;
  }

  const attractions = zone.attractions
    .map(
      (item) =>
        `<li><b>${escapeHtml(item.name)}</b><br><span>${escapeHtml(item.note)}</span></li>`
    )
    .join("");
  const facts = zone.facts.map((item) => `<li>${escapeHtml(item)}</li>`).join("");
  const services = zone.services.length
    ? `<h3>${escapeHtml(k.zoneServices)}</h3>
       <ul>${zone.services
         .map(
           (item) =>
             `<li><b>${escapeHtml(item.name)}</b><br><span>${escapeHtml(
               [item.kind, item.hours, item.phone, item.note].filter(Boolean).join(" · ")
             )}</span></li>`
         )
         .join("")}</ul>
       <p class="fine">${escapeHtml(k.zoneCredit)}</p>`
    : `<h3>${escapeHtml(k.zoneServices)}</h3>
       <p class="fine">${escapeHtml(k.zoneNoServices)}</p>`;
  const emergencies = zone.emergencies.length
    ? `<ul>${zone.emergencies.map((item) => `<li>${escapeHtml(item.name)}</li>`).join("")}</ul>`
    : "";

  return `<div class="zone">
    <div class="zone-kind">${escapeHtml(zone.name)} · ${escapeHtml(zone.kind)}</div>
    <h3>${escapeHtml(k.zoneSee)}</h3>
    <ul>${attractions}</ul>
    <h3>${escapeHtml(k.zoneKnow)}</h3>
    <ul>${facts}</ul>
    ${services}
    <h3>${escapeHtml(k.zoneEmergency)}</h3>
    ${emergencies}
    <p class="fine">${escapeHtml(zone.emergencyNote)}</p>
    ${numbers}
  </div>`;
}

type KitData = {
  lang: Lang;
  name: string;
  transport: string;
  modeLabel: string;
  stats: Stats;
  elevationSource: "glo30" | "gpx" | "none";
  profileSvg: string;
  routeSvg: string;
  profile?: [number, number][];
  qrSvg: string;
  start: string;
  end: string;
  gpxB64: string;
  gpxSlug: string;
  date: string;
  zone: Zone | null;
  waterPoints: WaterPoint[];
  nearbyWiki: NearbyWiki | null;
};

function buildKit(d: KitData): string {
  const k = KIT[d.lang];
  const name = escapeHtml(d.name);
  const transport = escapeHtml(d.transport);
  const date = escapeHtml(d.date);
  const elevs = (d.profile ?? []).map((p) => p[1]);
  const hasElevation = d.stats.elevationGainM !== null && elevs.length >= 2;
  const kMin = hasElevation ? Math.round(Math.min(...elevs)) : null;
  const kMax = hasElevation ? Math.round(Math.max(...elevs)) : null;
  const elevNote = escapeHtml(
    hasElevation && kMin !== null && kMax !== null
      ? fill(
          d.elevationSource === "glo30" ? k.hElevationNoteSample : k.hElevationNote,
          {
            min: kMin,
            max: kMax,
            diff: Math.max(0, kMax - kMin),
            gain: Math.round(d.stats.elevationGainM ?? 0),
          }
        )
      : k.hElevationUnavailable
  );
  const waterBlock = d.waterPoints.length
    ? `<div class="panel water-points"><p class="fine">${escapeHtml(
        d.waterPoints.some((point) => point.simulated) ? k.waterSimulated : k.waterGpx
      )}</p><ol>${d.waterPoints
        .map(
          (point, index) =>
            `<li><b>${escapeHtml(point.name)}</b><span>${point.routeKm.toFixed(2)} km · ${escapeHtml(
              index
                ? fill(k.waterFromPrevious, { km: point.fromPreviousKm?.toFixed(2) ?? "0.00" })
                : k.waterFromStart
            )}</span></li>`
        )
        .join("")}</ol></div>`
    : `<div class="panel water-points"><p class="fine">${escapeHtml(k.waterNone)}</p></div>`;
  const nearbyBlock = d.nearbyWiki
    ? `<h2>${escapeHtml(k.hNearby)}</h2><div class="panel nearby-wiki"><b>${escapeHtml(
        d.nearbyWiki.title
      )}</b><p>${escapeHtml(d.nearbyWiki.extract)}</p><p class="fine">${escapeHtml(
        fill(k.nearbyDistance, { km: d.nearbyWiki.distanceKm.toFixed(1) })
      )}</p><a href="${escapeHtml(d.nearbyWiki.url)}" target="_blank" rel="noreferrer">${escapeHtml(
        k.nearbySource
      )}</a></div>`
    : "";
  return `<!doctype html>
<html lang="${d.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${k.title} · ${name}</title>
<style>
  :root { color-scheme: light; }
  * { box-sizing: border-box; }
  body { margin: 0; background: #e9e5d8; color: #1c2a22; font-family: Georgia, "Times New Roman", serif; font-size: 17px; line-height: 1.58; }
  .sheet { max-width: 660px; margin: 0 auto; background: #e9e5d8; min-height: 100vh; padding: 0 22px 60px; }
  header { padding: 22px 0 14px; border-bottom: 2px solid #1c2a22; }
  header .kicker { font-family: "Trebuchet MS", Arial, sans-serif; font-size: 12px; letter-spacing: .14em; text-transform: uppercase; color: #0c5b4b; }
  header h1 { margin: 10px 0 4px; font-family: "Trebuchet MS", Arial, sans-serif; font-size: 30px; line-height: 1.08; letter-spacing: -.02em; }
  header p { margin: 0; font-style: italic; font-size: 14px; color: #0c5b4b; }
  .content { padding-top: 18px; }
  .stats { display: grid; grid-template-columns: 1fr 1fr; border-top: 1px solid rgba(28,42,34,.45); }
  .stat { padding: 10px 12px 8px 0; border-bottom: 1px solid rgba(28,42,34,.2); }
  .stat:nth-child(even) { padding-left: 12px; border-left: 1px solid rgba(28,42,34,.2); }
  .stat .label { font-size: 13px; color: rgba(28,42,34,.66); }
  .stat .value { font-family: "Trebuchet MS", Arial, sans-serif; font-size: 22px; font-weight: 700; margin-top: 2px; letter-spacing: -.02em; }
  .stat .value small { font-size: 12px; font-weight: 500; color: rgba(28,42,34,.66); }
  .stat .hint { font-size: 11px; line-height: 1.25; color: rgba(28,42,34,.62); margin-top: 1px; }
  h2 { font-family: "Trebuchet MS", Arial, sans-serif; font-size: 15px; letter-spacing: -.01em; color: #1c2a22; margin: 26px 0 8px; }
  .panel { border: 1px solid rgba(28,42,34,.3); background: rgba(255,255,255,.35); padding: 12px; }
  .panel > svg { display: block; width: 100%; height: auto; }
  .transport { font-family: "Trebuchet MS", Arial, sans-serif; font-size: 16px; font-weight: 700; }
  .coords { font-size: 14px; color: rgba(28,42,34,.72); margin-top: 6px; font-variant-numeric: tabular-nums; }
  .water-points ol { margin: 0; padding-left: 20px; }
  .water-points li { margin: 7px 0; }
  .water-points li span { display: block; color: rgba(28,42,34,.72); font-size: 14px; }
  .qr { display: flex; gap: 14px; align-items: center; }
  .qr .svg { width: 118px; height: 118px; flex: 0 0 auto; background: #fff; padding: 6px; border: 1px solid rgba(28,42,34,.3); }
  .qr .svg svg { display: block; width: 100%; height: 100%; }
  .qr p { margin: 0; font-size: 14px; line-height: 1.5; color: rgba(28,42,34,.74); }
  .fine { font-size: 13px; color: rgba(28,42,34,.62); margin: 10px 0 0; }
  .zone { border: 1px solid rgba(28,42,34,.3); background: rgba(255,255,255,.35); padding: 12px; }
  .zone-kind { font-family: "Trebuchet MS", Arial, sans-serif; font-size: 13px; color: #0c5b4b; }
  .zone h3 { font-family: "Trebuchet MS", Arial, sans-serif; font-size: 14px; margin: 14px 0 4px; }
  .zone ul { margin: 0; padding-left: 18px; }
  .zone li { margin-bottom: 5px; }
  .zone li span { color: rgba(28,42,34,.72); }
  .nums { display: grid; grid-template-columns: 1fr 1fr; gap: 6px 16px; margin-top: 8px; }
  .num { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; border-bottom: 1px solid rgba(28,42,34,.15); padding-bottom: 3px; }
  .num-label { font-size: 12px; color: rgba(28,42,34,.66); }
  .num-value { font-family: "Trebuchet MS", Arial, sans-serif; font-weight: 700; font-variant-numeric: tabular-nums; }
  .dl { display: inline-block; margin-top: 4px; padding: 10px 16px; border-radius: 999px; background: #0c2624; color: #f8faf3; text-decoration: none; font-family: "Trebuchet MS", Arial, sans-serif; font-size: 14px; font-weight: 700; }
  .dl-quiet { background: transparent; border: 1px solid rgba(28,42,34,.45); color: #1c2a22; cursor: pointer; }
  footer { border-top: 1px solid rgba(28,42,34,.3); margin-top: 26px; padding-top: 12px; font-size: 13px; color: rgba(28,42,34,.64); line-height: 1.5; }
  footer a { color: #0c5b4b; font-weight: 600; }
  @media print { body, .sheet { background: #fff; } .no-print { display: none; } h2 { break-after: avoid; } .panel { break-inside: avoid; } }
</style>
</head>
<body>
<div class="sheet">
  <header>
    <div class="kicker">${k.kicker} · ${date}</div>
    <h1>${name}</h1>
    <p>${escapeHtml(k.intro)}</p>
  </header>
  <div class="content">
    <div class="stats">
      <div class="stat"><div class="label">${escapeHtml(k.distance)}</div><div class="value">${d.stats.distanceKm.toFixed(2)} <small>km</small></div></div>
      <div class="stat"><div class="label">${escapeHtml(k.gain)}</div>${
        d.stats.elevationGainM !== null
          ? `<div class="value">${Math.round(d.stats.elevationGainM)} <small>m</small></div><div class="hint">${escapeHtml(k.gainHint)}</div>`
          : `<div class="value" style="font-size:16px">${escapeHtml(k.gainUnavailable)}</div><div class="hint">${escapeHtml(k.gainHintUnavailable)}</div>`
      }</div>
      <div class="stat"><div class="label">${escapeHtml(k.walk)}</div><div class="value" style="font-size:19px">${escapeHtml(d.stats.walkingTime)}</div></div>
      <div class="stat"><div class="label">${escapeHtml(k.co2)}</div><div class="value">${d.stats.co2AvoidedKg.toFixed(2)} <small>kg</small></div></div>
    </div>

    <h2>${escapeHtml(k.hRoute)}</h2>
    <div class="panel">${d.routeSvg}</div>

    <h2>${escapeHtml(k.hWater)}</h2>
    ${waterBlock}

    ${nearbyBlock}

    <h2>${escapeHtml(k.hElevation)}</h2>
    <div class="panel">${hasElevation && d.profileSvg ? `${d.profileSvg}<p class="fine">${elevNote}</p>` : `<p class="fine" style="margin-top:0">${elevNote}</p>`}</div>

    <h2>${escapeHtml(k.hZone)}</h2>
    ${zoneBlock(d.zone, d.lang)}

    <h2>${escapeHtml(k.hNavigate)}</h2>
    <div class="panel">
      <a class="dl" href="data:application/gpx+xml;base64,${d.gpxB64}" download="${escapeHtml(d.gpxSlug)}.gpx">${escapeHtml(k.gpxBtn)}</a>
      <p class="fine">${escapeHtml(k.gpxNote)}</p>
      <p class="fine no-print"><button class="dl dl-quiet" type="button" onclick="window.print()">${escapeHtml(k.pdfBtn)}</button></p>
    </div>

    <h2>${escapeHtml(k.hArrive)}</h2>
    <div class="panel">
      <div class="transport">${transport}</div>
      <div class="coords">${escapeHtml(fill(k.access, { mode: d.modeLabel }))}</div>
      <div class="coords">${escapeHtml(fill(k.start, { value: d.start }))}</div>
      <div class="coords">${escapeHtml(fill(k.end, { value: d.end }))}</div>
      <p class="fine">${escapeHtml(fill(k.pointsNote, { n: d.stats.points }))}</p>
    </div>

    <h2>${escapeHtml(k.hQr)}</h2>
    <div class="panel qr">
      <div class="svg">${d.qrSvg}</div>
      <p>${escapeHtml(k.qrNote)}</p>
    </div>

    <footer>
      <p>MateRuta · ${date} · ${escapeHtml(k.footer1)}</p>
      <p>${escapeHtml(k.footer2Pre)}
      <a href="https://www.instagram.com/pura.aventura.mdq/">@pura.aventura.mdq</a> ${escapeHtml(k.footer2Mid)}
      <a href="https://www.instagram.com/jaz_saavedra/">@jaz_saavedra</a> ${escapeHtml(k.footer2Post)}</p>
    </footer>
  </div>
</div>
</body>
</html>`;
}

export async function POST(request: Request) {
  let body: AnalyzeBody = {};
  try {
    body = (await request.json()) as AnalyzeBody;
  } catch {
    return NextResponse.json({ ok: false, error: copy("es")["srv.bad"] }, { status: 400 });
  }

  const lang: Lang = isLang(body.lang) ? body.lang : "es";
  const t = copy(lang);

  const gpx = typeof body.gpx === "string" ? body.gpx.trim() : "";
  if (!gpx || gpx.length < 50) {
    return NextResponse.json({ ok: false, error: t["srv.noGpx"] }, { status: 400 });
  }

  const name = (typeof body.name === "string" && body.name.trim() ? body.name : "Mi recorrido").slice(0, 120);
  const mode: AccessMode = (ACCESS_MODES as readonly string[]).includes(body.mode ?? "")
    ? (body.mode as AccessMode)
    : "colectivo";
  const fallbackTransport: Record<Lang, Record<AccessMode, string>> = {
    es: {
      colectivo: "Llegás en colectivo",
      bici: "Llegás en bici",
      pie: "Llegás caminando",
      auto: "Llegás en auto",
    },
    en: {
      colectivo: "You arrive by bus",
      bici: "You arrive by bike",
      pie: "You arrive on foot",
      auto: "You arrive by car",
    },
  };
  const transport = (
    typeof body.transport === "string" && body.transport.trim()
      ? body.transport
      : fallbackTransport[lang][mode]
  ).slice(0, 120);

  if (!process.env.LUXOR_API_KEY && !process.env.LUXOR_AUTH_TOKEN) {
    return NextResponse.json({ ok: false, error: t["srv.noKey"] }, { status: 500 });
  }

  try {
    const readPoints = (pointTag: "trkpt" | "rtept"): [number, number][] => {
      const tags = gpx.match(new RegExp("<" + pointTag + "\\b[^>]*>", "gi")) ?? [];
      const points: [number, number][] = [];
      for (const tag of tags.slice(0, 4000)) {
        const lat = tag.match(/lat="(-?\d+(?:\.\d+)?)"/i);
        const lon = tag.match(/lon="(-?\d+(?:\.\d+)?)"/i);
        if (lat && lon) points.push([Number(lat[1]), Number(lon[1])]);
      }
      return points;
    };

    // Prefer recorded tracks, with route points as a fallback for route-only GPX files.
    let full = readPoints("trkpt");
    if (full.length < 2) full = readPoints("rtept");

    const destination = full.length
      ? `${full[0][0]},${full[0][1]}`
      : `${name} Mar del Plata Argentina`;
    const travelMode = { colectivo: "transit", bici: "bicycling", pie: "walking", auto: "driving" }[mode];
    const mapUrl = `https://www.google.com/maps/dir/?api=1&travelmode=${travelMode}&destination=${encodeURIComponent(
      destination
    )}`;

    const step = Math.max(1, Math.ceil(full.length / 400));
    const track: [number, number][] = full
      .filter((_, index) => index % step === 0 || index === full.length - 1)
      .map(([lat, lon]) => [Number(lat.toFixed(5)), Number(lon.toFixed(5))]);

    const rawZone = matchZone(track);
    const zone = rawZone ? localizeZone(rawZone, lang) : null;
    const nearbyWiki = rawZone ? null : await findNearbyWiki(track, lang);

    const qrSvg = await QRCode.toString(mapUrl, {
      type: "svg",
      margin: 1,
      width: 180,
      color: { dark: "#1c2a22", light: "#ffffff" },
    });

    const sandbox = new LuxorSandbox();
    await using session = await sandbox.createAndWait({ name: "materuta-gpx" });

    await session.writeFile("/home/tenki/route.gpx", gpx);
    await session.writeFile(
      "/home/tenki/meta.json",
      JSON.stringify({ name, transport, mode, lang, zoneHtml: zoneBlock(zone, lang) })
    );
    await session.writeFile("/home/tenki/qr.svg", qrSvg);
    await session.writeFile("/home/tenki/analyze.py", PY_SCRIPT);

    const run = await session.exec(["python3", "/home/tenki/analyze.py"], {
      timeoutMs: 20000,
    });

    if (run.exitCode !== 0) {
      throw new Error(`python exited ${run.exitCode}: ${decode(run.stderr).slice(0, 300)}`);
    }

    const stdout = decode(run.stdout);
    const parsed = JSON.parse(stdout) as {
      ok?: boolean;
      error?: string;
      name?: string;
      transport?: string;
      stats?: Stats;
      mode?: AccessMode;
      modeLabel?: string;
      profile?: [number, number][];
      profileSvg?: string;
      routeSvg?: string;
      start?: string;
      end?: string;
      gpxB64?: string;
      gpxSlug?: string;
      date?: string;
      waterPoints?: WaterPoint[];
    };

    if (!parsed.ok) {
      const message = parsed.error === "points" ? t["srv.points"] : t["err.default"];
      return NextResponse.json({ ok: false, error: message }, { status: 422 });
    }

    if (!parsed.stats || !parsed.routeSvg || !parsed.gpxB64) {
      throw new Error("respuesta incompleta del sandbox");
    }

    const resolvedMode: AccessMode = parsed.mode && ACCESS_MODES.includes(parsed.mode) ? parsed.mode : mode;
    let waterPoints = parsed.waterPoints ?? [];
    const sampleSlugs = new Set([
      "laguna-de-los-padres",
      "mar-chiquita",
      "chapadmalal-marquesado",
    ]);
    if (!waterPoints.length && body.sampleSlug && sampleSlugs.has(body.sampleSlug) && rawZone) {
      waterPoints = rawZone.attractions
        .map((attraction) => {
          const position = locateOnRoute([attraction.lat, attraction.lon], track);
          return {
            name: attraction.name,
            lat: attraction.lat,
            lon: attraction.lon,
            ...position,
            simulated: true,
          };
        })
        .filter((point) => point.distanceFromRouteKm <= 0.2)
        .sort((a, b) => a.routeKm - b.routeKm);
    }
    waterPoints = waterPoints.map((point, index, points) => ({
      ...point,
      fromPreviousKm: index ? Number((point.routeKm - points[index - 1].routeKm).toFixed(2)) : point.routeKm,
    }));
    const routeMapSvg = (await buildRouteMapSvg(
      track,
      waterPoints.map((point) => ({
        point: [point.lat, point.lon] as [number, number],
        simulated: point.simulated,
      }))
    ).catch(() => null)) ?? parsed.routeSvg;
    const elevationSource: KitData["elevationSource"] =
      parsed.stats.elevationGainM === null || (parsed.profile?.length ?? 0) < 2
        ? "none"
        : body.sampleSlug && sampleSlugs.has(body.sampleSlug)
          ? "glo30"
          : "gpx";
    const kitHtml = buildKit({
      lang,
      name: parsed.name ?? name,
      transport: parsed.transport || transport,
      modeLabel: parsed.modeLabel ?? resolvedMode,
      stats: parsed.stats,
      elevationSource,
      profileSvg: parsed.profileSvg ?? "",
      routeSvg: routeMapSvg,
      profile: parsed.profile ?? [],
      qrSvg,
      start: parsed.start ?? "",
      end: parsed.end ?? "",
      gpxB64: parsed.gpxB64,
      gpxSlug: parsed.gpxSlug ?? "ruta",
      date: parsed.date ?? new Date().toISOString().slice(0, 10),
      zone,
      waterPoints,
      nearbyWiki,
    });

    return NextResponse.json({
      ok: true,
      name: parsed.name ?? name,
      transport: parsed.transport || transport,
      mode: resolvedMode,
      stats: parsed.stats,
      profile: parsed.profile ?? [],
      track,
      kitHtml,
      mapUrl,
      qrSvg,
      waterPoints,
      nearbyWiki,
    });
  } catch (error) {
    console.error("analyze-gpx failed:", error);
    return NextResponse.json({ ok: false, error: t["srv.failed"] }, { status: 500 });
  }
}
