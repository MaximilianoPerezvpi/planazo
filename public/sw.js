/* Service worker mínimo de Movie Matcher.
 * Objetivo: que la app sea instalable (PWA) y que los assets estáticos carguen
 * rápido. NO cachea /api, ni Supabase, ni TMDB, ni YouTube: eso siempre va a la
 * red para no servir datos viejos. */

const CACHE = "mm-static-v1";

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      // Limpiá versiones viejas del cache.
      const keys = await caches.keys();
      await Promise.all(
        keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);

  // Solo mismo origen. No tocar APIs externas (supabase, tmdb, youtube…).
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api")) return;

  const isStatic =
    url.pathname.startsWith("/_next/") ||
    /\.(?:png|jpg|jpeg|gif|webp|svg|ico|css|js|woff2?|json)$/.test(
      url.pathname,
    );
  if (!isStatic) return;

  // Stale-while-revalidate: responde del cache al toque y actualiza de fondo.
  event.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const cached = await cache.match(req);
      const network = fetch(req)
        .then((res) => {
          if (res && res.status === 200) cache.put(req, res.clone());
          return res;
        })
        .catch(() => cached);
      return cached || network;
    }),
  );
});
