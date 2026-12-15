/* Service worker: aplikasi terbuka cepat dan tetap tampil saat offline.
 * - HTML: jaringan dulu (pembaruan cepat sampai), jatuh ke cache bila offline/lambat (> 3,5 detik).
 * - CSS/JS/font/ikon: tampil dari cache seketika, diperbarui di belakang layar.
 * - Panggilan API (domain lain, mis. script.google.com) TIDAK disentuh. Data selalu dari server.
 * Naikkan VERSION setiap merilis perubahan frontend agar cache lama dibuang. */
const VERSION = 'app-1.0.0';
const SHELL = [
  "./",
  "index.html",
  "config.js?v=1.0.0",
  "css/style.css?v=1.0.0",
  "icons/apple-touch-icon.png",
  "icons/favicon-32.png",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon.svg",
  "icons/maskable-192.png",
  "icons/maskable-512.png",
  "js/api.js?v=1.0.0",
  "js/app.js?v=1.0.0",
  "js/nav-history.js?v=1.0.0",
  "js/pwa.js?v=1.0.0",
  "manifest.webmanifest"
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
const timeout = (p, ms) => new Promise((ok, no) => { const t = setTimeout(() => no(new Error('timeout')), ms); p.then(v => { clearTimeout(t); ok(v); }, e => { clearTimeout(t); no(e); }); });

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    e.respondWith(timeout(fetch(req), 3500).then(res => { const cp = res.clone(); caches.open(VERSION).then(c => c.put(req, cp)); return res; })
      .catch(() => caches.match(req).then(r => r || caches.match('index.html') || caches.match('./'))));
    return;
  }
  e.respondWith(caches.open(VERSION).then(async c => {
    const hit = await c.match(req);
    const net = fetch(req).then(res => { if (res && res.ok) c.put(req, res.clone()); return res; }).catch(() => null);
    return hit || net || new Response('', { status: 504 });
  }));
});
