/* LIFE – Dein Begleiter · Darstellung und kleine Erlebnisse (Kaul Digital)
 *
 * - Nachtmodus (hell / dunkel / wie das Gerät) und Schalter „ruhige Darstellung“ ohne Bewegung
 * - Begrüßung passend zur Tageszeit mit lebendiger Landschaft auf der Startseite
 * - „Ein guter Moment von dir“: zeigt früher selbst notierte gute Momente
 * - Schreibimpulse und Suche im Tagebuch
 * - „Loslassen“: Ein Gedanke löst sich in Blätter auf und wird nirgends gespeichert
 * Alles hier ist Zugabe: Fällt etwas davon aus, läuft LIFE normal weiter (siehe datenschutz-ui.js, appStarten).
 */
(function (root) {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const S = () => root.LifeSpeicher;
  const passt = (frage) => !!(root.matchMedia && root.matchMedia(frage).matches);

  /* ================= Darstellung ================= */
  let kopfSzene = null;
  function ruhig() { return S().einstellung("bewegung") === "aus" || passt("(prefers-reduced-motion: reduce)"); }
  function dunkel() { const t = S().einstellung("thema") || "auto"; return t === "dunkel" || (t === "auto" && passt("(prefers-color-scheme: dark)")); }
  function darstellung() {
    const h = document.documentElement, d = dunkel();
    h.dataset.thema = d ? "dunkel" : "hell";
    h.classList.toggle("ruhig", ruhig());
    const m = $('meta[name="theme-color"]'); if (m) m.setAttribute("content", d ? "#1c1814" : "#f7f1e6");
    if (kopfSzene) kopfSzene.aktualisieren();
  }
  function darstellungEinrichten() {
    const thema = $("#themaWahl"), ruhe = $("#ruhigWahl");
    thema.value = S().einstellung("thema") || "auto";
    ruhe.checked = S().einstellung("bewegung") === "aus";
    thema.addEventListener("change", () => { S().einstellungSetzen("thema", thema.value); darstellung(); });
    ruhe.addEventListener("change", () => { S().einstellungSetzen("bewegung", ruhe.checked ? "aus" : "an"); darstellung(); });
  }

  /* ================= Begrüßung ================= */
  const GRUSS = {
    morgen: ["Guten Morgen", "Der Tag darf langsam beginnen."],
    tag: ["Hallo", "Du musst heute nichts beweisen."],
    abend: ["Guten Abend", "Was heute war, darf jetzt leiser werden."],
    nacht: ["Es ist still geworden", "Die Nacht verlangt nichts von dir. Hier ist es ruhig."]
  };
  // Das große Bild folgt dem Tagesgefühl; solange noch keines gewählt ist, der Tageszeit.
  const BILDER = {
    kueste: "Sonnige mediterrane Küste mit weißem Haus, Olivenbaum und Bougainvillea",
    terrasse: "Mediterrane Terrasse mit Lavendel und einer Tasse Kaffee, über dem Meer steht die Sonne tief",
    innenhof: "Stiller mediterraner Innenhof mit Zitronenbaum, Lavendel und grüner Holztür",
    "dorf-am-meer": "Mediterrane Gasse mit Bougainvillea, die im Abendlicht zum Meer führt"
  };
  const NACH_GEFUEHL = { "Guter Tag": "kueste", "Durchwachsen": "terrasse", "Schwer": "innenhof", "Sehr schwer": "dorf-am-meer" };
  const NACH_ZEIT = { morgen: "terrasse", tag: "kueste", abend: "dorf-am-meer", nacht: "dorf-am-meer" };
  function kopfFoto(abschnitt) {
    const heute = S().tag(), m = root.LIFE ? root.LIFE.zustand().moods.find((x) => x.day === heute) : null;
    const name = (m && NACH_GEFUEHL[m.mood]) || NACH_ZEIT[abschnitt], bild = $("#kopfFoto");
    $(".kopf").classList.toggle("nachts", abschnitt === "nacht");
    if (bild.dataset.bild === name) return;
    bild.dataset.bild = name;
    bild.alt = BILDER[name];
    if (bild.getAttribute("src") === "img/" + name + "-700.webp") return;
    bild.srcset = "img/" + name + "-700.webp 700w, img/" + name + "-1400.webp 1400w";
    bild.src = "img/" + name + "-700.webp";
  }
  function begruessen() {
    const abschnitt = root.LifeSzene.tagesabschnitt(new Date().getHours()), [gruss, text] = GRUSS[abschnitt];
    const name = root.LIFE ? (root.LIFE.zustand().profile.name || "").trim() : "";
    $("#begruessung").textContent = gruss + (name ? ", " + name : "") + ".";
    $("#begruessungText").textContent = text;
    $("#heuteDatum").textContent = new Date().toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long" });
    kopfFoto(abschnitt);
  }

  /* ================= Ein guter Moment von dir ================= */
  let zuletztGezeigt = "";
  function erinnerung(weiter) {
    const heute = S().tag(), alle = root.LIFE.zustand().reflections.filter((r) => r.good && r.day < heute && root.LifeSicherheit.pruefen(r.good).stufe === 0);
    $("#erinnerungPanel").classList.toggle("hidden", !alle.length);
    if (!alle.length) return;
    // Über den Tag bleibt derselbe Moment stehen; „Einen anderen zeigen“ wählt neu.
    let i = [...heute].reduce((s, z) => (s * 31 + z.charCodeAt(0)) % 100003, 7) % alle.length;
    if (weiter || (zuletztGezeigt && alle.some((r) => r.id === zuletztGezeigt))) i = alle.findIndex((r) => r.id === zuletztGezeigt);
    if (weiter) i = alle.length > 1 ? (i + 1 + Math.floor(Math.random() * (alle.length - 1))) % alle.length : 0;
    const r = alle[Math.max(0, i)];
    zuletztGezeigt = r.id;
    $("#erinnerungText").textContent = "„" + r.good + "“";
    $("#erinnerungDatum").textContent = "Das hast du am " + S().tagAlsDatum(r.day).toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) + " aufgeschrieben.";
    $("#erinnerungMehr").classList.toggle("hidden", alle.length < 2);
  }

  /* ================= Schreibimpulse ================= */
  const IMPULSE = [
    "Was hast du heute als Erstes wahrgenommen, als du kurz still warst?",
    "Welche drei Worte passen gerade zu diesem Tag?",
    "Was würdest du einem guten Freund erzählen, wenn er jetzt neben dir säße?",
    "Welches Geräusch magst du – und woran erinnert es dich?",
    "Was hat heute mehr Kraft gekostet, als andere sehen konnten?",
    "Gab es heute etwas, das leichter ging als gedacht?",
    "Beschreibe den Ort, an dem du gerade bist, als würdest du ihn malen.",
    "Was darf bis morgen liegen bleiben?",
    "Wem möchtest du in Gedanken einmal Danke sagen?",
    "Welches Wetter hat dein Tag – und warum?",
    "Was hast du früher gern getan, das dir wieder in den Sinn kommt?",
    "Worüber hast du zuletzt gelächelt, auch nur kurz?",
    "Was brauchst du heute weniger? Und was mehr?",
    "Wenn dieser Tag ein Lied wäre: laut, leise, schnell oder langsam?",
    "Welche Kleinigkeit in deiner Nähe gefällt dir?",
    "Was möchtest du aus diesem Tag nicht vergessen?",
    "Was würdest du heute gern jemandem sagen, ohne es abzuschicken?",
    "Woran merkst du, dass du eine Pause brauchst?",
    "Welcher Geruch bringt dich sofort an einen anderen Ort?",
    "Was hast du heute gut genug gemacht?"
  ];
  let impuls = Math.floor(Math.random() * IMPULSE.length);
  function impulsZeigen() {
    impuls = (impuls + 1) % IMPULSE.length;
    const p = $("#schreibImpuls");
    p.textContent = IMPULSE[impuls]; p.classList.remove("hidden");
    $("#impulsBtn").textContent = "Andere Frage";
    $("#diaryText").focus();
  }

  /* ================= Blätter (Loslassen und erledigte Schritte) ================= */
  const BLATTFARBEN = ["#8b9a63", "#b9c08f", "#e0b45c", "#c9714b", "#d8a07c"];
  /** Teilchen über der Seite zeichnen. punkte: [{x, y, farbe, spaet}] in Fensterkoordinaten. */
  function teilchen(punkte, dauer, auftrieb) {
    if (ruhig() || !punkte.length) return Promise.resolve();
    const c = document.createElement("canvas"), f = Math.min(root.devicePixelRatio || 1, 2);
    c.className = "teilchen"; c.setAttribute("aria-hidden", "true");
    c.width = innerWidth * f; c.height = innerHeight * f;
    document.body.appendChild(c);
    const g = c.getContext("2d"); g.scale(f, f);
    const alle = punkte.map((p) => ({ ...p, vx: 12 + Math.random() * 46, vy: -(18 + Math.random() * 52) * auftrieb, dreh: Math.random() * 6.3, tempo: (Math.random() - 0.5) * 5, r: p.r || 1.6 + Math.random() * 2.2, phase: Math.random() * 6.3 }));
    return new Promise((fertig) => {
      const anfang = performance.now();
      // Sicherheitsnetz: Auch wenn der Browser im Hintergrund nicht zeichnet, verschwindet die Ebene wieder
      const ende = setTimeout(() => { c.remove(); fertig(); }, dauer + 1200);
      (function malen(jetzt) {
        const t = Math.max(0, jetzt - anfang);
        if (t > dauer) { clearTimeout(ende); c.remove(); fertig(); return; }
        g.clearRect(0, 0, innerWidth, innerHeight);
        for (const p of alle) {
          const s = Math.max(0, t / 1000 - (p.spaet || 0)), rest = 1 - Math.min(1, s * 1000 / (dauer - (p.spaet || 0) * 1000));
          const x = p.x + p.vx * s * s * 0.9 + Math.sin(s * 2.1 + p.phase) * 9 * Math.min(1, s), y = p.y + p.vy * s + 9 * s * s * (auftrieb < 1 ? 4 : 0);
          g.globalAlpha = Math.min(1, rest * 1.5); g.fillStyle = p.farbe;
          g.save(); g.translate(x, y); g.rotate(p.dreh + p.tempo * s);
          const gr = p.r * (1 + Math.min(1.1, s * 0.8));
          g.beginPath(); g.ellipse(0, 0, gr, gr * (s > 0 ? 0.5 : 1), 0, 0, 6.3); g.fill(); g.restore();
        }
        requestAnimationFrame(malen);
      })(anfang);
    });
  }
  /** Text eines Eingabefeldes an seiner sichtbaren Stelle in Punkte zerlegen. */
  function textpunkte(feld) {
    const r = feld.getBoundingClientRect(), cs = getComputedStyle(feld), rand = parseFloat(cs.paddingLeft) || 12;
    const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(r.width)); c.height = Math.max(1, Math.round(r.height));
    const g = c.getContext("2d", { willReadFrequently: true });
    g.font = cs.fontWeight + " " + cs.fontSize + " " + cs.fontFamily; g.textBaseline = "top"; g.fillStyle = "#000";
    const hoehe = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.5, breite = r.width - rand * 2;
    let y = (parseFloat(cs.paddingTop) || 12) - feld.scrollTop + 3;
    for (const absatz of feld.value.split("\n")) {
      let zeile = "";
      for (const wort of absatz.split(" ")) {
        const probe = zeile ? zeile + " " + wort : wort;
        if (zeile && g.measureText(probe).width > breite) { g.fillText(zeile, rand, y); y += hoehe; zeile = wort; } else zeile = probe;
      }
      g.fillText(zeile, rand, y); y += hoehe;
    }
    const bild = g.getImageData(0, 0, c.width, c.height).data, punkte = [];
    for (let py = 0; py < c.height; py += 2) for (let px = 0; px < c.width; px += 2) {
      if (bild[(py * c.width + px) * 4 + 3] > 110) punkte.push({ x: r.left + px, y: r.top + py });
    }
    const jeder = Math.max(1, Math.ceil(punkte.length / 1500));
    return punkte.filter((p, i) => i % jeder === 0).map((p) => ({ ...p, farbe: BLATTFARBEN[Math.floor(Math.random() * BLATTFARBEN.length)], spaet: ((p.x - r.left) / r.width) * 0.9 }));
  }
  let loslassenLaeuft = false;
  async function loslassen() {
    const feld = $("#loslassenText"), status = $("#loslassenStatus"), text = feld.value.trim();
    if (!text || loslassenLaeuft) { if (!text) { status.textContent = "Schreib einen Gedanken hinein, wenn du möchtest."; feld.focus(); } return; }
    // Die Sicherheitsprüfung kommt auch hier zuerst: Bei Hinweisen auf eine Krise löst sich nichts einfach in Luft auf.
    root.LifeSicherheitUI.eintrag(text, $("#loslassenPanel"));
    // Der Hinweis stammt vom Tagebuch und beginnt mit „… ist gespeichert“. Hier wird aber nichts gespeichert.
    const hinweis = $(".safety-notice[data-for='loslassenPanel'] p");
    if (hinweis) hinweis.textContent = hinweis.textContent.replace(/^[^.]*gespeichert[^.]*\.\s*/, "");
    if (root.LifeSicherheit.pruefen(text).stufe > 0) { status.textContent = "Dein Text steht noch hier. Bitte schau dir den Hinweis darunter an."; return; }
    loslassenLaeuft = true; status.textContent = "";
    const punkte = ruhig() ? [] : textpunkte(feld);
    feld.value = "";
    await teilchen(punkte, 3600, 1);
    loslassenLaeuft = false;
    status.textContent = "Losgelassen. Dein Text wurde nirgends gespeichert.";
  }
  function schrittGefeiert(e) {
    const box = e.target.closest && e.target.closest('[data-change="toggleTask"]');
    if (!box || !box.checked) return;
    const r = box.getBoundingClientRect();
    teilchen(Array.from({ length: 14 }, () => ({ x: r.left + r.width / 2, y: r.top + r.height / 2, r: 3 + Math.random() * 2.5, farbe: BLATTFARBEN[Math.floor(Math.random() * BLATTFARBEN.length)], spaet: Math.random() * 0.15 })), 1500, 0.9);
  }

  /** Kurze Rückmeldung nach dem Speichern – nicht, wenn gerade ein Sicherheitshinweis erscheint. */
  function gewachsen(text) {
    if (root.LifeSicherheit.pruefen(text).stufe > 0) return;
    root.LifeDialog.meldung("Gespeichert. In deinem Garten ist etwas gewachsen.");
  }

  /* ================= Start (nach dem Laden bzw. Entsperren der Daten) ================= */
  function seiteOffen(id) {
    if (id === "home") { begruessen(); erinnerung(); }
  }
  function start() {
    darstellung(); darstellungEinrichten();
    root.LifeGarten.start(); root.LifeRuheraum.start();
    $("#erinnerungMehr").addEventListener("click", () => erinnerung(true));
    $("#impulsBtn").addEventListener("click", impulsZeigen);
    $("#loslassenBtn").addEventListener("click", loslassen);
    document.addEventListener("change", schrittGefeiert, true);
    document.addEventListener("life:seite", (e) => seiteOffen(e.detail));
    document.addEventListener("visibilitychange", () => { if (!document.hidden) begruessen(); });
    document.addEventListener("life:befinden", begruessen);
    seiteOffen("home");
    kopfSzene = root.LifeSzene.erstellen($("#kopfBild"), { horizont: 0.36, stillstand: ruhig });
    if (kopfSzene) kopfSzene.start(); else $("#kopfBild").classList.add("hidden");
    // Direkteinstieg über die App-Verknüpfungen (langes Drücken auf das App-Symbol)
    const ziel = location.hash.slice(1);
    if (ziel === "ruheraum") { root.showPage("calm"); root.LifeRuheraum.oeffnen(); }
    else if (["diary", "progress", "steps"].includes(ziel)) root.showPage(ziel);
    if (ziel) history.replaceState(null, "", location.pathname + location.search);
  }
  if (root.matchMedia) ["(prefers-color-scheme: dark)", "(prefers-reduced-motion: reduce)"].forEach((f) => { const m = root.matchMedia(f); if (m.addEventListener) m.addEventListener("change", darstellung); });
  root.LifeErlebnis = { start, darstellung, ruhig, gewachsen, teilchen, _kopf: () => kopfSzene };
  darstellung(); // sofort nach Geräteeinstellung, damit nachts nichts hell aufblitzt
})(window);
