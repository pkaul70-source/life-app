/* LIFE – Dein Begleiter · Wochenrückblick (Kaul Digital, ab 2.0)
 *
 * Reine Rechnung ohne Oberfläche (mit Node testbar). Aus dem, was die Person selbst festgehalten hat, entsteht ein
 * freundlicher Blick auf sieben Tage: schöne Momente, kleine Schritte, die Tage im Überblick und ein persönlicher Abschluss.
 *
 * Regeln: keine Punkte, keine Vergleiche, keine Bewertung. Leere Tage werden nie als „fehlend“ bezeichnet.
 * Tagebuchsätze werden nur gezeigt, wenn sie eindeutig positiv klingen; im Zweifel bleibt ein Satz weg.
 * Einträge mit Hinweisen auf eine Krise werden nie zitiert. Es wird nichts gespeichert und nichts übertragen.
 */
(function (root) {
  "use strict";
  const zwei = (n) => String(n).padStart(2, "0");
  const ortstag = (iso) => { const d = new Date(iso); return isNaN(d) ? "" : d.getFullYear() + "-" + zwei(d.getMonth() + 1) + "-" + zwei(d.getDate()); };
  const tagPlus = (tag, n) => { const [j, m, t] = tag.split("-").map(Number), d = new Date(j, m - 1, t + n); return d.getFullYear() + "-" + zwei(d.getMonth() + 1) + "-" + zwei(d.getDate()); };
  const normal = (t) => " " + String(t).toLocaleLowerCase("de-DE").replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim() + " ";

  const POSITIV = /\b(schoen(e|er|es|en|em|ste|sten)?|wunderschoen\w*|wunderbar\w*|herrlich\w*|gefreut|freue mich|genossen|genoss|gelacht|gelaechelt|lachen muessen|gut getan|gutgetan|tat (mir |uns |so |richtig |sehr )?gut|dankbar|lecker\w*|gemuetlich\w*|stolz auf|gelungen|glueckl?ich\w*|umarmt|umarmung|herzlich\w*|nettes? gespraech|gutes gespraech|sonnenuntergang|liebevoll\w*|wohlgefuehlt|friedlich\w*|zufrieden)\b/;
  // Verneinung, Einschränkung, Wunschform, Vergangenes oder Belastendes: Satz lieber nicht zeigen
  const LIEBER_NICHT = /\b(nicht|nichts|kein\w*|nie|niemals|niemand\w*|kaum|ohne|aber|leider|obwohl|trotzdem|haette\w*|waere\w*|wuerde\w*|koennte\w*|wuensch\w*|sollte\w*|muesste\w*|frueher|damals|frueheren|ehemal\w*|schade|vermiss\w*|traurig\w*|allein|einsam\w*|schmerz\w*|angst|tot|tod|gestorben|verstorben\w*|beerdigung|trauer\w*|streit\w*|wein\w*|geweint|traenen|hass\w*|schlimm\w*|schrecklich\w*|schwer\w*|krank\w*|verlor\w*|verlust|enttaeusch\w*|neid\w*|wenig|wenigstens|endlich|vorbei|letztes mal|na schoen|ganz schoen|schoen und gut|schoen ger\w*|wenn|ob|angeblich|unglueckl?ich\w*|unzufrieden\w*|alle anderen|wann)\b/;

  // Klingt ein Eintrag nach Abschied, wird nichts daraus zitiert, auch wenn einzelne Sätze dankbar klingen
  const ABSCHIED = /\b(abschied\w*|verabschied\w*|lebt? wohl|letzte worte|letzten worte|danke fuer alles|verzeih\w*|vergebt mir|(zeit|jahre|leben) mit euch|passt auf euch auf|macht es gut|macht s gut|kuemmert euch|nach mir|testament|ein letztes mal|zum letzten mal)\b/;
  const klingtNachAbschied = (t) => ABSCHIED.test(normal(t));

  /** Eindeutig positive Sätze aus einem Tagebucheintrag. krise(text) → true, wenn der Eintrag nicht zitiert werden darf. */
  function schoeneSaetze(text, krise) {
    if ((krise && krise(text)) || klingtNachAbschied(text)) return [];
    return String(text || "").replace(/([.!?…])\s+/g, "$1\n").split(/\n+/).map((x) => x.trim())
      .filter((x) => x.length >= 12 && x.length <= 180 && !x.includes("?"))
      .filter((x) => { const n = normal(x); return POSITIV.test(n) && !LIEBER_NICHT.test(n); });
  }

  const ABSCHLUSS = {
    schwer: [
      "Das waren keine leichten Tage. Du hast sie nicht schöngeredet, sondern ihnen Raum gegeben. Sei in den nächsten Tagen besonders freundlich zu dir.",
      "Manche Wochen trägt man mehr, als man sie erlebt. Du bist hier, und das reicht. Vielleicht darf die nächste Zeit etwas leiser werden.",
      "In dieser Woche war einiges schwer. Es ist gut, dass du es nicht versteckt hast. Du darfst dir Hilfe und Pausen nehmen, so oft du sie brauchst.",
      "Schwere Tage erzählen nicht die ganze Geschichte. Heute musst du nichts daraus machen. Vielleicht nur einen warmen Tee und einen ruhigen Abend."
    ],
    hell: [
      "In dieser Woche lag an einigen Tagen Sonne. Nimm ein bisschen davon mit, es gehört dir.",
      "Da war einiges, das dir gutgetan hat. Schön, dass du es bemerkt hast.",
      "Diese Woche hatte helle Stellen. Vielleicht magst du eine davon noch einmal in Gedanken besuchen.",
      "Es klingt nach Tagen, in denen ein bisschen mehr Leben war. Genau darum geht es."
    ],
    gemischt: [
      "Ein bisschen Sonne, ein bisschen Wind: Das war eine Woche, wie das Leben sie schreibt. Du bist gut durch sie hindurchgegangen.",
      "Leichtes und Schweres dürfen nebeneinander stehen. Du musst diese Woche nicht auf einen Nenner bringen.",
      "Nicht jeder Tag war gleich, und das muss auch keiner sein. Danke, dass du dir selbst zugehört hast.",
      "Zwischen all dem Alltag gab es dich. Mit deinen Gedanken, deinen Pausen und deinen kleinen Momenten. Das ist genug."
    ],
    still: [
      "Diese Woche ist hier still geblieben. Auch stille Wochen sind gelebte Wochen. Vielleicht gab es einen Kaffee, ein Licht am Abend, ein freundliches Wort. Es zählt auch, wenn es nirgends steht.",
      "Hier steht gerade nichts, und das ist völlig in Ordnung. Du musst dein Leben nicht mitschreiben, um es zu leben.",
      "Manchmal ist man einfach mit Leben beschäftigt. Dieser Platz wartet gern auf dich, ganz ohne Eile.",
      "Eine Woche ohne Notizen ist keine Lücke. Wenn du magst, halte heute einen einzigen kleinen Moment fest. Oder genieße ihn einfach."
    ]
  };

  /** z = Zustand der App; o = { bis: "JJJJ-MM-TT", name, krise } → sieben Tage bis einschließlich „bis“ */
  function erstellen(z, o) {
    const bis = o.bis, von = tagPlus(bis, -6), drin = (t) => t >= von && t <= bis;
    const weg = new Set(z.ausgeblendet || []);
    const liste = (x) => x || [];
    const moods = liste(z.moods).filter((m) => drin(m.day));
    const refs = liste(z.reflections).filter((r) => drin(r.day));
    const eintraege = liste(z.entries).map((e) => [e, ortstag(e.created)]).filter(([, t]) => drin(t));
    const kleine = liste(z.momente).filter((m) => drin(m.day));
    const schritte = liste(z.schritteErledigt).filter((s) => drin(s.day));

    const momente = [];
    // Der ganze Rückblick zählt: Steht unter „schwer“ oder „brauche ich“ ein Warnzeichen, wird auch der schöne Teil nicht gezeigt
    refs.filter((r) => { const ganz = [r.good, r.hard, r.need].filter(Boolean).join(" | "); return r.good && !(o.krise && o.krise(ganz)) && !klingtNachAbschied(ganz); }).forEach((r) => momente.push({ id: "r:" + r.id, tag: r.day, text: r.good, quelle: "Aus deinem Tagesrückblick" }));
    eintraege.forEach(([e, t]) => schoeneSaetze(e.text, o.krise).slice(0, 2).forEach((satz, i) => momente.push({ id: "e:" + e.id + ":" + i, tag: t, text: satz, quelle: "Aus deinem Tagebuch" })));
    const sichtbar = momente.filter((m) => !weg.has(m.id)).sort((a, b) => a.tag.localeCompare(b.tag));

    const einmal = (texte) => { const m = new Map(); texte.forEach((t) => { const k = normal(t); if (!m.has(k)) m.set(k, t); }); return [...m.values()]; };
    const fuerDich = [];
    if (eintraege.length) fuerDich.push("Du hast dir Zeit genommen, deine Gedanken aufzuschreiben.");
    if (moods.length) fuerDich.push("Du hast hingehört, wie es dir geht.");
    if (refs.some((r) => r.hard)) fuerDich.push("Du hast auch Schwieriges ausgesprochen. Das braucht Mut.");
    if (refs.some((r) => r.need)) fuerDich.push("Du hast gespürt, was dir guttun würde.");
    if (liste(z.weeklyNotes).some((n) => drin(ortstag(n.created)))) fuerDich.push("Du hast einen Gedanken aus dieser Zeit für dich bewahrt.");

    const tage = [];
    for (let t = von; t <= bis; t = tagPlus(t, 1)) {
      const m = moods.find((x) => x.day === t);
      tage.push({ tag: t, mood: m ? m.mood : "", moment: kleine.some((x) => x.day === t) || sichtbar.some((x) => x.tag === t) });
    }

    const n = (s) => moods.filter((m) => m.mood === s).length, schwer = n("Schwer") + n("Sehr schwer");
    const irgendwas = moods.length + refs.length + eintraege.length + kleine.length + schritte.length > 0;
    const ton = !irgendwas ? "still"
      : n("Sehr schwer") >= 2 || (schwer && schwer * 2 >= moods.length) || (!moods.length && refs.some((r) => r.hard) && !sichtbar.length) ? "schwer"
        : (n("Guter Tag") * 2 >= Math.max(1, moods.length) && !schwer) || (!moods.length && (sichtbar.length || kleine.length)) ? "hell" : "gemischt";
    // Über die sieben Tage bleibt die Botschaft möglichst gleich: Die Auswahl richtet sich nach der Kalenderwoche, nicht nach dem Zufall.
    const [j, mo, d] = bis.split("-").map(Number), wochen = Math.floor((Date.UTC(j, mo - 1, d) / 86400000 + 3) / 7);
    return {
      von, bis, ton, leer: !irgendwas, momente: sichtbar, ausgeblendet: momente.length - sichtbar.length,
      kleineMomente: einmal(kleine.map((m) => m.text)), schritte: einmal(schritte.map((s) => s.text)).slice(0, 12),
      fuerDich, tage, botschaft: ABSCHLUSS[ton][wochen % ABSCHLUSS[ton].length], hilfe: ton === "schwer"
    };
  }
  /** Frühester Tag, an dem etwas festgehalten wurde ("" = noch nichts) */
  function ersterTag(z) {
    return [...(z.entries || []).map((e) => ortstag(e.created)), ...["moods", "reflections", "momente", "schritteErledigt"].flatMap((k) => (z[k] || []).map((x) => x.day))].filter(Boolean).sort()[0] || "";
  }
  const api = { erstellen, schoeneSaetze, ersterTag, tagPlus, ABSCHLUSS };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.LifeWoche = api;
})(typeof window !== "undefined" ? window : globalThis);
