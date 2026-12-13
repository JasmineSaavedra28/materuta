import zoneData from "./zone-data.json";

export type LatLon = [number, number];

export type ZoneAttraction = {
  id: string;
  name: string;
  note: string;
  lat: number;
  lon: number;
};
export type ZoneEmergency = { name: string };
export type ZoneService = {
  id: string;
  name: string;
  kind: string;
  hours?: string;
  phone?: string;
  note?: string;
};
export type EmergencyNumber = { label: string; number: string };

export type Zone = {
  id: string;
  name: string;
  kind: string;
  wiki: string;
  center: LatLon;
  radiusKm: number;
  attractions: ZoneAttraction[];
  facts: string[];
  emergencies: ZoneEmergency[];
  emergencyNote: string;
  services: ZoneService[];
};

export const ZONES = zoneData.zones as Zone[];
export const GENERIC_NUMBERS = zoneData.genericNumbers as EmergencyNumber[];

function haversineKm(a: LatLon, b: LatLon): number {
  const R = 6371.0088;
  const rad = Math.PI / 180;
  const dLat = (b[0] - a[0]) * rad;
  const dLon = (b[1] - a[1]) * rad;
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function midpoint(track: LatLon[]): LatLon | null {
  if (!track.length) return null;
  const sum = track.reduce<LatLon>((acc, [lat, lon]) => [acc[0] + lat, acc[1] + lon], [0, 0]);
  return [sum[0] / track.length, sum[1] / track.length];
}

/**
 * Devuelve la zona curada más cercana al centro del recorrido, o null si la ruta
 * cae fuera de las tres zonas (por ejemplo, un archivo subido de otra ciudad).
 */
export function matchZone(track: LatLon[]): Zone | null {
  const center = midpoint(track);
  if (!center) return null;

  let best: Zone | null = null;
  let bestKm = Number.POSITIVE_INFINITY;
  for (const zone of ZONES) {
    const km = haversineKm(center, zone.center);
    if (km < bestKm) {
      bestKm = km;
      best = zone;
    }
  }

  return best && bestKm <= best.radiusKm ? best : null;
}
