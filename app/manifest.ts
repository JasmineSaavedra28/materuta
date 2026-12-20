import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "MateRuta — caminá más, dejá menos huella",
    short_name: "MateRuta",
    description:
      "Rutas para caminar en Mar del Plata: distancia, desnivel, tiempo y CO₂ evitado, con mapa, ficha de la zona y kit offline. Sin registro.",
    start_url: "/app",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#dceae1",
    theme_color: "#0c2624",
    lang: "es",
    categories: ["travel", "navigation", "health", "lifestyle"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
