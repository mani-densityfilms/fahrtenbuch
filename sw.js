// Offline cache. The page itself is loaded fresh from the network when online (so updates arrive at once)
// and from the cache when offline. Libraries, fonts and icons come from the cache.
const CACHE = "fahrtenbuch-v15";
const FILES = ["./", "index.html", "exceljs.min.js", "jspdf.umd.min.js", "jspdf.plugin.autotable.min.js", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png", "icon.svg", "geist-latin.woff2"];
self.addEventListener("install", e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(FILES.map(f => fetch(new Request(f, { cache: "reload" })).then(r => r.ok && c.put(f, r))))));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  const isPage = req.mode === "navigate" || /\/(index\.html)?$/.test(new URL(req.url).pathname);
  if (isPage) {
    e.respondWith(fetch(req, { cache: "no-store" }).then(r => {
      if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put("index.html", copy)); }
      return r;
    }).catch(() => caches.match("index.html").then(h => h || caches.match("./"))));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return r;
  })));
});
