/* LIFE – Dein Begleiter · Service Worker (Kaul Digital)
 *
 * Aufgabe: Die komplette App wird bei der Installation auf dem Gerät gespeichert. Danach funktioniert
 * LIFE ohne Internet – auch „Hilfe & Sicherheit“.
 * Datenschutz: Der Service Worker speichert NUR die Programmdateien. Persönliche Daten liegen in IndexedDB
 * und gehen nie durch diesen Zwischenspeicher. Es werden keine Anfragen an fremde Server gestellt.
 *
 * Neue Version veröffentlichen: VERSION erhöhen (und neue Dateien unten eintragen). Der Test
 * tests/pwa-pruefen.js prüft, dass alle Dateien der App in DATEIEN stehen.
 */
"use strict";
const VERSION = "2.0.0";
const CACHE = "life-" + VERSION;
const DATEIEN = [
  "./",
  "./index.html",
  "./kaufen.html",
  "./js/kaufen.js",
  "./manifest.webmanifest",
  "./css/app.css",
  "./css/erlebnis.css",
  "./css/premium.css",
  "./js/inhalte.js",
  "./js/krypto.js",
  "./js/speicher.js",
  "./js/dialog.js",
  "./js/sicherheit.js",
  "./js/sicherheit-texte.js",
  "./js/sicherheit-ui.js",
  "./js/begleiter-texte.js",
  "./js/begleiter.js",
  "./js/szene.js",
  "./js/klang.js",
  "./js/ruheraum.js",
  "./js/garten.js",
  "./js/wochenrueckblick.js",
  "./js/erlebnis.js",
  "./js/app.js",
  "./js/datenschutz-ui.js",
  "./js/pwa.js",
  "./js/lizenz.js",
  "./js/lizenz-ui.js",
  "./img/kueste-700.webp",
  "./img/kueste-1400.webp",
  "./img/terrasse-700.webp",
  "./img/terrasse-1400.webp",
  "./img/innenhof-700.webp",
  "./img/innenhof-1400.webp",
  "./img/dorf-am-meer-700.webp",
  "./img/dorf-am-meer-1400.webp",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-192.png",
  "./icons/icon-maskable-512.png",
  "./icons/apple-touch-icon.png",
  "./icons/favicon-32.png"
];

self.addEventListener("install", (e) => {
  // Alles oder nichts: Fehlt eine Datei, bleibt die bisherige Version aktiv.
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(DATEIEN.map((u) => new Request(u, { cache: "reload" })))));
  // Kein skipWaiting hier: Eine neue Version wird erst aktiv, wenn die Person „Jetzt aktualisieren“ wählt.
});

self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    const namen = await caches.keys();
    await Promise.all(namen.filter((n) => n.startsWith("life-") && n !== CACHE).map((n) => caches.delete(n)));
    await self.clients.claim();
  })());
});

self.addEventListener("message", (e) => {
  if (e.data === "jetztAktualisieren") self.skipWaiting();
  if (e.data === "version" && e.ports && e.ports[0]) e.ports[0].postMessage(VERSION);
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // Fremde Adressen werden nicht angefasst (die App ruft keine auf)
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    // Seitenaufrufe: immer die gespeicherte App-Seite (funktioniert offline, auch mit #anker oder ?parametern)
    if (req.mode === "navigate" && !url.pathname.endsWith("/kaufen.html")) { // kaufen.html ist eine eigene Seite und wird unten normal ausgeliefert
      return (await cache.match("./index.html")) || fetch(req);
    }
    const treffer = await cache.match(req, { ignoreSearch: true });
    if (treffer) return treffer;
    try { return await fetch(req); }
    catch (fehler) { return new Response("", { status: 504, statusText: "Offline" }); }
  })());
});
