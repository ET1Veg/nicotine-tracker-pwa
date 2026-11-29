const CACHE_NAME = "nic-tracker-v04-1";
const ASSETS = [
  "./",
"./index.html",
"./style.css",
"./app.js",
"./manifest.json",
"./icons/apple-touch-icon-180.png",
"./icons/favicon-tab.ico",
"./icons/icon-32.png",
"./icons/icon-192.png",
"./icons/icon-512.png",
"./icons/icon-vector.svg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
    Promise.all(
      keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
    )
    )
  );
  self.clients.claim();
});

// Network-first for app assets so deployments update immediately; cache fallback when offline
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  event.respondWith(
    fetch(event.request)
    .then((networkResponse) => {
      if (networkResponse && networkResponse.status === 200) {
        const responseClone = networkResponse.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, responseClone));
      }
      return networkResponse;
    })
    .catch(() =>
    caches.match(event.request).then((cached) => cached || caches.match("./index.html"))
    )
  );
});


self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
    Promise.all(
      keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
    )
    )
  );
  self.clients.claim();
});

// Network-first for app assets so deployments update immediately; cache fallback when offline
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  event.respondWith(
    fetch(event.request)
    .then((networkResponse) => {
      if (networkResponse && networkResponse.status === 200) {
        const responseClone = networkResponse.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, responseClone));
      }
      return networkResponse;
    })
    .catch(() =>
    caches.match(event.request).then((cached) => cached || caches.match("./index.html"))
    )
  );
});
