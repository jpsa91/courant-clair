/* Courant Clair — fonctionne hors connexion. Généré par tests/make-sw.js */
const CACHE = 'courant-clair-1c2f61c52a';
const FILES = [
  "./",
  "index.html",
  "manifest.json",
  "css/app.css",
  "icons/logo.svg",
  "icons/icon-180.png",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "js/engine.js",
  "js/stage.js",
  "js/scene-circuit.js",
  "js/scenes-common.js",
  "js/scenes-elec.js",
  "js/scenes-plomb.js",
  "js/app.js",
  "data/elec-m1.js",
  "data/elec-m2.js",
  "data/elec-m3.js",
  "data/elec-m4.js",
  "data/elec-m5.js",
  "data/elec-m6.js",
  "data/elec-m7.js",
  "data/elec-m8.js",
  "data/plomb-p1.js",
  "data/plomb-p2.js",
  "data/plomb-p3.js",
  "data/plomb-p4.js",
  "data/plomb-p5.js"
];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request).then(res => {
    if (res.ok && new URL(e.request.url).origin === location.origin) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return res;
  }).catch(() => caches.match('index.html'))));
});
