/* LIFE – Dein Begleiter · Garten und Jahr in Farben (Kaul Digital)
 *
 * Der Garten zeigt, was die Person selbst festgehalten hat – ohne Punkte, Serien oder Ziele:
 *   Tagebucheintrag = Blume · Tagesrückblick = Lavendel · Tagesbefinden = Gras (JEDER Tag gleich, auch ein schwerer)
 *   Wochen-Gedanke = Olivenbaum · Lieblingsgedanke = Schmetterling (nachts Glühwürmchen) · kleiner Schritt = Kiesel
 *   Kleine Dinge = Zitronen an einem Baum, der mit ihnen wächst (ab 2.0). Meer, Haus und Jahreszeit sind nur Kulisse.
 * Nichts verwelkt, und Tage ohne Eintrag hinterlassen keine Lücke. Es wird nichts zusätzlich gespeichert:
 * Der Garten entsteht bei jedem Öffnen neu aus den vorhandenen Einträgen und sieht dabei immer gleich aus.
 */
(function (root) {
  "use strict";
  const HOECHSTENS = 45; // je Pflanzenart und Monat, damit auch volle Monate flüssig bleiben

  /* ================= Rechnung (ohne Browser testbar) ================= */
  function samen(text) { let h = 2166136261; for (const z of String(text)) { h ^= z.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  function wuerfel(s) { let a = s >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const zwei = (n) => String(n).padStart(2, "0");
  function ortstag(iso) { const d = new Date(iso); return isNaN(d) ? "" : d.getFullYear() + "-" + zwei(d.getMonth() + 1) + "-" + zwei(d.getDate()); }
  const monatVon = (tag) => String(tag).slice(0, 7);
  function monatPlus(monat, n) { const [j, m] = monat.split("-").map(Number), d = new Date(j, m - 1 + n, 1); return d.getFullYear() + "-" + zwei(d.getMonth() + 1); }

  /** Alle Pflanzen eines Monats ("JJJJ-MM"). x und tiefe liegen zwischen 0 und 1. */
  function pflanzen(z, monat, heute) {
    const [j, m] = monat.split("-").map(Number), tage = new Date(j, m, 0).getDate();
    const liste = [];
    const dazu = (art, id, tag, titel, text) => {
      const w = wuerfel(samen(art + id)), t = Number(tag.slice(8)) || 1;
      liste.push({ art, id: String(id), tag, titel, text: String(text || ""), samen: samen(id + art), tiefe: w(), x: Math.max(0.03, Math.min(0.97, 0.05 + 0.9 * ((t - 0.5) / tage) + (w() - 0.5) * 0.11)) });
    };
    const imMonat = (tag) => monatVon(tag) === monat;
    (z.entries || []).map((e) => [e, ortstag(e.created)]).filter(([, t]) => imMonat(t)).slice(0, HOECHSTENS).forEach(([e, t]) => dazu("blume", e.id, t, "Tagebuch", e.text));
    (z.reflections || []).filter((r) => imMonat(r.day)).slice(-HOECHSTENS).forEach((r) => dazu("lavendel", r.id, r.day, "Tagesrückblick", r.good || r.need || r.hard));
    (z.moods || []).filter((x) => imMonat(x.day)).slice(-HOECHSTENS).forEach((x) => dazu("gras", x.day, x.day, "Dein Tag", x.mood));
    (z.weeklyNotes || []).map((n) => [n, ortstag(n.created)]).filter(([, t]) => imMonat(t)).slice(0, 6).forEach(([n, t]) => dazu("baum", n.id, t, "Wochen-Gedanke", n.text));
    const getan = (z.schritteErledigt || []).filter((x) => imMonat(x.day)), bekannt = new Set(getan.map((x) => x.id));
    getan.slice(-28).forEach((x) => dazu("kiesel", x.id, x.day, "Kleiner Schritt", x.text));
    if (heute && imMonat(heute)) (z.tasks || []).filter((t) => t.done && !bekannt.has(t.id + "@" + heute)).slice(0, 12).forEach((t) => dazu("kiesel", t.id, heute, "Kleiner Schritt", t.text));
    const dinge = (z.momente || []).filter((m) => imMonat(m.day));
    if (dinge.length) { // ein Baum je Monat; jede Zitrone ist einer der kleinen Momente
      const texte = [...new Set(dinge.map((m) => m.text))];
      liste.push({ art: "zitrone", id: "zitrone-" + monat, tag: "", titel: "Dein Zitronenbaum", text: texte.slice(0, 4).join(", ") + (texte.length > 4 ? " und mehr" : ""), samen: samen("zitrone" + monat), tiefe: 0.42, x: 0.84, anzahl: Math.min(24, dinge.length) });
    }
    (z.favoriteQuotes || []).slice(-7).forEach((q, i) => { const w = wuerfel(samen(q)); liste.push({ art: "falter", id: "f" + i, tag: "", titel: "Lieblingsgedanke", text: q, samen: samen(q), tiefe: 1, x: 0.08 + w() * 0.84 }); });
    return liste.sort((a, b) => a.tiefe - b.tiefe);
  }
  function ersterMonat(z, heute) {
    const tage = [...(z.entries || []).map((e) => ortstag(e.created)), ...(z.reflections || []).map((r) => r.day), ...(z.moods || []).map((m) => m.day), ...(z.momente || []).map((m) => m.day), ...(z.schritteErledigt || []).map((x) => x.day)].filter((t) => /^\d{4}-\d{2}-\d{2}$/.test(t)).sort();
    return tage.length && tage[0] < heute ? monatVon(tage[0]) : monatVon(heute);
  }
  function beschreibung(liste) {
    const n = (a) => liste.filter((p) => p.art === a).length;
    const teile = [["blume", "Blume", "Blumen"], ["lavendel", "Lavendel", "Lavendel"], ["gras", "Grasbüschel", "Grasbüschel"], ["baum", "Olivenbaum", "Olivenbäume"], ["zitrone", "Zitronenbaum", "Zitronenbäume"], ["falter", "Schmetterling", "Schmetterlinge"], ["kiesel", "Kiesel", "Kiesel"]]
      .map(([a, eins, mehr]) => [n(a), eins, mehr]).filter(([k]) => k).map(([k, eins, mehr]) => k + " " + (k === 1 ? eins : mehr));
    return teile.length ? teile.join(", ") : "";
  }
  /** Jahreszeit eines Monats "JJJJ-MM" (nur für die Kulisse) */
  function jahreszeit(monat) { const m = Number(monat.slice(5)); return m === 12 || m <= 2 ? "winter" : m <= 5 ? "fruehling" : m <= 8 ? "sommer" : "herbst"; }
  const api = { jahreszeit, pflanzen, ersterMonat, beschreibung, monatPlus, samen, wuerfel };
  if (typeof module !== "undefined" && module.exports) { module.exports = api; return; }

  /* ================= Zeichnen ================= */
  const $ = (s) => document.querySelector(s);
  const NS = "http://www.w3.org/2000/svg";
  function s(tag, attr, ...kinder) {
    const e = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attr || {})) e.setAttribute(k, v);
    kinder.flat().forEach((k) => k && e.appendChild(k));
    return e;
  }
  const r1 = (n) => Math.round(n * 10) / 10;
  function blatt(x, y, laenge, winkel, farbe) { return s("path", { d: `M0 0Q${r1(laenge * 0.5)} ${r1(-laenge * 0.28)} ${r1(laenge)} 0Q${r1(laenge * 0.5)} ${r1(laenge * 0.28)} 0 0`, fill: farbe, transform: `translate(${r1(x)} ${r1(y)}) rotate(${r1(winkel)})` }); }

  const ZEICHNEN = {
    blume(w) {
      const h = 62 + w() * 40, neig = (w() - 0.5) * 24, g = [];
      const gruen = ["#5f7f55", "#6b8c5d", "#4f7350"][Math.floor(w() * 3)];
      g.push(s("path", { d: `M0 0Q${r1(-neig * 0.6)} ${r1(-h * 0.5)} ${r1(neig)} ${r1(-h)}`, fill: "none", stroke: gruen, "stroke-width": 2.6, "stroke-linecap": "round" }));
      g.push(blatt(-neig * 0.2, -h * 0.28, 24, -150 + w() * 20, gruen), blatt(-neig * 0.1, -h * 0.42, 22, -40 + w() * 20, gruen));
      const kopf = s("g", { transform: `translate(${r1(neig)} ${r1(-h)}) scale(${r1(0.85 + w() * 0.4)})` }), art = Math.floor(w() * 4);
      if (art === 0) { // Mohn
        const f = ["#d9583f", "#e0704a", "#c94a3b"][Math.floor(w() * 3)];
        for (let i = 0; i < 4; i++) kopf.appendChild(s("ellipse", { cx: 0, cy: -8.5, rx: 10.5, ry: 11, fill: f, "fill-opacity": 0.9, transform: `rotate(${i * 90 + 20})` }));
        kopf.append(s("circle", { r: 4.6, fill: "#2f2a2a" }), s("circle", { r: 2, fill: "#6f8a5a" }));
      } else if (art === 1) { // Margerite
        for (let i = 0; i < 13; i++) kopf.appendChild(s("ellipse", { cx: 0, cy: -11, rx: 2.9, ry: 8, fill: i % 2 ? "#ffffff" : "#f4f1e8", transform: `rotate(${r1(i * 27.7)})` }));
        kopf.append(s("circle", { r: 5.2, fill: "#e3a92f" }), s("circle", { r: 2.8, fill: "#c98a1b" }));
      } else if (art === 2) { // Kornblume
        for (let i = 0; i < 10; i++) kopf.appendChild(s("path", { d: "M0 -2L-4.6 -15L-1.6 -12.5L0 -17L1.6 -12.5L4.6 -15Z", fill: i % 2 ? "#4f6fc4" : "#6384d6", transform: `rotate(${i * 36})` }));
        kopf.appendChild(s("circle", { r: 4, fill: "#3b3f86" }));
      } else { // Bougainvillea
        const f = ["#c94f8c", "#d96aa0", "#b8437e"][Math.floor(w() * 3)];
        [[-8, 3], [8, 1], [0, -9], [-3, 8]].forEach(([x, y], k) => { for (let i = 0; i < 3; i++) kopf.appendChild(s("path", { d: "M0 0Q-6 -7 0 -13Q6 -7 0 0", fill: f, "fill-opacity": 0.88, transform: `translate(${x} ${y}) rotate(${i * 120 + k * 35})` })); kopf.appendChild(s("circle", { cx: x, cy: y, r: 1.6, fill: "#fff4d6" })); });
      }
      g.push(kopf); return g;
    },
    lavendel(w) {
      const g = [];
      for (let i = 0; i < 5; i++) {
        const h = 48 + w() * 30, n = (i - 2) * 9 + (w() - 0.5) * 6;
        g.push(s("path", { d: `M0 0Q${r1(n * 0.3)} ${r1(-h * 0.6)} ${r1(n)} ${r1(-h)}`, fill: "none", stroke: "#7c9273", "stroke-width": 1.8, "stroke-linecap": "round" }));
        for (let k = 0; k < 6; k++) { const t = 1 - k * 0.062; g.push(s("ellipse", { cx: r1(n * t * t + (k % 2 ? 2 : -2)), cy: r1(-h * t), rx: 3.3, ry: 3.8, fill: ["#8a72c4", "#9c86d2", "#7860b0"][k % 3] })); }
      }
      return g;
    },
    gras(w) {
      const g = [];
      for (let i = 0; i < 6; i++) { const h = 20 + w() * 24, n = (i - 2.5) * 6 + (w() - 0.5) * 8; g.push(s("path", { d: `M${r1(i - 2.5)} 0Q${r1(n * 0.2)} ${r1(-h * 0.7)} ${r1(n)} ${r1(-h)}Q${r1(n * 0.2 + 3)} ${r1(-h * 0.6)} ${r1(i - 0.5)} 0Z`, fill: ["#7f9b62", "#8fab6c", "#6c8a57"][i % 3] })); }
      return g;
    },
    baum(w) {
      const h = 92 + w() * 24, g = [];
      g.push(s("path", { d: `M-9 0Q-5 ${r1(-h * 0.3)} -11 ${r1(-h * 0.62)}L-4 ${r1(-h * 0.6)}Q0 ${r1(-h * 0.42)} 5 ${r1(-h * 0.66)}L12 ${r1(-h * 0.64)}Q4 ${r1(-h * 0.3)} 10 0Z`, fill: "#7a6a58" }));
      [[-24, 0.72, 27], [22, 0.76, 28], [-2, 0.98, 32], [2, 0.74, 26]].forEach(([x, y, r], i) => g.push(s("ellipse", { cx: x, cy: r1(-h * y), rx: r, ry: r1(r * 0.76), fill: ["#7f9476", "#8da384", "#99ae8f", "#72886b"][i] })));
      for (let i = 0; i < 16; i++) g.push(blatt((w() - 0.5) * 78, -h * (0.62 + w() * 0.5), 9, w() * 360, w() < 0.5 ? "#aabda0" : "#657c60"));
      for (let i = 0; i < 5; i++) g.push(s("circle", { cx: r1((w() - 0.5) * 62), cy: r1(-h * (0.66 + w() * 0.36)), r: 2.6, fill: "#4e4a5e" }));
      return g;
    },
    zitrone(w, nacht, anzahl) {
      const h = 96 + Math.min(24, anzahl) * 1.6, g = [];
      g.push(s("path", { d: `M-17 0L-13 -26H13L17 0Z`, fill: "#b9623e" }), s("rect", { x: -16, y: -31, width: 32, height: 7, rx: 3, fill: "#cf7850" }));
      g.push(s("path", { d: `M-3 -28Q-1 ${r1(-h * 0.5)} -4 ${r1(-h * 0.66)}L5 ${r1(-h * 0.66)}Q2 ${r1(-h * 0.5)} 4 -28Z`, fill: "#80664d" }));
      [[-19, 0.74, 24], [19, 0.76, 24], [0, 0.94, 27], [0, 0.7, 24]].forEach(([x, y, r], i) => g.push(s("ellipse", { cx: x, cy: r1(-h * y), rx: r, ry: r1(r * 0.82), fill: ["#4f7a46", "#5b8a4f", "#669657", "#476f40"][i] })));
      for (let i = 0; i < 14; i++) g.push(blatt((w() - 0.5) * 66, -h * (0.6 + w() * 0.48), 10, w() * 360, w() < 0.5 ? "#7eaa69" : "#3f6639"));
      for (let i = 0; i < anzahl; i++) { const a = i * 2.4, ab = 6 + 24 * Math.sqrt((i + 0.5) / 24); g.push(s("ellipse", { cx: r1(Math.cos(a) * ab * 1.1), cy: r1(-h * 0.8 + Math.sin(a) * ab * 0.85), rx: 4.6, ry: 5.8, fill: i % 3 ? "#f3cf45" : "#f7dc6a", transform: `rotate(${r1((w() - 0.5) * 40)} ${r1(Math.cos(a) * ab * 1.1)} ${r1(-h * 0.8 + Math.sin(a) * ab * 0.85)})` })); }
      return g;
    },
    kiesel(w) {
      const f = ["#cfc6b6", "#b9b2a6", "#d9cfbd", "#a9a79f"][Math.floor(w() * 4)], b = 11 + w() * 7;
      return [s("ellipse", { cx: 0, cy: -3, rx: r1(b), ry: r1(b * 0.55), fill: f }), s("ellipse", { cx: r1(-b * 0.25), cy: -6, rx: r1(b * 0.4), ry: r1(b * 0.14), fill: "#ffffff", "fill-opacity": 0.45 })];
    },
    falter(w, nacht) {
      if (nacht) return [s("circle", { r: 11, fill: "#ffe48a", "fill-opacity": 0.16 }), s("circle", { r: 5.5, fill: "#ffe48a", "fill-opacity": 0.35 }), s("circle", { r: 2.4, fill: "#fff6c9" })];
      const f = ["#e9a23b", "#5f8fd0", "#e2794f", "#f2efe2", "#a77bc9"][Math.floor(w() * 5)];
      const fluegel = (r) => s("g", { transform: r ? "scale(-1 1)" : "scale(1 1)" }, s("g", { class: "garten-fluegel" }, s("path", { d: "M0 0C5 -13 19 -13 15 -3C13 2 5 2 0 0C6 2 13 6 9 11C5 14 1 7 0 1Z", fill: f, stroke: "#4a3f36", "stroke-width": 0.8 })));
      return [fluegel(false), fluegel(true), s("path", { d: "M0 -5L0 8", stroke: "#4a3f36", "stroke-width": 2, "stroke-linecap": "round" })];
    }
  };
  const hexFarbe = (f) => "#" + f.map((v) => zwei16(v)).join("");
  function zwei16(v) { return Math.max(0, Math.min(255, Math.round(v * 255))).toString(16).padStart(2, "0"); }
  const mische = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

  const ZEITEN = { // Wiese hell/dunkel, Hügel, Baumkronen am Rand
    fruehling: { wiese: [[0.7, 0.79, 0.5], [0.47, 0.62, 0.36]], huegel: [0.6, 0.7, 0.55] },
    sommer: { wiese: [[0.82, 0.76, 0.5], [0.6, 0.6, 0.36]], huegel: [0.68, 0.67, 0.5] },
    herbst: { wiese: [[0.79, 0.68, 0.44], [0.58, 0.52, 0.32]], huegel: [0.68, 0.58, 0.44] },
    winter: { wiese: [[0.68, 0.72, 0.57], [0.48, 0.55, 0.42]], huegel: [0.62, 0.66, 0.6] }
  };
  /** Kulisse: Meer, Hügel, Haus mit Terrakottadach, Zypressen und Trockenmauer. Reine Zeichnung, ohne Bedeutung. */
  function kulisse(svg, B, H, boden, ton, zeit, nacht, stunde) {
    const f = ZEITEN[zeit], meer = boden - 58;
    // Sonne oder Mond über dem Meer
    if (stunde > 5.5 && stunde < 20.6) { const t = (stunde - 5.5) / 15.1; svg.append(s("circle", { cx: r1(B * (0.1 + t * 0.62)), cy: r1(meer - 14 - Math.sin(t * Math.PI) * meer * 0.62), r: 44, fill: "#fff2c4", "fill-opacity": 0.28 }), s("circle", { cx: r1(B * (0.1 + t * 0.62)), cy: r1(meer - 14 - Math.sin(t * Math.PI) * meer * 0.62), r: 21, fill: "#fff0bd" })); }
    else svg.append(s("circle", { cx: r1(B * 0.3), cy: r1(meer * 0.34), r: 15, fill: "#f3efdc" }));
    svg.append(s("rect", { x: 0, y: meer, width: B, height: 90, fill: ton(0.36, 0.62, 0.7) }));
    const w = wuerfel(21);
    for (let i = 0; i < 16; i++) { const y = meer + 6 + w() * 44; svg.append(s("rect", { x: r1(w() * B * 0.7), y: r1(y), width: r1(16 + w() * 46), height: 1.6, rx: 0.8, fill: "#ffffff", "fill-opacity": nacht ? 0.16 : 0.42 })); }
    // Boot
    svg.append(s("g", { class: "garten-boot" }, s("path", { d: `M${r1(B * 0.36)} ${meer + 12}h30l-6 8h-18Z`, fill: ton(0.75, 0.38, 0.26) }), s("path", { d: `M${r1(B * 0.36 + 14)} ${meer + 10}v-27l14 24Z`, fill: ton(0.98, 0.96, 0.9) })));
    // Küste rechts mit Haus
    svg.append(s("path", { d: `M${B} ${meer - 40}Q${r1(B * 0.84)} ${meer - 50} ${r1(B * 0.72)} ${meer - 14}Q${r1(B * 0.6)} ${meer + 26} ${r1(B * 0.4)} ${boden + 8}H${B}Z`, fill: ton(...f.huegel) }));
    const hx = B * 0.79, hy = meer - 18, wand = ton(0.98, 0.93, 0.84), dach = ton(0.78, 0.42, 0.28), licht = nacht || stunde > 18.6 ? "#ffd88a" : ton(0.35, 0.44, 0.42);
    svg.append(s("rect", { x: hx, y: hy - 26, width: 62, height: 48, fill: wand }), s("rect", { x: hx + 58, y: hy - 8, width: 34, height: 30, fill: ton(0.93, 0.87, 0.77) }),
      s("path", { d: `M${hx - 5} ${hy - 25}L${hx + 31} ${hy - 44}L${hx + 67} ${hy - 25}Z`, fill: dach }), s("path", { d: `M${hx + 56} ${hy - 7}l38 0l-6 -9h-32Z`, fill: dach }),
      s("rect", { x: hx + 10, y: hy - 14, width: 9, height: 12, rx: 1, fill: licht }), s("rect", { x: hx + 40, y: hy - 14, width: 9, height: 12, rx: 1, fill: licht }), s("path", { d: `M${hx + 24} ${hy + 22}v-15a6 6 0 0 1 12 0v15Z`, fill: ton(0.36, 0.48, 0.42) }), s("rect", { x: hx + 72, y: hy + 1, width: 8, height: 9, rx: 1, fill: licht }));
    [[hx - 26, 58], [hx - 12, 72], [hx + 106, 66], [hx + 122, 50]].forEach(([x, h]) => svg.append(s("path", { d: `M${r1(x)} ${hy + 24}C${r1(x - 9)} ${r1(hy + 6)} ${r1(x - 6)} ${r1(hy + 24 - h * 0.8)} ${r1(x)} ${r1(hy + 24 - h)}C${r1(x + 6)} ${r1(hy + 24 - h * 0.8)} ${r1(x + 9)} ${r1(hy + 6)} ${r1(x)} ${hy + 24}Z`, fill: ton(0.27, 0.4, 0.29) })));
    // Wiese
    svg.append(s("path", { d: `M0 ${boden - 10}Q${B * 0.3} ${boden + 12} ${B * 0.55} ${boden - 12}T${B} ${boden - 16}V${H}H0Z`, fill: "url(#gWiese)" }));
    // Trockenmauer links
    const m = wuerfel(5); let x = -8;
    while (x < B * 0.34) { const b = 20 + m() * 18; for (let reihe = 0; reihe < 2; reihe++) svg.append(s("rect", { x: r1(x + (reihe ? 7 : 0)), y: r1(boden - 16 + reihe * 11 + x * 0.02), width: r1(b - 2), height: 10, rx: 4, fill: ton(0.8 + m() * 0.1, 0.73 + m() * 0.08, 0.61 + m() * 0.06) })); x += b; }
    // Weg
    svg.append(s("path", { d: `M${B * 0.42} ${H}Q${B * 0.5} ${H * 0.86} ${B * 0.47} ${H * 0.74}T${B * 0.6} ${boden}Q${B * 0.6} ${H * 0.68} ${B * 0.56} ${H * 0.78}T${B * 0.62} ${H}Z`, fill: ton(0.93, 0.85, 0.71), "fill-opacity": 0.85 }));
  }
  /** Was durch die Luft treibt: Blütenblätter im Frühling, Blätter im Herbst, Lichtpunkte im Sommer, vereinzelt Flocken im Winter. */
  function luft(svg, B, H, zeit, ruhig) {
    if (ruhig) return;
    const w = wuerfel(99), farben = { fruehling: ["#f2b8cd", "#f9dbe5"], sommer: ["#fff1b8", "#ffe28a"], herbst: ["#c9713f", "#d9a04a", "#a9553a"], winter: ["#ffffff"] }[zeit];
    for (let i = 0; i < (zeit === "winter" ? 9 : 10); i++) {
      const f = farben[Math.floor(w() * farben.length)], g = s("g", { class: zeit === "sommer" ? "garten-licht" : "garten-treiben" }, zeit === "winter" || zeit === "sommer" ? s("circle", { r: r1(1.4 + w() * 1.4), fill: f, "fill-opacity": 0.85 }) : s("ellipse", { rx: zeit === "herbst" ? 5.5 : 4, ry: 2.4, fill: f, "fill-opacity": 0.9 }));
      g.style.animationDelay = -r1(w() * 16) + "s"; g.style.animationDuration = r1(13 + w() * 9) + "s";
      svg.append(s("g", { transform: `translate(${r1(w() * B)} ${zeit === "sommer" ? r1(H * (0.4 + w() * 0.45)) : -12})` }, g));
    }
  }

  function bild(liste, schmal, ruhig, monat) {
    const B = schmal ? 560 : 1000, H = schmal ? 470 : 430, boden = H * 0.52;
    const stunde = root.LifeSzene ? root.LifeSzene.szenenStunde() : 12, nacht = stunde > 20.8 || stunde < 5;
    const [oben, hor] = root.LifeSzene ? root.LifeSzene.farben(stunde) : [[0.4, 0.65, 0.8], [0.85, 0.9, 0.9]];
    const zeit = jahreszeit(monat);
    const licht = 0.42 + 0.58 * Math.min(1, (hor[0] + hor[1] + hor[2]) / 2.2);
    const ton = (r, g, b) => hexFarbe(mische([r * licht, g * licht, b * licht], hor, 0.12));
    const svg = s("svg", { viewBox: `0 0 ${B} ${H}`, class: "garten-bild", "aria-hidden": "true", focusable: "false" });
    svg.append(
      s("defs", {},
        s("linearGradient", { id: "gHimmel", x1: 0, y1: 0, x2: 0, y2: 1 }, s("stop", { offset: 0, "stop-color": hexFarbe(oben) }), s("stop", { offset: 1, "stop-color": hexFarbe(hor) })),
        s("linearGradient", { id: "gWiese", x1: 0, y1: 0, x2: 0, y2: 1 }, s("stop", { offset: 0, "stop-color": ton(...ZEITEN[zeit].wiese[0]) }), s("stop", { offset: 1, "stop-color": ton(...ZEITEN[zeit].wiese[1]) }))),
      s("rect", { width: B, height: H, fill: "url(#gHimmel)" }));
    if (nacht) { const w = wuerfel(7); for (let i = 0; i < 46; i++) svg.appendChild(s("circle", { cx: r1(w() * B), cy: r1(w() * boden * 0.8), r: r1(0.6 + w() * 1.1), fill: "#ffffff", "fill-opacity": r1(0.4 + w() * 0.5) })); }
    kulisse(svg, B, H, boden, ton, zeit, nacht, stunde);
    liste.forEach((p, i) => {
      const w = wuerfel(p.samen), falter = p.art === "falter", kiesel = p.art === "kiesel", gross = p.art === "baum" || p.art === "zitrone";
      let x = p.x * B, y = boden + 26 + p.tiefe * (H - boden - 40), groesse = (0.62 + p.tiefe * 0.58) * (schmal ? 1.06 : 1);
      if (p.art === "baum") { y = boden + 14 + p.tiefe * 46; groesse *= 1.25; }
      if (kiesel) { x = B * (0.47 + (w() - 0.5) * 0.12 + p.tiefe * 0.03); groesse = 0.8 + p.tiefe * 0.4; }
      if (falter) { y = boden * (0.34 + w() * 0.52); groesse = 1; }
      const wachsen = s("g", { class: ruhig ? "" : "garten-wachsen" }, s("g", { class: ruhig || kiesel ? "" : falter ? "garten-flug" : "garten-wiegen" }, ZEICHNEN[p.art](w, nacht, p.anzahl)));
      if (!ruhig) {
        wachsen.style.animationDelay = Math.min(1.6, i * 0.045) + "s";
        wachsen.firstChild.style.animationDelay = -(p.samen % 70) / 10 + "s";
      }
      svg.appendChild(s("g", { transform: `translate(${r1(x)} ${r1(y)}) scale(${groesse.toFixed(2)})`, "data-pflanze": i, class: "garten-pflanze" },
        falter || kiesel ? null : s("ellipse", { cx: 0, cy: 1, rx: gross ? 34 : 13, ry: gross ? 7 : 3.4, fill: "#1f2a1c", "fill-opacity": 0.16 }),
        s("rect", { x: -20, y: falter ? -20 : kiesel ? -16 : gross ? -120 : -90, width: 40, height: falter ? 40 : kiesel ? 24 : gross ? 124 : 94, fill: "#ffffff", "fill-opacity": 0 }), wachsen));
    });
    luft(svg, B, H, zeit, ruhig);
    return svg;
  }

  let monat = null, gezeigt = [], letzterZustand = null, letzterStand = "";
  const heute = () => root.LifeSpeicher.tag();
  const ruhig = () => !!(root.LifeErlebnis && root.LifeErlebnis.ruhig());
  const monatsname = (m) => { const [j, k] = m.split("-").map(Number); return new Date(j, k - 1, 1).toLocaleDateString("de-DE", { month: "long", year: "numeric" }); };
  function gartenZeigen(z, neu) {
    const ziel = $("#gartenBild");
    if (!ziel || !ziel.clientWidth) return;
    if (!monat) monat = monatVon(heute());
    gezeigt = pflanzen(z, monat, heute());
    const schmal = ziel.clientWidth < 600;
    const stand = monat + schmal + ruhig() + new Date().getHours() + JSON.stringify(gezeigt.map((p) => p.id + p.art + (p.anzahl || "")));
    if (neu || stand !== letzterStand) { ziel.replaceChildren(bild(gezeigt, schmal, ruhig(), monat)); letzterStand = stand; $("#gartenText").textContent = ""; }
    const was = beschreibung(gezeigt.filter((p) => p.art !== "falter" || monat === monatVon(heute())));
    $("#gartenMonat").textContent = monatsname(monat);
    $("#gartenInfo").textContent = was ? "Hier wachsen: " + was + "." : monat === monatVon(heute()) ? "Noch ist hier Wiese. Sobald du etwas festhältst, wächst hier etwas – ganz ohne Eile." : "In diesem Monat ruht die Wiese. Auch das gehört dazu.";
    $("#gartenZurueck").disabled = monat <= ersterMonat(z, heute());
    $("#gartenVor").disabled = monat >= monatVon(heute());
  }
  function gartenAntippen(e) {
    const g = e.target.closest("[data-pflanze]");
    if (!g) return;
    const p = gezeigt[Number(g.dataset.pflanze)];
    if (!p) return;
    const kurz = p.text.length > 160 ? p.text.slice(0, 160).trimEnd() + " …" : p.text;
    $("#gartenText").textContent = (p.tag ? root.LifeSpeicher.tagAnzeigen(p.tag) + " · " : "") + p.titel + (kurz ? ": „" + kurz + "“" : "");
  }

  /* ================= Jahr in Farben ================= */
  const STIMMUNGEN = ["Guter Tag", "Durchwachsen", "Schwer", "Sehr schwer"];
  let jahr = null, jahrQuer = null;
  function jahrZeigen(z) {
    const ziel = $("#jahrBild");
    if (!ziel || !ziel.clientWidth) return;
    const jetzt = heute(), dieses = Number(jetzt.slice(0, 4));
    if (!jahr) jahr = dieses;
    const proTag = new Map((z.moods || []).map((m) => [m.day, m.mood]));
    const quer = ziel.clientWidth >= 560; jahrQuer = quer;
    const teile = document.createDocumentFragment();
    const zelle = (klasse, zeile, spalte, text) => { const d = document.createElement("span"); d.className = klasse; d.style.gridArea = (quer ? zeile + " / " + spalte : spalte + " / " + zeile); if (text) d.textContent = text; teile.appendChild(d); return d; };
    for (let m = 0; m < 12; m++) {
      const name = new Date(jahr, m, 1).toLocaleDateString("de-DE", { month: quer ? "short" : "narrow" });
      zelle("jahr-monat", m + 2, 1, name);
      const tage = new Date(jahr, m + 1, 0).getDate();
      for (let t = 1; t <= tage; t++) {
        const tag = jahr + "-" + zwei(m + 1) + "-" + zwei(t), i = STIMMUNGEN.indexOf(proTag.get(tag));
        const d = zelle("jahr-tag" + (i >= 0 ? " jahr-" + i : "") + (tag === jetzt ? " jahr-heute" : ""), m + 2, t + 1);
        if (i >= 0) { d.dataset.tag = tag; d.title = root.LifeSpeicher.tagAnzeigen(tag) + " – " + STIMMUNGEN[i]; }
      }
    }
    [1, 5, 10, 15, 20, 25, 30].forEach((t) => zelle("jahr-zahl", 1, t + 1, String(t)));
    ziel.className = "jahr-bild " + (quer ? "jahr-quer" : "jahr-hoch");
    ziel.replaceChildren(teile);
    const n = [...proTag.keys()].filter((t) => t.startsWith(jahr + "-")).length;
    ziel.setAttribute("aria-label", `Jahr ${jahr} in Farben: ${n} ${n === 1 ? "Tag" : "Tage"} eingetragen. Die einzelnen Tage stehen in der Liste „Deine letzten Tagesrückmeldungen“.`);
    $("#jahrName").textContent = String(jahr);
    $("#jahrText").textContent = n ? "" : "Für dieses Jahr gibt es noch keine Farben. Wähle auf der Startseite, wie sich dein Tag anfühlt.";
    const erstes = Math.min(dieses, ...[...proTag.keys()].map((t) => Number(t.slice(0, 4))));
    $("#jahrZurueck").disabled = jahr <= erstes;
    $("#jahrVor").disabled = jahr >= dieses;
  }

  function zeigen(z) { letzterZustand = z; gartenZeigen(z); jahrZeigen(z); }
  function start() {
    $("#gartenBild").addEventListener("click", gartenAntippen);
    $("#jahrBild").addEventListener("click", (e) => { const d = e.target.closest("[data-tag]"); if (d) $("#jahrText").textContent = d.title; });
    const klick = (id, f) => $(id).addEventListener("click", () => { f(); if (letzterZustand) zeigen(letzterZustand); });
    klick("#gartenZurueck", () => { monat = monatPlus(monat, -1); });
    klick("#gartenVor", () => { monat = monatPlus(monat, 1); });
    klick("#jahrZurueck", () => { jahr--; });
    klick("#jahrVor", () => { jahr++; });
    let warten = 0;
    root.addEventListener("resize", () => { clearTimeout(warten); warten = setTimeout(() => { if (letzterZustand && $("#gartenBild").clientWidth) zeigen(letzterZustand); }, 200); });
  }
  root.LifeGarten = Object.assign(api, { zeigen, start });
})(typeof window !== "undefined" ? window : globalThis);
