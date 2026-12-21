#!/usr/bin/env node
/*
 * LIFE – Veröffentlichungsstand bauen
 * Kopiert ../app nach ./public – OHNE Tests – und prüft, dass nichts Geheimes mitkommt.
 * Aufruf (im Ordner 06_Veroeffentlichung):  node bauen.js
 * Bricht mit Fehlermeldung ab, wenn etwas nicht stimmt. Dann NICHT hochladen.
 */
"use strict";
const fs = require("fs");
const path = require("path");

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

if (process.exitCode) { console.error("\nNICHT hochladen – erst die Fehler beheben."); process.exit(1); }
console.log(`✓ public/ gebaut: ${dateien.length} Dateien, Version ${vSw}, keine Tests, nichts Geheimes gefunden.`);
for (const h of hinweise) console.log("! Hinweis: " + h);
