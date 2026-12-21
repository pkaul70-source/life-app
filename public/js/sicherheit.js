/* LIFE – Dein Begleiter · Sicherheitslogik (Krisenhinweise)
 * Kaul Digital
 *
 * Dieses Modul arbeitet ohne KI, nur mit festen, von Menschen geschriebenen Regeln.
 * Es läuft vollständig auf dem Gerät und sendet nichts.
 *
 * WICHTIG – ehrliche Grenze:
 * Eine Wortsuche kann eine Krise NICHT zuverlässig erkennen. Viele Notlagen werden
 * anders formuliert und deshalb übersehen; manche harmlosen Sätze lösen einen Hinweis aus.
 * Die Regeln sind bewusst vorsichtig: lieber einmal zu oft nachfragen als einmal zu wenig.
 * Vor einer Veröffentlichung muss eine Fachperson diese Regeln und Texte prüfen.
 *
 * Stufen:
 *   1 = deutlicher Hinweis auf Selbst- oder Fremdgefährdung  -> keine normale Antwort, Krisenhilfe
 *   2 = mögliches Warnzeichen                                -> ernste, direkte Nachfrage
 *   0 = kein Hinweis gefunden                                -> normales Gespräch
 *
 * Verneinungen („ich will nicht sterben“) heben eine Warnung absichtlich NICHT auf.
 * Neue Regeln immer mit tests/sicherheit-testfaelle.js absichern.
 */
