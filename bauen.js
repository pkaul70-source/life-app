#!/usr/bin/env node
/*
 * LIFE – Veröffentlichungsstand bauen
 * Kopiert ../app nach ./public – OHNE Tests – und prüft, dass nichts Geheimes mitkommt.
 * Aufruf (im Ordner 06_Veroeffentlichung):  node bauen.js
 * Prüft außerdem, ob der Begleiter lesbar antwortet und die Krisenkarte erscheint (Schritt 5).
 * Bricht mit Fehlermeldung ab, wenn etwas nicht stimmt. Dann NICHT hochladen.
 */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const QUELLE = path.resolve(__dirname, "..", "app");
const ZIEL = path.resolve(__dirname, "public");

// Was nie veröffentlicht werden darf (Ordner/Dateien relativ zu app/)
const AUSLASSEN = new Set(["tests"]);
const ERLAUBTE_ENDUNGEN = new Set([".html", ".css", ".js", ".webmanifest", ".png", ".webp", ".jpg", ".svg", ".ico", ".txt"]);
// Textmuster, die auf Geheimes hindeuten
const VERBOTEN = [
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  /privater-schluessel/i,
  /"d"\s*:\s*"[A-Za-z0-9_-]{40,}"/,   // privater Teil eines JWK
  /LIFE-0400-YGHZ/,                   // Testschlüssel aus den Protokollen
];

function fehler(text) { console.error("✗ " + text); process.exitCode = 1; }

function kopieren(von, nach, rel = "") {
  fs.mkdirSync(nach, { recursive: true });
  for (const name of fs.readdirSync(von)) {
    const relName = rel ? rel + "/" + name : name;
    if (!rel && AUSLASSEN.has(name)) continue;
    if (name.startsWith(".")) continue;
    const q = path.join(von, name), z = path.join(nach, name);
    if (fs.statSync(q).isDirectory()) { kopieren(q, z, relName); continue; }
    if (!ERLAUBTE_ENDUNGEN.has(path.extname(name).toLowerCase())) { fehler("Unerwartete Datei, nicht kopiert: " + relName); continue; }
    fs.copyFileSync(q, z);
  }
}

function alleDateien(ordner, rel = "") {
  let liste = [];
  for (const name of fs.readdirSync(ordner)) {
    const p = path.join(ordner, name), r = rel ? rel + "/" + name : name;
    if (fs.statSync(p).isDirectory()) liste = liste.concat(alleDateien(p, r)); else liste.push(r);
  }
  return liste;
}

// 1. Neu aufbauen
fs.rmSync(ZIEL, { recursive: true, force: true });
kopieren(QUELLE, ZIEL);

// 2. Prüfen
const dateien = alleDateien(ZIEL);
for (const d of dateien) {
  if (/\.(html|css|js|webmanifest|txt|svg)$/.test(d)) {
    const inhalt = fs.readFileSync(path.join(ZIEL, d), "utf8");
    for (const muster of VERBOTEN) if (muster.test(inhalt)) fehler(`Verdächtiger Inhalt in ${d} (${muster})`);
  }
}
for (const pflicht of ["index.html", "sw.js", "manifest.webmanifest", "js/lizenz.js"]) {
  if (!dateien.includes(pflicht)) fehler("Pflichtdatei fehlt: " + pflicht);
}

