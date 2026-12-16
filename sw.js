/* Offline-Unterstützung: App-Dateien und Juz ʿAmma werden beim ersten Öffnen gespeichert,
   alle anderen Suren, sobald man sie einmal öffnet. */
const VERSION = "hifz-v3";
const CORE = [
  "./", "index.html", "css/app.css", "js/store.js", "js/menschen.js", "js/wissen.js", "js/app.js", "manifest.webmanifest",
  "fonts/amiri-quran.woff2", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png",
  "data/surahs.json", "data/words.json", "data/waqf.json", "data/LICENSE-TANZIL.txt",
  "data/s/1.json",
];
for (let n = 78; n <= 114; n++) CORE.push(`data/s/${n}.json`);

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  const isData = req.url.includes("/data/");
  if (isData) {
    // Daten: zuerst aus dem Speicher (ändern sich nicht), sonst laden und speichern
    e.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
        return res;
      }))
    );
  } else {
    // App-Dateien: online die neueste Version, offline aus dem Speicher
    e.respondWith(
      fetch(req).then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
        return res;
      }).catch(() => caches.match(req).then((hit) => hit || caches.match("index.html")))
    );
  }
});
