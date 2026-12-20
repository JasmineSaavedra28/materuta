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