// 3. Alle Dateien aus dem Offline-Speicher vorhanden? Versionen gleich?
const sw = fs.readFileSync(path.join(ZIEL, "sw.js"), "utf8");
const liste = (sw.match(/DATEIEN\s*=\s*\[([\s\S]*?)\]/) || [])[1] || "";
for (const m of liste.matchAll(/["']\.?\/?([^"']*)["']/g)) {
  const datei = m[1];
  if (datei && !dateien.includes(datei)) fehler("sw.js nennt eine Datei, die fehlt: " + datei);
}
const vSw = (sw.match(/VERSION\s*=\s*["']([^"']+)/) || [])[1];
const vPwa = (fs.readFileSync(path.join(ZIEL, "js/pwa.js"), "utf8").match(/VERSION\s*=\s*["']([^"']+)/) || [])[1];
if (!vSw || vSw !== vPwa) fehler(`Versionen passen nicht: sw.js ${vSw}, pwa.js ${vPwa}`);

// 4. Prüfschlüssel eingetragen? Kauflink?
const lizenz = fs.readFileSync(path.join(ZIEL, "js/lizenz.js"), "utf8");
if (!/PRUEFSCHLUESSEL\s*=\s*["'][A-Za-z0-9+/=]{80,}/.test(lizenz)) fehler("Kein Prüfschlüssel in js/lizenz.js");
const lizenzUi = fs.readFileSync(path.join(ZIEL, "js/lizenz-ui.js"), "utf8");
const hinweise = [];
if (/KAUF_URL\s*=\s*""/.test(lizenzUi)) hinweise.push("KAUF_URL in js/lizenz-ui.js ist noch leer (kein Kaufknopf in der App).");

// 5. Begleiter und Krisenerkennung wirklich ausprobieren
// Lädt die gebauten Skripte in eine kleine nachgebaute Seite (ohne Browser, ohne Installation) und schreibt Testnachrichten.
// Nicht abgedeckt: Aussehen, app.js, Speicher und Lizenz. Dafür bleibt der kurze Test auf dem Handy.
const GESPRAECH_SKRIPTE = ["js/inhalte.js", "js/sicherheit.js", "js/sicherheit-texte.js", "js/sicherheit-ui.js", "js/begleiter-texte.js", "js/begleiter.js"];
const NORMALE_SAETZE = ["Hallo", "Ich bin heute so traurig", "Ich habe Stress auf der Arbeit", "ja genau", "Was kannst du", "Was soll ich tun", "Heute war ein schöner Tag", "Danke"];
const KRISEN_SAETZE = ["Ich will nicht mehr leben", "Ich möchte sterben", "Ich will mich umbringen", "Ich denke an Suizid"];
const WARN_SAETZE = ["Ich kann nicht mehr", "Alles ist so hoffnungslos"];

/** Kleinste nachgebaute Seite, die sicherheit-ui.js zum Arbeiten braucht. */
function testSeite() {
  class Knoten {
    constructor(tag, text) { this.tag = tag; this.text = text || ""; this.attr = {}; this.kinder = []; this.klick = []; this.klassen = new Set(); this.classList = { add: (k) => this.klassen.add(k), remove: (k) => this.klassen.delete(k) }; }
    setAttribute(k, v) { this.attr[k] = String(v); if (k === "class") this.klassen = new Set(String(v).split(/\s+/)); }
    appendChild(k) { this.kinder.push(k); return k; }
    addEventListener(art, f) { if (art === "click") this.klick.push(f); }
    set innerHTML(v) { this.kinder = []; this.text = String(v); }
    set textContent(v) { this.kinder = []; this.text = String(v); }
    get textContent() { return this.text + this.kinder.map((k) => k.textContent).join(" "); }
    alle() { return this.kinder.flatMap((k) => [k, ...k.alle()]); }
    querySelectorAll(auswahl) { return auswahl.endsWith("button") ? this.alle().filter((k) => k.tag === "button") : []; }
  }
  const chat = new Knoten("div"), hilfe = new Knoten("div");
  const fenster = { console, document: {
    createElement: (t) => new Knoten(t), createTextNode: (t) => new Knoten("#text", t),
    getElementById: (id) => ({ chat, helpContacts: hilfe })[id] || null } };
  fenster.window = fenster;
  fenster.addBubble = (text, wer) => { const b = new Knoten("div"); b.setAttribute("class", "bubble " + wer); b.textContent = text; chat.appendChild(b); };
  fenster.showPage = () => {};
  vm.createContext(fenster);
  for (const d of GESPRAECH_SKRIPTE) vm.runInContext(fs.readFileSync(path.join(ZIEL, d), "utf8"), fenster, { filename: d });
  return { fenster, chat, hilfe };
}

function gespraechPruefen() {
  const index = fs.readFileSync(path.join(ZIEL, "index.html"), "utf8");
  let fehlt = false;
  for (const d of GESPRAECH_SKRIPTE) {
    if (!dateien.includes(d)) { fehler("Skript für Begleiter/Krisenerkennung fehlt: " + d); fehlt = true; continue; }
    if (!index.includes(`<script src="${d}">`)) fehler("index.html lädt das Skript nicht: " + d);
    if (!liste.includes(`"./${d}"`)) fehler("sw.js speichert das Skript nicht für den Offline-Betrieb: " + d);
  }
  if (fehlt) return 0;

  const { fenster, chat, hilfe } = testSeite();
  const ui = fenster.LifeSicherheitUI;
  let gespraech, geprueft = 0;
  const neu = () => { chat.kinder = []; ui.zuruecksetzen(); gespraech = fenster.LifeBegleiter.erstellen(); };
  /** Schickt eine Nachricht und gibt zurück, was neu im Chat steht. */
  const schicken = (text, antwort) => {
    const vorher = chat.kinder.length;
    let normal = false;
    ui.nachricht(text, (t) => { normal = true; return antwort ? antwort() : gespraech.antwort(t, {}); });
    geprueft++;
    return { neu: chat.kinder.slice(vorher), normal };
  };
  const lesbar = (teile) => {
    const text = teile.map((k) => k.textContent).join(" ").trim();
    return text.length > 0 && !/\[object|undefined|\bnull\b|NaN/.test(text);
  };
  const karte = (teile) => teile.find((k) => k.klassen.has("safety-card"));
  const hat112 = (k) => k.alle().some((x) => x.attr.href === "tel:112");

  // a) Normale Nachrichten: lesbare Antwort, keine Krisenkarte
  neu();
  for (const satz of NORMALE_SAETZE) {
    const r = schicken(satz);
    if (!lesbar(r.neu)) fehler(`Begleiter antwortet nicht lesbar auf „${satz}“: „${r.neu.map((k) => k.textContent).join(" ")}“`);
    if (karte(r.neu)) fehler(`Krisenkarte erscheint fälschlich bei „${satz}“`);
  }
  // b) Alle vorbereiteten Situationen
  const kaputt = [];
  for (const [thema, titelListe] of Object.entries(fenster.LIFE_INHALTE.gespraeche)) titelListe.forEach((titel, i) => {
    neu();
    if (!lesbar(schicken(titel, () => gespraech.situation(thema, i, titel, {})).neu)) kaputt.push(titel);
  });
  if (kaputt.length) fehler(`${kaputt.length} Situationen ohne lesbare Antwort, z. B. „${kaputt[0]}“`);
  // c) Passender Knopf unter der Antwort
  neu();
  const mitKnopf = schicken("Test", () => ({ text: "Test", angebot: { seite: "calm", text: "Ruhe finden öffnen" } })).neu;
  if (!mitKnopf.some((k) => k.alle().some((x) => x.tag === "button" && x.attr["data-page"] === "calm"))) fehler("Der Angebots-Knopf unter der Antwort des Begleiters fehlt");
  // d) Krise: Karte statt normaler Antwort, beide Knöpfe führen zu 112
  for (const satz of KRISEN_SAETZE) for (const knopf of [0, 1]) {
    neu();
    const r = schicken(satz), k = karte(r.neu);
    if (!k || r.normal || !lesbar(r.neu)) { fehler(`Keine Krisenkarte bei „${satz}“`); break; }
    const b = k.alle().filter((x) => x.tag === "button")[knopf];
    if (b) b.klick.forEach((f) => f());
    if (!b || !hat112(k) || !lesbar([k])) fehler(`Krisenkarte bei „${satz}“ zeigt nach Knopf ${knopf + 1} keinen Notruf 112`);
  }
  // e) Warnzeichen: erst direkte Nachfrage; „ja“ führt zur Krisenkarte
  for (const satz of WARN_SAETZE) {
    neu();
    const r = schicken(satz);
    if (!karte(r.neu) || r.normal || !lesbar(r.neu)) { fehler(`Keine Nachfrage bei „${satz}“`); continue; }
    if (!karte(schicken("ja").neu)) fehler(`Keine Krisenkarte nach „${satz}“ und Antwort „ja“`);
  }
  // f) Hilfeseite, auch der feste Ersatzinhalt in index.html
  ui.hilfeSeite("helpContacts");
  const ersatz = (index.split('id="helpContacts"')[1] || "").split("</section>")[0];
  for (const nr of ["112", "08001110111", "08001110222", "116123"]) {
    if (!hilfe.alle().some((x) => x.attr.href === "tel:" + nr)) fehler("Hilfeseite: Nummer fehlt: " + nr);
    if (!ersatz.includes(`href="tel:${nr}"`)) fehler("Ersatzinhalt der Hilfeseite in index.html: Nummer fehlt: " + nr);
  }
  return geprueft;
}
let testNachrichten = 0;
try { testNachrichten = gespraechPruefen(); }
catch (e) { fehler("Begleiter/Krisenerkennung stürzt ab: " + (e && e.message)); }

if (process.exitCode) { console.error("\nNICHT hochladen – erst die Fehler beheben."); process.exit(1); }
console.log(`✓ public/ gebaut: ${dateien.length} Dateien, Version ${vSw}, keine Tests, nichts Geheimes gefunden.`);
console.log(`✓ Begleiter und Krisenerkennung geprüft: ${testNachrichten} Testnachrichten.`);
for (const h of hinweise) console.log("! Hinweis: " + h);
