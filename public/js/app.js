/* LIFE – Dein Begleiter · App-Logik (Kaul Digital)
 *
 * Phase 2: Aus dem Prototyp 1.0 übernommen und aufgeräumt.
 * Phase 4: Tagebuch bearbeiten, mehrere Tagesrückblicke, Wochen-Gedanke pro Kalenderwoche,
 *          kleine Schritte beginnen täglich neu, Atem- und Sinnesübungen, Befinden im Wochenrückblick.
 * Phase 5: Antworten des Begleiters kommen aus begleiter.js / begleiter-texte.js.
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
  const fragen = (text) => root.LifeDialog.bestaetigen(text);
  const meldung = (text) => root.LifeDialog.meldung(text);

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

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
  function showPage(id, fokus) {
    if (!document.getElementById(id)) return;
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
    if (id === "steps") renderTasks();
    if (id === "progress") renderProgress();
    root.scrollTo({ top: 0, behavior: wenigBewegung() ? "auto" : "smooth" });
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
  function tagDesJahres(d) {
    // Kalendertage über UTC zählen, damit die Zeitumstellung nichts verschiebt
    return Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(d.getFullYear(), 0, 0)) / 86400000);
  }
  function currentQuote() { return I.gedanken[(tagDesJahres(new Date()) - 1) % I.gedanken.length]; }
  function renderFavoriteQuotes() {
    $("#favoriteCount").textContent = favoriteQuotes.length + " gespeichert";
    $("#favoriteQuotes").innerHTML = favoriteQuotes.length
      ? favoriteQuotes.map((q, i) => `<div class="entry"><div>${escapeHtml(q)}</div><div class="mt8"><button class="ghost" data-action="removeFavoriteQuote" data-index="${i}">Entfernen</button></div></div>`).join("")
      : '<p class="muted">Noch keine Lieblingsgedanken gespeichert.</p>';
  }
  function updateFavoriteButton() {
    const saved = favoriteQuotes.includes(currentQuote()), btn = $("#saveQuoteBtn");
    btn.textContent = saved ? "♥ Gespeichert" : "♡ Diesen Gedanken merken";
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
    if (DB.schreiben("profile", profile)) $("#profileStatus").textContent = "Gespeichert – nur in diesem Browser.";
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
  function setMood(m) {
    const heute = DB.tag();
    moods = moods.filter((x) => x.day !== heute);
    moods.push({ day: heute, mood: m });
    DB.schreiben("moods", moods);
    $("#moodStatus").textContent = "Danke. Du hast „" + m + "“ für heute festgehalten.";
    $$(".mood").forEach((b) => { const sel = b.dataset.mood === m; b.classList.toggle("selected", sel); b.setAttribute("aria-pressed", String(sel)); });
    root.LifeSicherheitUI.befinden(m);
  }

  /* ================= Tagebuch ================= */
  let entries = DB.lesen("entries", []);
  function saveEntry() {
    const v = $("#diaryText").value.trim();
    if (!v) return;
    if (!lizenzErlaubt("tagebuchNeu")) return; // Text bleibt im Feld stehen
    entries.unshift({ id: DB.neueId(), created: new Date().toISOString(), text: v });
    DB.schreiben("entries", entries);
    $("#diaryText").value = "";
    renderEntries();
    root.LifeSicherheitUI.eintrag(v, $("#diaryPanel"));
    $("#schreibImpuls").classList.add("hidden");
    gewachsen(v);
  }
  let bearbeitet = null; // {id, text} – Eintrag, der gerade bearbeitet wird (Entwurf bleibt beim Seitenwechsel erhalten)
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
    if (feld) feld.addEventListener("input", () => { if (bearbeitet) bearbeitet.text = feld.value; });
  }
  function editEntry(id) {
    const e = entries.find((x) => x.id === id);
    if (!e) return;
    bearbeitet = { id, text: e.text };
    renderEntries();
    const feld = $("#editEntryText");
    if (feld) { feld.focus(); feld.setSelectionRange(feld.value.length, feld.value.length); }
  }
  function cancelEntryEdit() {
    const id = bearbeitet && bearbeitet.id;
    bearbeitet = null; renderEntries();
    const knopf = id && $(`[data-action="editEntry"][data-id="${CSS.escape(id)}"]`);
    if (knopf) knopf.focus();
  }
  function saveEntryEdit(id) {
    const e = entries.find((x) => x.id === id), v = ($("#editEntryText") || {}).value;
    if (!e || v === undefined) return;
    const text = v.trim();
    if (!text) { meldung("Ein leerer Eintrag kann nicht gespeichert werden. Wenn du ihn entfernen möchtest, nutze „Löschen“."); return; }
    if (text !== e.text) { e.text = text; e.updated = new Date().toISOString(); DB.schreiben("entries", entries); }
    bearbeitet = null; renderEntries();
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
  /** Die Haken gelten nur für einen Tag. An einem neuen Tag beginnen alle Schritte wieder offen. */
  function schritteTagPruefen() {
    const heute = DB.tag();
    if (DB.lesen("tasksTag", null) === heute) return false;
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
    if (!tasks.length) { $("#taskList").innerHTML = '<p class="muted">Gerade steht hier nichts. Du kannst eine eigene kleine Aufgabe hinzufügen – oder einfach nichts tun.</p>'; return; }
    $("#taskList").innerHTML = tasks.map((t) => `<label class="task"><input type="checkbox" ${t.done ? "checked" : ""} data-change="toggleTask" data-id="${escapeHtml(t.id)}"><span class="${t.done ? "done" : ""}">${escapeHtml(t.text)}</span><button class="ghost task-remove" data-action="removeTask" data-id="${escapeHtml(t.id)}" aria-label="Aufgabe „${escapeHtml(t.text)}“ löschen">×</button></label>`).join("");
  }
  function toggleTask(id, v) {
    const t = tasks.find((x) => x.id === id); if (!t) return;
    schritteTagPruefen();
    t.done = v; DB.schreiben("tasks", tasks); DB.schreiben("tasksTag", DB.tag()); renderTasks();
  }
  function removeTask(id) { tasks = tasks.filter((x) => x.id !== id); DB.schreiben("tasks", tasks); renderTasks(); }
  function addTask() {
    const v = $("#newTask").value.trim();
    if (!v) return;
    tasks.push({ id: DB.neueId(), text: v, done: false }); DB.schreiben("tasks", tasks); $("#newTask").value = ""; renderTasks();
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
    lang: { ein: 4, aus: 6, name: "Länger ausatmen" }
  };
  const ATEM_DAUER_MS = 2 * 60 * 1000; // endet von selbst nach etwa zwei Minuten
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
    breathing = true; atemEnde = Date.now() + ATEM_DAUER_MS;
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
  const MOOD_REIHENFOLGE = ["Guter Tag", "Durchwachsen", "Schwer", "Sehr schwer"];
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
  function renderProgress() {
    const befinden = moods.slice().sort((a, b) => b.day.localeCompare(a.day)).map((m) => `<div class="entry">${escapeHtml(DB.tagAnzeigen(m.day))} – ${escapeHtml(m.mood)}</div>`);
    $("#moodHistory").innerHTML = befinden.length
      ? befinden.slice(0, 7).join("") + (befinden.length > 7 ? `<details><summary>Frühere Tage (${befinden.length - 7})</summary>${befinden.slice(7).join("")}</details>` : "")
      : "Noch keine Rückmeldungen gespeichert.";
    $("#entryCount").textContent = entries.length + " Einträge";
    const ab = DB.tageZurueck(6), heute = DB.tag();
    const imZeitraum = (t) => t >= ab && t <= heute;
    const recentMoods = moods.filter((m) => imZeitraum(m.day));
    const recentRefs = reflections.filter((r) => imZeitraum(r.day));
    let summary = "";
    summary += `<div class="week-line"><b>${recentMoods.length}</b> Tagesrückmeldungen in den letzten sieben Tagen</div>`;
    if (recentMoods.length) {
      const tage = [];
      for (let i = 6; i >= 0; i--) {
        const t = DB.tageZurueck(i), m = moods.find((x) => x.day === t);
        const name = DB.tagAlsDatum(t).toLocaleDateString("de-DE", { weekday: "short" });
        tage.push(`<li><span>${escapeHtml(name)}</span><b>${m ? escapeHtml(m.mood) : "–"}</b></li>`);
      }
      const haeufig = MOOD_REIHENFOLGE.map((name) => [name, recentMoods.filter((x) => x.mood === name).length]).filter(([, n]) => n);
      summary += `<div class="week-line"><b>So hast du deine Tage selbst eingeschätzt:</b><ul class="mood-week" aria-label="Tagesbefinden der letzten sieben Tage">${tage.join("")}</ul>`
        + `<span class="muted">${haeufig.map(([name, n]) => `${escapeHtml(name)}: ${n}×`).join(" · ")}</span></div>`;
    }
    summary += `<div class="week-line"><b>${recentRefs.length}</b> kleine Tagesrückblicke festgehalten</div>`;
    const highlights = recentRefs.filter((r) => r.good).map((r) => r.good);
    if (highlights.length) summary += `<div class="week-line"><b>Gute Momente, die du festgehalten hast:</b><ul>${highlights.map((x) => `<li>${escapeHtml(x)}</li>`).join("")}</ul></div>`;
    else summary += '<div class="week-line">Vielleicht gab es einen kleinen guten Moment, den du gar nicht aufgeschrieben hast. Du musst ihn nicht suchen.</div>';
    const hard = recentRefs.filter((r) => r.hard).length;
    if (hard) summary += `<div class="week-line">Du hast ${hard} schwierige ${hard === 1 ? "Situation" : "Situationen"} notiert. Danke, dass du ihnen Raum gegeben hast.</div>`;
    summary += '<div class="week-line">Diese Zahlen sagen nichts darüber aus, wie gut oder schlecht deine Woche war. Sie zeigen nur, was du festgehalten hast.</div>';
    $("#weeklySummary").innerHTML = summary;
    const dieseWoche = DB.woche();
    const sortiert = weeklyNotes.slice().sort((a, b) => b.week.localeCompare(a.week));
    const notizHtml = (n) => `<div class="entry"><b>${n.week === dieseWoche ? "Diese Woche" : "Woche"} · ${escapeHtml(wocheAnzeigen(n.week))}</b><p class="text-pre">${escapeHtml(n.text)}</p>`
      + `<div class="row mt8">${n.week === dieseWoche ? `<button class="ghost" data-action="editWeeklyNote">Bearbeiten</button>` : ""}<button class="ghost" data-action="deleteWeeklyNote" data-id="${escapeHtml(n.id)}">Löschen</button></div></div>`;
    const aktuell = sortiert.filter((n) => n.week === dieseWoche), frueher = sortiert.filter((n) => n.week !== dieseWoche);
    $("#weeklySaved").innerHTML = aktuell.map(notizHtml).join("")
      + (frueher.length ? `<details class="mt12"><summary>Frühere Wochen-Gedanken (${frueher.length})</summary>${frueher.map(notizHtml).join("")}</details>` : "");
    $("#weeklySaveBtn").textContent = aktuell.length ? "Wochen-Gedanken aktualisieren" : "Wochen-Gedanken speichern";
    $("#reflectionHistory").innerHTML = reflections.length
      ? reflections.slice().sort((a, b) => (b.day + (b.created || "")).localeCompare(a.day + (a.created || ""))).map((r) => `<div class="entry"><b>${escapeHtml(DB.tagAnzeigen(r.day))}${uhrzeit(r)}</b>${r.good ? `<p><b>Ein guter Moment:</b> ${escapeHtml(r.good)}</p>` : ""}${r.hard ? `<p><b>Schwierig war:</b> ${escapeHtml(r.hard)}</p>` : ""}${r.need ? `<p><b>Gutgetan hätte:</b> ${escapeHtml(r.need)}</p>` : ""}<button class="ghost" data-action="deleteReflection" data-id="${escapeHtml(r.id)}">Rückblick löschen</button></div>`).join("")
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
      vorhanden.text = text; vorhanden.updated = new Date().toISOString();
    } else {
      weeklyNotes.push({ id: DB.neueId(), week: woche, created: new Date().toISOString(), text });
    }
    if (!DB.schreiben("weeklyNotes", weeklyNotes)) return;
    wocheBearbeiten = false;
    $("#weeklyNote").value = ""; $("#weeklyStatus").textContent = "Dein Gedanke ist gespeichert.";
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
  function saveReflection() {
    const good = $("#reflectionGood").value.trim(), hard = $("#reflectionHard").value.trim(), need = $("#reflectionNeed").value.trim();
    if (!good && !hard && !need) { $("#reflectionStatus").textContent = "Wenn du möchtest, schreib einen Gedanken auf. Alles darf auch leer bleiben."; return; }
    if (!lizenzErlaubt("rueckblickNeu")) return;
    const heute = DB.tag();
    // Mehrere Rückblicke pro Tag sind möglich – nichts wird überschrieben
    reflections.push({ id: DB.neueId(), day: heute, created: new Date().toISOString(), good, hard, need });
    if (!DB.schreiben("reflections", reflections)) return;
    $("#reflectionGood").value = ""; $("#reflectionHard").value = ""; $("#reflectionNeed").value = "";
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
    addTask, removeTask: (b) => removeTask(b.dataset.id),
    toggleBreath, saveWeeklyNote, deleteWeeklyNote: (b) => deleteWeeklyNote(b.dataset.id),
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
    renderTasks();
    renderDailyQuote();
    const heute = moods.find((x) => x.day === letzterTag);
    $$(".mood").forEach((b) => { const sel = !!heute && b.dataset.mood === heute.mood; b.classList.toggle("selected", sel); b.setAttribute("aria-pressed", String(sel)); });
    if (!heute) $("#moodStatus").textContent = "";
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { if (breathing) atemStoppen(false); return; }
    tagesWechselPruefen();
  });

  /* ================= Start ================= */
  function start() {
    schritteTagPruefen();
    setBreathType("ruhig");
    enterSendet("#chatInput", sendChat);
    enterSendet("#newTask", addTask);
    $("#diarySearch").addEventListener("input", renderEntries);
    const heute = moods.find((x) => x.day === DB.tag());
    if (heute) setMood(heute.mood);
    renderTasks();
    fillSituationSelect();
    root.LifeSicherheitUI.hilfeSeite();
    $("#companionLimits").textContent = root.LIFE_SICHERHEIT.grenzen;
    renderDailyQuote();
  }

  // Für sicherheit-ui.js und für automatische Tests
  root.addBubble = addBubble;
  root.showPage = showPage;
  root.LIFE = { uebernahme: UEBERNAHME, replyFor, detectCategory, gespraech, currentQuote, renderProgress, setMood, start, tagesWechselPruefen,
    zustand: () => ({ profile, entries, moods, reflections, tasks, favoriteQuotes, weeklyNotes, breathing }) };

  start();
};
