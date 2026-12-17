// Taktika – service worker za spletno različico: aplikacija se odpre tudi brez signala.
// Stran (index.html) najprej iz omrežja, ob napaki iz shrambe; datoteke aplikacije (_expo, assets) iz shrambe.
// Podatki iz baze (Supabase) gredo mimo – te shrani aplikacija sama (src/offline.js).
const CACHE = 'taktika-app-v1';
const MAX_FILES = 80;

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

const scopePath = () => new URL(self.registration.scope).pathname;

async function trim(cache) {
  const keys = await cache.keys();
  const files = keys.filter((r) => !r.url.endsWith('/index.html'));
  for (let i = 0; i < files.length - MAX_FILES; i++) await cache.delete(files[i]);
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  const base = scopePath();
  // predstavitvena stran ni del aplikacije – brez shrambe
  if (url.pathname.startsWith(base + 'predstavitev')) return;
  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      const cache = await caches.open(CACHE);
      try {
        // slab signal: po 6 s odpri shranjeno različico
        const res = await Promise.race([fetch(req), new Promise((_, no) => setTimeout(() => no(new Error('timeout')), 6000))]);
        if (res.ok) cache.put(base + 'index.html', res.clone());
        return res;
      } catch (err) {
        return (await cache.match(base + 'index.html')) || Response.error();
      }
    })());
    return;
  }
  if (url.pathname.startsWith(base + '_expo/') || url.pathname.startsWith(base + 'assets/')) {
    e.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const hit = await cache.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok) { await cache.put(req, res.clone()); trim(cache); }
      return res;
    })());
  }
});
