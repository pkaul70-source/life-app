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
 * Seit 2.0 zusätzlich (ältere Versionen ignorieren diese Bereiche, nichts Vorhandenes ändert sich):
 *   momente [{id, day, created, art, text}] · schritteErledigt [{id, day, text}] · ausgeblendet [string] (Kennungen im Wochenrückblick)
 *   entwurf {diary, good, hard, need, weekly, edit {id, text}} (angefangene, noch nicht gespeicherte Texte; edit = geänderter Eintrag, seit 2.0.1)
 *
 * Mehrere Fenster (seit 2.0): Jeder Bereich hat in „_meta.stand“ eine laufende Nummer. Hat ein anderes Fenster
 * inzwischen geschrieben, werden beide Stände zusammengeführt statt überschrieben. „_meta.epoche“ wechselt, sobald
 * Code, Verschlüsselung oder der gesamte Datenbestand ersetzt wurden – dann lädt sich ein veraltetes Fenster neu.
 * Verwaltungsdaten (nie verschlüsselt, enthalten nichts Persönliches): Schlüssel „_meta“
 *   {schema, verschluesselt, salz?, iterationen?, pruefwert?, autoSperreMin, hinweisAus, erstellt, stand, epoche}
 */
(function (root) {
  "use strict";
  const K = () => root.LifeKrypto;
  const DB_NAME = "life";
  const STORE = "daten";
  const META = "_meta";
  const LS_PREFIX = "life_";
  const DATEN = ["profile", "entries", "moods", "reflections", "weeklyNotes", "weeklyNote", "tasks", "tasksTag", "favoriteQuotes", "momente", "schritteErledigt", "ausgeblendet", "entwurf"];
  const PRUEFTEXT = "LIFE-OK";

  let db = null;
  let modus = "init";          // "offen" | "gesperrt" | "fluechtig"
  let meta = null;
  let schluessel = null;       // nur im Arbeitsspeicher
  const cache = new Map();
  const basis = new Map();     // zuletzt mit dem Gerät abgeglichener Stand (Grundlage für das Zusammenführen)
  let stand = {};              // Nummer je Bereich, auf der „basis“ beruht
  let kanal = null;            // Nachrichten an andere LIFE-Fenster
  let laedtNeu = false;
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
      r.onsuccess = () => {
        const verbindung = r.result;
        // In einem anderen Fenster wurden alle Daten gelöscht: hier nicht mit altem Stand weiterarbeiten
        verbindung.onversionchange = () => { verbindung.close(); if (db === verbindung) { db = null; neuLaden(); } };
        verbindung.onclose = () => { if (db === verbindung) db = null; }; // z. B. Safari nach langer Pause im Hintergrund
        ok(verbindung);
      };
      r.onerror = () => fehler(r.error);
      r.onblocked = () => fehler(new Error("Datenbank blockiert"));
    });
  }
  async function tx(modusTx, arbeit) {
    if (modus === "geloescht") throw new Error("Daten wurden gelöscht");
    if (!db) db = await oeffnen();
    let t;
    try { t = db.transaction(STORE, modusTx); }
    catch (e) { db = await oeffnen(); t = db.transaction(STORE, modusTx); } // Verbindung war verloren: einmal neu aufbauen
    return new Promise((ok, fehler) => {
      const s = t.objectStore(STORE);
      let ergebnis;
      try { arbeit(s, (r) => (ergebnis = r), t); } catch (e) { fehler(e); return; }
      t.oncomplete = () => ok(ergebnis);
      t.onerror = () => fehler(t.error);
      t.onabort = () => fehler(t.error || new Error("Speichern abgebrochen"));
    });
  }
  const idbGet = (k) => tx("readonly", (s, setze) => { const r = s.get(k); r.onsuccess = () => setze(r.result); });
  const idbPut = (k, v) => tx("readwrite", (s) => { s.put(v, k); });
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
    kanalOeffnen();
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
    cache.clear(); basis.clear();
    for (const [name, wert] of alle) {
      if (name === META) { meta = wert; continue; }
      const v = key ? await K().entschluesseln(key, wert) : wert;
      cache.set(name, v);
      basis.set(name, JSON.stringify(v));
    }
    stand = Object.assign({}, meta.stand);
    kanalOeffnen();
  }

  /* ================= Mehrere Fenster ================= */
  function kanalOeffnen() {
    if (kanal || !root.BroadcastChannel) return;
    try {
      kanal = new root.BroadcastChannel("life-daten");
      kanal.onmessage = () => { if (modus === "offen" || modus === "gesperrt") abgleichen(); };
    } catch (e) { kanal = null; }
  }
  const anAndereFenster = () => { if (kanal) try { kanal.postMessage("geaendert"); } catch (e) { /* nur Zusatz */ } };
  /** Dieses Fenster arbeitet mit einem veralteten Gesamtstand (Code geändert, alles ersetzt oder gelöscht). */
  function neuLaden() {
    if (laedtNeu || modus === "geloescht") return;
    laedtNeu = true;
    root.location.reload();
  }
  const gleicheEpoche = (m) => !!m && (m.epoche || "") === (meta.epoche || "") && !!m.verschluesselt === !!meta.verschluesselt && (m.salz || "") === (meta.salz || "");
  const melden = (bereiche) => { if (root.document) root.document.dispatchEvent(new CustomEvent("life:daten", { detail: bereiche })); };

  const KENNUNG = { entries: "id", reflections: "id", weeklyNotes: "id", tasks: "id", momente: "id", schritteErledigt: "id", moods: "day", favoriteQuotes: null, ausgeblendet: null };
  /** Führt zwei Stände zusammen, die aus demselben Ausgangsstand entstanden sind. Neues bleibt auf beiden Seiten erhalten. */
  function zusammenfuehren(k, alt, meins, anderes) {
    const j = JSON.stringify;
    if (j(meins) === j(alt)) return anderes;
    if (j(anderes) === j(alt) || meins === undefined) return meins;
    if (!(k in KENNUNG) || !Array.isArray(meins) || !Array.isArray(anderes)) return meins;
    const id = (x) => (KENNUNG[k] ? x[KENNUNG[k]] : x);
    const karte = (l) => new Map((Array.isArray(l) ? l : []).map((x) => [id(x), x]));
    const A = karte(alt), M = karte(meins), N = karte(anderes), ergebnis = [];
    meins.forEach((x) => {
      const n = N.get(id(x)), a = A.get(id(x));
      if (a && j(x) === j(a)) { if (n) ergebnis.push(n); return; } // hier unverändert: der andere Stand gilt (auch Löschen)
      ergebnis.push(x);
    });
    anderes.forEach((x) => {
      if (M.has(id(x))) return;
      const a = A.get(id(x));
      if (!a || j(a) !== j(x)) ergebnis.push(x); // dort neu oder bearbeitet; hier gelöschte, unveränderte bleiben gelöscht
    });
    if (k === "entries") ergebnis.sort((a, b) => String(b.created).localeCompare(String(a.created)));
    if (k === "moods") ergebnis.sort((a, b) => a.day.localeCompare(b.day));
    return ergebnis;
  }
  /** Übernimmt den Stand vom Gerät für einen Bereich und erhält dabei noch nicht gespeicherte eigene Änderungen. */
  async function uebernehmen(k, roh, nummer) {
    const anderes = roh === undefined ? undefined : schluessel ? await K().entschluesseln(schluessel, roh) : roh;
    const alt = basis.has(k) ? JSON.parse(basis.get(k)) : undefined;
    const neu = zusammenfuehren(k, alt, cache.get(k), anderes);
    const anders = JSON.stringify(neu) !== JSON.stringify(cache.get(k));
    if (neu === undefined) cache.delete(k); else cache.set(k, neu);
    if (anderes === undefined) basis.delete(k); else basis.set(k, JSON.stringify(anderes));
    stand[k] = nummer;
    return anders;
  }
  async function bereicheAbgleichen() {
    const alle = new Map(await idbAlle()), m = alle.get(META);
    if (!gleicheEpoche(m)) { neuLaden(); return false; }
    const lizenzAnders = (m.lizenz || null) !== (meta.lizenz || null);
    meta = m;
    if (modus !== "offen") return true;
    if (lizenzAnders) melden(["lizenz"]);
    for (const k of DATEN) {
      const n = (m.stand || {})[k] || 0;
      // Sofort je Bereich melden, damit die Oberfläche nie mit einem älteren Stand weiterschreibt als der Speicher
      if (n !== (stand[k] || 0) && await uebernehmen(k, alle.get(k), n)) melden([k]);
    }
    return true;
  }
  /** Holt Änderungen aus anderen Fenstern. */
  function abgleichen() {
    if (laedtNeu || (modus !== "offen" && modus !== "gesperrt")) return warteschlange;
    warteschlange = warteschlange.then(bereicheAbgleichen).catch((e) => console.warn("LIFE: Abgleich nicht möglich", e));
    return warteschlange;
  }
  /** Speichert einen Bereich. Hat ein anderes Fenster dazwischen geschrieben, wird zuerst zusammengeführt. */
  async function bereichSpeichern(k) {
    for (let versuch = 0; versuch < 8; versuch++) {
      if (laedtNeu) return;
      const v = cache.has(k) ? cache.get(k) : undefined, text = JSON.stringify(v);
      if (text === (basis.has(k) ? basis.get(k) : undefined)) return; // schon gespeichert
      const wert = v === undefined ? undefined : schluessel ? await K().verschluesseln(schluessel, v) : kopie(v);
      const vorher = stand[k] || 0;
      const r = await tx("readwrite", (s, setze) => {
        const frage = s.get(META);
        frage.onsuccess = () => {
          const m = frage.result;
          if (!gleicheEpoche(m)) { setze({ art: "epoche" }); return; }
          const n = (m.stand || {})[k] || 0;
          if (n !== vorher) { const g = s.get(k); g.onsuccess = () => setze({ art: "anders", roh: g.result, n }); return; }
          const neueMeta = Object.assign({}, m, { stand: Object.assign({}, m.stand, { [k]: n + 1 }) });
          if (wert === undefined) s.delete(k); else s.put(wert, k);
          s.put(neueMeta, META);
          setze({ art: "ok", n: n + 1, meta: neueMeta });
        };
      });
      if (r.art === "epoche") { neuLaden(); return; }
      if (r.art === "ok") {
        meta = r.meta; stand[k] = r.n;
        if (text === undefined) basis.delete(k); else basis.set(k, text);
        anAndereFenster();
        return;
      }
      if (await uebernehmen(k, r.roh, r.n)) melden([k]);
    }
    throw new Error("Bereich „" + k + "“ konnte nicht gespeichert werden");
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
  // Bereiche, deren letzter Stand noch nicht auf dem Gerät liegt (seit 2.0.1)
  const ungespeichert = new Set();
  let entlassen = false; // true = bewusst verlassen, keine Rückfrage des Browsers mehr
  const speicherMelden = () => { if (root.document) root.document.dispatchEvent(new CustomEvent("life:speicher", { detail: [...ungespeichert] })); };
  function bereichEinreihen(k) {
    return einreihen(async () => {
      try { await bereichSpeichern(k); } catch (e) { ungespeichert.add(k); speicherMelden(); throw e; }
      if (ungespeichert.delete(k)) speicherMelden();
    });
  }
  /** true, sobald der Bereich wirklich auf dem Gerät liegt; false, wenn das Speichern nicht geklappt hat. */
  async function gespeichert(k) {
    if (modus === "fluechtig") return true;
    if (modus !== "offen") return false;
    await fertig();
    return !ungespeichert.has(k);
  }
  /** Versucht alles noch einmal, was nicht gespeichert werden konnte. */
  async function nachholen() {
    if (modus === "offen") [...ungespeichert].forEach(bereichEinreihen);
    await fertig();
    return ungespeichert.size === 0;
  }
  if (root.addEventListener) root.addEventListener("beforeunload", (e) => { if (ungespeichert.size && !entlassen) { e.preventDefault(); e.returnValue = ""; } });

  function schreiben(k, wert) {
    if (modus === "gesperrt" || modus === "init") return false;
    const v = kopie(wert);
    cache.set(k, v);
    if (modus === "fluechtig") return true;
    bereichEinreihen(k);
    return true;
  }
  function entfernen(k) {
    if (modus === "gesperrt" || modus === "init") return;
    cache.delete(k);
    if (modus !== "fluechtig") bereichEinreihen(k);
  }
  /** Wartet, bis alle Änderungen auf dem Gerät gespeichert sind. */
  function fertig() { return warteschlange; }

  /* ================= Persönlicher Code ================= */
  /** Schreibt den gesamten Bestand in EINEM Schritt neu – nur, wenn sich seit dem Abgleich nichts geändert hat. */
  function gesamtSchreiben(key, metaAendern, inhalt) {
    // In der Warteschlange, damit kein einzelner Speichervorgang dazwischenkommt; Fehler gehen an die Bedienung zurück
    const lauf = warteschlange.then(() => gesamtSchreibenJetzt(key, metaAendern, inhalt));
    warteschlange = lauf.catch(() => {});
    return lauf;
  }
  async function gesamtSchreibenJetzt(key, metaAendern, inhalt) {
    for (let versuch = 0; versuch < 8; versuch++) {
      if (!(await bereicheAbgleichen())) throw new Error("LIFE wird neu geladen");
      const alles = inhalt ? inhalt() : new Map(cache), puts = {};
      for (const [k, v] of alles) puts[k] = key ? await K().verschluesseln(key, v) : kopie(v);
      const vorher = JSON.stringify(meta.stand || {});
      const neu = await tx("readwrite", (s, setze) => {
        const frage = s.get(META);
        frage.onsuccess = () => {
          const m = frage.result;
          if (!gleicheEpoche(m) || JSON.stringify(m.stand || {}) !== vorher) { setze(null); return; }
          const neueMeta = Object.assign(metaAendern(Object.assign({}, m)), { epoche: neueId() });
          DATEN.forEach((k) => { if (!(k in puts)) s.delete(k); });
          Object.entries(puts).forEach(([k, v]) => s.put(v, k));
          s.put(neueMeta, META);
          setze(neueMeta);
        };
      });
      if (!neu) continue;
      meta = neu; schluessel = key; stand = Object.assign({}, neu.stand);
      basis.clear();
      alles.forEach((v, k) => basis.set(k, JSON.stringify(v)));
      if (inhalt) { cache.clear(); alles.forEach((v, k) => cache.set(k, kopie(v))); }
      if (ungespeichert.size) { ungespeichert.clear(); speicherMelden(); } // hier wurde alles geschrieben
      anAndereFenster();
      return;
    }
    throw new Error("Die Daten werden gerade in einem anderen Fenster geändert");
  }
  async function neueSchluesselMeta(code) {
    const salz = K().neuesSalz();
    const iterationen = K().ITERATIONEN;
    const key = await K().schluesselAusCode(code, salz, iterationen);
    const pruefwert = await K().verschluesseln(key, PRUEFTEXT);
    return { key, aendern: (m) => Object.assign(m, { verschluesselt: true, salz, iterationen, pruefwert, hinweisAus: true }) };
  }
  async function codeFestlegen(code) {
    if (modus !== "offen" || meta.verschluesselt) throw new Error("Nicht möglich");
    const n = await neueSchluesselMeta(code);
    await gesamtSchreiben(n.key, n.aendern);
  }
  /** @returns {Promise<boolean>} false = alter Code falsch */
  async function codeAendern(alterCode, neuerCode) {
    if (!(await codePruefen(alterCode))) return false;
    const n = await neueSchluesselMeta(neuerCode);
    await gesamtSchreiben(n.key, n.aendern);
    return true;
  }
  async function codeEntfernen(alterCode) {
    if (!(await codePruefen(alterCode))) return false;
    await gesamtSchreiben(null, (m) => {
      m.verschluesselt = false;
      delete m.salz; delete m.iterationen; delete m.pruefwert;
      return m;
    });
    return true;
  }
  /** @returns {Promise<boolean>} false = nicht gesperrt, weil sonst Ungespeichertes verloren ginge (trotzdem = true sperrt auch dann) */
  async function sperren(trotzdem) {
    await fertig();
    if (ungespeichert.size && !(await nachholen()) && !trotzdem) return false;
    entlassen = true;
    schluessel = null;
    cache.clear(); basis.clear();
    modus = meta && meta.verschluesselt ? "gesperrt" : modus;
    return true;
  }

  /* ================= Einstellungen ================= */
  function einstellung(name) { return meta ? meta[name] : undefined; }
  async function einstellungSetzen(name, wert) {
    meta = Object.assign({}, meta, { [name]: wert });
    if (modus === "fluechtig") return;
    // Nur diese eine Einstellung ändern: Was ein anderes Fenster inzwischen gespeichert hat (Code, Lizenz), bleibt erhalten.
    await einreihen(async () => {
      const m = await tx("readwrite", (s, setze) => {
        const frage = s.get(META);
        frage.onsuccess = () => {
          if (!gleicheEpoche(frage.result)) { setze(null); return; }
          const neu = Object.assign({}, frage.result, { [name]: wert });
          s.put(neu, META); setze(neu);
        };
      });
      if (!m) { neuLaden(); return; }
      meta = m;
      if (name === "lizenz") anAndereFenster();
    });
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
      momente: (d.momente || []).length, erledigt: (d.schritteErledigt || []).length,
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
  const istTag = (t) => /^\d{4}-\d{2}-\d{2}$/.test(t);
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
    if (d.momente) sauber.momente = liste(d.momente).filter((m) => m && istTag(m.day) && typeof m.text === "string").map((m) => ({ id: String(m.id || neueId()), day: m.day, created: String(m.created || ""), art: String(m.art || ""), text: m.text }));
    if (d.schritteErledigt) sauber.schritteErledigt = liste(d.schritteErledigt).filter((x) => x && istTag(x.day) && typeof x.text === "string").map((x) => ({ id: String(x.id || neueId()), day: x.day, text: x.text }));
    if (d.ausgeblendet) sauber.ausgeblendet = liste(d.ausgeblendet).filter((x) => typeof x === "string");
    if (d.entwurf && typeof d.entwurf === "object") {
      sauber.entwurf = {};
      ["diary", "good", "hard", "need", "weekly"].forEach((k) => { if (typeof d.entwurf[k] === "string" && d.entwurf[k]) sauber.entwurf[k] = d.entwurf[k]; });
      const b = d.entwurf.edit;
      if (b && typeof b === "object" && typeof b.id === "string" && typeof b.text === "string") sauber.entwurf.edit = { id: b.id, text: b.text };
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
    const inhalt = () => new Map(ersetzeAlles ? Object.entries(daten) : [...cache, ...Object.entries(daten)]);
    if (modus === "fluechtig") {
      const neu = inhalt();
      cache.clear(); neu.forEach((v, k) => cache.set(k, kopie(v)));
      melden(DATEN);
      return;
    }
    await gesamtSchreiben(schluessel, (m) => m, inhalt);
  }

  /* ================= Alles löschen ================= */
  async function allesLoeschen() {
    try { await fertig(); } catch (e) { /* trotzdem löschen */ }
    modus = "geloescht"; entlassen = true;
    cache.clear(); basis.clear(); schluessel = null; meta = null;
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
    init, entsperren, sperren, lesen, schreiben, entfernen, fertig, gespeichert, nachholen, status, abgleichen, zusammenfuehren,
    migrieren: () => uebernahme,
    codeFestlegen, codeAendern, codeEntfernen, einstellung, einstellungSetzen,
    sicherungLesbar, sicherungVerschluesselt, sicherungErkennen, sicherungEntschluesseln, wiederherstellen, anzahl,
    allesLoeschen,
    tag, tagAlsDatum, tagAnzeigen, zeitAnzeigen, tageZurueck, woche, wocheSpanne, neueId
  };
})(window);
