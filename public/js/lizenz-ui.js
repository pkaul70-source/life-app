/* LIFE – Dein Begleiter · Testphase und Freischaltung (Kaul Digital)
 *
 * Grundsatz: Die Lizenz darf niemanden von Hilfe oder von den eigenen Daten trennen.
 * IMMER frei – auch nach der Testphase:
 *   alle eigenen Einträge lesen, bearbeiten und löschen · Hilfe & Sicherheit ·
 *   Ruhe finden · Befinden · Kleine Schritte · Tagesgedanke und Lieblingsgedanken · Profil ·
 *   Code-Sperre, Sicherung, Wiederherstellung, Löschen · Updates
 * Nach der Testphase nur mit Vollversion (Liste GESPERRT unten, leicht änderbar):
 *   neue Tagebucheinträge · neue Tagesrückblicke · neue Wochen-Gedanken · Antworten des Begleiters
 *
 * Gespeichert wird in den Einstellungen (IndexedDB, unverschlüsselt, keine persönlichen Inhalte):
 *   testBeginn, zuletztGesehen (Zeitstempel) und lizenz (der Schlüssel selbst).
 * Es wird nichts übertragen.
 */
(function (root) {
  "use strict";
  // PayPal Hosted Button. Die Zahlung wird über PayPal abgewickelt; Lizenzschlüssel werden
  // nach bestätigtem Zahlungseingang zunächst manuell erstellt und versendet.
  const PAYPAL_CLIENT_ID = "BAAkgym5c6XWw76kO9mekEz22E2UZaX2_2pl9T-Qz1-EhQSIfKEage5ncDSYEKUNy3nxBOAd06fabUzYbw";
  const PAYPAL_BUTTON_ID = "8888489BXXLXW";
  const PREIS = "49,00 €";
  let paypalLadevorgang = null, paypalGerendert = false;
  const GESPERRT = ["tagebuchNeu", "rueckblickNeu", "wochenGedanke", "begleiter"];
  const NAMEN = { tagebuchNeu: "Neue Tagebucheinträge", rueckblickNeu: "Neue Tagesrückblicke", wochenGedanke: "Neue Wochen-Gedanken", begleiter: "Gespräche mit dem Begleiter" };

  const $ = (s) => document.querySelector(s);
  const L = () => root.LifeLizenz, S = () => root.LifeSpeicher, D = () => root.LifeDialog;
  let zustand = { art: "test", restTage: L().TESTTAGE, lizenz: null };

  function testBerechnen() {
    const jetzt = Date.now();
    let beginn = S().einstellung("testBeginn");
    const zuletzt = Math.max(S().einstellung("zuletztGesehen") || 0, jetzt);
    if (typeof beginn !== "number" || beginn > zuletzt) { beginn = jetzt; S().einstellungSetzen("testBeginn", beginn); }
    S().einstellungSetzen("zuletztGesehen", zuletzt);
    return L().testphase(beginn, zuletzt, jetzt);
  }

  async function laden() {
    const t = testBerechnen();
    zustand = { art: t.aktiv ? "test" : "abgelaufen", restTage: t.restTage, ende: t.ende, lizenz: null };
    const gespeichert = S().einstellung("lizenz");
    if (gespeichert) {
      const p = await L().pruefen(gespeichert);
      if (p.gueltig) zustand = { art: "voll", lizenz: p };
    }
    anzeigen();
  }

  function darf(funktion) { return zustand.art !== "abgelaufen" || !GESPERRT.includes(funktion); }

  function kaufText() { return "Die Vollversion kostet einmalig " + PREIS + " – ohne Abo und ohne laufende Kosten."; }

  /** Ruhiger Hinweis, wenn eine gesperrte Funktion genutzt wird. Gibt false zurück (für einfache Verwendung). */
  async function hinweis(funktion) {
    const ok = await D().bestaetigen(
      "Deine Testphase ist vorbei. " + (NAMEN[funktion] || "Diese Funktion") + " gibt es mit der Vollversion.\n\n" +
      "Alles, was du schon geschrieben hast, bleibt lesbar. Hilfe & Sicherheit, Ruhe finden, Sicherung und Löschen bleiben immer frei.\n\n" + kaufText(),
      { ok: "Zur Freischaltung", abbrechen: "Schließen", gefahr: false });
    if (ok) zurFreischaltung();
    return false;
  }
  function zurFreischaltung() {
    root.showPage("profile");
    const p = $("#lizenzPanel");
    if (p) { p.scrollIntoView({ block: "start" }); const f = $("#lizenzEingabe"); if (f && !f.closest(".hidden")) f.focus({ preventScroll: true }); else p.focus({ preventScroll: true }); }
  }
  /** Antwort des Begleiters nach der Testphase (ohne automatische Krisenerkennung). */
  function begleiterAntwort() {
    return {
      text: "Deine Testphase ist vorbei, deshalb kann ich dir gerade nicht wie gewohnt antworten. " +
        "Wenn es dir nicht gut geht: Unter „Hilfe & Sicherheit“ findest du jederzeit Menschen, die zuhören – kostenlos und rund um die Uhr. " +
        "Ruhe finden und dein Tagebuch zum Nachlesen bleiben frei.",
      angebot: { seite: "help", text: "Hilfe & Sicherheit öffnen" }
    };
  }

  function datum(iso) { const [j, m, t] = iso.split("-"); return t + "." + m + "." + j; }
  function anzeigen() {
    const pill = $("#lizenzPill"), status = $("#lizenzStatusText"), form = $("#lizenzForm"), voll = $("#lizenzVoll"), banner = $("#lizenzHinweis"), kauf = $("#paypal-button-container");
    if (pill) pill.textContent = zustand.art === "voll" ? "Vollversion" : zustand.art === "test" ? "Testphase · " + (zustand.restTage === 1 ? "letzter Tag" : "noch " + zustand.restTage + " Tage") : "Testphase beendet";
    if (status) {
      if (zustand.art === "voll") status.textContent = "Vollversion freigeschaltet. Danke, dass du LIFE unterstützt.";
      else if (zustand.art === "test") status.textContent = "Du nutzt die Testphase: Alles ist freigeschaltet, " + (zustand.restTage === 1 ? "heute ist der letzte Tag." : "noch " + zustand.restTage + " Tage.") + " " + kaufText();
      else status.textContent = "Deine Testphase ist vorbei. Lesen, Hilfe & Sicherheit, Ruhe finden, Befinden, kleine Schritte, Sicherung und Löschen bleiben frei. Für neue Einträge und den Begleiter brauchst du die Vollversion. " + kaufText();
    }
    if (form) form.classList.toggle("hidden", zustand.art === "voll");
    if (voll) {
      voll.classList.toggle("hidden", zustand.art !== "voll");
      if (zustand.art === "voll") { $("#lizenzNummer").textContent = zustand.lizenz.lizenznummer; $("#lizenzDatum").textContent = datum(zustand.lizenz.kaufdatum); }
    }
    if (kauf) {
      const zeigen = zustand.art === "abgelaufen";
      kauf.classList.toggle("hidden", !zeigen);
      if (zeigen) paypalButtonLaden();
    }
    if (banner) banner.classList.toggle("hidden", zustand.art !== "abgelaufen");
  }


  function paypalButtonLaden() {
    const container = $("#paypal-button-container");
    if (!container || paypalGerendert) return;
    if (window.paypal && typeof window.paypal.HostedButtons === "function") {
      try { window.paypal.HostedButtons({ hostedButtonId: PAYPAL_BUTTON_ID }).render("#paypal-button-container"); paypalGerendert = true; }
      catch (fehler) { container.textContent = "Der PayPal-Button konnte nicht geladen werden. Bitte lade die Seite erneut oder versuche es später."; }
      return;
    }
    if (!paypalLadevorgang) {
      paypalLadevorgang = new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = "https://www.paypal.com/sdk/js?client-id=" + encodeURIComponent(PAYPAL_CLIENT_ID) + "&components=hosted-buttons&disable-funding=venmo&currency=EUR";
        script.async = true;
        script.onload = resolve;
        script.onerror = reject;
        document.head.appendChild(script);
      });
    }
    paypalLadevorgang.then(() => {
      if (!window.paypal || typeof window.paypal.HostedButtons !== "function") throw new Error("PayPal SDK nicht verfügbar");
      window.paypal.HostedButtons({ hostedButtonId: PAYPAL_BUTTON_ID }).render("#paypal-button-container");
      paypalGerendert = true;
    }).catch(() => {
      container.textContent = "PayPal ist gerade nicht erreichbar. Bitte prüfe deine Internetverbindung und lade LIFE erneut.";
      paypalLadevorgang = null;
    });
  }

  async function freischalten() {
    const feld = $("#lizenzEingabe"), meldung = $("#lizenzMeldung"), knopf = $("#lizenzBtn");
    knopf.disabled = true; meldung.textContent = "Wird geprüft …";
    try {
      const p = await L().pruefen(feld.value);
      if (!p.gueltig) {
        meldung.textContent = {
          leer: "Bitte füge deinen Lizenzschlüssel ein.",
          laenge: "Der Schlüssel ist unvollständig. Kopiere ihn am besten komplett aus der Kauf-E-Mail.",
          zeichen: "Der Schlüssel enthält Zeichen, die nicht dazugehören. Kopiere ihn am besten komplett aus der Kauf-E-Mail.",
          technik: "Dein Browser kann den Schlüssel gerade nicht prüfen. Bitte versuche es in einem aktuellen Browser."
        }[p.grund] || "Dieser Schlüssel ist nicht gültig. Bitte prüfe, ob er vollständig kopiert wurde.";
        return;
      }
      await S().einstellungSetzen("lizenz", p.schluessel);
      zustand = { art: "voll", lizenz: p };
      feld.value = ""; meldung.textContent = "";
      anzeigen();
      D().meldung("Vollversion freigeschaltet. Schön, dass du dabei bist.");
      const ziel = $("#lizenzVoll"); if (ziel) ziel.focus();
    } finally { knopf.disabled = false; }
  }
  async function entfernen() {
    const ok = await D().bestaetigen("Lizenz von diesem Gerät entfernen? Deine Einträge bleiben erhalten. Du kannst die Vollversion jederzeit mit demselben Schlüssel wieder freischalten.", { ok: "Entfernen", gefahr: true });
    if (!ok) return;
    await S().einstellungSetzen("lizenz", null);
    await laden();
  }

  let gestartet = false;
  function start() {
    if (gestartet) { laden(); return; }
    gestartet = true;
    document.addEventListener("click", (e) => {
      if (e.target.closest("#lizenzBtn")) { e.preventDefault(); freischalten(); }
      else if (e.target.closest("#lizenzEntfernen")) entfernen();
      else if (e.target.closest("#lizenzZurFreischaltung")) zurFreischaltung();
    });
    const f = $("#lizenzForm"); if (f) f.addEventListener("submit", (e) => { e.preventDefault(); freischalten(); });
    // Tageswechsel: Testphase auch bei lange geöffneter App aktualisieren
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") laden(); });
    return laden();
  }

  root.LifeLizenzUI = { start, darf, hinweis, begleiterAntwort, zustand: () => Object.assign({}, zustand), laden, GESPERRT };
})(window);