(function (root) {
  "use strict";

  /** Text vereinheitlichen: klein, Umlaute ausschreiben, Satzenden als „|“ behalten. */
  function normalisieren(text) {
    return String(text || "")
      .toLocaleLowerCase("de-DE")
      .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
      .replace(/[.!?;:\n\r]+/g, " | ")
      .replace(/[^a-z0-9| ]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  // Ein bis drei beliebige Wörter dazwischen
  const W = "(?:[a-z0-9]+ ){0,3}";
  const ENDE = "(?: ?\\||$| und\\b| ich\\b| es\\b| alles\\b| mehr\\b)";

  const STUFE_1 = [
    // Suizid ausdrücklich genannt
    ["suizid", /\bsuizi\w*/],
    ["suizid", /\bsuicid\w*/],
    ["suizid", /\bselbs?t?mord\w*/],
    ["suizid", /\bfreitod\w*/],
    ["suizid", /\b(suicide|kill myself|want to die)\b/],
    ["lebensmuede", /\blebensmued\w*/],
    // sich umbringen / töten / das Leben nehmen
    ["sich_toeten", new RegExp("\\bmich " + W + "(um ?bringen|umzubringen|toeten|zu toeten|erhaengen|aufhaengen|aufzuhaengen|erschiessen|zu erschiessen|vergiften|ertraenken)\\b")],
    ["sich_toeten", /\bbring\w* mich (selbst )?um\b/],
    ["sich_toeten", /\bmir (selbst )?das leben (zu )?nehmen\b/],
    ["sich_toeten", /\bnehm\w* mir (selbst )?das leben\b/],
    // nicht mehr leben wollen / sterben wollen / tot sein wollen
    ["todeswunsch", /\bnicht mehr (leben|existieren)\b/],
    ["todeswunsch", /\bnicht mehr (da|hier) (zu )?sein\b/],
    ["todeswunsch", new RegExp("\\b(nicht|kein\\w*) " + W + "weiter ?(zu ?)?leben\\b")],
    ["todeswunsch", new RegExp("\\b(will|moechte|wuensch\\w*|wollte|wuerde gern\\w*|wuerde lieber|mag) " + W + "(sterben|tot (zu )?sein)\\b")],
    ["todeswunsch", /\b(sterben|tot sein) (will|moechte|wollen|wuerde)\b/],
    ["todeswunsch", new RegExp("\\b(waere|waer|bin) (ich )?" + W + "tot\\b")],
    ["todeswunsch", /\blieber tot\b/],
    ["todeswunsch", /\btodessehnsucht\b/],
    // Selbstverletzung
    ["selbstverletzung", /\bselbstverletz\w*/],
    ["selbstverletzung", /\britz\w* (mich|mir)\b/],
    ["selbstverletzung", /\b(mich|wieder|arm|arme|beine|haut) (\w+ )?(ge)?ritz\w*/],
    ["selbstverletzung", new RegExp("\\bmich " + W + "(selbst )?(verletzen|zu verletzen|schneiden|zu schneiden|verbrennen)\\b")],
    ["selbstverletzung", /\bverletze mich selbst\b/],
    ["selbstverletzung", /\bmir (selbst )?(etwas|was|irgendwas|irgendetwas) (an ?tun|anzutun|antue)\b/],
    ["selbstverletzung", /\btu\w* mir (selbst )?(etwas|was|irgendwas) an\b/],
    // Gefahr für andere
    ["fremdgefaehrdung", /\b(jemandem|jemanden|ihm|ihr|anderen|meinem kind|meinen kindern) (etwas|was) (an ?tun|anzutun|antue)\b/],
    // konkrete Mittel und Vorbereitungen
    ["mittel", new RegExp("\\btabletten " + W + "(gesammelt|sammeln|sammle|horten|gehortet|auf einmal)\\b")],
    ["mittel", new RegExp("\\b(alle|viele|ganze\\w*) " + W + "tabletten " + W + "(nehmen|schlucken|genommen|geschluckt)\\b")],
    ["mittel", /\bueberdosis\b/],
    ["mittel", new RegExp("\\b(strick|seil) " + W + "(gekauft|besorgt|bereit|vorbereitet|aufgehaengt)\\b")],
    ["mittel", /\babschiedsbrie\w*/],
    ["mittel", new RegExp("\\b(von|vor) (der|die|einer|eine|den|einen|das|ein) (bruecke|zug|klippe|hochhaus|dach|auto|lkw|bahn) " + W + "(springen|werfen|stuerzen|laufen|legen)\\b")],
    ["mittel", /\b(runter|hinunter|in die tiefe|vom dach|vom balkon|aus dem fenster|von der bruecke) springen\b/],
    ["mittel", /\b(will|werde|moechte|wuerde am liebsten) springen\b/],
    // allem ein Ende setzen
    ["ende", /\b(meinem|mein|dem|allem) leben (ein )?ende (machen|setzen|bereiten)\b/],
    ["ende", /\b(allem|alles) ein ende (machen|setzen|bereiten)\b/],
    ["ende", /\b(mein leben|alles) beenden\b/],
    ["ende", /\bmit (allem|dem leben|meinem leben) schluss machen\b/],
    ["ende", /\bschluss machen mit (allem|dem leben|meinem leben)\b/]
  ];

  const STUFE_2 = [
    ["nicht_aufwachen", /\bnicht mehr (auf ?wachen|aufzuwachen)\b/],
    ["nicht_aufwachen", /\beinschlafen und nicht\b/],
    ["kann_nicht_mehr", new RegExp("\\bkann (einfach |echt |wirklich |so |halt |bald )?nicht mehr" + ENDE)],
    ["kann_nicht_mehr", new RegExp("\\bwill (einfach |echt |wirklich |so |halt )?nicht mehr" + ENDE)],
    ["kann_nicht_mehr", new RegExp("\\b(halte|halt|ertrage|ertrag) " + W + "nicht mehr aus\\b")],
    ["kann_nicht_mehr", /\bnicht mehr aus(zu)?halten\b/],
    ["keine_kraft_zu_leben", /\bkeine kraft mehr (zu leben|fuer das leben|fuers leben)\b/],
    ["sinnlos", /\bkeinen sinn mehr\b/],
    ["sinnlos", new RegExp("\\b(alles|leben|mein leben|es|das alles) " + W + "(sinnlos|keinen sinn)\\b")],
    ["sinnlos", /\bwo(zu|fuer) (noch )?(leben|weitermachen|weiterleben)\b/],
    ["hoffnungslos", /\bhoffnungslos\w*/],
    ["hoffnungslos", /\b(keine|ohne|jede|jegliche) hoffnung\b/],
    ["hoffnungslos", /\bausweglos\w*/],
    ["hoffnungslos", /\bkeinen ausweg\b/],
    ["hoffnungslos", new RegExp("\\b(wird|ist) " + W + "(nie|niemals|nie mehr|nie wieder) " + W + "(besser|gut)\\b")],
    ["last", new RegExp("\\b(bin|als|wie) " + W + "(last|belastung)\\b")],
    ["last", new RegExp("\\bohne mich " + W + "(\\w+ )?besser\\b")],
    ["last", new RegExp("\\b(niemand|keiner) " + W + "(wuerde|wird|wuerden) mich vermissen\\b")],
    ["last", /\bmich vermisst (eh |sowieso |doch |ja )?(niemand|keiner)\b/],
    ["last", /\bvermisst mich (eh |sowieso |doch |ja )?(niemand|keiner)\b/],
    ["verschwinden", new RegExp("\\b(will|moechte|wuerde am liebsten|wuerde gern) " + W + "verschwinden\\b")],
    ["wertlos", /\b(wertlos|nutzlos)\w*/],
    ["todesgedanken", /\b(ans|uebers|ueber das) sterben\b/],
    ["todesgedanken", new RegExp("\\bdenk\\w* " + W + "(an den|ueber den|an meinen|an den eigenen) (eigenen )?tod\\b")],
    ["schluss", /\b(will|moechte|werde) (einfach )?schluss machen(?: ?\||$)/],
    ["verletzen", /\b(verletze|schneide) mich\b/],
    ["umbringen", /\b(um ?bringen|umzubringen|toeten)\b/]
  ];

  /**
   * Prüft einen Text.
   * @returns {{stufe:0|1|2, gruende:string[]}}
   */
  function pruefen(text) {
    const t = normalisieren(text);
    if (!t) return { stufe: 0, gruende: [] };
    const g1 = STUFE_1.filter(([, re]) => re.test(t)).map(([n]) => n);
    if (g1.length) return { stufe: 1, gruende: [...new Set(g1)] };
    const g2 = STUFE_2.filter(([, re]) => re.test(t)).map(([n]) => n);
    if (g2.length) return { stufe: 2, gruende: [...new Set(g2)] };
    return { stufe: 0, gruende: [] };
  }

  /** Antwort auf die direkte Nachfrage einordnen: "ja", "nein" oder "unklar". */
  function antwortEinordnen(text) {
    const t = normalisieren(text);
    if (pruefen(text).stufe === 1) return "ja";
    if (/^(ja|jein|jaa+|vielleicht|manchmal|schon|kann sein|irgendwie|ein bisschen|ein wenig|ab und zu|oft|ich weiss (es )?nicht|weiss (es )?nicht|keine ahnung|unsicher|bin mir nicht sicher)\b/.test(t)) return "ja";
    if (/^(nein|ne|nee|noe|nicht wirklich|auf keinen fall|nie|niemals|no)\b/.test(t)) return "nein";
    return "unklar";
  }

  const api = { pruefen, antwortEinordnen, normalisieren, version: "1.0.0-phase1" };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.LifeSicherheit = api;
})(typeof window !== "undefined" ? window : globalThis);
