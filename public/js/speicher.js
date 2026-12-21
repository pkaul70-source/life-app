/* LIFE – Dein Begleiter · Datenspeicher (Kaul Digital)
 *
 * Phase 3: Alle Daten liegen in IndexedDB (Datenbank „life“) auf diesem Gerät.
 * Mit persönlichem Code wird JEDER gespeicherte Wert einzeln mit AES-GCM verschlüsselt (siehe krypto.js).
 * Es wird nichts an einen Server gesendet.
 *
 * Arbeitsweise: Beim Start werden alle Daten (ggf. nach dem Entsperren) in den Arbeitsspeicher geladen.
 * Die App liest und schreibt synchron über lesen()/schreiben(); das Speichern auf das Gerät läuft
 * sofort im Hintergrund in einer festen Reihenfolge (Warteschlange).
 *
 * Datenformat der Werte (Schema 2, unverändert seit Phase 2):
 *   entries [{id, created, updated?, text}] · moods [{day, mood}] · reflections [{id, day, created, good, hard, need}]
 *   weeklyNotes [{id, week "JJJJ-Www", created, updated?, text}] (Phase 4; früher weeklyNote {day, text})
 *   tasks [{id, text, done}] · tasksTag "JJJJ-MM-TT" (Tag, an dem die Haken gesetzt wurden) · favoriteQuotes [string] · profile {name, supportStyle, helpful, notes}
 * Verwaltungsdaten (nie verschlüsselt, enthalten nichts Persönliches): Schlüssel „_meta“
 *   {schema, verschluesselt, salz?, iterationen?, pruefwert?, autoSperreMin, hinweisAus, erstellt}
 */
