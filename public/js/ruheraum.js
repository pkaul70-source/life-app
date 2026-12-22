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
    { id: "jetzt", reise: "meer", name: "Jetzt", stunde: null, regen: 0, klang: { meer: 0.65 } },
    { id: "morgen", name: "Früher Morgen", stunde: 7, regen: 0, klang: { meer: 0.5, toene: 0.5 } },
    { id: "sommer", name: "Sommertag", stunde: 13, regen: 0, klang: { meer: 0.6, wind: 0.4 } },
    { id: "regen", name: "Regentag", stunde: 16, regen: 1, klang: { regen: 0.75, wind: 0.25 } },
    { id: "abend", name: "Abendfeuer", stunde: 19.75, regen: 0, klang: { feuer: 0.75, meer: 0.35 } },
    { id: "nacht", name: "Sternennacht", stunde: 0.5, regen: 0, klang: { grillen: 0.55, meer: 0.45 } },
    // Ab 2.0: Foto-Orte. Das Bild bewegt sich ganz langsam, dazu passen die vorhandenen Klänge.
    { id: "kueste", name: "An der Küste", foto: "kueste", stunde: 13, regen: 0, klang: { meer: 0.65, wind: 0.2 } },
    { id: "terrasse", name: "Auf der Terrasse", foto: "terrasse", stunde: 7, regen: 0, klang: { meer: 0.35, toene: 0.45 } },
    { id: "innenhof", name: "Im Innenhof", foto: "innenhof", stunde: 13, regen: 0, klang: { wind: 0.4, toene: 0.3 } },
    { id: "dorf", name: "Gasse am Abend", foto: "dorf-am-meer", stunde: 19.75, regen: 0, klang: { grillen: 0.4, meer: 0.35 } }
  ];
  const ATEM = { aus: null, ruhig: [4, 4], lang: [4, 6], weit: [5, 5] };
  // Kleine Gedankenreisen: ein Satz nach dem anderen, ohne Aufgabe. Jeder Satz bleibt gut zehn Sekunden stehen.
  const REISEN = {
    meer: ["Vor dir liegt das Meer. Es braucht nichts von dir.", "Eine Welle kommt. Sie lässt sich Zeit.", "Und zieht sich wieder zurück.", "Vielleicht spürst du den Boden unter dir. Er trägt.", "Weit draußen wird das Wasser ganz ruhig.", "Gedanken dürfen kommen und gehen, wie die Wellen.", "Bleib, solange du magst."],
    kueste: ["Du stehst im Schatten eines alten Olivenbaums.", "Unten glitzert das Wasser.", "Es riecht nach Lavendel und warmem Stein.", "Jemand hat eine Decke auf die Bank gelegt. Sie ist für dich.", "Du musst nirgendwohin.", "Ein leichter Wind geht durch die Blätter.", "Dieser Platz bleibt hier. Du kannst wiederkommen."],
    terrasse: ["Es ist früh. Die Sonne ist gerade erst da.", "Auf dem Tisch steht eine Tasse, noch warm.", "Du legst die Hände darum.", "Über dem Meer liegt ein goldener Streifen.", "Niemand ruft. Nichts eilt.", "Der Tag darf warten, bis du so weit bist.", "Noch einen Augenblick sitzen bleiben."],
    innenhof: ["Hinter der alten Mauer wird es still.", "Über dir hängen Zitronen im Licht.", "Die Steine haben die Wärme des Tages behalten.", "Irgendwo summt eine Biene durch den Lavendel.", "Du setzt dich auf die Bank mit den Kissen.", "Hier fragt niemand, was du heute geschafft hast.", "Es genügt, da zu sein."],
    "dorf-am-meer": ["Die Gasse ist noch warm vom Tag.", "Am Ende leuchtet das Meer.", "Du gehst langsam, Schritt für Schritt.", "Neben dir blüht es über die Mauer.", "Eine Laterne geht an.", "Was heute war, darf hier oben bleiben.", "Der Himmel wird leiser. Du auch, wenn du magst."]
  };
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
  let d = null, szene = null, ort = ORTE[0], leise = 0, atemTimer = 0, atemArt = "aus", wach = null, reiseTimer = 0;
  const offen = () => !!(d && d.open);

  function bauen() {
    const t = {};
    t.bild = el("canvas", { class: "ruhe-bild", "aria-hidden": "true" });
    t.kreis = el("div", { class: "ruhe-atem hidden", "aria-hidden": "true" }, el("i", {}), el("i", {}), el("i", {}), el("span", {}));
    t.foto = el("img", { class: "ruhe-foto hidden", alt: "", decoding: "async" });
    t.reise = el("p", { class: "ruhe-reise hidden", role: "status" });
    t.reiseKnopf = el("button", { type: "button", class: "ruhe-knopf", "aria-pressed": "false", text: "Gedankenreise", onclick: () => reiseUmschalten() });
    t.status = el("p", { class: "visually-hidden", role: "status" });
    t.ton = el("button", { type: "button", class: "ruhe-knopf", "aria-pressed": "false", onclick: () => tonUmschalten() });
    t.orte = ORTE.map((o) => el("button", { type: "button", class: "ruhe-knopf", "aria-pressed": "false", text: o.name, onclick: () => ortWaehlen(o) }));
    t.atem = el("select", { id: "ruheAtem", class: "field klang-zeit" }, [["aus", "Ohne Atemkreis"], ["ruhig", "Ruhig atmen"], ["lang", "Länger ausatmen"], ["weit", "Langsam und weit"]].map(([v, x]) => el("option", { value: v, text: x })));
    t.atem.addEventListener("change", () => atemStarten(t.atem.value));
    const misch = el("div", { class: "klang-mischer" });
    t.leiste = el("div", { class: "ruhe-leiste" },
      el("div", { class: "ruhe-orte", role: "group", "aria-label": "Stimmung" }, t.orte),
      el("div", { class: "ruhe-reihe" }, t.ton, t.reiseKnopf,
        el("div", {}, el("label", { for: "ruheAtem", text: "Atemkreis" }), t.atem),
        el("div", {}, el("label", { for: "ruheZeit", text: "Ton ausblenden nach" }), zeitWahl("ruheZeit"))),
      el("details", { class: "ruhe-misch" }, el("summary", { text: "Klänge selbst mischen" }), misch));
    const kopf = el("div", { class: "ruhe-kopf" },
      el("button", { type: "button", class: "ruhe-knopf", text: "Hilfe", onclick: () => { schliessen(); root.showPage("help", true); } }),
      el("button", { type: "button", class: "ruhe-knopf", id: "ruheZu", text: "Schließen", onclick: schliessen }));
    d = el("dialog", { class: "ruheraum", "aria-label": "Ruheraum" }, t.bild, t.foto, t.kreis, t.reise, t.status, kopf, t.leiste);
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
    const { foto, bild } = d.teile;
    foto.classList.toggle("hidden", !o.foto);
    bild.classList.toggle("hidden", !!o.foto || !szene);
    if (o.foto) {
      if (foto.dataset.bild !== o.foto) {
        foto.dataset.bild = o.foto;
        foto.srcset = "img/" + o.foto + "-700.webp 700w, img/" + o.foto + "-1400.webp 1400w"; foto.sizes = "160vh"; foto.src = "img/" + o.foto + "-1400.webp";
      }
      if (szene) szene.stopp(); // spart Akku, solange das Foto zu sehen ist
    } else if (szene) { szene.stunde(o.stunde, sofort); szene.regen(o.regen, sofort); szene.start(); }
    if (reiseTimer) reiseStarten();
    d.dataset.ort = o.id; // Farbverlauf, falls die Landschaft nicht verfügbar ist
    K().mischen(o.klang);
    if (!sofort) klangMerken();
  }
  function reiseBeenden() {
    clearTimeout(reiseTimer); reiseTimer = 0;
    d.teile.reise.classList.add("hidden"); d.teile.reise.textContent = "";
    d.teile.reiseKnopf.setAttribute("aria-pressed", "false");
  }
  function reiseStarten() {
    clearTimeout(reiseTimer);
    atemStarten("aus"); d.teile.atem.value = "aus"; // nicht zwei Dinge gleichzeitig
    const saetze = REISEN[ort.foto] || REISEN.meer, p = d.teile.reise;
    d.teile.reiseKnopf.setAttribute("aria-pressed", "true");
    p.classList.remove("hidden");
    let i = 0;
    const weiter = () => {
      if (i >= saetze.length) { reiseBeenden(); return; }
      p.classList.remove("da"); void p.offsetWidth; p.classList.add("da");
      p.textContent = saetze[i++];
      reiseTimer = setTimeout(weiter, 11000);
    };
    weiter();
  }
  function reiseUmschalten() { if (reiseTimer) reiseBeenden(); else reiseStarten(); }
  function atemStarten(art) {
    atemArt = ATEM[art] ? art : "aus";
    if (atemArt !== "aus" && reiseTimer) reiseBeenden();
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
  function oeffnen(id) {
    if (offen()) return;
    if (!d) bauen();
    ort = ORTE.find((o) => o.id === id) || ort;
    d.showModal();
    document.body.classList.add("ruheraum-offen");
    const lief = K().zustand();
    ortWaehlen(ort, true);
    if (lief.spielt) K().mischen(lief.mischung); // laufende eigene Mischung nicht überschreiben
    d.teile.atem.value = "aus"; atemStarten("aus");
    d.teile.ton.textContent = (lief.spielt ? "🔊 " : "🔈 ") + tonText(lief);
    bedienungZeigen(); wachBleiben(true);
    d.teile.ton.focus({ preventScroll: true });
  }
  function schliessen() {
    if (!offen()) return;
    clearTimeout(leise); clearTimeout(atemTimer); reiseBeenden();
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
    document.addEventListener("click", (e) => { const b = e.target.closest("[data-ruheraum]"); if (b) { e.preventDefault(); oeffnen(b.dataset.ruheraum); } });
    document.addEventListener("visibilitychange", () => { if (!document.hidden && offen()) wachBleiben(true); });
  }
  root.LifeRuheraum = { start, oeffnen, schliessen, offen, ORTE, REISEN, _teile: () => ({ d, szene, atemArt }) };
})(window);
