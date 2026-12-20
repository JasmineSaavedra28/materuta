import type { Lang } from "./i18n";
import { GENERIC_NUMBERS, type EmergencyNumber, type Zone } from "./zone-lib";

/** Números útiles traducidos (los teléfonos son los mismos en todo el país). */
const NUMBERS_EN = [
  { label: "Emergencies", number: "911" },
  { label: "Medical emergencies", number: "107" },
  { label: "Fire department", number: "100" },
  { label: "Civil defense", number: "103" },
  { label: "Coast guard", number: "106" },
];

type ZoneEn = {
  name: string;
  kind: string;
  attractions: Record<string, { name: string; note: string }>;
  facts: string[];
  emergencies: string[];
  emergencyNote: string;
  services: Record<string, { kind?: string; hours?: string; note?: string }>;
};

const ZONES_EN: Record<string, ZoneEn> = {
  "laguna-de-los-padres": {
    name: "Laguna de los Padres",
    kind: "Municipal nature reserve and historic site",
    attractions: {
      "museo-jose-hernandez": {
        name: "José Hernández Museum",
        note: "In the old estancia house, built in 1882.",
      },
      "reduccion-del-pilar": {
        name: "Reducción and Nuestra Señora del Pilar chapel",
        note: "Replica of the Jesuit mission founded in 1746.",
      },
      "camping-la-isla": {
        name: "La Isla Campsite",
        note: "Campsite on the shore of the lagoon.",
      },
    },
    facts: [
      "The municipal nature reserve was created in 2011 and covers 687 hectares, almost half of it water.",
      "Jesuits José Cardiel and Tomás Falkner founded the Pilar mission on 13 November 1746 and left it in 1751.",
      "José Hernández spent part of his childhood on the estancia: the museum is named after him.",
    ],
    emergencies: [],
    emergencyNote:
      "There is no health post or fire station next to the lagoon. If anything happens, call 911 or 107 and stay near the museum, the most visible spot.",
    services: {
      "laguna-matera": { kind: "Café", note: "On the lagoon road." },
      "laguna-pulperia": {
        kind: "Grocery store",
        note: "For basics before the walk.",
      },
    },
  },
  "mar-chiquita": {
    name: "Balneario Parque Mar Chiquita",
    kind: "Biosphere reserve and coastal lagoon",
    attractions: {
      "playa-del-balneario": {
        name: "Balneario beach",
        note: "Open sand facing the ocean at the end of the walk.",
      },
      "parque-ambiental": {
        name: "Roque C. Di Caprio Environmental Park",
        note: "Green and shade inside the village.",
      },
    },
    facts: [
      "UNESCO declared Parque Atlántico Mar Chiquito a biosphere reserve in 1996.",
      "It has the country's only albufera: a coastal lagoon separated from the sea by a dune ridge, with a single saltwater mouth.",
      "The reserve's dunes reach 30 metres high and slow coastal erosion.",
    ],
    emergencies: [
      "Mar Chiquita Volunteer Firefighters",
      "Mar Chiquita Police",
      "Castro Pharmacy",
    ],
    emergencyNote: "All three are in the village, a few blocks from the beach.",
    services: {
      "mar-mercado": {
        kind: "Fair and market",
        hours: "Every day, 7:00 am to 9:30 pm",
      },
      "mar-alborada": {
        kind: "Restaurant",
        hours: "Noon 12:00–3:00 pm and evening 8:00–11:00 pm",
      },
      "mar-barlovento": {
        kind: "Restaurant",
        note: "A few blocks from the beach.",
      },
    },
  },
  "chapadmalal-marquesado": {
    name: "El Marquesado and San Eduardo",
    kind: "Chapadmalal coastal corridor",
    attractions: {
      "playa-escondida": {
        name: "Playa Escondida",
        note: "A short descent between dunes and low cliffs.",
      },
      "camping-las-brusquias": {
        name: "Las Brusquias Campsite",
        note: "Campsite among the dunes.",
      },
      "camping-el-rancho": {
        name: "El Rancho Campsite",
        note: "Campsite along the coastal road.",
      },
    },
    facts: [
      "El Marquesado and San Eduardo del Mar are villages in the General Pueyrredón district, south of Mar del Plata.",
      "The road runs between fields and low cliffs above the sea.",
      "Bus line 511 connects the area with the city.",
    ],
    emergencies: [],
    emergencyNote:
      "There is no health centre or fire station in the area. Call 911 or 107 and head to the nearest beach or campsite, which are the visible landmarks.",
    services: {},
  },
};

export function localizeNumbers(lang: Lang): EmergencyNumber[] {
  return lang === "en" ? NUMBERS_EN : GENERIC_NUMBERS;
}

/** Devuelve una copia de la zona con los textos en el idioma pedido. */
export function localizeZone(zone: Zone, lang: Lang): Zone {
  if (lang !== "en") return zone;
  const en = ZONES_EN[zone.id];
  if (!en) return zone;
  return {
    ...zone,
    name: en.name,
    kind: en.kind,
    attractions: zone.attractions.map((item) => ({
      ...item,
      name: en.attractions[item.id]?.name ?? item.name,
      note: en.attractions[item.id]?.note ?? item.note,
    })),
    facts: en.facts,
    emergencies: en.emergencies.map((name) => ({ name })),
    emergencyNote: en.emergencyNote,
    services: zone.services.map((item) => ({
      ...item,
      kind: en.services[item.id]?.kind ?? item.kind,
      hours: en.services[item.id]?.hours ?? item.hours,
      note: en.services[item.id]?.note ?? item.note,
    })),
  };
}
