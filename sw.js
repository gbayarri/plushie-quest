// Plushie Quest offline helper (a service worker): it keeps a copy of the game, so the home-screen app also opens
// without internet. The page itself is always fetched fresh when online, so a new upload shows up on the next launch.
const CACHE = 'plushie-quest-1';
const CORE = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png'];
const FONTS = /^https:\/\/fonts\.(googleapis|gstatic)\.com\//;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url), same = url.origin === self.location.origin;
  if (!same && !FONTS.test(req.url)) return;
  if (req.mode === 'navigate' || (same && /\/$|\.html$/.test(url.pathname))) {
    // the game page: fresh when online; the saved copy when offline or when the network takes too long
    e.respondWith((async () => {
      const cache = await caches.open(CACHE);
      try {
        const res = await Promise.race([fetch(req), new Promise((_, no) => setTimeout(() => no(new Error('slow')), 4000))]);
        if (res && res.ok) { cache.put(req, res.clone()); cache.put('./', res.clone()); }
        return res;
      } catch (err) {
        return (await cache.match(req, { ignoreSearch: true })) || (await cache.match('./')) || (await cache.match('./index.html')) || Response.error();
      }
    })());
    return;
  }
  // icons, manifest and the font: the saved copy at once, refreshed in the background
  e.respondWith((async () => {
    const cache = await caches.open(CACHE), hit = await cache.match(req, { ignoreSearch: true });
    const net = fetch(req).then(res => { if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone()); return res; }).catch(() => hit);
    return hit || net;
  })());
});
