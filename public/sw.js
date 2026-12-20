/* MateRuta service worker: app instalable y disponible sin señal. */
const VERSION = "materuta-v5";
const CORE = [
  "/",
  "/app",
  "/mates",
  "/archivos",
  "/salidas",
  "/perfil",
  "/transporte",
  "/legal",
  "/manifest.webmanifest",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/apple-touch-icon.png",
  "/samples/laguna-de-los-padres.gpx",
  "/samples/mar-chiquita.gpx",
  "/samples/chapadmalal-marquesado.gpx",
];

const cacheKey = (path) => new URL(path, self.location.origin).href;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(VERSION)
      .then((cache) => Promise.allSettled(CORE.map((url) => cache.add(cacheKey(url)))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== VERSION).map((key) => caches.delete(key)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  // El análisis siempre necesita red: nunca se cachea.
  if (url.pathname.startsWith("/api/")) return;

  // Navegación: red primero y, sin señal, la página guardada de esa ruta.
  if (request.mode === "navigate") {
    const path = url.pathname.replace(/\/+$/, "") || "/";
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(VERSION).then((cache) => cache.put(cacheKey(path), copy));
          }
          return response;
        })
        .catch(async () => {
          const exact = await caches.match(cacheKey(path));
          if (exact) return exact;
          const root = await caches.match(cacheKey("/"));
          if (root) return root;
          return new Response("Sin conexión", {
            status: 503,
            headers: { "Content-Type": "text/plain; charset=utf-8" },
          });
        })
    );
    return;
  }

  const staticDest =
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/fotos/") ||
    url.pathname.startsWith("/icons/") ||
    url.pathname.startsWith("/samples/") ||
    url.pathname === "/manifest.webmanifest";

  if (staticDest) {
    // Recursos estáticos: caché primero y se actualiza en segundo plano.
    event.respondWith(
      caches.match(request).then((cached) => {
        const network = fetch(request)
          .then((response) => {
            if (response && response.ok) {
              const copy = response.clone();
              caches.open(VERSION).then((cache) => cache.put(request, copy));
            }
            return response;
          })
          .catch(() => cached);
        return cached || network;
      })
    );
    return;
  }

  // Resto (imágenes optimizadas, datos de navegación): red primero con respaldo exacto.
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(VERSION).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(async () => {
        const cached = await caches.match(request);
        return cached || new Response("", { status: 503 });
      })
  );
});
