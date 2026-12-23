/* LIFE – Dein Begleiter · App-Logik (Kaul Digital)
 *
 * Phase 2: Aus dem Prototyp 1.0 übernommen und aufgeräumt.
 * Phase 4: Tagebuch bearbeiten, mehrere Tagesrückblicke, Wochen-Gedanke pro Kalenderwoche,
 *          kleine Schritte beginnen täglich neu, Atem- und Sinnesübungen, Befinden im Wochenrückblick.
 * Phase 5: Antworten des Begleiters kommen aus begleiter.js / begleiter-texte.js.
 * 2.0: Wochenrückblick (wochenrueckblick.js), kleine Dinge zum Antippen, Einladungen bei „Kleine Schritte“,
 *      Entwurfsschutz für angefangene Texte, Abgleich zwischen mehreren offenen Fenstern (Ereignis „life:daten“).
 * - Bedienung über data-action statt onclick (ermöglicht eine strenge Sicherheitsrichtlinie)
 * - Datenzugriff nur über LifeSpeicher, Datumsangaben im festen Format
 * - Rückfragen und Meldungen über LifeDialog statt confirm()/alert()
 * Benötigt: inhalte.js, speicher.js, dialog.js, sicherheit.js, sicherheit-texte.js, sicherheit-ui.js
 */
