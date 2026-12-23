/* Offline cache for the web version. Bump VERSION when files in www/ change. */
const VERSION = 'bh-v16';
const CORE = ['./', 'index.html', 'css/app.css', 'js/app.js', 'js/analyzer.js', 'js/content.js', 'js/i18n.js', 'js/samples.js', 'js/ocr.js', 'js/lang/fa.js', 'js/lang/ru.js', 'js/lang/uk.js', 'js/lang/ux.js', 'js/phrases.js', 'js/replies.js', 'js/school.js', 'js/contracts.js', 'js/pdf.js',
  'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png',
  'fonts/ibm-plex-sans-latin-400-normal.woff2', 'fonts/ibm-plex-sans-latin-600-normal.woff2', 'fonts/ibm-plex-sans-latin-700-normal.woff2',
  'fonts/ibm-plex-sans-arabic-arabic-400-normal.woff2', 'fonts/ibm-plex-sans-arabic-arabic-600-normal.woff2'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(VERSION).then((c) => c.addAll(CORE)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // The reading engine and language data are big and never change: cache first, store on first use.
  const heavy = u.pathname.includes('/vendor/') || u.pathname.includes('/fonts/');
  if (heavy) {
    e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request).then((r) => { if (r.ok) { const c = r.clone(); caches.open(VERSION).then((k) => k.put(e.request, c)); } return r; })));
    return;
  }
  // App files: network first so updates arrive, cache as offline fallback.
  e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const c = r.clone(); caches.open(VERSION).then((k) => k.put(e.request, c)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('index.html'))));
});
