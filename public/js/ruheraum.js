/* LIFE – Dein Begleiter · Ruheraum und Klangmischer (Kaul Digital)
 *
 * Der Ruheraum füllt den Bildschirm mit der lebendigen Landschaft (szene.js), auf Wunsch mit Klängen (klang.js)
 * und einem Atemkreis. Er ist – wie alles unter „Ruhe finden“ – immer frei, auch nach der Testphase.
 * Regeln: Ton startet nur auf Knopfdruck. „Hilfe“ und „Schließen“ bleiben immer sichtbar.
 * Der Ruheraum zeigt keine persönlichen Daten. Läuft währenddessen die Zeit der automatischen Sperre ab,
 * wird LIFE beim Schließen sofort gesperrt (siehe datenschutz-ui.js).
 */
(function (root) {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const K = () => root.LifeKlang;
  const ORTE = [
    { id: "jetzt", name: "Jetzt", stunde: null, regen: 0, klang: { meer: 0.65 } },
    { id: "morgen", name: "Früher Morgen", stunde: 7, regen: 0, klang: { meer: 0.5, toene: 0.5 } },
    { id: "sommer", name: "Sommertag", stunde: 13, regen: 0, klang: { meer: 0.6, wind: 0.4 } },
    { id: "regen", name: "Regentag", stunde: 16, regen: 1, klang: { regen: 0.75, wind: 0.25 } },
    { id: "abend", name: "Abendfeuer", stunde: 19.75, regen: 0, klang: { feuer: 0.75, meer: 0.35 } },
    { id: "nacht", name: "Sternennacht", stunde: 0.5, regen: 0, klang: { grillen: 0.55, meer: 0.45 } }
  ];
  const ATEM = { aus: null, ruhig: [4, 4], lang: [4, 6] };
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

  /* ================= Klangmischer (auf der Seite und im Ruheraum gleich) ================= */
  let speichernTimer = 0;
  function klangMerken() {
    clearTimeout(speichernTimer);
    speichernTimer = setTimeout(() => { const z = K().zustand(); root.LifeSpeicher.einstellungSetzen("klang", { mischung: z.mischung, lautstaerke: z.lautstaerke }); }, 600);
  }
  function mischer(ziel, praefix) {
    const felder = {};
    const regler = (id, name, symbol, wert, aendern) => {
      const r = el("input", { type: "range", min: "0", max: "100", step: "5", id: praefix + id, class: "klang-regler" });
      r.value = String(Math.round(wert * 100));
      r.addEventListener("input", () => { aendern(Number(r.value) / 100); klangMerken(); });
      felder[id] = r;
      return el("div", { class: "klang-zeile" }, el("label", { for: praefix + id }, el("span", { "aria-hidden": "true", text: symbol }), " " + name), r);
    };
    const z = K().zustand();
    ziel.append(...K().KLAENGE.map((k) => regler(k.id, k.name, k.symbol, z.mischung[k.id] || 0, (v) => K().regler(k.id, v))),
      regler("gesamt", "Lautstärke", "🔈", z.lautstaerke, (v) => K().gesamt(v)));
    K().beobachten((neu) => {
      for (const [id, r] of Object.entries(felder)) {
        if (document.activeElement === r) continue;
        r.value = String(Math.round((id === "gesamt" ? neu.lautstaerke : neu.mischung[id] || 0) * 100));
      }
    });
  }
  function zeitWahl(id) {
    const w = el("select", { id, class: "field klang-zeit" }, [["0", "Läuft weiter"], ["10", "10 Minuten"], ["20", "20 Minuten"], ["30", "30 Minuten"], ["60", "1 Stunde"]].map(([v, t]) => el("option", { value: v, text: t })));
    w.addEventListener("change", () => K().einschlafen(Number(w.value)));
    K().beobachten((z) => { if (!z.restMinuten && document.activeElement !== w) w.value = "0"; });
    return w;
  }
  const tonText = (z) => (z.spielt ? "Ton ausschalten" : "Ton einschalten");
  async function tonUmschalten(mischung) {
    if (K().zustand().spielt) { K().stoppen(); return; }
    const ok = await K().starten(mischung);
    if (!ok && !K().zustand().spielt) root.LifeDialog.meldung("Dein Browser gibt gerade keinen Ton frei.");
  }

  /* ================= Ruheraum ================= */
  let d = null, szene = null, ort = ORTE[0], leise = 0, atemTimer = 0, atemArt = "aus", wach = null;
  const offen = () => !!(d && d.open);

  function bauen() {
    const t = {};
    t.bild = el("canvas", { class: "ruhe-bild", "aria-hidden": "true" });
    t.kreis = el("div", { class: "ruhe-atem hidden", "aria-hidden": "true" }, el("i", {}), el("i", {}), el("i", {}), el("span", {}));
    t.status = el("p", { class: "visually-hidden", role: "status" });
    t.ton = el("button", { type: "button", class: "ruhe-knopf", "aria-pressed": "false", onclick: () => tonUmschalten() });
    t.orte = ORTE.map((o) => el("button", { type: "button", class: "ruhe-knopf", "aria-pressed": "false", text: o.name, onclick: () => ortWaehlen(o) }));
    t.atem = el("select", { id: "ruheAtem", class: "field klang-zeit" }, [["aus", "Ohne Atemkreis"], ["ruhig", "Ruhig atmen"], ["lang", "Länger ausatmen"]].map(([v, x]) => el("option", { value: v, text: x })));
    t.atem.addEventListener("change", () => atemStarten(t.atem.value));
    const misch = el("div", { class: "klang-mischer" });
    t.leiste = el("div", { class: "ruhe-leiste" },
      el("div", { class: "ruhe-orte", role: "group", "aria-label": "Stimmung" }, t.orte),
      el("div", { class: "ruhe-reihe" }, t.ton,
        el("div", {}, el("label", { for: "ruheAtem", text: "Atemkreis" }), t.atem),
        el("div", {}, el("label", { for: "ruheZeit", text: "Ton ausblenden nach" }), zeitWahl("ruheZeit"))),
      el("details", { class: "ruhe-misch" }, el("summary", { text: "Klänge selbst mischen" }), misch));
    const kopf = el("div", { class: "ruhe-kopf" },
      el("button", { type: "button", class: "ruhe-knopf", text: "♥ Hilfe", onclick: () => { schliessen(); root.showPage("help", true); } }),
      el("button", { type: "button", class: "ruhe-knopf", id: "ruheZu", text: "Schließen", onclick: schliessen }));
    d = el("dialog", { class: "ruheraum", "aria-label": "Ruheraum" }, t.bild, t.kreis, t.status, kopf, t.leiste);
    d.teile = t;
    document.body.appendChild(d);
    if (K().verfuegbar()) mischer(misch, "ruheKlang-");
    K().beobachten((z) => { t.ton.textContent = z.spielt ? "🔊 " + tonText(z) : "🔈 " + tonText(z); t.ton.setAttribute("aria-pressed", String(z.spielt)); if (z.ausgeblendet) wachBleiben(false); }); // nach dem Ausblenden darf der Bildschirm ausgehen
    d.addEventListener("cancel", (e) => { e.preventDefault(); schliessen(); });
    ["pointermove", "pointerdown", "keydown", "focusin"].forEach((a) => d.addEventListener(a, bedienungZeigen, { passive: true }));
    szene = root.LifeSzene.erstellen(t.bild, { horizont: 0.45, stillstand: () => root.LifeErlebnis.ruhig() });
    if (!szene) t.bild.classList.add("hidden");
  }
  /** Bedienleiste nach einigen Sekunden Ruhe ausblenden. Hilfe und Schließen bleiben sichtbar. */
  function bedienungZeigen() {
    d.classList.remove("nur-bild");
    clearTimeout(leise);
    leise = setTimeout(() => {
      if (!offen()) return;
      const a = document.activeElement;
      const tastatur = a && d.teile.leiste.contains(a) && a.matches(":focus-visible");
      if (tastatur || d.querySelector(".ruhe-misch[open]")) { bedienungZeigen(); return; }
      d.classList.add("nur-bild");
    }, 7000);
  }
  async function wachBleiben(an) {
    try {
      if (an && !wach && navigator.wakeLock && !document.hidden) { wach = await navigator.wakeLock.request("screen"); wach.addEventListener("release", () => { wach = null; }); if (!offen()) wachBleiben(false); }
      if (!an && wach) { const w = wach; wach = null; await w.release(); }
    } catch (e) { wach = null; /* nicht erlaubt oder Akku schwach – dann eben nicht */ }
  }
  function ortWaehlen(o, sofort) {
    ort = o;
    d.teile.orte.forEach((b, i) => b.setAttribute("aria-pressed", String(ORTE[i] === o)));
    if (szene) { szene.stunde(o.stunde, sofort); szene.regen(o.regen, sofort); }
    d.dataset.ort = o.id; // Farbverlauf, falls die Landschaft nicht verfügbar ist
    K().mischen(o.klang);
    if (!sofort) klangMerken();
  }
  function atemStarten(art) {
    atemArt = ATEM[art] ? art : "aus";
    clearTimeout(atemTimer);
    const kreis = d.teile.kreis, text = kreis.querySelector("span"), dauer = ATEM[atemArt];
    kreis.classList.toggle("hidden", !dauer); kreis.classList.remove("ein");
    if (!dauer) { d.teile.status.textContent = ""; return; }
    d.teile.status.textContent = `Atemkreis: etwa ${dauer[0]} Sekunden ein, ${dauer[1]} Sekunden aus. Du kannst jederzeit aufhören.`;
    let ein = true;
    const schritt = () => {
      const sek = ein ? dauer[0] : dauer[1];
      kreis.style.setProperty("--atem", sek + "s");
      kreis.classList.toggle("ein", ein);
      text.textContent = ein ? "Einatmen" : "Ausatmen";
      ein = !ein;
      atemTimer = setTimeout(schritt, sek * 1000);
    };
    atemTimer = setTimeout(schritt, 60);
  }
  function oeffnen() {
    if (offen()) return;
    if (!d) bauen();
    d.showModal();
    document.body.classList.add("ruheraum-offen");
    const lief = K().zustand();
    ortWaehlen(ort, true);
    if (lief.spielt) K().mischen(lief.mischung); // laufende eigene Mischung nicht überschreiben
    if (szene) szene.start();
    d.teile.atem.value = "aus"; atemStarten("aus");
    d.teile.ton.textContent = (lief.spielt ? "🔊 " : "🔈 ") + tonText(lief);
    bedienungZeigen(); wachBleiben(true);
    d.teile.ton.focus({ preventScroll: true });
  }
  function schliessen() {
    if (!offen()) return;
    clearTimeout(leise); clearTimeout(atemTimer);
    if (szene) szene.stopp();
    K().stoppen();
    d.close();
    document.body.classList.remove("ruheraum-offen");
    wachBleiben(false);
    document.dispatchEvent(new CustomEvent("life:ruheraum-zu"));
  }

  /* ================= Seite „Ruhe finden“ und kleine Anzeige ================= */
  function start() {
    const panel = $("#klangPanel");
    if (!K().verfuegbar()) { panel.classList.add("hidden"); }
    const gespeichert = root.LifeSpeicher.einstellung("klang");
    if (gespeichert && gespeichert.mischung) { K().mischen(gespeichert.mischung); K().gesamt(typeof gespeichert.lautstaerke === "number" ? gespeichert.lautstaerke : 0.7); }
    mischer($("#klangMischer"), "klang-");
    $("#klangZeitPlatz").append(el("label", { for: "klangZeit", text: "Ausblenden nach" }), zeitWahl("klangZeit"));
    $("#klangBtn").addEventListener("click", () => tonUmschalten());
    $("#klangAus").addEventListener("click", () => { K().stoppen(); const h = $("section.page:not(.hidden) h1"); if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); } });
    K().beobachten((z) => {
      $("#klangBtn").textContent = z.spielt ? "Klänge ausschalten" : "Klänge einschalten";
      $("#klangAnzeige").classList.toggle("hidden", !z.spielt);
      $("#klangAnzeigeText").textContent = z.restMinuten ? "Klänge · noch " + z.restMinuten + " Min." : "Klänge laufen";
    });
    document.addEventListener("click", (e) => { if (e.target.closest("[data-ruheraum]")) { e.preventDefault(); oeffnen(); } });
    document.addEventListener("visibilitychange", () => { if (!document.hidden && offen()) wachBleiben(true); });
  }
  root.LifeRuheraum = { start, oeffnen, schliessen, offen, ORTE, _teile: () => ({ d, szene, atemArt }) };
})(window);
