// Offline-cache: de app werkt ook in de sportschool zonder bereik.
const CACHE = "vormcoach-v3";
const BESTANDEN = ["./", "index.html", "styles.css", "js/app.js", "js/data.js", "js/logic.js", "js/ai.js", "js/food.js", "js/meals.js", "manifest.webmanifest", "icon.svg", "data/exercises.json"];
self.addEventListener("install", (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(BESTANDEN)).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  // Eerst netwerk (nieuwste versie), anders uit de cache.
  e.respondWith(fetch(e.request, { cache: "no-cache" }).then((r) => { const kopie = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, kopie)); return r; }).catch(() => caches.match(e.request)));
});
