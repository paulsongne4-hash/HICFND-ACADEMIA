// Service worker HICFND ACADEMIA — app shell + page hors ligne honnête.
// Les données (compte, chat, live, paiements) restent toujours en réseau.
const CACHE = "hicfnd-academia-v1";
const SHELL = ["/hors-ligne", "/icons/192", "/icons/512", "/manifest.webmanifest"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  // Jamais de cache pour les API et les pages de compte : données réelles uniquement.
  if (url.pathname.startsWith("/api/")) return;

  if (request.mode === "navigate") {
    // Réseau d'abord ; hors ligne, page honnête (pas de faux contenu).
    event.respondWith(
      fetch(request).catch(async () => {
        const cache = await caches.open(CACHE);
        return (await cache.match("/hors-ligne")) || Response.error();
      }),
    );
    return;
  }

  // Ressources statiques : cache d'abord, réseau en secours.
  if (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/icons/") ||
    url.pathname === "/manifest.webmanifest"
  ) {
    event.respondWith(
      caches.match(request).then(
        (hit) =>
          hit ||
          fetch(request).then((res) => {
            const copy = res.clone();
            caches.open(CACHE).then((cache) => cache.put(request, copy));
            return res;
          }),
      ),
    );
  }
});