(function (root) {
  "use strict";
  const K = () => root.LifeKrypto;
  const DB_NAME = "life";
  const STORE = "daten";
  const META = "_meta";
  const LS_PREFIX = "life_";
  const DATEN = ["profile", "entries", "moods", "reflections", "weeklyNotes", "weeklyNote", "tasks", "tasksTag", "favoriteQuotes"];
  const PRUEFTEXT = "LIFE-OK";

  let db = null;
  let modus = "init";          // "offen" | "gesperrt" | "fluechtig"
  let meta = null;
  let schluessel = null;       // nur im Arbeitsspeicher
  const cache = new Map();
  let warteschlange = Promise.resolve();
  let uebernahme = { migriert: false };
  let fehlerMelden = (text) => console.error(text);

  const kopie = (v) => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));

  /* ================= IndexedDB ================= */
  function oeffnen() {
    return new Promise((ok, fehler) => {
      if (!root.indexedDB) { fehler(new Error("IndexedDB nicht verfügbar")); return; }
      const r = root.indexedDB.open(DB_NAME, 1);
      r.onupgradeneeded = () => { if (!r.result.objectStoreNames.contains(STORE)) r.result.createObjectStore(STORE); };
      r.onsuccess = () => { r.result.onversionchange = () => r.result.close(); ok(r.result); };
      r.onerror = () => fehler(r.error);
      r.onblocked = () => fehler(new Error("Datenbank blockiert"));
    });
  }
  function tx(modusTx, arbeit) {
    return new Promise((ok, fehler) => {
      const t = db.transaction(STORE, modusTx);
      const s = t.objectStore(STORE);
      let ergebnis;
      Promise.resolve(arbeit(s, (r) => (ergebnis = r))).catch(fehler);
      t.oncomplete = () => ok(ergebnis);
      t.onerror = () => fehler(t.error);
      t.onabort = () => fehler(t.error || new Error("Speichern abgebrochen"));
    });
  }
  const idbGet = (k) => tx("readonly", (s, setze) => { const r = s.get(k); r.onsuccess = () => setze(r.result); });
  const idbPut = (k, v) => tx("readwrite", (s) => { s.put(v, k); });
  const idbDel = (k) => tx("readwrite", (s) => { s.delete(k); });
  const idbAlle = () => tx("readonly", (s, setze) => {
    const schl = s.getAllKeys(), werte = s.getAll();
    werte.onsuccess = () => setze(schl.result.map((k, i) => [k, werte.result[i]]));
  });
  /** Mehrere Änderungen in EINEM Schritt: entweder alles oder nichts. */
  const idbAtomar = (puts, dels) => tx("readwrite", (s) => {
    (dels || []).forEach((k) => s.delete(k));
    Object.entries(puts).forEach(([k, v]) => s.put(v, k));
  });

  /* ================= Übernahme aus localStorage (Prototyp 1.0 / Phasen 1–2) ================= */
  const lsLesen = (k, d) => { try { const r = localStorage.getItem(LS_PREFIX + k); return r === null ? d : JSON.parse(r); } catch (e) { return d; } };
  const lsSchluessel = () => { try { return Object.keys(localStorage).filter((k) => k.startsWith(LS_PREFIX)); } catch (e) { return []; } };

  function altesDatum(text) {
    const m = /^(\d{1,2})\.(\d{1,2})\.(\d{4})(?:,?\s*(\d{1,2}):(\d{2})(?::(\d{2}))?)?/.exec(String(text || "").trim());
    return m ? new Date(+m[3], +m[2] - 1, +m[1], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0)) : null;
  }
  /** Liest localStorage und wandelt Schema 1 (Prototyp) in Schema 2 um. Verändert localStorage NICHT. */
  function ausLocalStorage() {
    const daten = {}, zaehler = {};
    const jetzt = new Date();
    const entries = lsLesen("entries", null);
    if (Array.isArray(entries)) {
      daten.entries = entries.filter((e) => e && e.text).map((e) => (e.id && e.created) ? e
        : { id: neueId(), created: (altesDatum(e.date) || jetzt).toISOString(), text: String(e.text) });
      zaehler.entries = daten.entries.length;
    }
    const moods = lsLesen("moods", null);
    if (Array.isArray(moods)) {
      const proTag = {};
      moods.forEach((m) => {
        if (!m || !m.mood) return;
        const t = m.day || (altesDatum(m.date) ? tag(altesDatum(m.date)) : null);
        if (t) proTag[t] = { day: t, mood: m.mood };
      });
      daten.moods = Object.values(proTag).sort((a, b) => a.day.localeCompare(b.day));
      zaehler.moods = daten.moods.length;
    }
    const refl = lsLesen("reflections", null);
    if (Array.isArray(refl)) {
      daten.reflections = refl.filter(Boolean).map((r) => {
        if (r.id && r.day) return r;
        const d = altesDatum(r.date) || jetzt;
        return { id: neueId(), day: tag(d), created: d.toISOString(), good: r.good || "", hard: r.hard || "", need: r.need || "" };
      });
      zaehler.reflections = daten.reflections.length;
    }
    const wn = lsLesen("weeklyNote", null);
    if (wn && wn.text) { daten.weeklyNote = wn.day ? wn : { day: tag(altesDatum(wn.date) || jetzt), text: wn.text }; zaehler.weeklyNote = 1; }
    const tasks = lsLesen("tasks", null);
    if (Array.isArray(tasks)) {
      daten.tasks = tasks.filter((t) => t && t.text).map((t) => ({ id: t.id || neueId(), text: t.text, done: !!t.done }));
      zaehler.tasks = daten.tasks.length;
    }
    const fav = lsLesen("favoriteQuotes", null);
    if (Array.isArray(fav)) { daten.favoriteQuotes = fav.filter((x) => typeof x === "string"); zaehler.favoriteQuotes = fav.length; }
    const prof = lsLesen("profile", null);
    if (prof && typeof prof === "object") { daten.profile = prof; zaehler.profile = 1; }
    return { daten, zaehler, vorhanden: Object.keys(daten).length > 0 };
  }
  function localStorageLeeren() { lsSchluessel().forEach((k) => { try { localStorage.removeItem(k); } catch (e) { /* egal */ } }); }

  /* ================= Start ================= */
  /** @returns {Promise<{status:"offen"|"gesperrt"|"fluechtig"}>} */
  async function init(optionen) {
    if (optionen && optionen.fehlerMelden) fehlerMelden = optionen.fehlerMelden;
    try {
      db = await oeffnen();
    } catch (e) {
      // Kein dauerhafter Speicher (z. B. stark eingeschränkter privater Modus): nur für diese Sitzung arbeiten
      console.error("LIFE: Speicher nicht verfügbar", e);
      const alt = ausLocalStorage();
      Object.entries(alt.daten).forEach(([k, v]) => cache.set(k, v));
      meta = { schema: 3, verschluesselt: false, autoSperreMin: 15, hinweisAus: true };
      modus = "fluechtig";
      return { status: modus };
    }
    meta = await idbGet(META);
    if (!meta) {
      meta = { schema: 3, verschluesselt: false, autoSperreMin: 15, hinweisAus: false, erstellt: new Date().toISOString() };
      const alt = ausLocalStorage();
      if (alt.vorhanden) {
        await idbAtomar(Object.assign({}, alt.daten, { [META]: meta }));
        // Gegenprobe: Erst wenn alles korrekt im neuen Speicher liegt, wird der alte Speicher geleert
        const gelesen = new Map(await idbAlle());
        const stimmt = Object.entries(alt.daten).every(([k, v]) => JSON.stringify(gelesen.get(k)) === JSON.stringify(v));
        if (stimmt) localStorageLeeren();
        else { meta = Object.assign({}, meta, { altdatenBehalten: true }); await idbPut(META, meta); }
        uebernahme = { migriert: true, zaehler: alt.zaehler, alterSpeicherGeleert: stimmt };
      } else {
        await idbPut(META, meta);
        localStorageLeeren();
      }
    } else if (lsSchluessel().length && !meta.altdatenBehalten) {
      // Reste aus alten Versionen (z. B. life_backup_schema1) – der neue Speicher ist bereits eingerichtet
      localStorageLeeren();
    }
    if (meta.verschluesselt) { modus = "gesperrt"; return { status: modus }; }
    await alleLaden(null);
    modus = "offen";
    return { status: modus };
  }

  async function alleLaden(key) {
    const alle = await idbAlle();
    cache.clear();
    for (const [name, wert] of alle) {
      if (name === META) continue;
      cache.set(name, key ? await K().entschluesseln(key, wert) : wert);
    }
  }

  async function codePruefen(code) {
    if (!meta || !meta.verschluesselt) return null;
    const key = await K().schluesselAusCode(code, meta.salz, meta.iterationen);
    try { return (await K().entschluesseln(key, meta.pruefwert)) === PRUEFTEXT ? key : null; }
    catch (e) { return null; }
  }

  /** @returns {Promise<boolean>} */
  async function entsperren(code) {
    const key = await codePruefen(code);
    if (!key) return false;
    await alleLaden(key);
    schluessel = key;
    modus = "offen";
    return true;
  }

  /* ================= Lesen und Schreiben ================= */
  function lesen(k, standard) {
    if (!cache.has(k)) return standard;
    const v = cache.get(k);
    return v === null || v === undefined ? standard : kopie(v);
  }
  function einreihen(arbeit) {
    warteschlange = warteschlange.then(arbeit).catch((e) => {
      console.error("LIFE: Speichern fehlgeschlagen", e);
      fehlerMelden("Speichern hat leider nicht geklappt. Bitte sichere deine Daten unter „Daten & Schutz“.");
    });
    return warteschlange;
  }
  function schreiben(k, wert) {
    if (modus === "gesperrt" || modus === "init") return false;
    const v = kopie(wert);
    cache.set(k, v);
    if (modus === "fluechtig") return true;
    einreihen(async () => idbPut(k, schluessel ? await K().verschluesseln(schluessel, v) : v));
    return true;
  }
  function entfernen(k) {
    if (modus === "gesperrt" || modus === "init") return;
    cache.delete(k);
    if (modus !== "fluechtig") einreihen(() => idbDel(k));
  }
  /** Wartet, bis alle Änderungen auf dem Gerät gespeichert sind. */
  function fertig() { return warteschlange; }

  /* ================= Persönlicher Code ================= */
  async function allesNeuSchreiben(key, neueMeta) {
    await fertig();
    const puts = {};
    for (const [k, v] of cache) puts[k] = key ? await K().verschluesseln(key, v) : v;
    puts[META] = neueMeta;
    await idbAtomar(puts);
    meta = neueMeta;
    schluessel = key;
  }
  async function neueSchluesselMeta(code) {
    const salz = K().neuesSalz();
    const iterationen = K().ITERATIONEN;
    const key = await K().schluesselAusCode(code, salz, iterationen);
    const pruefwert = await K().verschluesseln(key, PRUEFTEXT);
    return { key, meta: Object.assign({}, meta, { verschluesselt: true, salz, iterationen, pruefwert, hinweisAus: true }) };
  }
  async function codeFestlegen(code) {
    if (modus !== "offen" || meta.verschluesselt) throw new Error("Nicht möglich");
    const n = await neueSchluesselMeta(code);
    await allesNeuSchreiben(n.key, n.meta);
  }
  /** @returns {Promise<boolean>} false = alter Code falsch */
  async function codeAendern(alterCode, neuerCode) {
    if (!(await codePruefen(alterCode))) return false;
    const n = await neueSchluesselMeta(neuerCode);
    await allesNeuSchreiben(n.key, n.meta);
    return true;
  }
  async function codeEntfernen(alterCode) {
    if (!(await codePruefen(alterCode))) return false;
    const m = Object.assign({}, meta, { verschluesselt: false });
    delete m.salz; delete m.iterationen; delete m.pruefwert;
    await allesNeuSchreiben(null, m);
    return true;
  }
  async function sperren() {
    await fertig();
    schluessel = null;
    cache.clear();
    modus = meta && meta.verschluesselt ? "gesperrt" : modus;
  }

  /* ================= Einstellungen ================= */
  function einstellung(name) { return meta ? meta[name] : undefined; }
  async function einstellungSetzen(name, wert) {
    meta = Object.assign({}, meta, { [name]: wert });
    if (modus === "fluechtig") return;
    await einreihen(() => idbPut(META, meta));
  }
  function status() {
    return { modus, verschluesselt: !!(meta && meta.verschluesselt), kryptoVerfuegbar: !!(K() && K().verfuegbar()), uebernahme };
  }

  /* ================= Sicherung und Wiederherstellung ================= */
  function datenExport() {
    const daten = {};
    DATEN.forEach((k) => { if (cache.has(k)) daten[k] = kopie(cache.get(k)); });
    return daten;
  }
  function anzahl(daten) {
    const d = daten || datenExport();
    return {
      eintraege: (d.entries || []).length, befinden: (d.moods || []).length, rueckblicke: (d.reflections || []).length,
      aufgaben: (d.tasks || []).length, gedanken: (d.favoriteQuotes || []).length, profil: d.profile ? 1 : 0,
      wochenGedanken: (d.weeklyNotes || []).length + (d.weeklyNote && !d.weeklyNotes ? 1 : 0)
    };
  }
  /** Lesbare Sicherung */
  function sicherungLesbar() {
    return { app: "LIFE – Dein Begleiter", format: "life-sicherung", version: 1, verschluesselt: false, exportiert: new Date().toISOString(), daten: datenExport() };
  }
  /** Verschlüsselte Sicherung mit eigenem Passwort */
  async function sicherungVerschluesselt(passwort) {
    const salz = K().neuesSalz(), iterationen = K().ITERATIONEN;
    const key = await K().schluesselAusCode(passwort, salz, iterationen);
    const paket = await K().verschluesseln(key, datenExport());
    return { app: "LIFE – Dein Begleiter", format: "life-sicherung", version: 1, verschluesselt: true, exportiert: new Date().toISOString(), kdf: { salz, iterationen }, iv: paket.iv, ct: paket.ct };
  }
  /** Prüft eine Sicherungsdatei. @returns {{art:"lesbar"|"verschluesselt"|"profil", daten?}} oder wirft Fehler mit Klartext */
  function sicherungErkennen(obj) {
    if (!obj || typeof obj !== "object") throw new Error("Die Datei enthält keine LIFE-Daten.");
    if (obj.format === "life-sicherung" && obj.verschluesselt) {
      if (!obj.kdf || !obj.iv || !obj.ct) throw new Error("Die verschlüsselte Sicherung ist unvollständig.");
      return { art: "verschluesselt" };
    }
    if (obj.format === "life-sicherung" && obj.daten && typeof obj.daten === "object") return { art: "lesbar", daten: datenPruefen(obj.daten) };
    // Profil-Export aus dem Prototyp („life-profil.json“)
    if ("supportStyle" in obj && "name" in obj) {
      return { art: "profil", daten: { profile: { name: String(obj.name || ""), supportStyle: String(obj.supportStyle || "mix"), helpful: String(obj.helpful || ""), notes: String(obj.notes || "") } } };
    }
    throw new Error("Diese Datei ist keine LIFE-Sicherung.");
  }
  async function sicherungEntschluesseln(obj, passwort) {
    const key = await K().schluesselAusCode(passwort, obj.kdf.salz, obj.kdf.iterationen);
    let daten;
    try { daten = await K().entschluesseln(key, { iv: obj.iv, ct: obj.ct }); }
    catch (e) { return null; }
    return datenPruefen(daten);
  }
  function datenPruefen(d) {
    const sauber = {};
    const liste = (x) => (Array.isArray(x) ? x : []);
    if (d.entries) sauber.entries = liste(d.entries).filter((e) => e && typeof e.text === "string").map((e) => ({ id: String(e.id || neueId()), created: String(e.created || new Date().toISOString()), ...(e.updated ? { updated: String(e.updated) } : {}), text: e.text }));
    if (d.moods) sauber.moods = liste(d.moods).filter((m) => m && /^\d{4}-\d{2}-\d{2}$/.test(m.day) && typeof m.mood === "string").map((m) => ({ day: m.day, mood: m.mood }));
    if (d.reflections) sauber.reflections = liste(d.reflections).filter((r) => r && /^\d{4}-\d{2}-\d{2}$/.test(r.day)).map((r) => ({ id: String(r.id || neueId()), day: r.day, created: String(r.created || ""), good: String(r.good || ""), hard: String(r.hard || ""), need: String(r.need || "") }));
    if (Array.isArray(d.weeklyNotes)) {
      sauber.weeklyNotes = d.weeklyNotes.filter((w) => w && typeof w.text === "string" && /^\d{4}-W\d{2}$/.test(w.week))
        .map((w) => ({ id: String(w.id || neueId()), week: w.week, created: String(w.created || ""), ...(w.updated ? { updated: String(w.updated) } : {}), text: w.text }));
    } else if (d.weeklyNote && typeof d.weeklyNote.text === "string") {
      // Sicherung aus Phase 2/3: ein einzelner Wochen-Gedanke
      const t = /^\d{4}-\d{2}-\d{2}$/.test(d.weeklyNote.day) ? d.weeklyNote.day : tag();
      sauber.weeklyNotes = [{ id: neueId(), week: woche(t), created: tagAlsDatum(t).toISOString(), text: d.weeklyNote.text }];
    }
    if (typeof d.tasksTag === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d.tasksTag)) sauber.tasksTag = d.tasksTag;
    if (d.tasks) sauber.tasks = liste(d.tasks).filter((t) => t && typeof t.text === "string").map((t) => ({ id: String(t.id || neueId()), text: t.text, done: !!t.done }));
    if (d.favoriteQuotes) sauber.favoriteQuotes = liste(d.favoriteQuotes).filter((q) => typeof q === "string");
    if (d.profile && typeof d.profile === "object") sauber.profile = { name: String(d.profile.name || ""), supportStyle: String(d.profile.supportStyle || "mix"), helpful: String(d.profile.helpful || ""), notes: String(d.profile.notes || "") };
    return sauber;
  }
  /** Ersetzt die Daten. ersetzeAlles=true: nicht enthaltene Bereiche werden geleert. */
  async function wiederherstellen(daten, ersetzeAlles) {
    if (modus === "gesperrt") throw new Error("gesperrt");
    await fertig();
    const loeschen = ersetzeAlles ? DATEN.filter((k) => !(k in daten)) : [];
    const puts = {};
    for (const [k, v] of Object.entries(daten)) puts[k] = schluessel ? await K().verschluesseln(schluessel, v) : v;
    if (modus !== "fluechtig") await idbAtomar(puts, loeschen);
    loeschen.forEach((k) => cache.delete(k));
    Object.entries(daten).forEach(([k, v]) => cache.set(k, kopie(v)));
  }

  /* ================= Alles löschen ================= */
  async function allesLoeschen() {
    try { await fertig(); } catch (e) { /* trotzdem löschen */ }
    cache.clear(); schluessel = null; meta = null;
    if (db) { db.close(); db = null; }
    localStorageLeeren();
    try { sessionStorage.clear(); } catch (e) { /* egal */ }
    await new Promise((ok, fehler) => {
      if (!root.indexedDB) { ok(); return; }
      const r = root.indexedDB.deleteDatabase(DB_NAME);
      r.onsuccess = () => ok();
      r.onerror = () => fehler(r.error);
      r.onblocked = () => ok(); // wird gelöscht, sobald keine Verbindung mehr offen ist
    });
    modus = "geloescht";
  }

  /* ================= Datum (unverändert seit Phase 2) ================= */
  const zwei = (n) => String(n).padStart(2, "0");
  function tag(datum) { const d = datum || new Date(); return d.getFullYear() + "-" + zwei(d.getMonth() + 1) + "-" + zwei(d.getDate()); }
  function tagAlsDatum(t) { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(t || "")); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  function tagAnzeigen(t) { const d = tagAlsDatum(t); return d ? d.toLocaleDateString("de-DE") : String(t || ""); }
  function zeitAnzeigen(iso) { const d = new Date(iso); return isNaN(d) ? String(iso || "") : d.toLocaleString("de-DE"); }
  function tageZurueck(n) { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - n); return tag(d); }
  /** Kalenderwoche nach ISO 8601 (Woche beginnt Montag), z. B. "2026-W52" */
  function woche(t) {
    const d = t ? tagAlsDatum(t) : new Date();
    const x = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    const wt = x.getUTCDay() || 7;
    x.setUTCDate(x.getUTCDate() + 4 - wt);
    const jahr = x.getUTCFullYear();
    const nr = Math.ceil(((x - Date.UTC(jahr, 0, 1)) / 86400000 + 1) / 7);
    return jahr + "-W" + zwei(nr);
  }
  /** Montag und Sonntag einer ISO-Woche als Tage "JJJJ-MM-TT" */
  function wocheSpanne(w) {
    const m = /^(\d{4})-W(\d{2})$/.exec(w);
    if (!m) return null;
    const j4 = new Date(+m[1], 0, 4);
    const montag = new Date(j4); montag.setDate(j4.getDate() - ((j4.getDay() || 7) - 1) + (+m[2] - 1) * 7);
    const sonntag = new Date(montag); sonntag.setDate(montag.getDate() + 6);
    return { von: tag(montag), bis: tag(sonntag) };
  }
  function neueId() {
    if (root.crypto && root.crypto.randomUUID) return root.crypto.randomUUID();
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  }

  root.LifeSpeicher = {
    init, entsperren, sperren, lesen, schreiben, entfernen, fertig, status,
    migrieren: () => uebernahme,
    codeFestlegen, codeAendern, codeEntfernen, einstellung, einstellungSetzen,
    sicherungLesbar, sicherungVerschluesselt, sicherungErkennen, sicherungEntschluesseln, wiederherstellen, anzahl,
    allesLoeschen,
    tag, tagAlsDatum, tagAnzeigen, zeitAnzeigen, tageZurueck, woche, wocheSpanne, neueId
  };
})(window);
