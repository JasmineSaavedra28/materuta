/* MateRuta service worker: app instalable y disponible sin señal. */
const VERSION = "materuta-v2";
const CORE = [
  "/",
  "/manifest.webmanifest",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/apple-touch-icon.png",
  "/samples/laguna-de-los-padres.gpx",
  "/samples/mar-chiquita.gpx",
  "/samples/chapadmalal-marquesado.gpx",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(VERSION)
      .then((cache) => Promise.allSettled(CORE.map((url) => cache.add(url))))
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

  // Navegación: red primero, y si no hay señal, la app guardada.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(VERSION).then((cache) => cache.put("/", copy));
          }
          return response;
        })
        .catch(() =>
          caches.match("/").then((cached) => cached || caches.match(request))
        )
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

  // Resto (por ejemplo imágenes optimizadas): red primero con respaldo en caché.
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(VERSION).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(() => caches.match(request))
  );
});