/* Wird von js/start.js aufgerufen, sobald die Daten geladen bzw. entsperrt sind. */
window.LifeAppStarten = function () {
  "use strict";
  const root = window;
  if (root.LIFE) return; // nur einmal starten
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const I = root.LIFE_INHALTE;
  const DB = root.LifeSpeicher;
  // Daten aus dem Prototyp 1.0 in das neue Format übernehmen (nur beim ersten Start)
  const UEBERNAHME = DB.migrieren();
  const fragen = (text, optionen) => root.LifeDialog.bestaetigen(text, optionen);
  const meldung = (text) => root.LifeDialog.meldung(text);

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  const symbol = (name) => `<svg class="ico" aria-hidden="true" focusable="false"><use href="#i-${name}"/></svg>`;

  /* ================= Lizenz (Testphase) ================= */
  // Nach der Testphase sind nur wenige Funktionen gesperrt (siehe lizenz-ui.js). Bereits Geschriebenes bleibt erhalten.
  function lizenzErlaubt(funktion) {
    const lz = root.LifeLizenzUI;
    if (!lz || lz.darf(funktion)) return true;
    lz.hinweis(funktion);
    return false;
  }

  /* ================= Navigation ================= */
  /** Seite anzeigen. fokus=true (bei Bedienung durch die Person): Fokus auf die Überschrift, damit
   *  Bildschirmleser den Seitenwechsel ansagen und die Tastatur oben weitermacht. */
  // Zurück-Knopf (seit 2.0.1): Jeder Seitenwechsel wird im Browserverlauf vermerkt. Vorher kannte der Browser nur „LIFE“ als
  // Ganzes, und „Zurück“ verließ die App. Auf der Startseite verlässt „Zurück“ LIFE weiterhin, niemand wird festgehalten.
  let aktuelleSeite = "home", ausVerlauf = false;
  const scrollStand = {};
  function verlaufEinrichten() {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    history.replaceState({ life: aktuelleSeite }, "");
    root.addEventListener("popstate", (e) => {
      const ziel = e.state && e.state.life;
      // Sprungmarke auf derselben Seite („Zum Inhalt springen“): kein Seitenwechsel
      if (!ziel) { history.replaceState({ life: aktuelleSeite }, ""); return; }
      // Ist etwas geöffnet, schließt „Zurück“ zuerst das. Die Seite dahinter bleibt.
      if (offenesSchliessen()) { history.pushState({ life: aktuelleSeite }, ""); return; }
      ausVerlauf = true;
      try { showPage(ziel, true); } finally { ausVerlauf = false; }
    });
  }
  function offenesSchliessen() {
    const d = [...document.querySelectorAll("dialog[open]")].pop();
    if (d) { d.dispatchEvent(new Event("cancel", { cancelable: true })); if (d.open) d.close(); return true; } // wie die Escape-Taste
    if (menueOffen()) { menueSchliessen(true); return true; }
    return false;
  }
  function showPage(id, fokus) {
    if (!document.getElementById(id)) return;
    if (id !== aktuelleSeite) {
      scrollStand[aktuelleSeite] = root.scrollY;
      aktuelleSeite = id;
      if (!ausVerlauf) history.pushState({ life: id }, "");
    }
    menueSchliessen(false);
    if (id !== "calm") uebungBeenden(); // Übungen laufen nicht unbemerkt im Hintergrund weiter
    tagesWechselPruefen();
    $$(".page").forEach((p) => p.classList.toggle("hidden", p.id !== id));
    $$(".nav button[data-page], .bottom-nav button[data-page]").forEach((b) => {
      const aktiv = b.dataset.page === id;
      b.classList.toggle("active", aktiv);
      if (aktiv) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
    });
    if (id === "profile") loadProfile();
    if (id === "diary") renderEntries();
    if (id === "steps") { renderTasks(); einladungZeigen(); }
    if (id === "progress") renderProgress();
    if (ausVerlauf) root.scrollTo({ top: scrollStand[id] || 0, behavior: "auto" });
    else root.scrollTo({ top: 0, behavior: wenigBewegung() ? "auto" : "smooth" });
    document.dispatchEvent(new CustomEvent("life:seite", { detail: id }));
    if (fokus) {
      const h = document.querySelector("#" + id + " h1");
      if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
    }
  }
  /** Seite öffnen und zu einem Bereich darauf springen (Herzstücke auf der Startseite). */
  function zeigeBereich(b) {
    showPage(b.dataset.page);
    const ziel = document.getElementById(b.dataset.ziel);
    if (!ziel) return;
    ziel.scrollIntoView({ block: "start", behavior: wenigBewegung() ? "auto" : "smooth" });
    ziel.focus({ preventScroll: true });
  }

  /* ---- „Mehr“-Menü auf dem Handy ---- */
  function menueOffen() { return document.body.classList.contains("menue-offen"); }
  function menueSchliessen(fokusZurueck) {
    if (!menueOffen()) return;
    document.body.classList.remove("menue-offen");
    $("#mehrBtn").setAttribute("aria-expanded", "false");
    if (fokusZurueck) $("#mehrBtn").focus();
  }
  function menueUmschalten() {
    if (menueOffen()) { menueSchliessen(true); return; }
    document.body.classList.add("menue-offen");
    $("#mehrBtn").setAttribute("aria-expanded", "true");
    const aktiv = $("#hauptNav button.active") || $("#hauptNav button");
    if (aktiv) aktiv.focus();
  }

  /* ================= Motivationsgedanke ================= */
  let favoriteQuotes = DB.lesen("favoriteQuotes", []);
  function currentQuote() { return I.gedankeFuerTag(new Date()); }
  function renderFavoriteQuotes() {
    $("#favoriteCount").textContent = favoriteQuotes.length + " gespeichert";
    $("#favoriteQuotes").innerHTML = favoriteQuotes.length
      ? favoriteQuotes.map((q, i) => `<div class="entry"><div>${escapeHtml(q)}</div><div class="mt8"><button class="ghost" data-action="removeFavoriteQuote" data-index="${i}">Entfernen</button></div></div>`).join("")
      : '<p class="muted">Noch keine Lieblingsgedanken gespeichert.</p>';
  }
  function updateFavoriteButton() {
    const saved = favoriteQuotes.includes(currentQuote()), btn = $("#saveQuoteBtn");
    btn.textContent = saved ? "Gemerkt" : "Diesen Gedanken merken";
    btn.classList.toggle("secondary", !saved); btn.classList.toggle("ghost", saved);
    btn.setAttribute("aria-pressed", String(saved));
  }
  function toggleFavoriteQuote() {
    const q = currentQuote();
    favoriteQuotes = favoriteQuotes.includes(q) ? favoriteQuotes.filter((x) => x !== q) : [...favoriteQuotes, q];
    DB.schreiben("favoriteQuotes", favoriteQuotes); renderFavoriteQuotes(); updateFavoriteButton();
  }
  function removeFavoriteQuote(i) {
    favoriteQuotes.splice(i, 1); DB.schreiben("favoriteQuotes", favoriteQuotes); renderFavoriteQuotes(); updateFavoriteButton();
  }
  async function copyDailyQuote() {
    try { await navigator.clipboard.writeText("„" + currentQuote() + "“"); meldung("Der Gedanke wurde kopiert."); }
    catch (e) { meldung("Kopieren ist hier nicht verfügbar. Du kannst den Text markieren und kopieren."); }
  }
  function renderDailyQuote() {
    const now = new Date();
    $("#dailyQuote").textContent = currentQuote();
    $("#dailyQuoteDate").textContent = now.toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    renderFavoriteQuotes(); updateFavoriteButton();
  }

  /* ================= Profil ================= */
  const leeresProfil = () => ({ name: "", supportStyle: "mix", helpful: "", notes: "" });
  let profile = Object.assign(leeresProfil(), DB.lesen("profile", {}));
  function loadProfile() {
    $("#profileName").value = profile.name || "";
    $("#profileHelpful").value = profile.helpful || "";
    $("#profileNotes").value = profile.notes || "";
    $$('input[name="supportStyle"]').forEach((r) => (r.checked = r.value === (profile.supportStyle || "mix")));
    $("#profileStatus").textContent = "Deine aktuellen Einstellungen.";
  }
  function saveProfile() {
    const selected = $('input[name="supportStyle"]:checked');
    profile = { name: $("#profileName").value.trim(), supportStyle: selected ? selected.value : "mix", helpful: $("#profileHelpful").value.trim(), notes: $("#profileNotes").value.trim() };
    if (DB.schreiben("profile", profile)) { $("#profileStatus").textContent = "Gespeichert – nur auf diesem Gerät."; document.dispatchEvent(new CustomEvent("life:befinden")); }
  }
  async function deleteProfile() {
    if (!(await fragen("Deine Profileinstellungen wirklich löschen?"))) return;
    profile = leeresProfil(); DB.entfernen("profile"); loadProfile();
    $("#profileStatus").textContent = "Profileinstellungen gelöscht.";
  }
  function exportProfile() {
    const safe = { ...profile, exportedAt: new Date().toISOString(), note: "LIFE – Dein Begleiter: Profileinstellungen. Eine vollständige Sicherung findest du unter „Daten & Schutz“." };
    const blob = new Blob([JSON.stringify(safe, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = url; a.download = "life-profil.json"; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  /* ================= Tagesbefinden ================= */
  let moods = DB.lesen("moods", []);
  function befindenMarkieren(m) {
    $$(".mood").forEach((b) => { const sel = b.dataset.mood === m; b.classList.toggle("selected", sel); b.setAttribute("aria-pressed", String(sel)); });
  }
  const befindenHeute = () => (moods.find((x) => x.day === DB.tag()) || {}).mood || "";
  function setMood(m) {
    const heute = DB.tag();
    moods = moods.filter((x) => x.day !== heute);
    moods.push({ day: heute, mood: m });
    DB.schreiben("moods", moods);
    $("#moodStatus").textContent = "Danke. Du hast „" + m + "“ für heute festgehalten.";
    befindenMarkieren(m);
    document.dispatchEvent(new CustomEvent("life:befinden"));
    root.LifeSicherheitUI.befinden(m);
  }

  /* ================= Die kleinen Dinge ================= */
  // Antippen hält fest, dass etwas davon heute da war. Frei wie das Tagesbefinden, auch nach der Testphase.
  let momente = DB.lesen("momente", []);
  function renderMomente() {
    const heute = DB.tag();
    $("#kleineMomente").innerHTML = I.kleineMomente.map((m) => {
      const an = momente.some((x) => x.day === heute && x.art === m.art);
      return `<button class="little-moment${an ? " an" : ""}" data-action="momentTippen" data-art="${m.art}" aria-pressed="${an}">${symbol(m.symbol)}<b>${escapeHtml(m.name)}</b><small>${escapeHtml(m.klein)}</small></button>`;
    }).join("");
  }
  function momentTippen(art) {
    const m = I.kleineMomente.find((x) => x.art === art), heute = DB.tag();
    if (!m) return;
    const da = momente.some((x) => x.day === heute && x.art === art);
    momente = da ? momente.filter((x) => !(x.day === heute && x.art === art)) : [...momente, { id: DB.neueId(), day: heute, created: new Date().toISOString(), art, text: m.name }];
    DB.schreiben("momente", momente);
    renderMomente();
    $("#momenteStatus").textContent = da ? "Wieder entfernt." : "Schön. „" + m.name + "“ ist für heute festgehalten.";
    const b = $(`#kleineMomente [data-art="${art}"]`); if (b) b.focus({ preventScroll: true });
  }

  /* ================= Angefangene Texte (Entwurfsschutz) ================= */
  // Sperrt sich LIFE automatisch oder schließt sich das Fenster, ist ein angefangener Text beim nächsten Öffnen noch da.
  const ENTWURF_FELDER = { diary: "#diaryText", good: "#reflectionGood", hard: "#reflectionHard", need: "#reflectionNeed", weekly: "#weeklyNote" };
  let entwurfZeit = 0;
  function entwurfSichern() {
    clearTimeout(entwurfZeit); entwurfZeit = 0;
    const e = {};
    for (const [k, f] of Object.entries(ENTWURF_FELDER)) if ($(f).value.trim()) e[k] = $(f).value;
    if (bearbeitungGeaendert()) e.edit = { id: bearbeitet.id, text: bearbeitet.text };
    if (JSON.stringify(e) === JSON.stringify(DB.lesen("entwurf", {}))) return;
    if (Object.keys(e).length) DB.schreiben("entwurf", e); else DB.entfernen("entwurf");
  }
  const entwurfSpaeter = () => { clearTimeout(entwurfZeit); entwurfZeit = setTimeout(entwurfSichern, 700); };
  function entwuerfeEinrichten() {
    const e = DB.lesen("entwurf", {});
    // Angefangene Änderung an einem gespeicherten Eintrag wieder öffnen
    const eintrag = e.edit && entries.find((x) => x.id === e.edit.id);
    if (eintrag && e.edit.text !== eintrag.text) bearbeitet = { id: e.edit.id, text: e.edit.text };
    for (const [k, f] of Object.entries(ENTWURF_FELDER)) {
      const feld = $(f);
      if (e[k] && !feld.value) feld.value = e[k];
      feld.addEventListener("input", entwurfSpaeter);
    }
    if (e.hard || e.need) $("#reflectionMehr").open = true;
    if (e.diary) $("#diaryStatus").textContent = "Dein angefangener Text ist noch da.";
    if (bearbeitet) $("#diaryStatus").textContent = (e.diary ? "Dein angefangener Text ist noch da, ebenso deine" : "Deine") + " angefangene Änderung an einem Eintrag unten.";
    if (e.good || e.hard || e.need) $("#reflectionStatus").textContent = "Dein angefangener Rückblick ist noch da.";
    if (e.weekly) $("#weeklyStatus").textContent = "Dein angefangener Gedanke ist noch da.";
    root.addEventListener("pagehide", () => { if (entwurfZeit) entwurfSichern(); });
  }

  /* ================= Speichern gestört (seit 2.0.1) ================= */
  const NICHT_GESPEICHERT = "Noch nicht gespeichert. Dein Text steht weiter hier im Feld. Bitte versuch es gleich noch einmal oder kopiere ihn dir.";
  /** Schreibt einen Bereich und wartet, bis er wirklich auf dem Gerät liegt. */
  async function sicherSchreiben(bereich, wert) { return DB.schreiben(bereich, wert) && DB.gespeichert(bereich); }
  /** Bleibt stehen, solange etwas nicht gespeichert ist. Eine kurze Meldung wäre zu leicht zu übersehen. */
  document.addEventListener("life:speicher", (e) => {
    let leiste = $("#speicherWarnung");
    if (!e.detail.length) { if (leiste) { leiste.remove(); meldung("LIFE speichert wieder. Alles ist gesichert."); } return; }
    if (leiste) return;
    leiste = document.createElement("div");
    leiste.id = "speicherWarnung"; leiste.className = "speicher-warnung"; leiste.setAttribute("role", "alert");
    leiste.innerHTML = "<p><b>LIFE kann gerade nicht speichern.</b> Bitte schließ LIFE noch nicht. Oft ist der Speicher des Geräts voll.</p>"
      + '<div class="row"><button data-action="speichernNachholen">Noch einmal versuchen</button><button class="ghost" data-action="showPage" data-page="privacy">Sicherung erstellen</button></div>';
    document.body.appendChild(leiste);
  });
  async function speichernNachholen(b) {
    b.disabled = true;
    const ok = await DB.nachholen();
    b.disabled = false;
    if (!ok) meldung("Es klappt noch nicht. Vielleicht hilft es, etwas Speicherplatz frei zu machen.");
  }

  /* ================= Tagebuch ================= */
  let entries = DB.lesen("entries", []);
  let speichertGerade = false; // ein Doppelklick legt keinen zweiten Eintrag an
  async function saveEntry() {
    const v = $("#diaryText").value.trim();
    if (!v || speichertGerade) return;
    if (!lizenzErlaubt("tagebuchNeu")) return; // Text bleibt im Feld stehen
    speichertGerade = true;
    const neu = { id: DB.neueId(), created: new Date().toISOString(), text: v };
    entries.unshift(neu);
    const ok = await sicherSchreiben("entries", entries);
    speichertGerade = false;
    if (!ok) {
      // Nichts vortäuschen: Der Eintrag verschwindet aus der Liste, der Text bleibt im Feld
      entries = entries.filter((e) => e.id !== neu.id); DB.schreiben("entries", entries);
      $("#diaryStatus").textContent = NICHT_GESPEICHERT;
      renderEntries();
      root.LifeSicherheitUI.eintrag(v, $("#diaryPanel"), false);
      return;
    }
    if ($("#diaryText").value.trim() === v) $("#diaryText").value = "";
    $("#diaryStatus").textContent = "Bleibt nur auf diesem Gerät.";
    entwurfSichern();
    renderEntries();
    root.LifeSicherheitUI.eintrag(v, $("#diaryPanel"));
    $("#schreibImpuls").classList.add("hidden");
    gewachsen(v);
  }
  let bearbeitet = null; // {id, text} – Eintrag, der gerade bearbeitet wird (Entwurf bleibt beim Seitenwechsel erhalten)
  function bearbeitungGeaendert() {
    const e = bearbeitet && entries.find((x) => x.id === bearbeitet.id);
    return !!e && bearbeitet.text !== e.text;
  }
  function eintragAnsicht(e) {
    const zeit = escapeHtml(DB.zeitAnzeigen(e.created));
    if (bearbeitet && bearbeitet.id === e.id) {
      return `<div class="entry entry-edit"><label for="editEntryText"><b>Eintrag vom ${zeit} bearbeiten</b></label>`
        + `<textarea id="editEntryText" class="field mt7">${escapeHtml(bearbeitet.text)}</textarea>`
        + `<div class="row mt8"><button data-action="saveEntryEdit" data-id="${escapeHtml(e.id)}">Änderung speichern</button><button class="ghost" data-action="cancelEntryEdit">Abbrechen</button></div></div>`;
    }
    const geaendert = e.updated ? ` <span class="muted">· bearbeitet am ${escapeHtml(DB.zeitAnzeigen(e.updated))}</span>` : "";
    return `<div class="entry"><b>${zeit}</b>${geaendert}<p class="text-pre">${escapeHtml(e.text)}</p>`
      + `<div class="row mt8"><button class="ghost" data-action="editEntry" data-id="${escapeHtml(e.id)}">Bearbeiten</button>`
      + `<button class="ghost" data-action="deleteEntry" data-id="${escapeHtml(e.id)}">Löschen</button></div></div>`;
  }
  function renderEntries() {
    if (bearbeitet && !entries.some((e) => e.id === bearbeitet.id)) bearbeitet = null;
    // Suche: erscheint ab fünf Einträgen; ein Eintrag in Bearbeitung bleibt immer sichtbar
    $("#sucheBereich").classList.toggle("hidden", entries.length < 5);
    const wort = entries.length < 5 ? "" : $("#diarySearch").value.trim().toLocaleLowerCase("de");
    const treffer = wort ? entries.filter((e) => e.text.toLocaleLowerCase("de").includes(wort) || DB.zeitAnzeigen(e.created).includes(wort) || (bearbeitet && bearbeitet.id === e.id)) : entries;
    $("#sucheStatus").textContent = wort ? (treffer.length === 1 ? "1 Eintrag gefunden" : treffer.length + " Einträge gefunden") : "";
    $("#entries").innerHTML = treffer.length ? treffer.map(eintragAnsicht).join("") : wort ? "" : '<p class="muted">Noch keine Einträge.</p>';
    const feld = $("#editEntryText");
    if (feld) feld.addEventListener("input", () => { if (bearbeitet) { bearbeitet.text = feld.value; entwurfSpaeter(); } });
  }
  async function editEntry(id) {
    if (bearbeitungGeaendert() && !(await fragen("Du hast einen anderen Eintrag geändert und noch nicht gespeichert. Diese Änderung verwerfen?", { ok: "Verwerfen", abbrechen: "Zurück zur Änderung" }))) {
      const offen = $("#editEntryText"); if (offen) offen.focus();
      return;
    }
    const e = entries.find((x) => x.id === id);
    if (!e) return;
    bearbeitet = { id, text: e.text };
    renderEntries();
    const feld = $("#editEntryText");
    if (feld) { feld.focus(); feld.setSelectionRange(feld.value.length, feld.value.length); }
  }
  function cancelEntryEdit() {
    const id = bearbeitet && bearbeitet.id;
    bearbeitet = null; entwurfSichern(); renderEntries();
    const knopf = id && $(`[data-action="editEntry"][data-id="${CSS.escape(id)}"]`);
    if (knopf) knopf.focus();
  }
  async function saveEntryEdit(id) {
    const e = entries.find((x) => x.id === id), v = ($("#editEntryText") || {}).value;
    if (!e || v === undefined) return;
    const text = v.trim();
    if (!text) { meldung("Ein leerer Eintrag kann nicht gespeichert werden. Wenn du ihn entfernen möchtest, nutze „Löschen“."); return; }
    if (text !== e.text) {
      const vorher = { text: e.text, updated: e.updated };
      e.text = text; e.updated = new Date().toISOString();
      if (!(await sicherSchreiben("entries", entries))) {
        const x = entries.find((y) => y.id === id) || e; // Änderung bleibt im Feld, der Eintrag zeigt weiter den gespeicherten Stand
        x.text = vorher.text; if (vorher.updated) x.updated = vorher.updated; else delete x.updated;
        DB.schreiben("entries", entries);
        meldung(NICHT_GESPEICHERT);
        return;
      }
    }
    bearbeitet = null; entwurfSichern(); renderEntries();
    meldung("Dein Eintrag ist gespeichert.");
    const element = $(`[data-action="editEntry"][data-id="${CSS.escape(id)}"]`);
    root.LifeSicherheitUI.eintrag(text, element ? element.closest(".entry") : $("#diaryPanel"));
  }
  async function deleteEntry(id) {
    if (!(await fragen("Diesen Eintrag wirklich löschen?"))) return;
    entries = entries.filter((e) => e.id !== id); DB.schreiben("entries", entries); renderEntries();
  }

  /* ================= Kleine Schritte ================= */
  let tasks = DB.lesen("tasks", null) || I.startSchritte.map((t) => ({ id: DB.neueId(), text: t, done: false }));
  let schritteErledigt = DB.lesen("schritteErledigt", []);
  const erledigtId = (t, tag) => t.id + "@" + tag;
  /** Merkt sich, was an einem Tag getan wurde. So bleibt es im Wochenrückblick und im Garten, auch wenn der Haken morgen weg ist. */
  function erledigtMerken(t, tag, an) {
    const id = erledigtId(t, tag), da = schritteErledigt.some((x) => x.id === id);
    if (an === da) return;
    schritteErledigt = an ? [...schritteErledigt, { id, day: tag, text: t.text }] : schritteErledigt.filter((x) => x.id !== id);
    DB.schreiben("schritteErledigt", schritteErledigt);
  }
  /** Die Haken gelten nur für einen Tag. An einem neuen Tag beginnen alle Schritte wieder offen. */
  function schritteTagPruefen() {
    const heute = DB.tag(), tag = DB.lesen("tasksTag", null);
    // Haken aus Version 1.x, die noch nicht festgehalten sind, gehören zu dem Tag, an dem sie gesetzt wurden
    if (tag) tasks.filter((x) => x.done).forEach((x) => erledigtMerken(x, tag, true));
    if (tag === heute) return false;
    const zurueck = tasks.some((x) => x.done);
    if (zurueck) { tasks.forEach((x) => { x.done = false; }); DB.schreiben("tasks", tasks); }
    DB.schreiben("tasksTag", heute);
    return zurueck;
  }
  function fehlendeStartSchritte() {
    const vorhanden = new Set(tasks.map((x) => x.text));
    return I.startSchritte.filter((s) => !vorhanden.has(s));
  }
  function restoreStartTasks() {
    const fehlend = fehlendeStartSchritte();
    if (!fehlend.length) return;
    fehlend.forEach((s) => tasks.push({ id: DB.neueId(), text: s, done: false }));
    DB.schreiben("tasks", tasks); renderTasks();
    meldung(fehlend.length === 1 ? "Ein Vorschlag ist wieder da." : fehlend.length + " Vorschläge sind wieder da.");
  }
  function renderTasks() {
    const fehlend = fehlendeStartSchritte().length;
    $("#restoreTasksBtn").classList.toggle("hidden", !fehlend);
    const zeile = (t) => `<div class="task${t.done ? " ist-getan" : ""}"><label><input type="checkbox" ${t.done ? "checked" : ""} data-change="toggleTask" data-id="${escapeHtml(t.id)}"><span>${escapeHtml(t.text)}</span></label><button class="ghost task-remove" data-action="removeTask" data-id="${escapeHtml(t.id)}" aria-label="„${escapeHtml(t.text)}“ entfernen">×</button></div>`;
    const offen = tasks.filter((t) => !t.done), getan = tasks.filter((t) => t.done);
    $("#taskList").innerHTML = offen.length ? offen.map(zeile).join("")
      : `<p class="muted">${getan.length ? "Hier ist gerade nichts offen. Lehn dich ruhig zurück." : "Gerade steht hier nichts. Du kannst etwas Eigenes hinzufügen – oder einfach nichts tun."}</p>`;
    $("#taskDone").innerHTML = getan.map(zeile).join("");
    $("#getanPanel").classList.toggle("hidden", !getan.length);
  }
  let rueckmeldung = Math.floor(Math.random() * I.schrittRueckmeldungen.length);
  function toggleTask(id, v) {
    const t = tasks.find((x) => x.id === id); if (!t) return;
    schritteTagPruefen();
    t.done = v; DB.schreiben("tasks", tasks); DB.schreiben("tasksTag", DB.tag());
    erledigtMerken(t, DB.tag(), v);
    renderTasks();
    schrittStatus(v ? I.schrittRueckmeldungen[rueckmeldung++ % I.schrittRueckmeldungen.length] : "Alles gut, der Schritt ist wieder offen.");
    const box = $(`[data-change="toggleTask"][data-id="${CSS.escape(id)}"]`); if (box) box.focus({ preventScroll: true });
  }
  let entfernt = null; // zuletzt entfernter Schritt, für „Rückgängig“
  function schrittStatus(text, rueckgaengig) {
    const p = $("#taskStatus");
    p.textContent = text;
    if (!rueckgaengig) return;
    const b = document.createElement("button");
    b.className = "ghost"; b.dataset.action = "schrittZurueck"; b.textContent = "Rückgängig";
    p.append(" ", b);
    b.focus({ preventScroll: true });
  }
  function removeTask(id) {
    const stelle = tasks.findIndex((x) => x.id === id); if (stelle < 0) return;
    entfernt = { schritt: tasks[stelle], stelle };
    tasks = tasks.filter((x) => x.id !== id); DB.schreiben("tasks", tasks); renderTasks();
    schrittStatus("„" + entfernt.schritt.text + "“ ist entfernt.", true);
  }
  function schrittZurueck() {
    if (!entfernt) return;
    tasks.splice(entfernt.stelle, 0, entfernt.schritt);
    const id = entfernt.schritt.id; entfernt = null;
    DB.schreiben("tasks", tasks); renderTasks(); schrittStatus("Wieder da.");
    const box = $(`[data-change="toggleTask"][data-id="${CSS.escape(id)}"]`); if (box) box.focus();
  }
  function addTask() {
    const v = $("#newTask").value.trim();
    if (!v) { schrittStatus("Schreib eine Kleinigkeit hinein, wenn du möchtest."); return; }
    tasks.push({ id: DB.neueId(), text: v, done: false }); DB.schreiben("tasks", tasks); $("#newTask").value = ""; renderTasks();
    schrittStatus("Steht bereit. Wann und ob, entscheidest du.");
    root.LifeSicherheitUI.eintrag(v, $("#schrittPanel"));
  }
  let einladungNr = 0;
  function einladungZeigen() {
    const text = I.einladungFuerTag(new Date(), einladungNr), da = tasks.some((t) => t.text === text);
    $("#einladungText").textContent = text;
    $("#einladungNehmen").disabled = da;
    $("#einladungNehmen").textContent = da ? "Steht in deiner Liste" : "Das mag ich heute";
  }
  function einladungNehmen() {
    const text = I.einladungFuerTag(new Date(), einladungNr);
    if (!tasks.some((t) => t.text === text)) { tasks.unshift({ id: DB.neueId(), text, done: false }); DB.schreiben("tasks", tasks); }
    renderTasks(); einladungZeigen(); schrittStatus("Schön. Es steht jetzt ganz oben, ohne Eile.");
    const box = $('#taskList [data-change="toggleTask"]'); if (box) box.focus({ preventScroll: true });
  }

  /* ================= Begleiter ================= */
  function fillSituationSelect() {
    const topic = $("#topicSelect"), situation = $("#situationSelect");
    topic.innerHTML = Object.keys(I.gespraeche).map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("");
    const update = () => { situation.innerHTML = I.gespraeche[topic.value].map((s, i) => `<option value="${i}">${escapeHtml(s)}</option>`).join(""); };
    topic.addEventListener("change", update);
    update();
  }
  // Gespräch des Begleiters (Textvorräte, Wiederholungsschutz, Gesprächsphasen) – siehe js/begleiter.js
  const gespraech = root.LifeBegleiter.erstellen();
  const detectCategory = (text) => root.LifeBegleiter.themaErkennen(text);
  function modusAnzeigen(m) { $("#conversationMode").textContent = MODUS_TEXT[m] || MODUS_TEXT.open; }
  function startSituation() {
    const c = $("#topicSelect").value, i = Number($("#situationSelect").value), title = I.gespraeche[c] && I.gespraeche[c][i];
    if (!title) return;
    addBubble("Ich möchte über Folgendes sprechen: " + title, "user");
    root.LifeSicherheitUI.nachricht(title, () => (lizenzFrei() ? antwortAnzeigen(gespraech.situation(c, i, title, profile)) : root.LifeLizenzUI.begleiterAntwort()));
  }
  function addBubble(text, who) {
    const d = document.createElement("div");
    d.className = "bubble " + who; d.textContent = text;
    const chat = $("#chat"); chat.appendChild(d); chat.scrollTop = chat.scrollHeight;
  }
  const MODUS_TEXT = {
    listen: "Modus: Erst einmal zuhören. Ich gebe dir keine ungefragten Tipps.",
    step: "Modus: Wir suchen gemeinsam nach einem kleinen, freiwilligen nächsten Schritt.",
    open: "Du kannst jederzeit sagen, was dir gerade helfen würde."
  };
  function setConversationMode(mode) {
    modusAnzeigen(gespraech.modusSetzen(mode));
    addBubble(mode === "listen" ? "Ich möchte gerade einfach zuhören und dir Raum lassen." : "Wir können gemeinsam nach einem kleinen Schritt schauen. Du bestimmst das Tempo.", "bot");
  }
  async function clearChat() {
    if (!(await fragen("Das Gespräch auf dieser Seite wirklich löschen?"))) return;
    $("#chat").innerHTML = '<div class="bubble bot">Das Gespräch wurde hier zurückgesetzt. Was beschäftigt dich gerade?</div>';
    gespraech.zuruecksetzen();
    root.LifeSicherheitUI.zuruecksetzen();
    modusAnzeigen("open");
  }
  /** Antwort für die Anzeige vorbereiten; ein Moduswechsel aus dem Gespräch wird unter dem Chat angezeigt. */
  function antwortAnzeigen(a) {
    if (a && a.modus) modusAnzeigen(a.modus);
    return a;
  }
  // Krisenlogik: siehe js/sicherheit.js (Prüfung) und js/sicherheit-ui.js (Anzeige). Sie läuft VOR dieser Funktion.
  function lizenzFrei() { return !root.LifeLizenzUI || root.LifeLizenzUI.darf("begleiter"); }
  function replyFor(text) { return lizenzFrei() ? antwortAnzeigen(gespraech.antwort(text, profile)) : root.LifeLizenzUI.begleiterAntwort(); }
  function sendChat() {
    const v = $("#chatInput").value.trim();
    if (!v) return;
    addBubble(v, "user"); $("#chatInput").value = "";
    root.LifeSicherheitUI.nachricht(v, replyFor);
  }
  function quick(v) { $("#chatInput").value = v; sendChat(); }

  /* ================= Ruhe finden ================= */
  const ATEM = {
    ruhig: { ein: 4, aus: 4, name: "Ruhig atmen" },
    lang: { ein: 4, aus: 6, name: "Länger ausatmen" },
    weit: { ein: 5, aus: 5, name: "Langsam und weit" }
  };
  const atemMinuten = () => Number($("#breathDauer").value) || 2; // endet danach von selbst, immer nach einem Ausatmen
  const wenigBewegung = () => root.LifeErlebnis ? root.LifeErlebnis.ruhig() : !!(root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const gewachsen = (text) => { if (root.LifeErlebnis) root.LifeErlebnis.gewachsen(text); };
  let atemArt = "ruhig", breathing = false, breathTimer = null, atemEnde = 0;
  function setBreathType(art) {
    if (!ATEM[art]) return;
    atemArt = art;
    $$("[data-action='setBreathType']").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.type === art)));
    const a = ATEM[art];
    $("#breathInfo").textContent = `${a.name}: etwa ${a.ein} Sekunden ein, ${a.aus} Sekunden aus. Du musst den Atem nicht anhalten.`;
    if (breathing) { atemStoppen(false); toggleBreath(); }
  }
  function atemStoppen(abgeschlossen) {
    breathing = false; clearTimeout(breathTimer); breathTimer = null;
    const el = $("#breath");
    el.classList.remove("go"); el.style.transitionDuration = ""; el.textContent = abgeschlossen ? "Geschafft" : "Bereit?";
    $("#breathText").textContent = abgeschlossen
      ? "Schön, dass du dir diese Zeit genommen hast. Du kannst jederzeit noch einmal beginnen."
      : "Du kannst jederzeit aufhören.";
    $("#breathBtn").textContent = "Übung starten";
  }
  function toggleBreath() {
    if (breathing) { atemStoppen(false); return; }
    breathing = true; atemEnde = Date.now() + atemMinuten() * 60000;
    $("#breathBtn").textContent = "Übung beenden";
    const el = $("#breath"), a = ATEM[atemArt];
    let einatmen = true;
    const schritt = () => {
      if (!breathing) return;
      if (einatmen && Date.now() >= atemEnde) { atemStoppen(true); return; }
      const sek = einatmen ? a.ein : a.aus;
      el.style.transitionDuration = wenigBewegung() ? "" : sek + "s";
      el.classList.toggle("go", einatmen);
      el.textContent = einatmen ? "Einatmen" : "Ausatmen";
      $("#breathText").textContent = einatmen ? "Sanft einatmen – ohne Druck." : "Langsam und natürlich ausatmen.";
      einatmen = !einatmen;
      breathTimer = setTimeout(schritt, sek * 1000);
    };
    schritt();
  }
  const SINNE = [
    "Schau dich in Ruhe um. Welche fünf Dinge kannst du gerade sehen? Du kannst sie in Gedanken benennen.",
    "Welche vier Dinge kannst du spüren? Zum Beispiel den Boden unter deinen Füßen, die Kleidung auf der Haut oder die Lehne hinter dir.",
    "Lausche einen Moment. Welche drei Geräusche kannst du hören – nah oder weiter weg?",
    "Welche zwei Gerüche nimmst du wahr? Wenn dir keiner auffällt, denk an zwei Düfte, die du magst.",
    "Und zum Schluss: Was kannst du gerade schmecken? Vielleicht magst du einen Schluck Wasser trinken."
  ];
  let sinneSchritt = -1;
  function senseNext() {
    sinneSchritt++;
    const fertig = sinneSchritt >= SINNE.length;
    $("#senseStep").textContent = fertig
      ? "Danke, dass du dir diesen Moment genommen hast. Du kannst die Übung jederzeit wiederholen."
      : `Schritt ${sinneSchritt + 1} von ${SINNE.length}: ${SINNE[sinneSchritt]}`;
    $("#senseBtn").textContent = fertig ? "Noch einmal" : (sinneSchritt === SINNE.length - 1 ? "Abschließen" : "Weiter");
    $("#senseStop").classList.toggle("hidden", fertig);
    if (fertig) sinneSchritt = -1;
  }
  function senseStop() {
    sinneSchritt = -1;
    $("#senseStep").textContent = "Eine Übung ohne Atemfokus: Du lenkst deine Aufmerksamkeit Schritt für Schritt auf deine Sinne.";
    $("#senseBtn").textContent = "Übung beginnen";
    $("#senseStop").classList.add("hidden");
  }
  function uebungBeenden() {
    if (breathing) atemStoppen(false);
    if (sinneSchritt >= 0) senseStop();
  }

  /* ================= Entwicklung & Wochenrückblick ================= */
  let reflections = DB.lesen("reflections", []);
  let ausgeblendet = DB.lesen("ausgeblendet", []);
  const MOOD_SYMBOL = { "Guter Tag": "sonne", "Durchwachsen": "wolkig", "Schwer": "regen", "Sehr schwer": "mond" };
  // Wochen-Gedanken: einer pro Kalenderwoche. Ein früherer einzelner Wochen-Gedanke wird übernommen.
  let weeklyNotes = DB.lesen("weeklyNotes", null);
  if (!weeklyNotes) {
    const alt = DB.lesen("weeklyNote", null);
    weeklyNotes = [];
    if (alt && alt.text) {
      const t = alt.day || DB.tag();
      weeklyNotes.push({ id: DB.neueId(), week: DB.woche(t), created: (DB.tagAlsDatum(t) || new Date()).toISOString(), text: alt.text });
      if (DB.schreiben("weeklyNotes", weeklyNotes)) DB.entfernen("weeklyNote");
    }
  }
  function wocheAnzeigen(w) {
    const s = DB.wocheSpanne(w);
    const kurz = (t) => DB.tagAlsDatum(t).toLocaleDateString("de-DE", { day: "numeric", month: "numeric" });
    return "KW " + Number(w.slice(6)) + " · " + kurz(s.von) + " – " + DB.tagAnzeigen(s.bis);
  }
  let wochenZurueck = 0; // 0 = die letzten sieben Tage, 1 = die sieben davor …
  const istKrise = (text) => !root.LifeSicherheit.unbedenklich(text);
  function renderWoche() {
    const W = root.LifeWoche, z = root.LIFE ? root.LIFE.zustand() : null;
    if (!z) return;
    const w = W.erstellen(z, { bis: W.tagPlus(DB.tag(), -7 * wochenZurueck), krise: istKrise });
    const kurz = (t, o) => DB.tagAlsDatum(t).toLocaleDateString("de-DE", o || { day: "numeric", month: "short" });
    $("#wocheName").textContent = wochenZurueck ? kurz(w.von) + " – " + kurz(w.bis) : "Letzte 7 Tage";
    const erster = W.ersterTag(z);
    $("#wocheZurueck").disabled = !erster || erster >= w.von;
    $("#wocheVor").disabled = !wochenZurueck;
    const name = (profile.name || "").trim();
    const teile = [];
    if (w.momente.length || w.kleineMomente.length) {
      teile.push(`<h3>${symbol("untergang")}Schöne Momente</h3>`
        + (w.momente.length ? `<ul class="woche-momente">${w.momente.map((m) => `<li><q>${escapeHtml(m.text)}</q><span class="muted">${escapeHtml(kurz(m.tag, { weekday: "long" }))} · ${escapeHtml(m.quelle)}</span><button class="ghost klein" data-action="momentAusblenden" data-id="${escapeHtml(m.id)}" aria-label="„${escapeHtml(m.text.slice(0, 60))}“ hier nicht zeigen">Nicht zeigen</button></li>`).join("")}</ul>` : "")
        + (w.kleineMomente.length ? `<ul class="woche-marken">${w.kleineMomente.map((t) => `<li>${escapeHtml(t)}</li>`).join("")}</ul>` : ""));
    }
    if (w.ausgeblendet) teile.push('<p class="m0"><button class="ghost klein" data-action="momenteEinblenden">Ausgeblendete Momente wieder zeigen</button></p>');
    if (w.fuerDich.length || w.schritte.length) {
      teile.push(`<h3>${symbol("blatt")}Das hast du für dich getan</h3>`
        + (w.schritte.length ? `<ul class="woche-marken gruen">${w.schritte.map((t) => `<li>${escapeHtml(t)}</li>`).join("")}</ul>` : "")
        + (w.fuerDich.length ? `<ul class="woche-saetze">${w.fuerDich.map((t) => `<li>${escapeHtml(t)}</li>`).join("")}</ul>` : ""));
    }
    if (!w.leer) {
      teile.push(`<h3>${symbol("sonne")}Deine Tage</h3><ul class="mood-week" aria-label="Diese sieben Tage im Überblick">${w.tage.map((t) => `<li class="${t.mood ? "hat-wert" : ""}"><span>${escapeHtml(kurz(t.tag, { weekday: "short" }))}</span>${t.mood ? symbol(MOOD_SYMBOL[t.mood] || "wolkig") : '<i aria-hidden="true"></i>'}<b>${t.mood ? escapeHtml(t.mood) : '<span class="visually-hidden">ohne Angabe</span>'}</b>${t.moment ? '<em aria-hidden="true"></em><span class="visually-hidden">mit schönem Moment</span>' : ""}</li>`).join("")}</ul>`);
    }
    teile.push(`<div class="woche-abschluss ton-${w.ton}">${name ? `<b>Für dich, ${escapeHtml(name)}</b>` : "<b>Für dich</b>"}<p>${escapeHtml(w.botschaft)}</p>${w.hilfe ? '<button class="ghost" data-action="showPage" data-page="help">Menschen, die zuhören</button>' : ""}</div>`);
    $("#weeklySummary").innerHTML = teile.join("");
  }
  function wocheBlaettern(n) { wochenZurueck = Math.max(0, wochenZurueck + n); renderWoche(); }
  function momentAusblenden(id) {
    ausgeblendet = [...ausgeblendet, id]; DB.schreiben("ausgeblendet", ausgeblendet); renderWoche();
    $("#weeklyPanel").focus({ preventScroll: true });
    meldung("Dieser Satz erscheint hier nicht mehr. Dein Eintrag bleibt unverändert.");
  }
  function momenteEinblenden() { ausgeblendet = []; DB.schreiben("ausgeblendet", ausgeblendet); renderWoche(); $("#weeklyPanel").focus({ preventScroll: true }); }

  function renderProgress() {
    const befinden = moods.slice().sort((a, b) => b.day.localeCompare(a.day)).map((m) => `<div class="entry">${escapeHtml(DB.tagAnzeigen(m.day))} – ${escapeHtml(m.mood)}</div>`);
    $("#moodHistory").innerHTML = befinden.length
      ? befinden.slice(0, 7).join("") + (befinden.length > 7 ? `<details><summary>Frühere Tage (${befinden.length - 7})</summary>${befinden.slice(7).join("")}</details>` : "")
      : "Noch keine Rückmeldungen gespeichert.";
    renderWoche();
    const dieseWoche = DB.woche();
    const sortiert = weeklyNotes.slice().sort((a, b) => b.week.localeCompare(a.week));
    const notizHtml = (n) => `<div class="entry"><b>${n.week === dieseWoche ? "Diese Woche" : "Woche"} · ${escapeHtml(wocheAnzeigen(n.week))}</b><p class="text-pre">${escapeHtml(n.text)}</p>`
      + `<div class="row mt8">${n.week === dieseWoche ? `<button class="ghost" data-action="editWeeklyNote">Bearbeiten</button>` : ""}<button class="ghost" data-action="deleteWeeklyNote" data-id="${escapeHtml(n.id)}">Löschen</button></div></div>`;
    const aktuell = sortiert.filter((n) => n.week === dieseWoche), frueher = sortiert.filter((n) => n.week !== dieseWoche);
    $("#weeklySaved").innerHTML = aktuell.map(notizHtml).join("")
      + (frueher.length ? `<details class="mt12"><summary>Frühere Wochen-Gedanken (${frueher.length})</summary>${frueher.map(notizHtml).join("")}</details>` : "");
    $("#weeklySaveBtn").textContent = aktuell.length ? "Wochen-Gedanken aktualisieren" : "Wochen-Gedanken speichern";
    const rueckblicke = reflections.slice().sort((a, b) => (b.day + (b.created || "")).localeCompare(a.day + (a.created || ""))).map((r) => `<div class="entry"><b>${escapeHtml(DB.tagAnzeigen(r.day))}${uhrzeit(r)}</b>${r.good ? `<p><b>Ein guter Moment:</b> ${escapeHtml(r.good)}</p>` : ""}${r.hard ? `<p><b>Schwierig war:</b> ${escapeHtml(r.hard)}</p>` : ""}${r.need ? `<p><b>Gutgetan hätte:</b> ${escapeHtml(r.need)}</p>` : ""}<button class="ghost" data-action="deleteReflection" data-id="${escapeHtml(r.id)}">Rückblick löschen</button></div>`);
    $("#reflectionHistory").innerHTML = rueckblicke.length
      ? rueckblicke.slice(0, 5).join("") + (rueckblicke.length > 5 ? `<details class="mt12"><summary>Frühere Rückblicke (${rueckblicke.length - 5})</summary>${rueckblicke.slice(5).join("")}</details>` : "")
      : "Noch keine Rückblicke gespeichert.";
    gartenZeigen();
  }
  function gartenZeigen() { if (root.LifeGarten && root.LIFE) root.LifeGarten.zeigen(root.LIFE.zustand()); }
  function uhrzeit(r) {
    if (!r.created || reflections.filter((x) => x.day === r.day).length < 2) return "";
    const d = new Date(r.created);
    return isNaN(d) ? "" : " · " + d.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" }) + " Uhr";
  }
  async function saveWeeklyNote() {
    const text = $("#weeklyNote").value.trim();
    if (!text) { $("#weeklyStatus").textContent = "Schreib einen Gedanken hinein, wenn du möchtest."; return; }
    const woche = DB.woche(), vorhanden = weeklyNotes.find((n) => n.week === woche);
    if (!vorhanden && !wocheBearbeiten && !lizenzErlaubt("wochenGedanke")) return; // Bearbeiten bleibt frei
    if (vorhanden) {
      if (vorhanden.text === text) { $("#weeklyStatus").textContent = "Dein Gedanke ist bereits so gespeichert."; return; }
      if (!wocheBearbeiten && !(await root.LifeDialog.bestaetigen("Für diese Woche hast du schon einen Gedanken gespeichert. Möchtest du ihn durch den neuen Text ersetzen?", { ok: "Ersetzen", gefahr: false }))) return;
    }
    const vorher = weeklyNotes, jetzt = new Date().toISOString();
    weeklyNotes = vorhanden ? weeklyNotes.map((n) => (n.id === vorhanden.id ? { ...n, text, updated: jetzt } : n)) : [...weeklyNotes, { id: DB.neueId(), week: woche, created: jetzt, text }];
    if (!(await sicherSchreiben("weeklyNotes", weeklyNotes))) {
      weeklyNotes = vorher; DB.schreiben("weeklyNotes", weeklyNotes);
      $("#weeklyStatus").textContent = NICHT_GESPEICHERT;
      root.LifeSicherheitUI.eintrag(text, $("#weeklyPanel"), false);
      return;
    }
    wocheBearbeiten = false;
    $("#weeklyNote").value = ""; $("#weeklyStatus").textContent = "Dein Gedanke ist gespeichert.";
    entwurfSichern();
    renderProgress();
    root.LifeSicherheitUI.eintrag(text, $("#weeklyPanel"));
  }
  let wocheBearbeiten = false;
  function editWeeklyNote() {
    const n = weeklyNotes.find((x) => x.week === DB.woche());
    if (!n) return;
    wocheBearbeiten = true;
    const feld = $("#weeklyNote");
    feld.value = n.text; feld.focus();
    $("#weeklyStatus").textContent = "Du bearbeitest den Gedanken dieser Woche.";
  }
  async function deleteWeeklyNote(id) {
    if (!(await fragen("Diesen Wochen-Gedanken wirklich löschen?"))) return;
    weeklyNotes = weeklyNotes.filter((n) => n.id !== id);
    DB.schreiben("weeklyNotes", weeklyNotes); renderProgress();
  }
  async function saveReflection() {
    const good = $("#reflectionGood").value.trim(), hard = $("#reflectionHard").value.trim(), need = $("#reflectionNeed").value.trim();
    if (!good && !hard && !need) { $("#reflectionStatus").textContent = "Wenn du möchtest, schreib einen Gedanken auf. Alles darf auch leer bleiben."; return; }
    if (speichertGerade || !lizenzErlaubt("rueckblickNeu")) return;
    const heute = DB.tag();
    // Mehrere Rückblicke pro Tag sind möglich – nichts wird überschrieben
    const neu = { id: DB.neueId(), day: heute, created: new Date().toISOString(), good, hard, need };
    speichertGerade = true;
    reflections.push(neu);
    const ok = await sicherSchreiben("reflections", reflections);
    speichertGerade = false;
    if (!ok) {
      reflections = reflections.filter((r) => r.id !== neu.id); DB.schreiben("reflections", reflections);
      $("#reflectionStatus").textContent = NICHT_GESPEICHERT;
      root.LifeSicherheitUI.eintrag([good, hard, need].join(" | "), $("#reflectionPanel"), false);
      return;
    }
    $("#reflectionGood").value = ""; $("#reflectionHard").value = ""; $("#reflectionNeed").value = "";
    entwurfSichern();
    $("#reflectionStatus").textContent = "Dein Rückblick ist gespeichert. Danke, dass du dir diesen Moment genommen hast.";
    root.LifeSicherheitUI.eintrag([good, hard, need].join(" | "), $("#reflectionPanel"));
    gewachsen([good, hard, need].join(" | "));
  }
  async function deleteReflection(id) {
    if (!(await fragen("Diesen Tagesrückblick wirklich löschen?"))) return;
    reflections = reflections.filter((r) => r.id !== id); DB.schreiben("reflections", reflections); renderProgress();
  }

  /* ================= Bedienung: ein zentraler Verteiler statt onclick ================= */
  const AKTIONEN = {
    showPage: (b) => showPage(b.dataset.page, true), zeigeBereich,
    toggleFavoriteQuote, copyDailyQuote,
    removeFavoriteQuote: (b) => removeFavoriteQuote(Number(b.dataset.index)),
    saveReflection, saveProfile, exportProfile, deleteProfile,
    saveEntry, deleteEntry: (b) => deleteEntry(b.dataset.id),
    editEntry: (b) => editEntry(b.dataset.id), saveEntryEdit: (b) => saveEntryEdit(b.dataset.id), cancelEntryEdit,
    restoreStartTasks, setBreathType: (b) => setBreathType(b.dataset.type), senseNext, senseStop, editWeeklyNote,
    sendChat, quick: (b) => quick(b.dataset.text),
    setConversationMode: (b) => setConversationMode(b.dataset.mode),
    clearChat, startSituation,
    addTask, removeTask: (b) => removeTask(b.dataset.id), schrittZurueck, einladungNehmen,
    einladungAndere: () => { einladungNr++; einladungZeigen(); },
    momentTippen: (b) => momentTippen(b.dataset.art), momentAusblenden: (b) => momentAusblenden(b.dataset.id), momenteEinblenden,
    wocheZurueck: () => wocheBlaettern(1), wocheVor: () => wocheBlaettern(-1),
    speichernNachholen, toggleBreath, saveWeeklyNote, deleteWeeklyNote: (b) => deleteWeeklyNote(b.dataset.id),
    deleteReflection: (b) => deleteReflection(b.dataset.id)
  };
  document.addEventListener("click", (e) => {
    const nav = e.target.closest(".nav button[data-page], .bottom-nav button[data-page]");
    if (nav) { showPage(nav.dataset.page, true); return; }
    if (e.target.closest("#mehrBtn")) { menueUmschalten(); return; }
    if (menueOffen() && !e.target.closest("#hauptNav")) menueSchliessen(false);
    const mood = e.target.closest(".mood[data-mood]");
    if (mood) { setMood(mood.dataset.mood); return; }
    const fab = e.target.closest("#helpFab");
    if (fab) { e.preventDefault(); showPage("help", true); return; }
    const b = e.target.closest("[data-action]");
    if (!b || !AKTIONEN[b.dataset.action]) return;
    e.preventDefault();
    AKTIONEN[b.dataset.action](b);
  });
  document.addEventListener("change", (e) => {
    const c = e.target.closest('[data-change="toggleTask"]');
    if (c) toggleTask(c.dataset.id, c.checked);
  });
  function enterSendet(id, fn) {
    $(id).addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); fn(); } });
  }

  // „Mehr“-Menü mit Escape schließen
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && menueOffen()) { e.preventDefault(); menueSchliessen(true); } });

  /* ================= Tageswechsel (App bleibt über Mitternacht offen) ================= */
  let letzterTag = DB.tag();
  function tagesWechselPruefen() {
    const zurueckgesetzt = schritteTagPruefen();
    if (letzterTag === DB.tag()) { if (zurueckgesetzt) renderTasks(); return; }
    letzterTag = DB.tag();
    renderTasks(); einladungNr = 0; einladungZeigen();
    renderDailyQuote(); renderMomente(); $("#momenteStatus").textContent = "";
    const heute = befindenHeute();
    befindenMarkieren(heute);
    if (!heute) { $("#moodStatus").textContent = ""; root.LifeSicherheitUI.befinden(""); }
    document.dispatchEvent(new CustomEvent("life:befinden"));
  }

  /* ================= Änderungen aus anderen Fenstern oder nach einer Wiederherstellung übernehmen ================= */
  const NACHLADEN = {
    favoriteQuotes: () => { favoriteQuotes = DB.lesen("favoriteQuotes", []); renderFavoriteQuotes(); updateFavoriteButton(); },
    profile: () => { profile = Object.assign(leeresProfil(), DB.lesen("profile", {})); if (!document.activeElement || !document.activeElement.closest("#profile")) loadProfile(); },
    moods: () => { moods = DB.lesen("moods", []); befindenMarkieren(befindenHeute()); document.dispatchEvent(new CustomEvent("life:befinden")); },
    entries: () => { entries = DB.lesen("entries", []); if (!bearbeitet) renderEntries(); },
    tasks: () => { tasks = DB.lesen("tasks", null) || tasks; renderTasks(); },
    schritteErledigt: () => { schritteErledigt = DB.lesen("schritteErledigt", []); },
    momente: () => { momente = DB.lesen("momente", []); renderMomente(); },
    ausgeblendet: () => { ausgeblendet = DB.lesen("ausgeblendet", []); },
    reflections: () => { reflections = DB.lesen("reflections", []); },
    weeklyNotes: () => { weeklyNotes = DB.lesen("weeklyNotes", []); }
  };
  document.addEventListener("life:daten", (e) => {
    e.detail.forEach((k) => { if (NACHLADEN[k]) NACHLADEN[k](); });
    if (!$("#progress").classList.contains("hidden")) renderProgress();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { if (breathing) atemStoppen(false); if (entwurfZeit) entwurfSichern(); return; }
    DB.abgleichen().then(tagesWechselPruefen);
  });

  /* ================= Start ================= */
  function start() {
    verlaufEinrichten();
    schritteTagPruefen();
    setBreathType("ruhig");
    enterSendet("#chatInput", sendChat);
    enterSendet("#newTask", addTask);
    $("#diarySearch").addEventListener("input", renderEntries);
    const heute = moods.find((x) => x.day === DB.tag());
    if (heute) { befindenMarkieren(heute.mood); $("#moodStatus").textContent = "Du hast „" + heute.mood + "“ für heute festgehalten."; root.LifeSicherheitUI.befinden(heute.mood); }
    renderTasks(); renderMomente(); einladungZeigen(); entwuerfeEinrichten();
    $("#breathDauer").addEventListener("change", () => { if (breathing) { atemStoppen(false); toggleBreath(); } });
    fillSituationSelect();
    root.LifeSicherheitUI.hilfeSeite();
    $("#companionLimits").textContent = root.LIFE_SICHERHEIT.grenzen;
    renderDailyQuote();
    $("#chat .bubble.bot").textContent = gespraech.ankommen(root.LifeSzene ? root.LifeSzene.tagesabschnitt(new Date().getHours()) : "tag");
  }

  // Für sicherheit-ui.js und für automatische Tests
  root.addBubble = addBubble;
  root.showPage = showPage;
  root.LIFE = { uebernahme: UEBERNAHME, replyFor, detectCategory, gespraech, currentQuote, renderProgress, setMood, start, tagesWechselPruefen, entwurfSichern,
    zustand: () => ({ profile, entries, moods, reflections, tasks, favoriteQuotes, weeklyNotes, momente, schritteErledigt, ausgeblendet, breathing }) };

  start();
};
