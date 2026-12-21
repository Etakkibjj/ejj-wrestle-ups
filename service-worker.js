
const CACHE_NAME = "ejj-wrestle-ups-v1";

const APP_FILES = [
  "/ejj-wrestle-ups/",
  "/ejj-wrestle-ups/index.html",
  "/ejj-wrestle-ups/manifest.webmanifest",
  "/ejj-wrestle-ups/icons/icon-192.svg",
  "/ejj-wrestle-ups/icons/icon-512.svg"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_FILES))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key => key.startsWith("ejj-wrestle-ups-") && key !== CACHE_NAME)
          .map(key => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const request = event.request;

  if (request.method !== "GET") return;

  const url = new URL(request.url);

  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(request)
      .then(response => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME)
            .then(cache => cache.put(request, copy));
        }
        return response;
      })
      .catch(() =>
        caches.match(request).then(cached =>
          cached || (request.mode === "navigate"
            ? caches.match("/ejj-wrestle-ups/index.html")
            : undefined)
        )
      )
  );
});
