// Service worker SoundGuard : stratégie réseau d'abord sans cache HTTP périmé
// afin de récupérer immédiatement les mises à jour sur mobile et PC.

const CACHE = 'soundguard-v3';
const FILES = [
  './',
  './index.html',
  './style.css?v=3',
  './model.js',
  './app.js?v=3',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png'
];

// Installation : mise en cache des ressources essentielles et activation immédiate
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(FILES))
      .then(() => self.skipWaiting())
  );
});

// Activation : suppression automatique de tous les anciens caches
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(key => key !== CACHE).map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

// Interception des requêtes GET sur la même origine : réseau d'abord, repli sur le cache
self.addEventListener('fetch', event => {
  if (
    event.request.method !== 'GET' ||
    new URL(event.request.url).origin !== self.location.origin
  ) {
    return;
  }

  event.respondWith(
    fetch(event.request, { cache: 'no-cache' })
      .then(response => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE)
            .then(cache => cache.put(event.request, copy))
            .catch(() => {});
        }
        return response;
      })
      .catch(async () => {
        const cached = await caches.match(event.request);
        if (cached) return cached;
        if (event.request.mode === 'navigate') {
          return (await caches.match('./index.html')) || Response.error();
        }
        return Response.error();
      })
  );
});
