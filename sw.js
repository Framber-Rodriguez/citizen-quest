// Offline support. Bump VERSION whenever files change so phones get the new copy.
const VERSION = "cq-2026-12-08-firebase";
const FILES = [
  "./", "index.html", "manifest.webmanifest", "css/app.css",
  "js/main.js", "js/store.js", "js/ui.js", "js/officials.js", "js/card.js",
  "js/cloud.js", "js/account.js", "js/firebase-config.js",
  "js/data/civics.js", "js/data/states.js", "js/data/zip.js", "js/data/english.js",
  "js/views/home.js", "js/views/cards.js", "js/views/quiz.js", "js/views/interview.js",
  "js/views/english.js", "js/views/guide.js", "js/views/state.js", "js/views/about.js", "js/views/more.js",
  "js/views/stats.js",
  "icons/icon.svg", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png",
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Our own files only: network first (so updates show up), falling back to the saved copy when offline.
// Other sites (Google sign-in, Firebase, fonts) are left to the browser.
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  // Always ask the server if there is a newer copy (skips the browser's 10-minute cache),
  // so after an update every file comes from the same version.
  const req = new Request(e.request.url, { cache: "no-cache", credentials: "same-origin" });
  e.respondWith(
    fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); }
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match("./")))
  );
});
