/* Socrate Institute · service worker minimal de la salle en direct.
   1. garde l'enveloppe de l'application pour l'ouvrir même avec un réseau faible ;
   2. affiche les notifications envoyées par la page (quiz lancé, pause terminée…) ;
   3. un tap sur la notification ramène la personne dans sa salle (#salle-<code>). */

const CACHE = "socrate-salle-v1";
const SHELL = ["./", "./index.html", "./manifest.webmanifest", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/badge-96.png", "./brand/tete.png", "./brand/wordmark.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(SHELL.map((u) => c.add(u).catch(() => null)))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith("socrate-salle-") && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // temps réel, polices : réseau direct
  if (req.mode === "navigate") {
    // la page : réseau d'abord (toujours la dernière version), l'enveloppe en secours
    e.respondWith(
      fetch(req).then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put("./index.html", copy)); return res; })
        .catch(() => caches.match("./index.html").then((r) => r || caches.match("./"))),
    );
    return;
  }
  // fichiers versionnés (assets/…-hash.js) et images : cache d'abord, puis réseau
  e.respondWith(
    caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok && (url.pathname.includes("/assets/") || url.pathname.includes("/icons/") || url.pathname.includes("/brand/"))) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy));
      }
      return res;
    })),
  );
});

/* La page peut aussi demander l'affichage par message (navigateurs sans registration.showNotification côté page). */
self.addEventListener("message", (e) => {
  const d = e.data || {};
  if (d.type === "notify") {
    self.registration.showNotification(d.title, { body: d.body, tag: d.tag, renotify: true, icon: "icons/icon-192.png", badge: "icons/badge-96.png", data: { url: d.url }, vibrate: [90, 50, 90] });
  }
});

/* Prêt pour un vrai Web Push plus tard (serveur + clés VAPID) : même affichage. */
self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { d = { title: "Socrate Institute", body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.title || "Socrate Institute", { body: d.body || "", tag: d.tag || "socrate", icon: "icons/icon-192.png", badge: "icons/badge-96.png", data: { url: d.url } }));
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const target = new URL((e.notification.data && e.notification.data.url) || "./#salle", self.registration.scope).href;
  e.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const c of list) {
        if (c.url.split("#")[0] === target.split("#")[0]) {
          return c.focus().then((w) => (w && "navigate" in w && c.url !== target ? w.navigate(target) : w)).catch(() => c.focus());
        }
      }
      return self.clients.openWindow(target);
    }),
  );
});
