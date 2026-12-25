const APP_PREFIX = 'pvg-danh-muc-hop-dong-cache-';
const CACHE_NAME = APP_PREFIX + 'v1'; // nâng v1 -> v2 khi thay index.html

const APP_SHELL = ['./index.html', './manifest.json', './icon-192.png', './icon-512.png', './icon-512-maskable.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(APP_SHELL)));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((names) => Promise.all(names.filter((n) => n.startsWith(APP_PREFIX) && n !== CACHE_NAME).map((n) => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const isShell = APP_SHELL.some((p) => new URL(p, self.location).href === url.href);
  if (!isShell && req.mode !== 'navigate') return;
  event.respondWith(
    caches.open(CACHE_NAME).then((cache) =>
      cache.match(req.mode === 'navigate' ? './index.html' : req).then((cached) => cached || fetch(req))
    )
  );
});