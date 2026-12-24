// Opens the app from its saved copy, so it launches instantly and works offline.
// Choosing when to replace that copy is the job of update.js, inside the page.
const CACHE = 'glass-chords', HOME = new URL('./', self.location).href;
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(async c => { if (!await c.match(HOME)) await c.put(HOME, await fetch(HOME, { cache: 'no-store' })); }));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (e.request.mode === 'navigate' && url.href.split(/[?#]/)[0].replace(/index\.html$/, '') === HOME) {
    e.respondWith(caches.match(HOME).then(hit => hit || fetch(e.request)));
  } else if (url.href.startsWith(HOME + 'sounds/')) {
    e.respondWith(caches.open(CACHE + '-sounds').then(async c => {
      const hit = await c.match(e.request.url); if (hit) return hit;
      const res = await fetch(e.request); if (res.ok) c.put(e.request.url, res.clone());
      return res;
    }));
  } else if (/^fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith(caches.open(CACHE).then(async c => {
      const hit = await c.match(e.request.url); if (hit) return hit;
      const res = await fetch(e.request); if (res.ok || res.type === 'opaque') c.put(e.request.url, res.clone());
      return res;
    }));
  }
});
