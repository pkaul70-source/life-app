/* LIFE – Dein Begleiter · Gesprächslogik des Begleiters (Kaul Digital)
 *
 * Keine künstliche Intelligenz: Der Begleiter erkennt Themen über Wortregeln und wählt Antworten
 * aus den Textvorräten in begleiter-texte.js. Ein kleines Gedächtnis pro Gespräch verhindert Wiederholungen.
 *
 * WICHTIG: Die Krisenprüfung (sicherheit.js / sicherheit-ui.js) läuft IMMER VOR dieser Logik.
 * Dieser Teil beantwortet nur Nachrichten, die die Sicherheitsprüfung durchgelassen hat.
 *
 * Gesprächsphasen je Thema: Ankommen (Einstieg + Frage) → Verstehen (Bestätigung + Frage)
 * → nach drei Antworten ein Abschluss-Satz mit einem passenden Angebot der App → weiter verstehen.
 *
 * Antwortformat: { text, angebot?: {seite, text}, modus?: "listen"|"step"|"open", thema?: string }
 */
(function (root) {
  "use strict";

  /* ================= Text vereinheitlichen ================= */
  function normalisieren(text) {
    return " " + String(text || "").toLocaleLowerCase("de-DE")
      .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
      .replace(/[’`´]/g, "'")
      .replace(/[^a-z0-9'\-]+/g, " ").replace(/\s+/g, " ").trim() + " ";
  }

  /* ================= Themenerkennung =================
   * Ganze Wortanfänge (\b), damit „Eindruck“ nicht als „Druck“ und „Entschuldigung“ nicht als „Schuld“ zählt.
   * Reihenfolge = Vorrang bei Gleichstand (schwerere Themen zuerst). */
  const REGELN = [
    ["Selbstzweifel", [/\bwertlos/, /\bnutzlos/, /\bversag/, /\bselbstzweifel/, /\bschaeme\b/, /\bschaemen\b/, /\bscham\b/, /\bnicht (gut |schlau |huebsch )?genug\b/,
      /\bvorwuerfe?\b/, /\bschuld(ig|gefuehle?)?\b/, /\bhasse mich\b/, /\bunfaehig/, /\bzweifle? an mir\b/, /\bbin (so )?(dumm|bloed|unnuetz)\b/, /\bzu nichts zu gebrauchen\b/,
      /\bals belastung\b/, /\benttaeusche\b/, /\bvergleiche mich\b/, /\bselbstvertrauen\b/, /\bselbstwert/]],
    ["Einsamkeit", [/\beinsam/, /\b(ganz |so |sehr )?allein(e)?\b(?! schaffen)/, /\bniemand(en)? (zum reden|der|da|hat zeit|meldet)/, /\bkeine (freunde|freundin|kontakte)\b/, /\bisoliert/,
      /\bausgeschlossen/, /\bfuehle mich vergessen\b/, /\bvermisse (jemand|menschen|naehe|freunde)/, /\bsozialen? kontakt/, /\banschluss\b/, /\bnicht verstanden\b/, /\bverbindung\b/]],
    ["Traurigkeit", [/\btraurig/, /\btrauer/, /\bweine\b/, /\bweinen\b/, /\bgeweint\b/, /\bheulen\b/, /\btraenen?\b/, /\bfuehle mich (so )?leer\b/, /\binnerlich leer\b/, /\bleere\b/,
      /\bverlust\b/, /\bvermiss/, /\bhoffnungslos/, /\bniedergeschlagen/, /\bbedrueckt/, /\bkummer\b/, /\bschweres? herz/, /\bfreue? mich (ueber )?nicht(s)?\b/, /\btrost\b/]],
    ["Angst und Sorgen", [/\bangst\b/, /\baengst/, /\bsorgen?\b/, /\bsorge mich\b/, /\bpanik/, /\bunruhig/, /\bunruhe\b/, /\bgruebel/, /\bzukunft\b/, /\bunsicher/, /\bnervoes/,
      /\bbefuercht/, /\bfuercht/, /\bherzklopfen\b/, /\bungewiss/]],
    ["Überforderung", [/\bueberforder/, /\bzu viel\b/, /\bzuviel\b/, /\bstress/, /\balles gleichzeitig\b/, /\bdruck\b/, /\bueberblick\b/, /\bto-?do/, /\breizueberflut/,
      /\bkeine zeit\b/, /\bueberlastet/, /\bchaos\b/, /\bnicht abschalten\b/, /\bverpflichtungen\b/, /\berwartungen\b/, /\bangespannt\b/]],
    ["Antriebslosigkeit", [/\bantrieb/, /\baufraffen\b/, /\bkeine (energie|kraft|lust)\b/, /\bkraftlos/, /\bnichts geschafft\b/, /\bmotivation/, /\bunmotiviert/, /\blustlos/,
      /\bschlapp\b/, /\bnicht aus dem bett\b/, /\bfestgefahren\b/, /\bvor mir her\b/, /\baufschieb/, /\bprokrastin/, /\bsofa\b/, /\bkonzentrier/, /\bschwung\b/]],
    ["Schlafprobleme", [/\bschlaf/, /\beinschlaf/, /\bdurchschlaf/, /\bnachts\b/, /\bwach (liegen|gelegen|liege)\b/, /\bliege wach\b/, /\bwache (immer |staendig |nachts )?(wieder )?auf\b/,
      /\bmuede\b/, /\bmuedigkeit\b/, /\bwach\b/, /\b(jede|die ganze|letzte|heute) nacht\b/, /\bnaechte\b/, /\balbtra/, /\btraeume\b/, /\bnicht schlafen\b/, /\bins bett\b/, /\bim bett\b/]],
    ["Schwierige Tage", [/\brueckschritt/, /\brueckschlag/, /\bgescheitert/, /\bfehler\b/, /\benttaeuscht/, /\bschlechte[rn]? tag/, /\bmiese[rn]? tag/, /\bschwere[rn]? tag/,
      /\bneustart\b/, /\balles schief\b/, /\bgereizt\b/, /\bduennhaeutig\b/, /\bjahrestag\b/, /\bratschlaege\b/]],
    ["Streit und Beziehungen", [/\bstreit/, /\bgestritten\b/, /\bzoff\b/, /\bkrach mit\b/, /\bhoert mir (einfach |nie |gar |nicht |mal )*(nicht )?zu\b/, /\bhat mich (angeschrien|verletzt|ignoriert|versetzt|verlassen|belogen)\b/,
      /\bschluss gemacht\b/, /\bgetrennt\b/, /\btrennung\b/, /\bscheidung\b/, /\bredet nicht mehr mit mir\b/, /\bbeleidigt\b/, /\bschwiegermutter\b/]],
    ["Geldsorgen", [/\bgeld(sorgen|probleme)?\b/, /\bfinanz/, /\bschulden\b/, /\bmiete\b/, /\brechnung(en)?\b/, /\bmahnung/, /\bkonto\b/, /\bpleite\b/]],
    ["Körper und Gesundheit", [/\bkrank\b/, /\bkrankheit/, /\bschmerz/, /\bkopfweh\b/, /\bmigraene\b/, /\berkaeltet\b/, /\bfieber\b/, /\bkrankenhaus\b/, /\boperation\b/, /\boperiert\b/, /\bdiagnose\b/]],
    ["Arbeit", [/\barbeit(en|splatz|stag|skollege[n]?|skollegin)?\b/, /\bjob\b/, /\bchef(in)?\b/, /\bkolleg(e|en|in|innen)\b/, /\bfeierabend\b/, /\bbuero\b/, /\bkuendig/, /\bgekuendigt\b/, /\bkund(e|en|in)\b/, /\bschicht\b/, /\bueberstunden\b/]],
    ["Alltagsprobleme", [/\bhaushalt/, /\bpapierkram\b/, /\beinkauf/, /\btermin/, /\banruf/, /\broutine/, /\btagesplan/, /\btagesstruktur/,
      /\bbehoerde/, /\bwaesche\b/, /\bputzen\b/, /\baufraeumen\b/, /\bessen\b/, /\btrinke\b/, /\bvor die tuer\b/]],
    ["Positive Momente", [/\bfreue? mich\b/, /\bfreude\b/, /\bgefreut\b/, /\bschoen(e[nrs]?)?\b/, /\bgelungen\b/, /\bgelacht\b/, /\blachen\b/, /\bstolz\b/, /\bleichter\b/,
      /\bgut getan\b/, /\bgutgetan\b/, /\btat gut\b/, /\bgluecklich/, /\bdankbar\b/, /\bgeschafft\b/, /\bguter tag\b/, /\bgenossen\b/]]
  ];
  // Verneinung kurz vor einem positiven Wort („nicht schön“, „nichts geschafft“, „kein guter Tag“)
  const VERNEINUNG = /\b(nicht|nichts|kein|keine|keinen|keiner|nie|niemals|kaum|wenig)( \S+){0,2} $/;

  function themaErkennen(text) {
    const n = normalisieren(text);
    let bestes = null, punkteBest = 0;
    for (const [thema, regeln] of REGELN) {
      let punkte = 0;
      for (const regel of regeln) {
        const re = new RegExp(regel.source, "g");
        let m;
        while ((m = re.exec(n))) {
          if (thema === "Positive Momente" && VERNEINUNG.test(n.slice(0, m.index))) continue;
          punkte++;
          break; // jede Regel zählt höchstens einmal
        }
      }
      if (punkte > punkteBest) { bestes = thema; punkteBest = punkte; }
    }
    return bestes;
  }

  /* ================= Absichten ================= */
  const ABSICHTEN = [
    ["hilftNicht", /\b((hilft|bringt|nuetzt) (mir )?(\w+ ){0,2}(nicht|nichts|auch nicht)|(hat|haben) (mir )?(\w+ )?nicht(s)? geholfen|du (verstehst|kapierst|raffst) (mich |es |das )?(\w+ )?(nicht|gar nichts|nichts)|(fuehle mich|ich werde) (\w+ ){0,3}nicht verstanden|du bist (\w+ )?keine hilfe|du hoerst (mir )?(\w+ )?nicht zu|das passt (\w+ )?nicht|bloede antwort|dumme antwort)\b/],
    ["transparenz", /\b(bist du (ein |eine )?(mensch|echt|real|ki|roboter|bot|computer|maschine|programm)|wer bist du|was bist du|redest du mit mir|liest das jemand)\b/],
    ["faehigkeit", /\b(was kannst du|kannst du mir helfen|wie kannst du (mir )?helfen|hilfst du mir|was machst du hier)\b/],
    ["zuhoeren", /\b(einfach nur zuhoeren|nur zuhoeren|keine tipps|keinen rat|keine ratschlaege|nicht beraten|hoer (mir )?(einfach )?zu)\b/],
    ["schritt", /\b(kleinen schritt|was soll ich (jetzt )?tun|was kann ich (jetzt )?(machen|tun)|eine loesung|einen rat|einen tipp|was hilft)\b/],
    ["guteNacht", /\b(gute nacht|schlaf gut|ich geh(e)? (jetzt )?schlafen)\b/],
    ["abschied", /\b(tschuess|tschau|ciao|bis (morgen|bald|spaeter|dann)|auf wiedersehen|ich muss (jetzt )?(los|weg|gehen)|mach'?s gut)\b/],
    ["wieGehts", /\b(wie geht'?s( dir)?|wie geht es dir|und dir|alles gut bei dir)\b/],
    ["entschuldigung", /^ (sorry|entschuldigung|entschuldige|tut mir leid)( [a-z]+){0,5} $/],
    ["langeweile", /\b(mir ist (so |total )?langweilig|langeweile)\b/],
    ["gehtMittel", /\b(so ?la ?la|geht so|es geht so|mittelmaessig|mal so mal so|weder gut noch schlecht|ganz okay|ganz ok)\b/],
    ["gehtSchlecht", /\b(mir geht(s| es|'s)? (heute |gerade |im moment |momentan )?(echt |so |sehr |richtig |ziemlich |total |wirklich |gar |ueberhaupt )?(nicht (so |besonders |wirklich |sehr )?gut|schlecht|mies|beschissen|dreckig|elend|bescheiden)|fuehle? mich (heute |gerade )?(echt |so |sehr |richtig |ziemlich |total )?(schlecht|mies|elend|nicht (so |besonders )?(gut|wohl)))\b/],
    ["gehtGut", /\b(mir geht(s| es|'s)? (heute |gerade |im moment |momentan )?(eigentlich |echt |so |sehr |richtig |ziemlich |ganz |wieder )?(gut|super|prima|besser|blendend)|fuehle? mich (heute |gerade )?(echt |so |sehr |richtig |ganz |wieder )?(gut|wohl|super|besser))\b/],
    ["danke", /\b(danke|dankeschoen|vielen dank|hat (mir )?(gut )?geholfen|das tat gut)\b/]
  ];
  const GRUSS = /^ (hallo|hi|hey|huhu|moin|servus|guten (morgen|tag|abend)|gruess? (dich|gott))( [a-z]+)?( [a-z]+)? $/;
  const ZUSTIMMUNG = /^ (ja|jaa+|jo|genau|stimmt|richtig|eher ja|ja genau|ja schon|kann sein|vielleicht|irgendwie schon|ein bisschen|schon|ok|okay)( [a-z]+){0,4} $/;
  const NEIN = /^ (nein|nee|noe|ne|eher nicht|lieber nicht|nicht wirklich|gar nicht|auf keinen fall)( [a-z]+){0,3} $/;
  const UNKLAR = /\b(weiss (ich )?nicht|keine ahnung|weiss nicht|keinen plan|kann ich nicht sagen|schwer zu sagen)\b/;

  /** Jemand ist gestorben (ein Mensch oder ein Tier, kein Akku) */
  const TRAUERFALL = /\b((ist|sind|war|wurde) (\w+ ){0,6}(gestorben|verstorben|beerdigt|eingeschlaefert)|(gestorben|verstorben|beerdigt|eingeschlaefert) (ist|sind|wurde)|beerdigung|trauerfeier|todesfall)\b|\b(mann|frau|mutter|vater|mama|papa|oma|opa|bruder|schwester|sohn|tochter|kind|baby|freund|freundin|hund|katze|partner|partnerin) (\w+ )?ist (\w+ ){0,3}tot\b/;
  /** Kein Thema erkannt, aber der Satz klingt belastet */
  const BELASTET = /\b(nicht|nichts|kein\w*|nie|niemals|niemand\w*|schlimm\w*|furchtbar\w*|schrecklich\w*|grausam\w*|weh|schmerz\w*|leer|leere|hass\w*|kaputt|zerbroch\w*|verlass\w*|verlor\w*|hilfe|schrei\w*|dunkel\w*|egal|muede|satt|genug|aufgeb\w*|ertrag\w*|aushalt\w*|leid|quael\w*|qual|schwer\w*|verzweif\w*|schluss|ende|trink\w*|alkohol|drogen|blut\w*)\b/;

  function absichtErkennen(text) {
    const n = normalisieren(text);
    const woerter = n.trim().split(" ").filter(Boolean).length;
    for (const [art, re] of ABSICHTEN) if (re.test(n)) {
      // „danke“ oder Abschied nur, wenn die Nachricht kurz ist (sonst steckt meist ein Thema darin)
      if ((art === "danke" || art === "abschied" || art === "guteNacht") && woerter > 8) continue;
      return art;
    }
    if (GRUSS.test(n)) return "gruss";
    if (UNKLAR.test(n) && woerter <= 8) return "unklar";
    if (NEIN.test(n)) return "nein";
    if (ZUSTIMMUNG.test(n)) return "zustimmung";
    return null;
  }

  /* ================= Name ================= */
  function nameBereinigen(name) {
    const n = String(name || "").replace(/[\u0000-\u001f<>{}]/g, "").replace(/\s+/g, " ").trim();
    return n.length > 40 ? "" : n;
  }

  /* ================= Ein Gespräch ================= */
  function erstellen(optionen) {
    const o = optionen || {};
    const texte = o.texte || root.LIFE_BEGLEITER;
    const zufall = o.zufall || Math.random;
    let gemerkt = {};          // Pool-Schlüssel → Set der benutzten Stellen
    let letzteAntwort = "";
    let modus = "open";        // "open" | "listen" | "step"
    let thema = null, tiefe = 0, angeboten = {}, nameGenannt = false, antworten = 0, ohneFrage = 0, trauer = false;

    /** Wählt einen Satz aus einem Vorrat, der in diesem Gespräch noch nicht vorkam. */
    function waehle(schluessel, liste) {
      if (!liste || !liste.length) return "";
      let benutzt = gemerkt[schluessel] || (gemerkt[schluessel] = new Set());
      let frei = liste.map((_, i) => i).filter((i) => !benutzt.has(i));
      if (!frei.length) {
        // alle einmal benutzt: von vorn, aber nie direkt denselben Satz wie zuletzt
        const zuletzt = benutzt.zuletzt;
        benutzt = gemerkt[schluessel] = new Set();
        frei = liste.map((_, i) => i).filter((i) => i !== zuletzt || liste.length === 1);
      }
      const i = frei[Math.floor(zufall() * frei.length) % frei.length];
      benutzt.add(i); benutzt.zuletzt = i;
      return liste[i];
    }

    function frageZumThema(t, profil) {
      const p = (profil && profil.supportStyle) || "mix";
      const d = texte.themen[t];
      if (modus === "listen" || p === "listen") return waehle(t + ".zuhoeren", d.zuhoeren);
      if (modus === "step" || p === "steps") return waehle(t + ".schritte", d.schritte);
      if (p === "questions") return waehle(t + ".nachfragen", d.nachfragen);
      // gemischt: meist verstehen, ab und zu einfach zuhören
      return tiefe % 3 === 2 ? waehle(t + ".zuhoeren", d.zuhoeren) : waehle(t + ".nachfragen", d.nachfragen);
    }

    function anrede(profil) {
      const name = nameBereinigen(profil && profil.name);
      if (!name || nameGenannt) return "";
      nameGenannt = true;
      return waehle("anrede", texte.allgemein.anrede).replace("{name}", name) + " ";
    }

    function fertig(antwort) {
      // Sicherheitsnetz: nie zweimal hintereinander exakt dieselbe Antwort
      if (antwort.text === letzteAntwort) antwort.text = waehle("bestaetigung", texte.allgemein.bestaetigung) + " " + antwort.text;
      letzteAntwort = antwort.text;
      antworten++;
      return antwort;
    }

    function themaAntwort(t, profil) {
      const d = texte.themen[t];
      const wechsel = !!thema && t !== thema && antworten > 0;
      if (t !== thema) { thema = t; tiefe = 0; }
      let text;
      const lang = woerterZahl >= 45 ? waehle("langerText", texte.allgemein.langerText) + " " : "";
      if (tiefe === 0) {
        text = (wechsel ? waehle("uebergang", texte.allgemein.uebergang) + " " : lang || anrede(profil)) + waehle(t + ".einstiege", d.einstiege) + " " + frageZumThema(t, profil);
      } else if (tiefe >= 3 && !angeboten[t]) {
        angeboten[t] = true;
        tiefe++;
        return fertig({ text: waehle("bestaetigung", texte.allgemein.bestaetigung) + " " + waehle(t + ".abschluss", d.abschluss), angebot: d.angebot, thema: t });
      } else if (tiefe >= 2 && antworten - ohneFrage >= 4 && modus !== "step") {
        // Ein Gespräch ist kein Fragebogen: ab und zu bleibt ein Satz ohne Frage stehen
        ohneFrage = antworten;
        text = (lang || waehle("bestaetigung", texte.allgemein.bestaetigung) + " ") + waehle("raum", texte.allgemein.raum);
      } else {
        text = (lang || waehle("bestaetigung", texte.allgemein.bestaetigung) + " ") + frageZumThema(t, profil);
      }
      tiefe++;
      return fertig({ text, thema: t });
    }

    let woerterZahl = 0;
    /** Antwort auf eine freie Nachricht (nach der Sicherheitsprüfung). */
    function antwort(text, profil) {
      const a = texte.allgemein;
      const absicht = absichtErkennen(text);
      const erkannt = themaErkennen(text);
      woerterZahl = normalisieren(text).trim().split(" ").length;

      if (absicht === "hilftNicht") return fertig({ text: waehle("hilftNicht", a.hilftNicht), angebot: texte.hilfeAngebot });
      if (!trauer && TRAUERFALL.test(normalisieren(text))) {
        trauer = true; thema = "Traurigkeit"; tiefe = Math.max(tiefe, 1);
        return fertig({ text: waehle("trauerfall", a.trauerfall), thema });
      }
      if (absicht === "transparenz") return fertig({ text: a.transparenz });
      if (absicht === "faehigkeit") return fertig({ text: a.faehigkeit, angebot: texte.hilfeAngebot });
      if (absicht === "zuhoeren") { modus = "listen"; return fertig({ text: a.modusZuhoeren, modus }); }
      if (absicht === "schritt") {
        modus = "step";
        const t = erkannt || thema;
        return fertig({ text: t ? waehle(t + ".schritte", texte.themen[t].schritte) : waehle("schritt", a.schritt), modus, thema: t || undefined });
      }
      if (absicht === "guteNacht") return fertig({ text: waehle("guteNacht", a.guteNacht) });
      if (absicht === "abschied") return fertig({ text: waehle("abschied", a.abschied) });
      if (absicht === "danke" && !erkannt) return fertig({ text: waehle("danke", a.danke) });
      if (absicht === "gruss") {
        const name = nameBereinigen(profil && profil.name);
        if (name && !nameGenannt) { nameGenannt = true; return fertig({ text: waehle("anredeGruss", a.anredeGruss).replace("{name}", name) }); }
        return fertig({ text: waehle("begruessung", a.begruessung) });
      }

      if (absicht === "wieGehts" && woerterZahl <= 10) return fertig({ text: waehle("wieGehts", a.wieGehts) });
      if (absicht === "entschuldigung") return fertig({ text: waehle("entschuldigung", a.entschuldigung) });
      if (absicht === "nein") return fertig({ text: modus === "listen" ? waehle("raum", a.raum) : waehle("nein", a.nein) });
      // „Mir geht es gut/schlecht“ nur, wenn kein genaueres Thema genannt ist
      if (absicht === "gehtSchlecht" && (!erkannt || erkannt === "Positive Momente")) return fertig({ text: anrede(profil) + (modus === "listen" ? waehle("zuhoeren", a.zuhoeren) : waehle("gehtSchlecht", a.gehtSchlecht)) });
      if (absicht === "gehtGut" && (!erkannt || erkannt === "Positive Momente")) return fertig({ text: waehle("gehtGut", a.gehtGut) });
      if (absicht === "gehtMittel" && !erkannt) return fertig({ text: waehle("gehtMittel", a.gehtMittel) });
      if (absicht === "langeweile" && !erkannt) return fertig({ text: waehle("langeweile", a.langeweile), angebot: { seite: "steps", text: "Kleine Schritte ansehen" } });
      if (erkannt === "Schlafprobleme" && thema !== erkannt && modus === "open" && /\bmuede\b/.test(normalisieren(text)) && !/\b(schlaf|einschlaf|nacht|naecht|wach)/.test(normalisieren(text))) {
        thema = erkannt; tiefe = 1;
        return fertig({ text: anrede(profil) + waehle("muede", a.muede), thema });
      }
      if (erkannt) return themaAntwort(erkannt, profil);

      if (absicht === "unklar") {
        // höchstens eine Frage pro Antwort: Enthält der Satz schon eine Frage, kommt keine zweite dazu
        const satz = waehle("unklar", a.unklar);
        return fertig({ text: satz + (thema && modus !== "listen" && !satz.includes("?") ? " " + frageZumThema(thema, profil) : "") });
      }
      // Zustimmung oder längere Antwort im laufenden Thema: beim Thema bleiben
      if (thema && (absicht === "zustimmung" || normalisieren(text).trim().split(" ").length >= 4)) return themaAntwort(thema, profil);
      if (modus === "listen") return fertig({ text: waehle("zuhoeren", a.zuhoeren) });
      if (modus === "step") return fertig({ text: waehle("schritt", a.schritt) });
      if (BELASTET.test(normalisieren(text))) return fertig({ text: waehle("vorsichtig", a.vorsichtig), angebot: texte.hilfeAngebot });
      return fertig({ text: waehle("offen", a.offen) });
    }

    /** Einstieg über eine der 200 Situationen. */
    function situation(t, index, titel, profil) {
      const liste = texte.situationen[t];
      const eigener = liste && liste[index];
      if (/ratschl/i.test(String(titel || ""))) modus = "listen";
      thema = t; tiefe = 1;
      const text = eigener ? anrede(profil) + eigener : anrede(profil) + waehle(t + ".einstiege", texte.themen[t].einstiege) + " " + frageZumThema(t, profil);
      return fertig({ text, thema: t, modus: modus === "listen" ? "listen" : undefined });
    }

    function modusSetzen(m) { modus = m === "listen" || m === "step" ? m : "open"; return modus; }
    function zuruecksetzen() {
      gemerkt = {}; letzteAntwort = ""; modus = "open"; thema = null; tiefe = 0; angeboten = {}; nameGenannt = false; antworten = 0; ohneFrage = 0; trauer = false;
    }
    /** Erster Satz im Gespräch. abschnitt: "morgen" | "tag" | "abend" | "nacht" */
    function ankommen(abschnitt) { return waehle("ankommen." + abschnitt, texte.allgemein.ankommen[abschnitt] || texte.allgemein.ankommen.tag); }
    return {
      ankommen, antwort, situation, modusSetzen, zuruecksetzen,
      zustand: () => ({ modus, thema, tiefe, antworten })
    };
  }

  const api = { erstellen, themaErkennen, absichtErkennen, normalisieren, nameBereinigen, version: "2.0.1" };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.LifeBegleiter = api;
})(typeof window !== "undefined" ? window : globalThis);
