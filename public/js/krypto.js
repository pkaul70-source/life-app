/* LIFE – Dein Begleiter · Verschlüsselung (Kaul Digital)
 *
 * Nutzt ausschließlich die im Browser eingebaute Web-Crypto-Schnittstelle. Es gibt keine
 * fremde Bibliothek und keine eigene Kryptografie.
 *   Schlüsselableitung: PBKDF2 mit SHA-256, 600.000 Runden, 16 Byte zufälliges Salz
 *   Verschlüsselung:    AES-GCM 256 Bit, 12 Byte zufälliger IV pro gespeichertem Wert
 * Der Schlüssel wird als „nicht exportierbar“ erzeugt und nur im Arbeitsspeicher gehalten.
 * Der persönliche Code selbst wird nirgends gespeichert.
 */
(function (root) {
  "use strict";
  const ITERATIONEN = 600000;
  const enc = new TextEncoder();
  const dec = new TextDecoder();

  function verfuegbar() {
    return !!(root.crypto && root.crypto.subtle && root.crypto.getRandomValues);
  }
  function zufall(n) { return root.crypto.getRandomValues(new Uint8Array(n)); }

  function zuB64(bytes) {
    const b = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    let s = "";
    for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000));
    return btoa(s);
  }
  function ausB64(text) {
    const s = atob(String(text));
    const b = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i);
    return b;
  }

  /** Leitet aus dem persönlichen Code einen AES-Schlüssel ab. Dauert bewusst etwas (Schutz vor Durchprobieren). */
  async function schluesselAusCode(code, salzB64, iterationen) {
    const basis = await root.crypto.subtle.importKey("raw", enc.encode(String(code).normalize("NFC")), "PBKDF2", false, ["deriveKey"]);
    return root.crypto.subtle.deriveKey(
      { name: "PBKDF2", salt: ausB64(salzB64), iterations: iterationen || ITERATIONEN, hash: "SHA-256" },
      basis, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  }

  /** Beliebigen JSON-fähigen Wert verschlüsseln -> {iv, ct} (Base64) */
  async function verschluesseln(schluessel, wert) {
    const iv = zufall(12);
    const ct = await root.crypto.subtle.encrypt({ name: "AES-GCM", iv }, schluessel, enc.encode(JSON.stringify(wert)));
    return { iv: zuB64(iv), ct: zuB64(new Uint8Array(ct)) };
  }

  /** Entschlüsseln. Wirft einen Fehler bei falschem Schlüssel oder veränderten Daten. */
  async function entschluesseln(schluessel, paket) {
    const klar = await root.crypto.subtle.decrypt({ name: "AES-GCM", iv: ausB64(paket.iv) }, schluessel, ausB64(paket.ct));
    return JSON.parse(dec.decode(klar));
  }

  function neuesSalz() { return zuB64(zufall(16)); }

  const api = { verfuegbar, schluesselAusCode, verschluesseln, entschluesseln, neuesSalz, zuB64, ausB64, ITERATIONEN };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.LifeKrypto = api;
})(typeof window !== "undefined" ? window : globalThis);
