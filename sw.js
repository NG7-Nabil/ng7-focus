/* NG7 FOCUS service worker v15.
   Shell = network-first so a published update reaches installed copies on the
   next online open; cache is the offline fallback. Bump CACHE on publish. */
const CACHE = "ng7-focus-v15";
const SHELL = [
  "./", "./index.html", "./styles.css", "./app.js",
  "./manifest.webmanifest", "./icon.svg", "./favicon.png",
  "./icons/icon-192.png", "./icons/icon-512.png",
  "./icons/icon-maskable-512.png", "./icons/apple-touch-icon.png",
  "./assets/ng7-letters.webp", "./assets/water-drop.mp3", "./assets/finish.mp3"
];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE)
    .then((c) => Promise.allSettled(SHELL.map((u) => c.add(u))))
    .then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(req).then((res) => {
      if (res && res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
      }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true })
      .then((hit) => hit || (req.mode === "navigate"
        ? caches.match("./index.html")
        : Response.error())))
  );
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = e.action === "start" ? "./?start=1" : "./";
  e.waitUntil(clients.matchAll({ type: "window", includeUncontrolled: true })
    .then((list) => {
      for (const c of list) {
        if ("focus" in c) {
          if (e.action === "start" && "navigate" in c) c.navigate(url).catch(() => {});
          return c.focus();
        }
      }
      return clients.openWindow(url);
    }));
});
