/* LIFE – Dein Begleiter · Klänge (Kaul Digital)
 *
 * Alle Klänge werden live auf dem Gerät berechnet (Web Audio). Es gibt keine Tondateien, nichts wird
 * geladen, und es funktioniert ohne Internet. Das Mikrofon wird nicht benutzt.
 * Ton startet nur, wenn die Person ihn einschaltet.
 *
 * netz(ctx, ziel) baut die Klänge für einen beliebigen AudioContext – dadurch lassen sie sich in
 * tests/klang-pruefen.js stumm berechnen und auf Pegel und Übersteuerung prüfen.
 */
(function (root) {
  "use strict";
  const KLAENGE = [
    { id: "meer", name: "Meer", symbol: "🌊" },
    { id: "regen", name: "Regen", symbol: "🌧️" },
    { id: "wind", name: "Wind", symbol: "🍃" },
    { id: "feuer", name: "Kaminfeuer", symbol: "🔥" },
    { id: "grillen", name: "Sommernacht", symbol: "🦗" },
    { id: "toene", name: "Sanfte Töne", symbol: "🎐" }
  ];
  const zufall = (a, b) => a + Math.random() * (b - a);

  /* ================= Grundgeräusche als Schleifen ================= */
  /** Schleife ohne Knacken: Das Ende wird in den Anfang übergeblendet. */
  function schleife(ctx, sekunden, fuellen) {
    const r = ctx.sampleRate, n = Math.floor(sekunden * r), x = Math.floor(0.5 * r);
    const buf = ctx.createBuffer(2, n, r);
    for (let k = 0; k < 2; k++) {
      const roh = new Float32Array(n + x);
      fuellen(roh, r, k);
      const d = buf.getChannelData(k);
      for (let i = 0; i < n; i++) d[i] = roh[i];
      for (let i = 0; i < x; i++) { const t = i / x; d[i] = roh[i] * Math.sqrt(t) + roh[n + i] * Math.sqrt(1 - t); }
    }
    return buf;
  }
  function rosa(d) {
    let a = 0, b = 0, c = 0;
    for (let i = 0; i < d.length; i++) {
      const w = Math.random() * 2 - 1;
      a = 0.99765 * a + w * 0.099046; b = 0.963 * b + w * 0.2965164; c = 0.57 * c + w * 1.0526913;
      d[i] = (a + b + c + w * 0.1848) * 0.2;
    }
  }
  function braun(d) { let l = 0; for (let i = 0; i < d.length; i++) { l = (l + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = l * 3.2; } }
  function tropfen(d, r) {
    for (let k = 0; k < d.length / r * 26; k++) {
      const start = Math.floor(Math.random() * d.length), f = zufall(900, 3600), laut = Math.pow(Math.random(), 3) * 0.32 + 0.02, dauer = Math.floor(zufall(0.008, 0.035) * r);
      for (let i = 0; i < dauer * 3 && start + i < d.length; i++) d[start + i] += Math.sin(2 * Math.PI * f * (1 + i / r * 4) * i / r) * laut * Math.exp(-i / dauer) * Math.min(1, i / 20);
    }
  }
  function knistern(d, r) {
    let pos = 0;
    while (pos < d.length) {
      pos += Math.floor(-Math.log(1 - Math.random()) * r * 0.16);
      const gruppe = Math.random() < 0.2 ? Math.floor(zufall(3, 9)) : 1;
      for (let g = 0; g < gruppe; g++) {
        const start = pos + Math.floor(g * zufall(0.01, 0.05) * r), laut = Math.pow(Math.random(), 2.5) * 0.7 + 0.03, dauer = zufall(0.0006, 0.005) * r;
        for (let i = 0; i < dauer * 6 && start + i < d.length; i++) d[start + i] += (Math.random() * 2 - 1) * laut * Math.exp(-i / dauer);
      }
    }
  }
  function zirpen(d, r, kanal) {
    // Drei Grillen in unterschiedlicher Entfernung, links und rechts verschieden laut
    [[4250, 0.92, 0.30, 0], [4620, 1.17, 0.16, 1], [3950, 1.43, 0.12, 0.5]].forEach(([f, takt, laut, seite]) => {
      const pegel = laut * (1 - Math.abs(seite - kanal) * 0.75);
      for (let t = takt * 0.3; t < d.length / r; t += takt * (0.96 + 0.08 * Math.abs(Math.sin(t * 12.9)))) {
        if (Math.sin(t * 0.7 + f) < -0.75) continue; // kleine Pausen
        for (let puls = 0; puls < 4; puls++) {
          const start = Math.floor((t + puls * 0.043) * r), n = Math.floor(0.028 * r);
          for (let i = 0; i < n && start + i < d.length; i++) d[start + i] += Math.sin(2 * Math.PI * f * i / r) * Math.pow(Math.sin(Math.PI * i / n), 2) * pegel;
        }
      }
    });
  }
  function hall(ctx) {
    const r = ctx.sampleRate, n = Math.floor(3.4 * r), b = ctx.createBuffer(2, n, r);
    for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.6) * 0.5; }
    return b;
  }

  /* ================= Klangnetz ================= */
  function netz(ctx, ziel) {
    const spuren = {}, laufend = [];
    const quelle = (buf) => { const q = ctx.createBufferSource(); q.buffer = buf; q.loop = true; q.start(0, Math.random() * buf.duration * 0.5); laufend.push(q); return q; };
    const filter = (typ, f, q) => { const x = ctx.createBiquadFilter(); x.type = typ; x.frequency.value = f; if (q) x.Q.value = q; return x; };
    const pegel = (v) => { const g = ctx.createGain(); g.gain.value = v; return g; };
    const kette = (...k) => { for (let i = 0; i < k.length - 1; i++) k[i].connect(k[i + 1]); return k[k.length - 1]; };
    let bufRosa, bufBraun;
    const rosaBuf = () => (bufRosa = bufRosa || schleife(ctx, 9, rosa));
    const braunBuf = () => (bufBraun = bufBraun || schleife(ctx, 11, braun));

    /* Jede Bauanleitung verbindet sich mit „aus“ und liefert planen(bis): Ereignisse bis zu diesem Zeitpunkt vormerken. */
    const BAU = {
      meer(aus) {
        kette(quelle(braunBuf()), filter("lowpass", 240), pegel(0.42), aus);
        const wellen = [0, 1].map((i) => {
          const f = filter("lowpass", 420), g = pegel(0.05), pan = ctx.createStereoPanner ? ctx.createStereoPanner() : pegel(1);
          if (pan.pan) pan.pan.value = i ? 0.35 : -0.35;
          kette(quelle(rosaBuf()), f, g, pan, aus);
          return { f, g, naechste: ctx.currentTime + i * 4.2 };
        });
        return (bis) => wellen.forEach((w) => {
          while (w.naechste < bis) {
            const t = w.naechste, auf = zufall(2.6, 4), ab = zufall(4, 6), laut = zufall(0.5, 0.95);
            w.g.gain.setTargetAtTime(laut, t, auf / 3); w.f.frequency.setTargetAtTime(zufall(1300, 2300), t, auf / 2.6);
            w.g.gain.setTargetAtTime(0.06, t + auf, ab / 3.2); w.f.frequency.setTargetAtTime(380, t + auf, ab / 3.6);
            w.naechste = t + auf + ab + zufall(0, 1.6);
          }
        });
      },
      regen(aus) {
        kette(quelle(rosaBuf()), filter("highpass", 700), filter("lowpass", 7200), pegel(0.34), aus);
        kette(quelle(braunBuf()), filter("lowpass", 500), pegel(0.22), aus);
        kette(quelle(schleife(ctx, 8, tropfen)), filter("lowpass", 5200), pegel(0.5), aus);
        return () => {};
      },
      wind(aus) {
        const zug = [[360, 1.1, 0.95], [760, 2.2, 0.4]].map(([f0, q, laut]) => {
          const f = filter("bandpass", f0, q), g = pegel(laut * 0.4);
          kette(quelle(rosaBuf()), f, g, aus);
          return { f, g, f0, laut, naechste: ctx.currentTime };
        });
        return (bis) => zug.forEach((z) => {
          while (z.naechste < bis) {
            const dauer = zufall(2.5, 6);
            z.f.frequency.setTargetAtTime(z.f0 * zufall(0.7, 1.7), z.naechste, dauer / 2.5);
            z.g.gain.setTargetAtTime(z.laut * zufall(0.25, 1), z.naechste, dauer / 2.5);
            z.naechste += dauer;
          }
        });
      },
      feuer(aus) {
        kette(quelle(braunBuf()), filter("lowpass", 190), pegel(0.62), aus);
        kette(quelle(rosaBuf()), filter("bandpass", 520, 0.6), pegel(0.07), aus);
        kette(quelle(schleife(ctx, 13, knistern)), filter("highpass", 900), filter("lowpass", 7800), pegel(0.75), aus);
        return () => {};
      },
      grillen(aus) {
        kette(quelle(schleife(ctx, 14, zirpen)), pegel(0.52), aus);
        kette(quelle(rosaBuf()), filter("lowpass", 420), pegel(0.10), aus);
        return () => {};
      },
      toene(aus) {
        const raum = ctx.createConvolver(); raum.buffer = hall(ctx);
        const direkt = pegel(0.95), nass = pegel(1.05), mitte = pegel(1);
        kette(mitte, direkt, aus); kette(mitte, raum, nass, aus);
        const LEITER = [220, 261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.25]; // a-Moll-Pentatonik: jeder Ton passt zu jedem
        let naechste = ctx.currentTime + 0.4, zuletzt = 4;
        return (bis) => {
          while (naechste < bis) {
            zuletzt = Math.max(0, Math.min(LEITER.length - 1, zuletzt + Math.round(zufall(-3, 3))));
            const f = LEITER[zuletzt], laut = zufall(0.1, 0.2);
            [[1, 1, 4.5], [2.003, 0.28, 2.6], [3.01, 0.1, 1.5]].forEach(([mal, anteil, dauer]) => {
              const os = ctx.createOscillator(), g = pegel(0);
              os.frequency.value = f * mal;
              g.gain.setValueAtTime(0, naechste); g.gain.linearRampToValueAtTime(laut * anteil, naechste + 0.05);
              g.gain.exponentialRampToValueAtTime(0.0001, naechste + dauer);
              os.connect(g); g.connect(mitte); os.start(naechste); os.stop(naechste + dauer + 0.05);
            });
            naechste += Math.random() < 0.25 ? zufall(0.5, 1) : zufall(2.4, 5.5);
          }
        };
      }
    };
    return {
      /** Lautstärke 0…1 für einen Klang; baut ihn beim ersten Mal auf. */
      setzen(id, wert, weich) {
        if (!BAU[id]) return;
        if (!spuren[id]) {
          if (!wert) return;
          const aus = pegel(0); aus.connect(ziel);
          const vorher = laufend.length;
          const planen = BAU[id](aus);
          spuren[id] = { aus, planen, quellen: laufend.slice(vorher), wert: 0 };
        }
        const s = spuren[id];
        s.wert = wert;
        s.aus.gain.cancelScheduledValues(ctx.currentTime);
        s.aus.gain.setTargetAtTime(wert * wert, ctx.currentTime, weich === undefined ? 0.5 : weich); // quadratisch: Regler wirkt gleichmäßiger
      },
      /** Lang stumme Klänge abbauen, damit sie keinen Akku kosten. */
      aufraeumen() {
        Object.entries(spuren).forEach(([id, s]) => {
          if (s.wert > 0 || s.aus.gain.value > 0.0005) return;
          s.quellen.forEach((q) => { try { q.stop(); } catch (e) { /* schon beendet */ } });
          s.aus.disconnect(); delete spuren[id];
        });
      },
      planen(bis) { Object.values(spuren).forEach((s) => { if (s.wert > 0) s.planen(bis); }); },
      aktiv: () => Object.keys(spuren).filter((k) => spuren[k].wert > 0)
    };
  }

  /* ================= Steuerung ================= */
  let ctx = null, haupt = null, messer = null, n = null, takt = 0, spielt = false, ausschaltTimer = 0;
  let mischung = { meer: 0.6 }, lautstaerke = 0.7, endeZeit = 0, ausgeblendet = false;
  const lauscher = new Set();
  const verfuegbar = () => !!(root.AudioContext || root.webkitAudioContext);
  const melden = () => lauscher.forEach((f) => { try { f(zustand()); } catch (e) { console.error(e); } });

  function aufbauen() {
    if (ctx) return;
    ctx = new (root.AudioContext || root.webkitAudioContext)({ latencyHint: "playback" });
    haupt = ctx.createGain(); haupt.gain.value = 0;
    const schutz = ctx.createDynamicsCompressor(); // verhindert Übersteuern, wenn alles gleichzeitig läuft
    schutz.threshold.value = -14; schutz.ratio.value = 6; schutz.knee.value = 12;
    messer = ctx.createAnalyser(); messer.fftSize = 1024;
    haupt.connect(schutz); schutz.connect(messer); messer.connect(ctx.destination);
    n = netz(ctx, haupt);
  }
  function arbeiten() {
    if (!spielt) return;
    n.planen(ctx.currentTime + 8); // großzügig vorplanen, weil Browser Zeitgeber im Hintergrund bremsen
    n.aufraeumen();
    if (endeZeit) {
      const rest = endeZeit - Date.now();
      if (rest <= 0) { ausgeblendet = true; stoppen(8); return; }
    }
    melden();
  }
  /** Muss aus einem Klick heraus aufgerufen werden (Vorgabe der Browser). */
  async function starten(neueMischung) {
    if (!verfuegbar()) return false;
    if (neueMischung) mischung = Object.assign({}, neueMischung);
    if (!Object.values(mischung).some((v) => v > 0)) mischung = { meer: 0.6 };
    clearTimeout(ausschaltTimer);
    aufbauen();
    spielt = true; ausgeblendet = false;
    try { await ctx.resume(); } catch (e) { spielt = false; melden(); return false; }
    if (!spielt) return false; // währenddessen wieder ausgeschaltet
    KLAENGE.forEach((k) => n.setzen(k.id, mischung[k.id] || 0));
    haupt.gain.cancelScheduledValues(ctx.currentTime);
    haupt.gain.setTargetAtTime(lautstaerke * lautstaerke, ctx.currentTime, 0.7);
    clearInterval(takt); takt = setInterval(arbeiten, 1500); arbeiten();
    melden();
    return true;
  }
  function stoppen(sekunden) {
    if (!spielt) return;
    const s = sekunden || 1.2;
    spielt = false; endeZeit = 0; clearInterval(takt);
    haupt.gain.cancelScheduledValues(ctx.currentTime);
    haupt.gain.setTargetAtTime(0, ctx.currentTime, s / 4);
    ausschaltTimer = setTimeout(() => { if (!spielt) { KLAENGE.forEach((k) => n.setzen(k.id, 0, 0.01)); ctx.suspend(); } }, s * 1000 + 300);
    melden();
  }
  function regler(id, wert) {
    mischung = Object.assign({}, mischung, { [id]: Math.max(0, Math.min(1, wert)) });
    if (spielt) { n.setzen(id, mischung[id]); n.planen(ctx.currentTime + 8); }
    melden();
  }
  function mischen(neu) {
    mischung = Object.assign({}, neu);
    if (spielt) { KLAENGE.forEach((k) => n.setzen(k.id, mischung[k.id] || 0, 1.2)); n.planen(ctx.currentTime + 8); }
    melden();
  }
  function gesamt(wert) {
    lautstaerke = Math.max(0, Math.min(1, wert));
    if (spielt) haupt.gain.setTargetAtTime(lautstaerke * lautstaerke, ctx.currentTime, 0.15);
    melden();
  }
  /** Nach so vielen Minuten sanft ausblenden (0 = aus). */
  function einschlafen(minuten) { endeZeit = minuten > 0 ? Date.now() + minuten * 60000 : 0; melden(); }
  function zustand() { return { spielt, ausgeblendet, mischung: Object.assign({}, mischung), lautstaerke, restMinuten: endeZeit ? Math.max(1, Math.ceil((endeZeit - Date.now()) / 60000)) : 0 }; }
  /** Aktueller Ausgangspegel (nur für Tests). */
  function pegelMessen() {
    if (!messer) return 0;
    const d = new Float32Array(messer.fftSize); messer.getFloatTimeDomainData(d);
    return Math.sqrt(d.reduce((s, v) => s + v * v, 0) / d.length);
  }

  root.LifeKlang = { KLAENGE, verfuegbar, starten, stoppen, regler, mischen, gesamt, einschlafen, zustand, beobachten: (f) => { lauscher.add(f); }, netz, pegelMessen };
})(window);
