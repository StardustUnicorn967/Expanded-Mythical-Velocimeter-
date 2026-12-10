const scope = self.registration.scope;
const prefix = 'myth-velocimeter-' + scope;
const cacheName = prefix + '-v5';
const assets = ['./', './index.html', './manifest.webmanifest', './icon.png', './mythical-handwriting.woff2'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(assets)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith(prefix) && key !== cacheName).map(key => caches.delete(key))
  )).then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(scope)) return;

  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(async () => {
      const cache = await caches.open(cacheName);
      return cache.match('./index.html');
    }));
    return;
  }
  if (assets.some(path => new URL(path, scope).href === request.url)) {
    event.respondWith(caches.open(cacheName).then(cache => cache.match(request)).then(cached => cached || fetch(request)));
  }
});
