/* LIFE – Dein Begleiter · Datenschutz-Bedienung und Start (Kaul Digital)
 *
 * - Start: Speicher öffnen, ggf. Sperrbildschirm, danach App starten
 * - Seite „Daten & Schutz“: persönlicher Code, automatische Sperre, Sicherung,
 *   Wiederherstellung, dauerhafter Speicher, „Alle Daten löschen“
 * - Hinweis auf der Startseite, einen Code festzulegen
 */
(function (root) {
  "use strict";
  const S = () => root.LifeSpeicher;
  const D = () => root.LifeDialog;
  const $ = (s) => document.querySelector(s);
  const MIN_CODE = 6;
  let fehlversuche = 0;
  let sperreBis = 0;

  function el(tag, attrs, ...kinder) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (k === "text") e.textContent = v;
      else if (k === "onclick") e.addEventListener("click", v);
      else e.setAttribute(k, v);
    }
    kinder.flat().forEach((k) => k && e.appendChild(typeof k === "string" ? document.createTextNode(k) : k));
    return e;
  }

  function codeHinweis(code) {
    if (/^\d+$/.test(code) && code.length < 8) return "Ein reiner Zahlencode ist leicht zu merken, aber auch leichter zu erraten. Ein längerer Code oder ein kurzer Satz schützt deutlich besser.";
    if (code.length < 10) return "Tipp: Ein kurzer Satz, den nur du kennst, schützt besser als ein kurzes Wort.";
    return "";
  }

  const zahl = (n, eins, mehr) => n + " " + (n === 1 ? eins : mehr);

  /* ================= Datei herunterladen ================= */
  function herunterladen(obj, dateiname) {
    const blob = new Blob([JSON.stringify(obj, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = dateiname;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }
  const heute = () => S().tag();

  /* ================= Sperrbildschirm ================= */
  function sperrbildschirmZeigen() {
    document.body.classList.add("gesperrt");
    $("#lockScreen").classList.remove("hidden");
    if (root.LifeSicherheitUI) root.LifeSicherheitUI.hilfeSeite("lockHelp");
    const f = $("#lockForm"), code = $("#lockCode"), status = $("#lockStatus"), knopf = $("#lockBtn");
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (Date.now() < sperreBis) { status.textContent = "Bitte warte noch " + Math.ceil((sperreBis - Date.now()) / 1000) + " Sekunden."; return; }
      if (!code.value) { status.textContent = "Bitte gib deinen persönlichen Code ein."; code.focus(); return; }
      knopf.disabled = true; status.textContent = "Wird geprüft …";
      let ok = false;
      try { ok = await S().entsperren(code.value); } catch (err) { console.error(err); }
      knopf.disabled = false;
      if (!ok) {
        fehlversuche++;
        code.value = ""; code.focus();
        if (fehlversuche >= 5) { sperreBis = Date.now() + 30000; fehlversuche = 0; status.textContent = "Der Code stimmt nicht. Bitte warte 30 Sekunden, bevor du es erneut versuchst."; }
        else status.textContent = "Der Code stimmt leider nicht. Versuch es noch einmal.";
        return;
      }
      code.value = "";
      $("#lockScreen").classList.add("hidden");
      document.body.classList.remove("gesperrt");
      appStarten();
    });
    $("#lockForgotBtn").addEventListener("click", () => $("#lockForgot").classList.toggle("hidden"));
    $("#lockDeleteBtn").addEventListener("click", allesLoeschen);
    $("#lockHelpBtn").addEventListener("click", () => { $("#lockHelp").classList.toggle("hidden"); });
    code.focus();
  }

  /* ================= Automatische Sperre ================= */
  let letzteAktivitaet = Date.now();
  let verstecktSeit = 0;
  let autoSperreAktiv = false;
  function autoSperreEinrichten() {
    if (autoSperreAktiv || !S().status().verschluesselt) return;
    autoSperreAktiv = true;
    // Gilt nur, solange ein Code festgelegt ist (er kann zwischendurch ausgeschaltet werden)
    const minuten = () => (S().status().verschluesselt ? Number(S().einstellung("autoSperreMin") || 0) : 0);
    const aktiv = () => { letzteAktivitaet = Date.now(); };
    ["pointerdown", "keydown", "wheel", "touchstart"].forEach((t) => document.addEventListener(t, aktiv, { passive: true }));
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) { verstecktSeit = Date.now(); return; }
      if (minuten() && verstecktSeit && Date.now() - verstecktSeit > minuten() * 60000) faellig();
      verstecktSeit = 0; aktiv();
    });
    setInterval(() => { if (minuten() && Date.now() - letzteAktivitaet > minuten() * 60000) faellig(); }, 20000);
    // Im Ruheraum sind keine persönlichen Daten zu sehen: Klänge laufen weiter, gesperrt wird beim Schließen.
    let sperreFaellig = false;
    function faellig() { if (root.LifeRuheraum && root.LifeRuheraum.offen()) { sperreFaellig = true; return; } jetztSperren(); }
    document.addEventListener("life:ruheraum-zu", () => { if (sperreFaellig) jetztSperren(); });
  }
  let sperrFrage = false;
  async function jetztSperren() {
    if (root.LIFE) root.LIFE.entwurfSichern(); // angefangene Texte überstehen die Sperre
    if (!(await S().sperren())) {
      // Speichern ist gestört: nicht stillschweigend etwas verlieren, sondern fragen
      if (sperrFrage) return;
      sperrFrage = true;
      const ja = await root.LifeDialog.bestaetigen("LIFE konnte die letzten Änderungen nicht speichern. Wenn du jetzt sperrst, gehen sie verloren.", { ok: "Trotzdem sperren", abbrechen: "Offen lassen" });
      sperrFrage = false;
      if (!ja) return;
      await S().sperren(true);
    }
    root.location.reload();
  }

  /* ================= Seite „Daten & Schutz“ ================= */
  function seiteAufbauen() {
    const st = S().status();
    const zaehl = S().anzahl();
    // Status
    const status = $("#privStatus");
    status.innerHTML = "";
    const zeile = (titel, wert, gut) => el("div", { class: "priv-line" }, el("span", { text: titel }), el("b", { class: gut ? "ok" : "warn", text: wert }));
    status.append(
      zeile("Speicherort", st.modus === "fluechtig" ? "Nur bis zum Schließen (kein dauerhafter Speicher)" : "Nur auf diesem Gerät, in diesem Browser", st.modus !== "fluechtig"),
      zeile("Schutz durch persönlichen Code", st.verschluesselt ? "Aktiv – deine Daten sind verschlüsselt" : "Nicht aktiv – Daten sind unverschlüsselt", st.verschluesselt),
      zeile("Übertragung an Server", "Keine", true),
      zeile("Gespeichert", `${zahl(zaehl.eintraege, "Tagebucheintrag", "Tagebucheinträge")} · ${zahl(zaehl.rueckblicke, "Rückblick", "Rückblicke")} · ${zaehl.befinden} Tagesbefinden · ${zahl(zaehl.aufgaben, "kleiner Schritt", "kleine Schritte")}`, true));

    // Persönlicher Code
    const cb = $("#codeBereich");
    cb.innerHTML = "";
    if (!st.kryptoVerfuegbar) {
      cb.appendChild(el("p", { class: "notice", text: "Dein Browser stellt in dieser Umgebung keine Verschlüsselung bereit. Öffne LIFE über die installierte App oder die Internetadresse (https), um einen Code festzulegen." }));
    } else if (!st.verschluesselt) {
      cb.append(
        el("p", { text: "Mit einem persönlichen Code werden alle deine Einträge verschlüsselt gespeichert. Ohne den Code kann niemand sie lesen – auch nicht, wer Zugriff auf dein Gerät oder deinen Browser hat." }),
        el("div", { class: "notice" }, el("b", { text: "Wichtig: " }), "Den Code kennt nur du. Er wird nirgends gespeichert und kann nicht zurückgesetzt werden. Wenn du ihn vergisst, sind deine Daten nicht mehr lesbar. Speichere deshalb ab und zu eine Sicherung."),
        el("button", { class: "mt12", "data-priv": "codeFestlegen", text: "Persönlichen Code festlegen" }));
    } else {
      const sel = el("select", { id: "autoSperre", class: "field auto-select", "aria-label": "Automatisch sperren nach" },
        [["5", "5 Minuten"], ["15", "15 Minuten"], ["30", "30 Minuten"], ["60", "1 Stunde"], ["0", "Nie automatisch"]].map(([v, t]) => el("option", { value: v, text: t })));
      sel.value = String(S().einstellung("autoSperreMin") ?? 15);
      sel.addEventListener("change", async () => { await S().einstellungSetzen("autoSperreMin", Number(sel.value)); D().meldung("Gespeichert."); });
      cb.append(
        el("p", { text: "Deine Daten sind verschlüsselt. Beim Öffnen von LIFE fragt die App nach deinem Code." }),
        el("label", { for: "autoSperre" }, el("b", { text: "Automatisch sperren, wenn ich LIFE nicht benutze:" })),
        sel,
        el("div", { class: "row mt12" },
          el("button", { class: "secondary", "data-priv": "jetztSperren", text: "Jetzt sperren" }),
          el("button", { class: "ghost", "data-priv": "codeAendern", text: "Code ändern" }),
          el("button", { class: "ghost", "data-priv": "codeEntfernen", text: "Schutz ausschalten" })));
    }
    // Letzte Sicherung: nur eine freundliche Erinnerung, kein Alarm
    const ls = S().einstellung("letzteSicherung"), ld = ls ? new Date(ls) : null;
    $("#letzteSicherung").textContent = ld && !isNaN(ld)
      ? "Deine letzte Sicherung hast du am " + ld.toLocaleDateString("de-DE", { day: "numeric", month: "long", year: "numeric" }) + " gespeichert." + (Date.now() - ld > 60 * 86400000 ? " Vielleicht ist es Zeit für eine neue." : "")
      : "Auf diesem Gerät wurde noch keine Sicherung gespeichert.";
    // Dauerhafter Speicher
    const ds = $("#dauerhaftStatus");
    if (navigator.storage && navigator.storage.persisted) {
      navigator.storage.persisted().then((ja) => {
        ds.textContent = ja ? "Der Browser hat zugesagt, deine Daten nicht automatisch zu löschen." : "Der Browser darf deine Daten bei Speichermangel löschen. Du kannst ihn bitten, sie dauerhaft zu behalten.";
        $("#dauerhaftBtn").classList.toggle("hidden", ja);
      });
    } else { ds.textContent = "Dein Browser bietet diese Einstellung nicht an. Sichere deine Daten deshalb regelmäßig."; $("#dauerhaftBtn").classList.add("hidden"); }
  }

  /* ================= Aktionen ================= */
  async function codeFestlegen() {
    const code = await D().passwort({ titel: "Persönlichen Code festlegen", text: "Mindestens " + MIN_CODE + " Zeichen. Wähle etwas, das du dir gut merken kannst – es gibt keine Möglichkeit, den Code zurückzusetzen.", wiederholen: true, ok: "Code festlegen", min: MIN_CODE });
    if (!code) return;
    const tipp = codeHinweis(code);
    const ok = await D().bestaetigen((tipp ? tipp + "\n\n" : "") + "Ich habe verstanden: Ohne diesen Code kann ich meine Daten nicht mehr öffnen – auch der Anbieter kann sie nicht wiederherstellen.", { ok: "Verstanden, verschlüsseln", gefahr: false });
    if (!ok) return;
    D().meldung("Deine Daten werden verschlüsselt …");
    try {
      await S().codeFestlegen(code);
      D().meldung("Fertig. Deine Daten sind jetzt mit deinem Code geschützt.");
      $("#schutzHinweis").classList.add("hidden");
      autoSperreEinrichten();
    } catch (e) { console.error(e); D().meldung("Das hat leider nicht geklappt. Deine Daten sind unverändert."); }
    seiteAufbauen();
  }
  async function codeAendern() {
    const alt = await D().passwort({ titel: "Code ändern", text: "Bitte gib zuerst deinen bisherigen Code ein.", ok: "Weiter", min: 1 });
    if (!alt) return;
    const neu = await D().passwort({ titel: "Neuer Code", text: "Mindestens " + MIN_CODE + " Zeichen.", wiederholen: true, ok: "Code ändern", min: MIN_CODE });
    if (!neu) return;
    try {
      const ok = await S().codeAendern(alt, neu);
      D().meldung(ok ? "Dein Code wurde geändert." : "Der bisherige Code stimmt nicht. Es wurde nichts geändert.");
    } catch (e) { console.error(e); D().meldung("Das hat leider nicht geklappt. Dein bisheriger Code gilt weiter."); }
    seiteAufbauen();
  }
  async function codeEntfernen() {
    const ok = await D().bestaetigen("Wenn du den Schutz ausschaltest, werden deine Daten unverschlüsselt auf diesem Gerät gespeichert. Jeder mit Zugriff auf deinen Browser könnte sie lesen.", { ok: "Trotzdem ausschalten" });
    if (!ok) return;
    const alt = await D().passwort({ titel: "Schutz ausschalten", text: "Bitte bestätige mit deinem Code.", ok: "Schutz ausschalten", min: 1 });
    if (!alt) return;
    try {
      const r = await S().codeEntfernen(alt);
      D().meldung(r ? "Der Schutz ist ausgeschaltet." : "Der Code stimmt nicht. Es wurde nichts geändert.");
    } catch (e) { console.error(e); D().meldung("Das hat leider nicht geklappt."); }
    seiteAufbauen();
  }
  async function sicherungVerschluesselt() {
    const pw = await D().passwort({ titel: "Verschlüsselte Sicherung", text: "Lege ein Passwort für die Sicherungsdatei fest (mindestens " + MIN_CODE + " Zeichen). Es kann dein persönlicher Code sein. Ohne dieses Passwort lässt sich die Sicherung nicht öffnen.", wiederholen: true, ok: "Sicherung speichern", min: MIN_CODE });
    if (!pw) return;
    try {
      herunterladen(await S().sicherungVerschluesselt(pw), "life-sicherung-" + heute() + "-verschluesselt.json");
      await S().einstellungSetzen("letzteSicherung", new Date().toISOString());
      seiteAufbauen();
      D().meldung("Die Sicherung wurde gespeichert.");
    } catch (e) { console.error(e); D().meldung("Die Sicherung konnte nicht erstellt werden."); }
  }
  async function sicherungLesbar() {
    const ok = await D().bestaetigen("Die lesbare Sicherung enthält alle deine Einträge im Klartext. Jede Person, die die Datei öffnet, kann sie lesen. Für die Aufbewahrung empfehlen wir die verschlüsselte Sicherung.", { ok: "Lesbar speichern", gefahr: false });
    if (!ok) return;
    herunterladen(S().sicherungLesbar(), "life-sicherung-" + heute() + "-lesbar.json");
    await S().einstellungSetzen("letzteSicherung", new Date().toISOString());
    seiteAufbauen();
    D().meldung("Die Sicherung wurde gespeichert.");
  }
  async function wiederherstellenAusDatei(datei) {
    if (!datei) return;
    let obj;
    try {
      if (datei.size > 50 * 1024 * 1024) throw new Error("Die Datei ist zu groß.");
      obj = JSON.parse(await datei.text());
    } catch (e) { D().meldung("Die Datei konnte nicht gelesen werden. Ist es eine LIFE-Sicherung?"); return; }
    let erkannt;
    try { erkannt = S().sicherungErkennen(obj); } catch (e) { D().meldung(e.message); return; }
    let daten = erkannt.daten;
    if (erkannt.art === "verschluesselt") {
      const pw = await D().passwort({ titel: "Sicherung öffnen", text: "Bitte gib das Passwort dieser Sicherung ein.", ok: "Öffnen", min: 1 });
      if (!pw) return;
      D().meldung("Wird geöffnet …");
      daten = await S().sicherungEntschluesseln(obj, pw);
      if (!daten) { D().meldung("Das Passwort stimmt nicht oder die Datei ist beschädigt."); return; }
    }
    const n = S().anzahl(daten);
    const text = erkannt.art === "profil"
      ? "Diese Datei enthält nur Profileinstellungen. Dein aktuelles Profil wird ersetzt, alle anderen Daten bleiben erhalten."
      : `Die Sicherung enthält ${zahl(n.eintraege, "Tagebucheintrag", "Tagebucheinträge")}, ${zahl(n.rueckblicke, "Rückblick", "Rückblicke")}, ${n.befinden} Tagesbefinden und ${zahl(n.aufgaben, "kleinen Schritt", "kleine Schritte")}. ALLE aktuellen Daten in LIFE werden dadurch ersetzt. Tipp: Speichere vorher eine Sicherung des jetzigen Stands.`;
    if (!(await D().bestaetigen(text, { ok: "Wiederherstellen" }))) return;
    try {
      if (S().status().modus === "fluechtig") {
        // Ohne dauerhaften Speicher würde ein Neuladen alles verlieren: direkt anzeigen und ehrlich sagen, dass es nicht bleibt
        await S().wiederherstellen(daten, erkannt.art !== "profil");
        seiteAufbauen();
        D().meldung("Deine Daten sind geöffnet, bleiben aber nur bis zum Schließen dieses Fensters.");
        return;
      }
      await S().wiederherstellen(daten, erkannt.art !== "profil");
      sessionStorage.setItem("life_meldung", "Deine Daten wurden wiederhergestellt.");
      root.location.reload();
    } catch (e) { console.error(e); D().meldung("Die Wiederherstellung hat nicht geklappt. Deine bisherigen Daten sind unverändert."); }
  }
  async function dauerhaftAnfragen() {
    try {
      const ja = await navigator.storage.persist();
      D().meldung(ja ? "Der Browser behält deine Daten jetzt dauerhaft." : "Der Browser hat abgelehnt. Bei installierten Apps klappt es meistens. Sichere deine Daten regelmäßig.");
    } catch (e) { D().meldung("Das wird von deinem Browser nicht unterstützt."); }
    seiteAufbauen();
  }
  async function allesLoeschen() {
    if (!(await D().bestaetigen("Möchtest du wirklich ALLE Daten von LIFE auf diesem Gerät löschen? Tagebuch, Rückblicke, Tagesbefinden, Profil, kleine Dinge, kleine Schritte, Lieblingsgedanken und dein persönlicher Code werden entfernt.", { ok: "Weiter" }))) return;
    if (!(await D().bestaetigen("Letzte Rückfrage: Das Löschen kann nicht rückgängig gemacht werden. Hast du eine Sicherung, falls du die Daten später doch brauchst?", { ok: "Endgültig löschen" }))) return;
    try {
      await S().allesLoeschen();
      sessionStorage.setItem("life_meldung", "Alle Daten wurden gelöscht.");
    } catch (e) {
      console.error(e);
      sessionStorage.setItem("life_meldung", "Das Löschen hat nicht vollständig geklappt. Bitte lösche die Websitedaten zusätzlich in den Einstellungen deines Browsers.");
    }
    root.location.reload();
  }

  const AKTIONEN = { codeFestlegen, codeAendern, codeEntfernen, jetztSperren, sicherungVerschluesselt, sicherungLesbar, dauerhaftAnfragen, allesLoeschen };
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-priv]");
    if (!b || !AKTIONEN[b.dataset.priv]) return;
    e.preventDefault();
    AKTIONEN[b.dataset.priv]();
  });

  /* ================= Start ================= */
  function appStarten() {
    try {
      root.LifeAppStarten();
      // Landschaft, Klänge und Garten sind Zugabe: Ein Fehler dort darf LIFE nie aufhalten.
      try { root.LifeErlebnis.start(); } catch (e) { console.error("LIFE: Erlebnis-Funktionen", e); }
      if (root.LifeLizenzUI) root.LifeLizenzUI.start().catch((e) => console.error("LIFE: Lizenzprüfung", e));
    } catch (e) {
      console.error("LIFE: Start fehlgeschlagen", e);
      const f = $("#startFehler"); if (f) f.classList.remove("hidden");
    }
    document.body.classList.remove("startet");
    const st = S().status();
    if (st.modus === "fluechtig") $("#fluechtigHinweis").classList.remove("hidden");
    if (!st.verschluesselt && st.kryptoVerfuegbar && !S().einstellung("hinweisAus") && st.modus !== "fluechtig") $("#schutzHinweis").classList.remove("hidden");
    $("#restoreFile").addEventListener("change", (e) => { wiederherstellenAusDatei(e.target.files[0]); e.target.value = ""; });
    $("#schutzSpaeter").addEventListener("click", async () => { $("#schutzHinweis").classList.add("hidden"); await S().einstellungSetzen("hinweisAus", true); });
    // Seite „Daten & Schutz“ bei jedem Öffnen aktualisieren
    document.addEventListener("click", (e) => { if (e.target.closest('[data-page="privacy"]')) setTimeout(seiteAufbauen, 0); });
    seiteAufbauen();
    autoSperreEinrichten();
    const m = sessionStorage.getItem("life_meldung");
    if (m) { sessionStorage.removeItem("life_meldung"); setTimeout(() => D().meldung(m), 300); }
  }

  async function start() {
    let ergebnis;
    try {
      ergebnis = await S().init({ fehlerMelden: (t) => D().meldung(t) });
    } catch (e) {
      console.error("LIFE: Speicher konnte nicht geöffnet werden", e);
      ergebnis = { status: "fehler" };
    }
    if (root.LifeErlebnis) root.LifeErlebnis.darstellung(); // gewählte Darstellung auch im Sperrbildschirm
    if (ergebnis.status === "gesperrt") {
      document.body.classList.remove("startet");
      sperrbildschirmZeigen();
      return;
    }
    if (ergebnis.status === "fehler") $("#startFehler").classList.remove("hidden");
    appStarten();
  }

  root.LifeDatenschutzUI = { seiteAufbauen, jetztSperren };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})(window);
