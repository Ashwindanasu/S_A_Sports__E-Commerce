// Service worker: makes the shop installable as an app.
// Network first (so changes pushed to GitHub show up straight away), the saved copy only when offline.
const CACHE = 'sa-sports-v5';
const FILES = ['./', './index.html', './style.css?v=3','./script.js?v=3', './install.js', './sa_spaorts.png', './shop_image.jpeg',
  './manifest.json', './icon-192.png', './icon-512.png', './icon-maskable.png', './icon-maskable-192.png', './apple-touch-icon.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return; // product photos, maps, WhatsApp: straight to the network
  e.respondWith(
    fetch(req).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(req, copy));
      return res;
    }).catch(() => caches.match(req).then((r) => r || caches.match('./index.html')))
  );
});
