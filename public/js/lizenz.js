/* LIFE – Dein Begleiter · Lizenzprüfung (Kaul Digital)
 *
 * Prinzip: signierte Lizenzschlüssel, offline geprüft.
 * - Kaul Digital erzeugt Schlüssel mit einem GEHEIMEN Schlüssel (liegt nur bei Kaul Digital, nie in der App).
 * - Die App enthält nur den ÖFFENTLICHEN Prüfschlüssel. Damit kann sie echte Schlüssel erkennen,
 *   aber selbst keine erzeugen. Ausgedachte oder veränderte Schlüssel fallen durch.
 * - Bei der Aktivierung wird NICHTS übertragen. Im Schlüssel stehen nur Lizenznummer und Kaufdatum,
 *   kein Name und keine E-Mail-Adresse.
 *
 * Schlüsselformat: 72 Bytes = 8 Bytes Inhalt + 64 Bytes Signatur (ECDSA P-256, SHA-256),
 * geschrieben in Crockford-Base32 (Groß-/Kleinschreibung egal, O=0, I/L=1), in 4er-Gruppen mit Bindestrich.
 *   Inhalt: [0] Formatversion (1) · [1-4] Lizenznummer · [5-6] Kauftag seit 01.01.2024 · [7] Produkt (1 = LIFE 1.x)
 *
 * Testphase: TESTTAGE ab dem ersten Start. Gegen das Zurückstellen der Uhr merkt sich LIFE die späteste
 * gesehene Zeit. Ehrliche Grenze: Wer alle Websitedaten löscht, beginnt eine neue Testphase – verliert
 * dabei aber auch alle eigenen Einträge.
 */
(function (root) {
  "use strict";
  // Öffentlicher Prüfschlüssel (P-256, unkomprimierter Punkt, Base64). Erzeugt mit 05_Lizenz-Werkzeug.
  const PRUEFSCHLUESSEL = "BBl2HKu8sq9NYc+/fXd8ZRBi5coy9poLPApxyGZ4k/ijqAmNwyT1R3rVx4V/hKeORbHZNBdH9g5mUkEmiX2uIjs=";
  const TESTTAGE = 3;
  const PRODUKT = 1;
  const TAG_MS = 86400000;
  const EPOCHE = Date.UTC(2024, 0, 1);
  const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

  /* ---------- Base32 (Crockford) ---------- */
  function base32(bytes) {
    let bits = 0, wert = 0, aus = "";
    for (const b of bytes) {
      wert = (wert << 8) | b; bits += 8;
      while (bits >= 5) { aus += ALPHABET[(wert >>> (bits - 5)) & 31]; bits -= 5; }
    }
    if (bits > 0) aus += ALPHABET[(wert << (5 - bits)) & 31];
    return aus;
  }
  function ausBase32(text) {
    const s = String(text).toUpperCase().replace(/O/g, "0").replace(/[IL]/g, "1").replace(/U/g, "V");
    let bits = 0, wert = 0; const aus = [];
    for (const z of s) {
      const i = ALPHABET.indexOf(z);
      if (i < 0) return null;
      wert = ((wert << 5) | i) & 0xffff; bits += 5;
      if (bits >= 8) { aus.push((wert >>> (bits - 8)) & 255); bits -= 8; }
    }
    return new Uint8Array(aus);
  }
  /** Schlüssel aus beliebiger Eingabe herauslösen (Leerzeichen, Zeilenumbrüche, Präfix „LIFE“, Bindestriche). */
  function bereinigen(eingabe) {
    return String(eingabe || "").toUpperCase().replace(/\s+/g, "").replace(/^LIFE-?/, "").replace(/-/g, "");
  }
  function formatieren(bytes) { return "LIFE-" + base32(bytes).match(/.{1,4}/g).join("-"); }

  function inhaltLesen(b) {
    if (!b || b.length !== 72) return null;
    const v = b[0], nummer = ((b[1] << 24) >>> 0) + (b[2] << 16) + (b[3] << 8) + b[4], tag = (b[5] << 8) + b[6], produkt = b[7];
    return { formatVersion: v, nummer, kaufdatum: new Date(EPOCHE + tag * TAG_MS).toISOString().slice(0, 10), produkt };
  }
  function lizenznummer(n) { return "L-" + String(n).padStart(6, "0"); }

  function b64(s) {
    if (typeof atob === "function") return Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
    return new Uint8Array(Buffer.from(s, "base64"));
  }
  let prueferPromise = null;
  function pruefer() {
    const sub = root.crypto && root.crypto.subtle;
    if (!sub) return Promise.reject(new Error("Web Crypto nicht verfügbar"));
    if (!prueferPromise) prueferPromise = sub.importKey("raw", b64(PRUEFSCHLUESSEL), { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]);
    return prueferPromise;
  }

  /** Prüft einen Lizenzschlüssel. Ergebnis: {gueltig, grund?, nummer, lizenznummer, kaufdatum, schluessel} */
  async function pruefen(eingabe) {
    const roh = bereinigen(eingabe);
    if (!roh) return { gueltig: false, grund: "leer" };
    if (!/^[0-9A-Z]+$/.test(roh)) return { gueltig: false, grund: "zeichen" };
    const bytes = ausBase32(roh);
    if (!bytes || bytes.length !== 72 || roh.length !== 116) return { gueltig: false, grund: "laenge" };
    // Nur die eindeutige Schreibweise gilt (sonst wären am Ende Füllbits beliebig änderbar)
    if (base32(bytes) !== roh.replace(/O/g, "0").replace(/[IL]/g, "1").replace(/U/g, "V")) return { gueltig: false, grund: "signatur" };
    const inhalt = inhaltLesen(bytes);
    if (inhalt.formatVersion !== 1) return { gueltig: false, grund: "format" };
    if (inhalt.produkt !== PRODUKT) return { gueltig: false, grund: "produkt" };
    let ok = false;
    try { ok = await root.crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, await pruefer(), bytes.slice(8), bytes.slice(0, 8)); }
    catch (e) { return { gueltig: false, grund: "technik" }; }
    if (!ok) return { gueltig: false, grund: "signatur" };
    return { gueltig: true, nummer: inhalt.nummer, lizenznummer: lizenznummer(inhalt.nummer), kaufdatum: inhalt.kaufdatum, schluessel: formatieren(bytes) };
  }

  /** Testphase berechnen. testBeginn/zuletzt in ms. jetzt: aktuelle Zeit. */
  function testphase(testBeginn, zuletzt, jetzt) {
    const zeit = Math.max(jetzt, zuletzt || 0);            // Uhr zurückgestellt? Dann zählt die späteste gesehene Zeit.
    const ende = testBeginn + TESTTAGE * TAG_MS;
    const rest = ende - zeit;
    return { aktiv: rest > 0, restMs: Math.max(0, rest), restTage: Math.max(0, Math.ceil(rest / TAG_MS)), ende };
  }

  const api = { pruefen, testphase, bereinigen, formatieren, base32, ausBase32, inhaltLesen, lizenznummer, TESTTAGE, PRODUKT, EPOCHE, PRUEFSCHLUESSEL };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.LifeLizenz = api;
})(typeof window !== "undefined" ? window : globalThis);
