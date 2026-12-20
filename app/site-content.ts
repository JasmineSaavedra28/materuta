/**
 * Contenido editable del sitio: fotos propias y enlaces a los emprendimientos.
 *
 * Las fotos viven en `public/fotos/`, ya achicadas a 1600 px y sin metadatos.
 * Los originales quedan en `fotos-originales/` (fuera de `public/` y del deploy).
 */
export type Photo = {
  src: string;
  alt: string;
  altEn: string;
  zone: string;
  zoneEn: string;
  width: number;
  height: number;
};

export type TransitCorridor = {
  nameEs: string;
  nameEn: string;
  lines: string;
};

export type TransitLine = {
  number: string;
  company: string;
  source: "municipal" | "project-reference";
};

export const TRANSIT_LINES: TransitLine[] = [
  { number: "221", company: "Costa Azul", source: "project-reference" },
  { number: "501", company: "Transportes 25 de Mayo SRL", source: "municipal" },
  { number: "511", company: "Empresa Peralta Ramos SACI", source: "municipal" },
  { number: "512", company: "Empresa Peralta Ramos SACI", source: "municipal" },
  { number: "521", company: "Transportes 25 de Mayo SRL", source: "municipal" },
  { number: "522", company: "Transportes 25 de Mayo SRL", source: "municipal" },
  { number: "523", company: "Transportes 25 de Mayo SRL", source: "municipal" },
  { number: "525", company: "Transportes 25 de Mayo SRL", source: "municipal" },
  { number: "531", company: "Empresa 12 de Octubre SRL", source: "municipal" },
  { number: "532", company: "Empresa 12 de Octubre SRL", source: "municipal" },
  { number: "533", company: "Empresa 12 de Octubre SRL", source: "municipal" },
  { number: "541", company: "Transportes 25 de Mayo SRL", source: "municipal" },
  { number: "542", company: "Transportes 25 de Mayo SRL", source: "municipal" },
  { number: "543", company: "Transportes 25 de Mayo SRL", source: "municipal" },
  { number: "551", company: "Transportes 25 de Mayo SRL", source: "municipal" },
  { number: "552", company: "Transportes 25 de Mayo SRL", source: "municipal" },
  { number: "553", company: "Transportes 25 de Mayo SRL", source: "municipal" },
  { number: "554", company: "Transportes 25 de Mayo SRL", source: "municipal" },
  { number: "555", company: "Transportes 25 de Mayo SRL", source: "municipal" },
  { number: "562", company: "El Libertador SRL", source: "municipal" },
  { number: "563", company: "El Libertador SRL", source: "municipal" },
  { number: "571", company: "Transportes 25 de Mayo SRL", source: "municipal" },
  { number: "573", company: "Transportes 25 de Mayo SRL", source: "municipal" },
  { number: "581", company: "Transportes 25 de Mayo SRL", source: "municipal" },
  { number: "591", company: "Transportes 25 de Mayo SRL", source: "municipal" },
  { number: "593", company: "Transportes 25 de Mayo SRL", source: "municipal" },
  { number: "715", company: "Empresa Batán S.A.", source: "municipal" },
  { number: "717", company: "Empresa Peralta Ramos SACI", source: "municipal" },
  { number: "720", company: "Empresa Batán S.A.", source: "municipal" },
];

export const TRANSIT_CORRIDORS: TransitCorridor[] = [
  {
    nameEs: "Batán · Estación Chapadmalal · Otamendi",
    nameEn: "Batán · Chapadmalal Station · Otamendi",
    lines: "715 / 720 · Costa Azul (Otamendi–Mar del Plata)",
  },
  {
    nameEs: "Mar del Sur · Miramar",
    nameEn: "Mar del Sur · Miramar",
    lines: "Costa Azul · corredor costero de 15 km",
  },
  {
    nameEs: "Atlántida · Santa Clara del Mar",
    nameEn: "Atlántida · Santa Clara del Mar",
    lines: "221",
  },
  {
    nameEs: "Estación Camet",
    nameEn: "Camet Station",
    lines: "542",
  },
];

export const PHOTOGRAPHY: {
  instagram: string | null;
  ventureName: string;
  venture: string | null;
  photos: Photo[];
} = {
  instagram: "https://www.instagram.com/jaz_saavedra/",
  ventureName: "Pura Aventura MDQ",
  venture: "https://www.instagram.com/pura.aventura.mdq/",
  photos: [
    {
      src: "/fotos/mar-chiquita-caminantes.jpg",
      alt: "Dos caminantes con mochila cruzan el agua en la playa de Mar Chiquita.",
      altEn: "Two walkers with backpacks wade through shallow water on Mar Chiquita beach.",
      zone: "Mar Chiquita",
      zoneEn: "Mar Chiquita",
      width: 1280,
      height: 1600,
    },
    {
      src: "/fotos/mar-chiquita-lancha.jpg",
      alt: "Una lancha con cuatro personas navega la laguna de Mar Chiquita.",
      altEn: "A small boat with four people crosses the Mar Chiquita lagoon.",
      zone: "Mar Chiquita",
      zoneEn: "Mar Chiquita",
      width: 1600,
      height: 900,
    },
    {
      src: "/fotos/mar-chiquita-medanos.jpg",
      alt: "Médanos de arena con vegetación baja y un bosque al fondo.",
      altEn: "Sand dunes with low vegetation and a forest in the background.",
      zone: "Mar Chiquita",
      zoneEn: "Mar Chiquita",
      width: 1200,
      height: 1600,
    },
    {
      src: "/fotos/mar-chiquita-mariposa.jpg",
      alt: "Mariposa posada sobre una flor amarilla en los médanos.",
      altEn: "A butterfly resting on a yellow flower in the dunes.",
      zone: "Mar Chiquita",
      zoneEn: "Mar Chiquita",
      width: 1200,
      height: 1600,
    },
    {
      src: "/fotos/mar-chiquita-camino.jpg",
      alt: "Camino de tierra que baja hacia la playa entre pasto y médanos.",
      altEn: "A dirt path heading down to the beach between grass and dunes.",
      zone: "Mar Chiquita",
      zoneEn: "Mar Chiquita",
      width: 1280,
      height: 1600,
    },
    {
      src: "/fotos/mar-chiquita-mar.jpg",
      alt: "Mar abierto con rocas en primer plano en la costa de Mar Chiquita.",
      altEn: "Open sea with rocks in the foreground on the Mar Chiquita coast.",
      zone: "Mar Chiquita",
      zoneEn: "Mar Chiquita",
      width: 1280,
      height: 1600,
    },
  ],
};
