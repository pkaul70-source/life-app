/* LIFE – Dein Begleiter · Installation, Offline-Betrieb und Updates (Kaul Digital)
 *
 * - Meldet den Service Worker an (nur über http/https; beim Öffnen per Doppelklick als Datei gibt es keinen).
 * - Zeigt einen ruhigen Hinweis, wenn eine neue Version bereitliegt. Aktualisiert wird erst, wenn die Person es möchte.
 * - Bietet die Installation an (Chrome/Edge/Android) oder erklärt sie (iPhone/iPad, Mac-Safari, Firefox).
 * Es werden keine Daten übertragen. Der Browser lädt Updates nur von der Adresse, von der LIFE stammt.
 */
(function (root) {
  "use strict";
  const VERSION = "1.0.10";
  const $ = (s) => document.querySelector(s);
  let installAngebot = null, registrierung = null, neuLaden = false;

  function eigenstaendig() {
    return (root.matchMedia && root.matchMedia("(display-mode: standalone)").matches) || root.navigator.standalone === true;
  }
  function plattform() {
    const ua = navigator.userAgent || "";
    const ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    if (ios) return "ios";
    if (/Firefox\//.test(ua)) return "firefox";
    if (/Macintosh/.test(ua) && /Safari\//.test(ua) && !/Chrome\/|Chromium\/|Edg\//.test(ua)) return "mac-safari";
    return "andere";
  }
  const ANLEITUNG = {
    ios: "So installierst du LIFE auf dem iPhone oder iPad: Öffne LIFE in Safari, tippe auf „Teilen“ (Quadrat mit Pfeil) und dann auf „Zum Home-Bildschirm“.",
    "mac-safari": "So installierst du LIFE auf dem Mac: Wähle in Safari im Menü „Ablage“ den Punkt „Zum Dock hinzufügen“.",
    firefox: "Firefox bietet auf dem Computer keine App-Installation an. Du kannst LIFE hier im Browser nutzen oder zur Installation Chrome, Edge oder Safari verwenden. Auf Android-Handys geht es über das Firefox-Menü „Zum Startbildschirm hinzufügen“.",
    andere: "Falls kein Knopf erscheint: Im Browser-Menü findest du meist „App installieren“ oder „Zum Startbildschirm hinzufügen“."
  };

  function anzeigen() {
    const status = $("#installStatus"), knopf = $("#installBtn"), anleitung = $("#installAnleitung");
    if (!status) return;
    if (eigenstaendig()) {
      status.textContent = "LIFE ist auf diesem Gerät als App installiert.";
      knopf.classList.add("hidden"); anleitung.classList.add("hidden");
    } else if (installAngebot) {
      status.textContent = "Du kannst LIFE als eigene App auf diesem Gerät installieren. Sie startet dann ohne Browserleiste und funktioniert auch ohne Internet.";
      knopf.classList.remove("hidden"); anleitung.classList.add("hidden");
    } else {
      status.textContent = "Du kannst LIFE als eigene App auf diesem Gerät installieren.";
      knopf.classList.add("hidden");
      anleitung.textContent = ANLEITUNG[plattform()];
      anleitung.classList.remove("hidden");
    }
    const off = $("#offlineStatus");
    if (off) {
      if (!("serviceWorker" in navigator) || !/^https?:$/.test(location.protocol)) off.textContent = "Offline-Betrieb ist hier nicht verfügbar (LIFE wurde als Datei geöffnet oder der Browser unterstützt es nicht).";
      else if (navigator.serviceWorker.controller) off.textContent = "LIFE ist auf diesem Gerät gespeichert und funktioniert auch ohne Internet.";
      else off.textContent = "LIFE wird gerade für die Nutzung ohne Internet vorbereitet …";
    }
    const v = $("#appVersion"); if (v) v.textContent = VERSION;
  }

  function updateHinweis(worker) {
    const h = $("#updateHinweis");
    if (!h || !worker) return;
    h.classList.remove("hidden");
    $("#updateJetzt").onclick = () => { neuLaden = true; worker.postMessage("jetztAktualisieren"); $("#updateJetzt").disabled = true; };
    $("#updateSpaeter").onclick = () => h.classList.add("hidden");
  }
  function beobachten(reg) {
    if (reg.waiting && navigator.serviceWorker.controller) updateHinweis(reg.waiting);
    reg.addEventListener("updatefound", () => {
      const neu = reg.installing;
      if (!neu) return;
      neu.addEventListener("statechange", () => {
        // Nur ein Update anbieten, wenn schon eine Version läuft (nicht bei der ersten Installation)
        if (neu.state === "installed" && navigator.serviceWorker.controller) updateHinweis(neu);
        if (neu.state === "activated") anzeigen();
      });
    });
  }

  async function nachUpdateSuchen() {
    const m = $("#updateStatus");
    if (!registrierung) { if (m) m.textContent = "Updates sind hier nicht verfügbar."; return; }
    if (m) m.textContent = "Suche …";
    try {
      await registrierung.update();
      if (m) m.textContent = registrierung.installing || registrierung.waiting ? "Eine neue Version wird vorbereitet." : "Du hast die aktuelle Version.";
    } catch (e) {
      if (m) m.textContent = "Gerade keine Verbindung. LIFE funktioniert trotzdem weiter.";
    }
  }

  function start() {
    root.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); installAngebot = e; anzeigen(); });
    root.addEventListener("appinstalled", () => { installAngebot = null; anzeigen(); if (root.LifeDialog) root.LifeDialog.meldung("LIFE ist jetzt als App installiert."); });
    document.addEventListener("click", async (e) => {
      if (e.target.closest("#installBtn") && installAngebot) {
        const a = installAngebot; installAngebot = null;
        a.prompt();
        try { await a.userChoice; } catch (x) { /* egal */ }
        anzeigen();
      }
      if (e.target.closest("#updateSuchenBtn")) nachUpdateSuchen();
    });
    if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
      navigator.serviceWorker.addEventListener("controllerchange", () => {
        if (neuLaden) { neuLaden = false; location.reload(); } else anzeigen();
      });
      navigator.serviceWorker.register("sw.js").then((reg) => { registrierung = reg; beobachten(reg); anzeigen(); })
        .catch((e) => { console.warn("Offline-Betrieb nicht verfügbar:", e && e.message); anzeigen(); });
    }
    anzeigen();
  }
  root.LifePWA = { VERSION, anzeigen, nachUpdateSuchen, plattform, eigenstaendig, _registrierung: () => registrierung };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})(window);
