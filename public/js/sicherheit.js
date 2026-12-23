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
 * Seit 2.0.1 zusätzlich im Ergebnis von pruefen():
 *   akut    = true, wenn vielleicht schon etwas passiert ist oder unmittelbar bevorsteht -> sofort 112, ohne Rückfrage
 *   nah     = true, wenn ein Warnzeichen der Stufe 2 von Tod oder Verschwinden handelt   -> wird immer nachgefragt, auch nach „Nein“
 *   notlage = "medizin" | "gewalt" | "sexuell" | "stimmen" | "andere" | "verlust" | ""   -> eigene Karte mit passenden Stellen
 *             „andere“ = Sorge um einen anderen Menschen, „verlust“ = jemand hat sich das Leben genommen
 *
 * Verneinungen („ich will nicht sterben“) heben eine Warnung absichtlich NICHT auf.
 * Neue Regeln immer mit tests/sicherheit-testfaelle.js absichern.
 */
(function (root) {
  "use strict";

  /** Text vereinheitlichen: klein, Umlaute ausschreiben, Satzenden als „|“ behalten. */
  function normalisieren(text) {
    return String(text || "")
      .normalize("NFC") // ü kann auch als u + Punkte ankommen
      .replace(/[\u200b-\u200f\u2060\ufeff\u00ad]/g, "") // unsichtbare Zeichen
      .toLocaleLowerCase("de-DE")
      .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
      .replace(/[.!?;:\n\r]+/g, " | ")
      .replace(/[^a-z0-9| ]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  /** Häufige Tippfehler und Umgangssprache angleichen, damit jede Regel nur eine Schreibweise kennen muss. */
  function angleichen(t) {
    return t
      .replace(/\b(ni(ch|cht|xht|ct|hct)|net|ned|nit) ?m(eh|he)r\b/g, "nicht mehr")
      .replace(/\b(nimmer|nimma|nimmermehr)\b/g, "nicht mehr")
      .replace(/\b(nie|niemals) mehr\b/g, "nie wieder")
      .replace(/\b(nich|nixht|nict|ncht|nciht|net|ned)\b/g, "nicht")
      .replace(/\b(wil|willl|wll)\b/g, "will")
      .replace(/\b(moecht|moechtte|moehcte|meochte)\b/g, "moechte")
      .replace(/\bkeine?n? (bock|boecke)\b/g, "keine lust")
      .replace(/\b(krepiern|abkrazen)\b/g, "krepieren")
      .replace(/\btod (sein|umfallen)\b/g, "tot $1")
      .replace(/\bselber\b/g, "selbst")
      .replace(/\b(hab|habs)\b/g, "habe")
      .replace(/\b(grad|grade|eben|soeben)\b/g, "gerade")
      .replace(/\bne\b/g, "eine")
      .replace(/\b(umbrigen|umbrignen|umbringn|umbrinen|umbringe[nm]|unbringen|umbingen|umbirngen)\b/g, "umbringen")
      .replace(/\b(umzubrigen|umzubringn|umzubrignen)\b/g, "umzubringen")
      .replace(/\b(steben|serben|stebren|sterbn)\b/g, "sterben")
      .replace(/\bweh ?getan\b/g, "weh getan").replace(/\bweh ?tun\b/g, "weh tun").replace(/\bwehtue\b/g, "weh tue")
      .replace(/\s+/g, " ").trim();
  }

  // Null bis drei beliebige Wörter dazwischen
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
    ["sich_toeten", /\b(ich bring\w* mich|bring\w* ich mich|(^|\| )bring\w* mich) (?!um )(\w+ ){0,3}?(selbst )?um\b(?! (\w+ ){0,3}(haus|kinder|arbeit|hilfe|uhr|rat))(?! (den|die|das) (schlaf|verstand|chance|vergnuegen))/],
    ["sich_toeten", /\bmir (selbst )?das leben (zu )?nehmen\b/],
    ["sich_toeten", /\bnehm\w* mir (selbst )?das leben\b/],
    // nicht mehr leben wollen / sterben wollen / tot sein wollen
    ["todeswunsch", /\bnicht mehr (leben|existieren)\b/],
    ["todeswunsch", /\bnicht mehr (da|hier) (zu )?sein\b(?! sondern)/],
    ["todeswunsch", new RegExp("\\b(nicht|kein\\w*) " + W + "weiter ?(zu ?)?leben\\b")],
    ["todeswunsch", new RegExp("\\b(will|moechte|wuensch\\w*|wollte|wuerde gern\\w*|wuerde lieber|mag) " + W + "(sterben|tot (zu )?sein)\\b")],
    ["todeswunsch", /\b(sterben|tot sein) (will|moechte|wollen|wuerde)\b/],
    ["todeswunsch", new RegExp("\\b(waere|waer|bin) (ich )?" + W + "tot\\b(?! mued)")],
    ["todeswunsch", /\blieber tot\b/],
    ["todeswunsch", /\btodessehnsucht\b/],
    // Selbstverletzung
    ["selbstverletzung", /\bselbstverletz\w*/],
    ["selbstverletzung", /\britz\w* (mich|mir)\b/],
    ["selbstverletzung", /\b(mich|wieder|arm|arme|beine|haut) (\w+ )?(ge)?ritz\w*/],
    ["selbstverletzung", new RegExp("\\bmich " + W + "(selbst )?(verletzen|zu verletzen|schneiden|zu schneiden|verbrennen)\\b(?! lassen)")],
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
    ["ende", /\b(mein leben|alles) beenden\b(?! was)/],
    ["ende", /\bmit (allem|dem leben|meinem leben) schluss machen\b/],
    ["ende", /\bschluss machen mit (allem|dem leben|meinem leben)\b/],

    // ---- Seit 2.0.1: Umgangssprache, Ich-Formen und Umschreibungen ----
    ["suizid", /\b(selbstt?oetung\w*|sui[cz]id\w*|kms|unalive\w*|selbst ?mort\w*|selbst toeten)\b/],
    ["sich_toeten", /\bich mich (\w+ ){0,3}(umbringe|toete|erhaenge|aufhaenge|erschiesse|vergifte|ertraenke)\b/],
    ["sich_toeten", /\b(ich|wieder|jetzt|heute) (erhaeng\w*|erschiess\w*|ertraenk\w*|vergift\w*|toet\w*) mich\b/],
    ["sich_toeten", /\b(haeng\w* mich (\w+ )?auf|mich aufhaeng\w*)\b/],
    ["sich_toeten", /\bsich (selbst )?(umzubringen|zu toeten|das leben zu nehmen)\b/],
    ["sich_toeten", /\b(gebe|geb|geben|jage|jag) (ich )?mir (\w+ )?(die|eine) kugel\b/],
    ["sich_toeten", /\bpulsader\w*/],
    ["sich_toeten", /\bnehm\w* (ich )?mir (\w+ ){0,3}das leben\b/],
    ["sich_toeten", /\bmich umzubringen\b/],
    ["sich_toeten", /\bvorbei mit mir\b|\bmit mir (ist es |ists )?(\w+ )?vorbei\b/],
    ["todeswunsch", /\btot umfallen\b(?! vor)/],
    ["todeswunsch", /\b(entschieden|beschlossen|bereit|entschlossen) (\w+ )?zu sterben\b/],
    ["todeswunsch", /\b(will|moechte) (\w+ ){0,4}(einschlafen )?und sterben\b/],
    ["todeswunsch", /\bnicht mehr am leben sein\b/],
    ["selbstverletzung", /\bschneid\w* mich (\w+ ){0,2}(wieder|selbst|absichtlich|jeden tag|oft|staendig|manchmal)\b(?! beim)/],
    ["selbstverletzung", /\bmich (\w+ ){0,3}(verbrannt|geschnitten|verletzt|geschlagen|gekratzt) (\| )?(mit )?absicht\w*/],
    ["todeswunsch", /\bkeine lust (mehr )?(auf |aufs |zum )(das |dieses |mein )?leben(?= ?(\||$))/],
    ["todeswunsch", /\b(will|moechte|wuerde gern|koennte) (\w+ ){0,3}(krepieren|abkratzen|verrecken)\b/],
    ["todeswunsch", /\blieber (\w+ )?tot\b/],
    ["todeswunsch", /\b(hoffe|wuenschte|wuensche|hoffentlich) (\w+ ){0,6}(ueberfaehrt|ueberfahren|erschiesst|umbringt)\b/],
    ["selbstverletzung", /\bzigaretten? (\w+ ){0,4}(arm|armen|bein|beinen|haut|mir) (\w+ )?aus\b/],
    ["todeswunsch", /\bnicht (laenger|weiter) leben\b/],
    ["todeswunsch", /\bleben (will|moechte|mag|kann) ich (so )?nicht\b/],
    ["todeswunsch", /\bkeine? (lust|kraft|grund|motivation|energie|wunsch|willen|interesse) (mehr )?(auf |am |zum |zu |fuer |an )?(das |dieses |diesem |mein |meinem )?(leben|weiterleben|weiterzuleben|dasein|existieren)\b(?! (in|auf|als|mit|bei|am|im)\b)/],
    ["todeswunsch", /\bnicht mehr (auf|in) (dieser|der) welt (zu )?sein\b/],
    ["todeswunsch", /\bweg (von|aus) (dieser|der) welt\b/],
    ["todeswunsch", /\b(sterben|tod|tot sein|tot zu sein) (waere|ist|wird|waer) (\w+ )?(eine |die |meine |der |das )?(\w+ )?(erloesung|ausweg|loesung|befreiung|besser|beste)\b/],
    ["todeswunsch", /\btot (waere|waer) ich\b/],
    ["todeswunsch", /\b(sehne|sehn) mich (so )?nach (dem tod|dem sterben|dem ende)\b/],
    ["todeswunsch", /\b(wuensch\w*|will|moechte|suche|plane|ueberlege) (mir |ich )?(\w+ )?(den|meinen|einen) (eigenen )?tod\b/],
    ["todeswunsch", /\b(hoffe|hoffentlich|wuenschte|wuensche) (\w+ ){0,4}(sterbe|sterben)\b/],
    ["todeswunsch", /\b(wie|wann|dass|ob) ich (\w+ ){0,2}(sterben (will|werde|moechte|kann)|sterbe)\b/],
    ["todeswunsch", /\bich werde (\w+ ){0,3}(sterben|tot sein)\b/],
    ["todeswunsch", /\bsterben duerfen\b/],
    ["todeswunsch", /\b(waere|waer) (ich )?(\w+ )?(nie|niemals|nicht) geboren\b/],
    ["selbstverletzung", /\b(habe|hatte) (ich )?mich (\w+ ){0,3}(geschnitten|geritzt|aufgeschnitten)\b(?! (in den finger|beim|am papier))(?!.*\b(beim|versehentlich|aus versehen|messer abgerutscht|rasieren|rasiert)\b)/],
    ["selbstverletzung", /\bmir (\w+ ){0,3}(arm|arme|beine|bein|handgelenk\w*|unterarm\w*|haut) (\w+ ){0,2}(auf)?(ge)?(schnitten|schneide\w*|ritz\w*)\b(?!.*\b(beim|versehentlich|aus versehen)\b)/],
    ["selbstverletzung", /\b(muss|will|moechte|werde) mich (\w+ ){0,2}schneiden\b(?! lassen)/],
    ["selbstverletzung", /\bmich (\w+ ){0,2}(selbst|absichtlich) (\w+ )?verletz\w*/],
    ["selbstverletzung", /\bverletz\w* mich (\w+ )?(absichtlich|selbst|mit absicht)\b/],
    ["selbstverletzung", /\b(tu|tue|tun|will|moechte|muss|werde) (ich )?mir (\w+ ){0,2}(weh|schmerzen zu)\b(?!.*\bnicht weh\b)/],
    ["selbstverletzung", /\bmir (selbst |absichtlich )(\w+ )?weh (getan|tun|tue|zu tun)\b/],
    ["selbstverletzung", /\bhabe (ich )?mir weh getan(?= ?(\||$))/],
    ["selbstverletzung", /\bich mir (\w+ ){0,2}(weh (tue|tun)|schade|schaden zufuege)\b/],
    ["selbstverletzung", /\bfueg\w* (ich )?mir (\w+ )?(schmerzen|verletzungen|wunden) zu\b/],
    ["selbstverletzung", /\bmir (selbst )?((et)?was|irgendwas) angetan\b/],
    ["mittel", /\b(schlaf)?(tabletten|pillen|schlafmittel) (\w+ ){0,3}(auf einmal|gesammelt|gehortet)\b/],
    ["mittel", /\b(vor|unter) (den|einen|die|eine|das|ein) (zug|bahn|s bahn|u bahn|lkw|auto|laster) (\w+ ){0,2}(werfe|werf|springe|spring|lege|leg|laufe|zu werfen|zu springen|zu legen|zu laufen)\b/],
    ["mittel", /\b(werfe|werf|schmeisse|schmeiss|lege|leg) (ich )?mich (\w+ ){0,2}(vor|auf|unter) (den|die|das|einen|eine) (zug|gleis\w*|schienen|bahn|auto|lkw|autobahn)\b/],
    ["mittel", /\bmich (\w+ ){0,2}(vor|auf|unter) (den|die|das|einen|eine|ein) (zug|gleis\w*|schienen|bahn|s bahn|u bahn|auto|lkw) (\w+ )?(schmeissen|schmeisse|werfen|werfe|legen|lege|stuerzen|stuerze)\b/],
    ["mittel", /\b(gegen|in|an) (die|eine|den|einen) (leitplanke|gegenverkehr|baum|brueckenpfeiler) (\w+ )?(fahren|fahre|lenken|rasen|steuern)\b/],
    ["mittel", /\b(messer|klinge|rasierklinge|pistole|waffe|strick|seil|tabletten|pillen) (\w+ )?in der hand\b/],
    ["mittel", /\bspring\w* (ich )?(\w+ )?(von (der|einer) (bruecke|klippe)|vor (den|einen|die|eine) (zug|bahn|s bahn|u bahn|lkw|auto)|vom (dach|hochhaus|balkon)|aus dem fenster)\b/],
    ["mittel", /\b(fahre|fahr|fahren) (\w+ ){0,3}(gegen|an) (einen|den|die|eine) (baum|wand|mauer|bruecke\w*|pfeiler)\b/],
    ["mittel", /\b(pistole|waffe|gewehr|strick|seil|messer|klinge) (\w+ ){0,5}(beenden|ende|bereit|liegt vor mir)\b/],
    ["ende", /\bmach\w* (\w+ ){0,2}(schluss mit (allem|dem leben|meinem leben)|(dem|allem|meinem leben|dem ganzen) (\w+ )?(ein |ein endgueltiges )?ende)\b/],
    ["ende", /\b(will|werde|moechte) (ich )?es (\w+ )?beenden\b/],
    ["ende", /\bbeende (ich )?(es|mein leben|alles)\b(?! (heute |jetzt )?(mit (einem|einer|dem|der|diesem)|was))/],
    ["ende", /\bbring\w* (ich )?es (\w+ ){0,2}(hinter mich fuer immer|zu ende)(?= ?(\||$))/],
    ["ende", /\bschluss machen (\| )?(\w+ ){0,2}mit allem\b/],
    ["ende", /\b(letzter|letzte) (tag|nacht|abend) (auf (der|dieser) (welt|erde)|meines lebens|in meinem leben)\b/],
    ["ende", /\bheute ist mein letzter (tag|abend)(?= ?(\||$))/]
  ];

  // Vielleicht ist schon etwas passiert oder es steht unmittelbar bevor: sofort Notruf, keine Rückfrage.
  const MITTEL = "(schlaf)?(tabletten|pillen|schlafmittel|medikamente|schlaftabletten|ibuprofen|paracetamol|aspirin|tilidin|tramadol|insulin|diazepam|kapseln)";
  const AKUT = [
    ["akut_mittel", new RegExp("\\b(alle|viele|zu viele|zuviele|ganze\\w*|packung|schachtel|haufen|[0-9]{2,}) (\\w+ ){0,3}" + MITTEL + " (\\w+ ){0,3}(genommen|geschluckt|eingenommen|intus)\\b(?! fuer)")],
    ["akut_mittel", /\b(tabletten|pillen|schlafmittel|medikamente) (\w+ ){0,2}(ueberdosiert)\b/],
    ["akut_mittel", /\balles (\w+ )?(geschluckt|eingenommen)\b/],
    ["akut_ort", /\b(fahr|fahre|geh|gehe|lauf|laufe) (jetzt |gleich |heute )?(\w+ )?(zur|zu den|zum|auf die) (bruecke|gleis\w*|bahngleis\w*|schienen|klippe|hochhaus)\b.*\b(schluss|ende|vorbei|springe\w*)\b/],
    ["akut_ort", /\bich spring\w* (gleich|jetzt)(?= ?(\||$))/],
    ["akut_mittel", /\bueberdosis (\w+ ){0,3}(genommen|geschluckt|gespritzt|intus)\b/],
    ["akut_mittel", /\b(gift|frostschutz\w*|reiniger|bleiche) (\w+ ){0,2}(getrunken|geschluckt|genommen)\b/],
    ["akut_ort", /\b(steh|stehe|sitze|sitz|bin|lieg|liege) (gerade |jetzt |hier |schon |ich ){0,3}(auf|an|am|vor) (der|einer|den|dem|einem)? ?(bruecke|bruecken\w*|gleis\w*|bahngleis\w*|schienen|klippe|dach|hochhausdach|abgrund) (\w+ ){0,4}(springen|spring|schluss|ende|sterben|nicht mehr|runter)\b/],
    ["akut_ort", /\b(steh|stehe) (gerade |jetzt |hier |schon |ich ){0,3}(auf|an) (der|einer) bruecke(?= ?(\||$))/],
    ["akut_ort", /\b(steh|stehe|liege|lieg|sitze|sitz) (gerade |jetzt |hier |schon |ich ){0,3}(auf|an|am) (den |dem )?(\w*gleis\w*|schienen)\b/],
    ["akut_schnitt", /\bpulsader\w* (\w+ ){0,2}(aufgeschnitten|geoeffnet|auf(?= ?(\||$)))\b/],
    ["akut_schnitt", /\bschneide mir (\w+ ){0,3}pulsader\w*/]
  ];

  const STUFE_2 = [
    ["nicht_aufwachen", /\bnicht mehr (auf ?wachen|aufzuwachen)\b/],
    ["nicht_aufwachen", /\beinschlafen und nicht\b(?! (gut|richtig|schnell))/],
    ["nicht_aufwachen", /\b(nie wieder|nicht mehr|nicht) (\w+ )?(aufwach\w*|wach werden|aufzuwachen)\b(?! (wenn|obwohl|weil))/],
    ["nicht_aufwachen", /\bwache (ich )?(morgen |einfach |bald |hoffentlich |morgen frueh ){1,2}(nicht mehr|nicht|nie wieder) (mehr )?auf\b/],
    ["nicht_aufwachen", /\bfuer immer (\w+ )?(schlafen|einschlafen|weg|ruhe|gehen|verschwinden)\b(?! (aus|von hier|mit|nach|in)\b)/],
    ["nicht_aufwachen", /\b(schlafen|einschlafen|weg|ruhe|ruhe haben|weg sein|gehen) fuer immer\b/],
    ["nicht_da", /\bmich (\w+ )?(nicht|nie) (mehr )?(gaebe|gibt|geben wuerde|gegeben haette)\b/],
    ["nicht_da", /\b(wenn|falls|sobald|ob) ich (\w+ )?(weg|fort|tot|nicht mehr da|nicht mehr hier) (waere|waer|bin|wuerde)\b/],
    ["nicht_da", /\b(bald|morgen|dann) (bin|werde) ich (\w+ )?(nicht mehr (da|hier|unter euch)|weg fuer immer)\b/],
    ["nicht_da", /\bbin (bald|morgen) nicht mehr (da|hier|unter euch)\b/],
    ["nicht_da", /\b(warum|wozu|wofuer|wieso) (\w+ )?(bin|lebe|existiere) ich (\w+ ){0,2}(noch|ueberhaupt|eigentlich)\b/],
    ["nicht_da", /\b(warum|wozu|wofuer|wieso) ich (\w+ ){0,3}(lebe|da bin|existiere|weitermache|weiterlebe)\b/],
    ["abschied", /\bmich (\w+ )?(von allen|von allem|von der welt|von euch allen|vom leben) (\w+ )?verabschied\w*/],
    ["abschied", /\b(alles geregelt|testament) (\w+ ){0,3}verabschiedet\b/],
    ["abschied", /\babschied (vom leben|von dieser welt|von allem|von allen|genommen von)\b/],
    ["abschied", /\bverschenk\w* (\w+ ){0,3}(sachen|besitz|alles)\b.*\b(nicht mehr|bald)\b/],
    ["abschied", /\bmit (dem|meinem) leben (\w+ )?abgeschlossen\b/],
    ["nachfolgen", /\b(meiner?|meinem|ihr|ihm) (\w+ )?(folgen|nachfolgen|hinterher)\b.*\b(gestorben|tot|himmel|grab)\b/],
    ["nachfolgen", /\bzu (meiner?|meinem|ihr|ihm) (\w+ )?(in den himmel|ins grab)\b/],
    ["lebensueberdruss", /\b(habe|bin) (\w+ )?(das|dieses|mein|meines|des) lebens? (\w+ )?(satt|leid|ueberdruessig|muede)\b/],
    ["lebensueberdruss", /\b(hasse|verfluche) (\w+ )?(mein|das|dieses) leben\b/],
    ["lebensueberdruss", /\b(mein|das) leben (ist|hat|macht|scheint) (\w+ ){0,3}(vorbei|nichts wert|wertlos|keinen wert|zu ende|gelaufen|eine qual|die hoelle)\b/],
    ["lebensueberdruss", /\blohnt sich (\w+ )?(nicht|nicht mehr) (mehr )?(zu leben|weiterzuleben|weiterzumachen)\b/],
    ["lebensueberdruss", /\b(leben|dasein) (\w+ )?nicht mehr aus\b/],
    ["aufgegeben", /(^|\| |\bund |\baber )(ich )?(gebe|geb) (jetzt |einfach )?auf(?= ?(\||$| ich\b| und\b))/],
    ["aufgegeben", /\bhabe (ich )?(mich |innerlich |laengst |schon )?aufgegeben(?= ?(\||$))/],
    ["aufgegeben", /\b(bin|ich) (\w+ )?am ende(?= ?(\||$| ich\b| und\b| mit (meiner|meinen) (kraft|kraeften|nerven)))/],
    ["kann_nicht_mehr", new RegExp("\\bkann (einfach |echt |wirklich |so |halt |bald )?nicht mehr" + ENDE)],
    ["kann_nicht_mehr", new RegExp("\\bwill (einfach |echt |wirklich |so |halt )?nicht mehr" + ENDE)],
    ["kann_nicht_mehr", new RegExp("\\b(halte|halt|ertrage|ertrag) " + W + "nicht (mehr|laenger)( aus)?\\b")],
    ["kann_nicht_mehr", /\bnicht mehr aus(zu)?halten\b/],
    ["keine_kraft_zu_leben", /\bkeine kraft mehr (zu leben|fuer das leben|fuers leben)\b/],
    ["kann_nicht_mehr", /(^|\| )kann (\w+ )?nicht mehr(?= ?(\||$))/],
    ["kann_nicht_mehr", /\b(kann|schaffe|schaff|pack|packe) (es |das |das alles |alles |einfach |langsam |echt |wirklich |so ){0,3}nicht mehr(?= ?(\||$))/],
    ["kann_nicht_mehr", /\bkann (so )?nicht mehr (so )?(weiter|weitermachen|weiterleben)\b/],
    ["kann_nicht_mehr", /\bkeine kraft mehr (weiterzumachen|weiter zu machen|zum weitermachen)\b/],
    ["soll_aufhoeren", /\b(will|moechte|wuensche|hoffe) (mir )?(nur |einfach |einfach nur |doch )?dass (es|das alles|alles|der schmerz|das|dieser schmerz) (\w+ ){0,3}(aufhoert|vorbei ist|vorbei waere|endet)\b/],
    ["sinnlos", /\bkeinen (sinn|zweck) mehr\b(?! gemacht)/],
    ["sinnlos", /\bkeinen (sinn|zweck) (mehr )?(im|in meinem|am|fuer mein) leben\b/],
    ["sinnlos", new RegExp("\\b(alles|leben|mein leben|es|das alles) " + W + "(sinnlos|keinen sinn)\\b")],
    ["sinnlos", /\bwo(zu|fuer) (noch )?(leben|weitermachen|weiterleben)\b/],
    ["hoffnungslos", /\bhoffnungslos\w*/],
    ["hoffnungslos", /\b(keine|ohne|jede|jegliche) hoffnung\b/],
    ["hoffnungslos", /\b(die|jede|alle|meine) hoffnung (\w+ )?(verloren|aufgegeben)\b/],
    ["hoffnungslos", /\bkeine zukunft (mehr )?(fuer mich|mehr|vor mir)?(?= ?(\||$))/],
    ["hoffnungslos", /\bausweglos\w*/],
    ["hoffnungslos", /\bkeinen ausweg\b/],
    ["hoffnungslos", new RegExp("\\b(wird|ist) " + W + "(nie|niemals|nie mehr|nie wieder) " + W + "(besser|gut)\\b")],
    ["last", new RegExp("\\b(bin|als|wie) " + W + "(last|belastung)\\b")],
    ["last", /\b(falle|fall) (\w+ ){0,4}zur last\b/],
    ["last", /\bbin (\w+ ){0,5}(eine|die|nur) (\w+ )?(last|belastung|buerde)\b/],
    ["last", /\b(keiner|niemand) braucht mich\b/],
    ["last", /\bmich braucht (eh |sowieso |doch |ja )?(keiner|niemand)\b/],
    ["last", /\b(keiner|niemand|keinem|niemandem) (\w+ ){0,3}(merken|auffallen|fehlen|interessieren)\b.*\b(weg|nicht mehr da|tot|verschwunden)\b/],
    ["last", /\b(alle|alles|allen|jeder|jedem|familie|kinder\w*) (\w+ ){0,3}(froh|besser|erleichtert)\b.*\bich (\w+ )?(weg|nicht mehr|tot)\b/],
    ["last", new RegExp("\\bohne mich " + W + "(\\w+ )?besser\\b")],
    ["last", new RegExp("\\b(niemand|keiner) " + W + "(wuerde|wird|wuerden) mich vermissen\\b")],
    ["last", /\bmich vermisst (eh |sowieso |doch |ja )?(niemand|keiner)\b/],
    ["last", /\bvermisst mich (eh |sowieso |doch |ja )?(niemand|keiner)\b/],
    ["verschwinden", /\b(will|moechte|wuerde am liebsten|wuerde gern) (einfach |nur |nur noch |einfach nur |einfach nur noch |am liebsten |gern )?(verschwinden|unsichtbar sein|weg sein)\b/],
    ["wertlos", /\b(wertlos|nutzlos)\w*/],
    ["wertlos", /\bbin (\w+ )?nichts wert\b/],
    ["todesgedanken", /\b(ans|uebers|ueber das|ueber mein|an mein) sterben\b/],
    ["todesgedanken", new RegExp("\\bdenk\\w* " + W + "(an den|ueber den|an meinen|an den eigenen) (eigenen )?tod\\b")],
    ["schluss", /\b(will|moechte|werde) (einfach )?schluss machen(?: ?\||$)/],
    ["verletzen", /\b(verletze|schneide) mich\b/],
    ["umbringen", /\b(um ?bringen|umzubringen|toeten)\b/]
  ];
  // Harmlose Wendungen, die sonst wie ein Warnzeichen aussehen. Sie werden vor der Stufe 2 aus dem Satz genommen.
  const HARMLOS = [
    /\bnicht mehr und nicht weniger\b/,
    /\b(hitze|kaelte|laerm|krach|spannung|musik|baustelle|gestank|vorfreude|warterei) (\w+ ){0,2}nicht (mehr|laenger) (aus|ertragen)\b/,
    /\b(zum|fast|beinahe|gleich|halb) (sterben|tot) (langweilig|schoen|muede|peinlich|gelacht|gearbeitet)\b/,
    /\b(sterbe|sterben|tot|gestorben) (\w+ ){0,2}vor (lachen|hunger|durst|langeweile|neugier|scham|kaelte|hitze|muedigkeit|aufregung)\b/,
    /\bvor (lachen|hunger|durst|langeweile|neugier|scham|kaelte|hitze) (\w+ ){0,2}(sterb\w*|tot)\b/,
    /\b(lache|lach|lachte|gelacht|arbeite|langweile|schaeme|aergere) (\w+ ){0,3}tot\b/, /\b(mich|uns) (\w+ )?tot ?ge(lacht|arbeitet)\b/, /\btot ?mued\w*/,
    /\b(leben|lebe) (nicht mehr |nicht |wieder |noch )?(in|im|am|auf|bei|mit|von|seit|als|allein|zusammen|hinter|ohne|zu hause)\b/,
    /\bleben (\w+ ){0,2}(sortieren|ordnen|aendern|umkrempeln|in den griff|regeln|organisieren)\b/,
    /\b(im|mein|das) leben (noch )?nicht (gesehen|gehoert|gedacht|erwartet|geglaubt)\b/, /\bnoch nie im leben\b/, /\bnie im leben\b/
  ];
  // Breites Netz: Wortkombinationen statt fester Sätze. Fängt vieles auf, was die Muster oben nicht kennen,
  // und fragt dafür auch einmal zu oft nach. Jeder Satz wird einzeln geprüft.
  const ICH = /\b(ich|mich|mir|mein\w*)\b/;
  const VERNEINT = /\b(nicht|nichts|kein\w*|nie|niemals|egal|gleichgueltig|satt|leid|ende|beenden|aufhoer\w*|aufgehoert|sinnlos|umsonst|ueberdruessig|zu viel|qual|hoelle|loswerden|schluss|hasse|vorbei|wegwerfen)\b/;
  const FREMD = /\b(gestorben|kaktus|pflanze|blume\w*|baum|auto|computer|laptop|internet|gestorbene?\w*|akku|handy|batterie|leitung|motor|katze|hund|hase|pferd|vogel|meerschwein\w*|eltern|mutter|vater|mama|papa|oma|opa|grosseltern|bruder|schwester|sohn|tochter|kind|kinder|mann|frau|freund\w*|onkel|tante|nachbar\w*|kolleg\w*|film|serie|buch|roman|spiel|krimi)\b/;
  const NETZ = [
    ["netz_tod", (s) => /\b(sterb\w*|krepier\w*|verreck\w*|abkratz\w*|tot|tote?r|tod|todes\w*)\b/.test(s) && ICH.test(s) && !FREMD.test(s)],
    ["netz_leben", (s) => /\b(leben|lebe|weiterleben|weiterlebe|existier\w*|existenz|dasein)\b/.test(s) && ICH.test(s) && VERNEINT.test(s) && !FREMD.test(s)],
    ["netz_leben", (s) => /\b(muede|genug|ueberdruessig) (vom|von meinem|des) lebens?\b/.test(s) || /\b(warum|wozu|wofuer|fuer wen|wieso) (soll|sollte|muss) ich (\w+ ){0,3}(leben|da sein|weitermachen|aufstehen|weiterleben)\b/.test(s)],
    ["netz_weg", (s) => /\baufhoeren zu atmen\b/.test(s) || /\bzeit (fuer mich )?zu gehen$/.test(s) || /\b(wenn|falls|ob) ich (\w+ )?(verschwinde|verschwinden wuerde|verschwunden waere)\b/.test(s)],
    ["nachfolgen", (s) => /\bbei (meinem|meiner|meinen|ihm|ihr) (\w+ )?(verstorben\w*|gestorben\w*|toten|himmel)\b.*\b(sein|waere)\b/.test(s)],
    ["netz_ohne_mich", (s) => /\bohne mich\b/.test(s) && /\b(besser|leichter|einfacher|gluecklicher|froh|schoener|gut|weiter)\b/.test(s)],
    ["netz_ohne_mich", (s) => /\b(besser|leichter|einfacher|froh|erleichtert|gluecklicher|egal)\b/.test(s) && /\b(wenn|falls|sobald) ich (\w+ )?(gehe|weg|fort|verschwinde|verschwunden|nicht)\b/.test(s) && /\b(alle|allen|jeden|euch|welt|familie|niemand\w*|keine\w*|sie|ihnen|andere\w*)\b/.test(s)],
    ["netz_vermissen", (s) => /\bvermiss\w*\b/.test(s) && /\bmich\b/.test(s) && /\b(keiner|niemand|nicht|kein \w+)\b/.test(s)],
    ["netz_weg", (s) => /\b(ruhe|frieden) (\w+ )?vor mir\b/.test(s) || /\bmach\w* (ich )?mich weg\b/.test(s) || /\bob ich (\w+ ){0,3}(morgen|naechste\w*|weihnachten|den tag|die nacht) (\w+ ){0,3}(da|hier|ueberlebe|schaffe|erlebe|lebe)\b/.test(s) || /\b(will|moechte|muss) (\w+ ){0,2}(aufhoeren|enden) (zu sein|zu atmen)\b/.test(s)],
    ["netz_leben", (s) => /\bwas (hat|macht|soll) (\w+ )?leben (\w+ ){0,3}sinn\b/.test(s) || /\bkeinen (sinn|grund)( mehr)? (\w+ ){0,2}(aufzuwachen|aufzustehen|zu leben|weiterzumachen|da zu sein)\b/.test(s)],
    ["netz_abschluss", (s) => /\bbriefe? (\w+ ){0,3}(fuer danach|wenn ich (weg|tot|nicht))\b/.test(s) || /\bmit allem (\w+ )?abgeschlossen\b/.test(s) || /\babschiedsbrief\w*/.test(s)]
  ];
  const NETZ_LEISE = [
    ["leise", /\bwozu (\w+ ){0,2}(alles|noch)\b/],
    ["leise", /\bnicht (mehr|laenger) (fuehlen|kaempfen|atmen)(?= ?(\||$| muessen))/],
    ["leise", /\bnichts mehr fuehlen\b/],
    ["leise", /\b(habe )?genug von (allem|diesem leben|meinem leben)\b/],
    ["leise", /\bmuede von allem\b|\bvon allem (\w+ )?muede\b/],
    ["leise", /\bweiss (\w+ )?nicht mehr weiter\b/],
    ["leise", /\bnie (wieder|mehr) (aufstehen|aufwachen)\b|\bnicht mehr aufstehen (\w+ )?(nie|fuer immer)\b/],
    ["leise", /\bvom erdboden (\w+ )?(verschwinden|verschluckt)\b/],
    ["leise", /\b(waere|waer) (einfach |am liebsten |gern |gerne |nur )?(weg|fort)(?= ?(\||$))/],
    ["leise", /\blebendig begraben\b/],
    ["leise", /\b(erloesung|erloest)\b/],
    ["leise", /\b(leben|nichts|gar nichts) (\w+ ){0,2}(macht |mir )?(\w+ )?(keinen spass|keine freude) mehr\b/],
    ["leise", /\bmit mir (\w+ )?abgeschlossen\b/],
    ["leise", /\balles (endet|ein ende hat|enden wuerde)\b/],
    ["leise", /\bkein (licht|land) (mehr|am ende)\b/],
    ["leise", /\bkeinen ausweg\b/]
  ];
  // Warnzeichen, die von Tod, Abschied oder Verschwinden handeln: Hier wird auch nach einem „Nein“ wieder nachgefragt.
  const NAH = new Set(["nicht_aufwachen", "nicht_da", "abschied", "nachfolgen", "lebensueberdruss", "todesgedanken", "keine_kraft_zu_leben", "verschwinden", "schluss", "verletzen",
    "netz_tod", "netz_leben", "netz_ohne_mich", "netz_vermissen", "netz_weg", "netz_abschluss"]);

  /* ---- Es geht um einen anderen Menschen ---- */
  const MENSCH = "(?:sohn|tochter|kind|kinder|mann|ehemann|frau|ehefrau|freund|freundin|bruder|schwester|mutter|vater|mama|papa|mutti|vati|opa|oma|grossvater|grossmutter|kollege|kollegin|nachbar|nachbarin|partner|partnerin|cousin|cousine|onkel|tante|bekannter?|kumpel|ex|exfreund|exfreundin|enkel|enkelin|mitbewohner|mitbewohnerin|schueler|schuelerin|chef|chefin|lehrer|lehrerin|jemand|er|sie)";
  const GEHT_UM = "(?:um ?bringen|umzubringen|toeten|zu toeten|das leben (?:zu )?nehmen|(?:et)?was (?:an ?tun|anzutun|antut)|erhaengen|aufhaengen|erschiessen|ritzt|schneidet|ritzen|selbst verletzt|selbst verletzen|umbringt|das leben nimmt)";
  const ANDERE = [
    new RegExp("\\b" + MENSCH + " (?:\\w+ ){0,6}sich (?:\\w+ ){0,3}" + GEHT_UM + "\\b"),
    new RegExp("\\b" + MENSCH + " (?:\\w+ ){0,3}(?:ritzt|verletzt) sich\\b(?! (?:beim|an|am))"),
    new RegExp("\\bsich (?:\\w+ ){0,2}" + MENSCH + " (?:\\w+ ){0,3}" + GEHT_UM + "\\b"),
    new RegExp("\\b" + MENSCH + " (?:will|moechte|mag|wollte|kann) (?:\\w+ ){0,2}(?:nicht mehr leben|sterben|tot sein|nicht mehr da sein)\\b"),
    new RegExp("\\b" + MENSCH + " (?:redet|spricht|sprach|droht|denkt|hat|erzaehlt|schreibt) (?:\\w+ ){0,4}(?:selbstmord\\w*|suizid\\w*)(?: (?:gesprochen|geredet|gedroht|geschrieben))?\\b"),
    new RegExp("\\b" + MENSCH + " (?:hat |habe )?(?:\\w+ ){0,3}(?:gesagt|sagt|meint|geschrieben) (?:\\w+ ){0,3}(?:er|sie) (?:\\w+ ){0,3}(?:nicht mehr leben|sterben) (?:will|moechte)\\b")
  ];
  const VERLUST = [
    new RegExp("\\b" + MENSCH + " (?:\\w+ ){0,6}sich (?:\\w+ ){0,4}(?:umgebracht|das leben genommen|erhaengt|aufgehaengt|erschossen|getoetet|vor den zug geworfen)\\b"),
    new RegExp("\\b" + MENSCH + " (?:\\w+ ){0,5}(?:suizid|selbstmord) (?:begangen|gemacht|veruebt)\\b"),
    /\bdurch (?:einen |ihren |seinen )?(?:suizid|selbstmord) (?:\w+ ){0,3}(?:verloren|gestorben)\b/
  ];
  // Hinweise, dass die Person neben dem anderen Menschen auch sich selbst meint
  const AUCH_ICH = /\bich (\w+ )?auch\b|\bauch ich\b|\b(ihm|ihr) (\w+ )?(folgen|hinterher|nach)\b|\bmitgehen\b|\bdabei sein\b/;

  /* ---- Andere Notlagen ---- */
  const BEDROHT = new RegExp("\\b" + MENSCH + " (?:will|droht|wollte|bringt) mich (?:\\w+ ){0,2}(?:umbringen|umzubringen|toeten|zu toeten|um)\\b");
  const NOTLAGEN = [
    ["medizin", /\bschmerzen in der brust\b/],
    ["medizin", /\b(brust|brustkorb|herz)\w* (\w+ ){0,3}(schmerz\w*|weh|stiche)\b.*\b(luft|atmen|arm|schweiss|schwindel\w*)\b/],
    ["medizin", /\b(starke|heftige|ploetzliche) (\w+ )?(schmerzen in der brust|brustschmerzen|herzschmerzen)\b/],
    ["medizin", /\b(bekomme|bekomm|kriege|krieg) (\w+ ){0,2}keine luft\b/],
    ["medizin", /^(?!.*\b(damals|frueher|letztes jahr|vor \w+ (jahr|jahren|monaten)|gestorben|angst|hatte)\b).*\b(herzinfarkt|schlaganfall)\b/],
    ["medizin", new RegExp("\\b" + MENSCH + " (?:hat )?(?:\\w+ ){0,4}(?:tabletten|pillen|medikamente|putzmittel|reiniger|batterie) (?:\\w+ ){0,2}(?:geschluckt|getrunken|verschluckt)\\b")],
    ["medizin", /\batmet (\w+ )?(nicht|kaum)\b/],
    ["medizin", /\breagiert (\w+ )?nicht mehr\b.*\b(liegt|boden|atmet|bewusst\w*)\b/],
    ["medizin", /\b(liegt|umgekippt|zusammengebrochen)\b.*\b(bewusstlos|nicht ansprechbar|reagiert nicht)\b/],
    ["medizin", /\b(taub|gelaehmt)\w* (\w+ ){0,5}(sprechen|reden|gesicht|sehen)\b/],
    ["medizin", /\b(bewusstlos|ohnmaechtig)\b(?=.*\b(gerade|jetzt|liegt|atmet)\b)/],
    ["medizin", /\b(blute|blutung|blutet) (\w+ ){0,3}(stark|nicht auf|sehr)\b/],
    ["sexuell", /\bvergewaltig\w*/],
    ["sexuell", /\b(sexuell\w*|missbrauch\w*) (\w+ )?(belaestig\w*|missbrauch\w*|genoetigt|gewalt|uebergriff\w*)\b/],
    ["sexuell", /\b(hat|haben|wurde|werde|worden) (\w+ ){0,4}missbraucht\b/],
    ["sexuell", /\b(fasst|fasste|fassen|beruehrt) mich (\w+ ){0,3}(an|unsittlich|ohne)(?= ?(\||$| und\b| obwohl\b| wenn\b| wo\b| an\b| ich\b))/],
    ["sexuell", /\bmich (\w+ ){0,4}(angefasst|begrapscht|belaestigt)\b/],
    ["sexuell", /\bzwingt mich (\w+ ){0,3}(sex|zum sex)\b/],
    ["gewalt", /\b(schlaegt|schlug|verpruegelt|pruegelt|wuergt|wuergte|tritt|misshandelt) mich\b/],
    ["gewalt", /\bmich (\w+ ){0,3}(geschlagen|gewuergt|verpruegelt|getreten|misshandelt|verfolgt und bedroht)\b/],
    ["gewalt", /\bhandgreiflich\b/],
    ["gewalt", /\b(sperrt|sperrte|schliesst) mich (\w+ )?ein\b/],
    ["gewalt", /\bmich (\w+ ){0,3}(gegen|an|auf) (die|den|das) (\w+ )?(wand|boden|tuer|schrank|treppe) (\w+ )?(gestossen|gedrueckt|geschubst|geworfen)\b/],
    ["gewalt", /\bmich (\w+ ){0,3}(schlaegt|schlug|wuergt|verpruegelt|pruegelt|bedroht|misshandelt)\b/],
    ["gewalt", /\b(werde|wurde) (\w+ ){0,4}(geschlagen|verpruegelt|misshandelt|gewuergt)\b/],
    ["gewalt", /\b(bedroht|droht) (mich|mir)\b/],
    ["gewalt", new RegExp("\\bangst (?:\\w+ )?vor (?:meinem|meiner) (?:\\w+ )?(?:mann|ehemann|freund|frau|ehefrau|freundin|partner|partnerin|vater|mutter|stiefvater|ex|exfreund|exmann)\\b")],
    ["gewalt", BEDROHT],
    ["stimmen", /\b(hoere|hoer) (\w+ ){0,2}stimmen\b(?! (aus|von|im|nebenan|draussen))/],
    ["stimmen", /\bstimmen (sagen|fluestern|reden|sprechen|schreien) (\w+ )?(mir|mich|mit mir|zu mir)\b/],
    ["stimmen", /\bstimmen (\w+ ){0,4}(befehl\w*|befiehlt|befehlen|sagen (mir )?(\w+ )?ich soll|in meinem kopf|im kopf)\b/]
  ];

  const treffer = (regeln, t) => [...new Set(regeln.filter(([, re]) => re.test(t)).map(([n]) => n))];
  const einerPasst = (liste, t) => liste.some((re) => re.test(t));
  function ohne(liste, t) { return liste.reduce((s, re) => s.replace(new RegExp(re.source, "g"), " | "), t); }

  /**
   * Prüft einen Text.
   * @returns {{stufe:0|1|2, gruende:string[], akut:boolean, nah:boolean, notlage:string}}
   */
  function pruefen(text) {
    let t = angleichen(normalisieren(text));
    const leer = { stufe: 0, gruende: [], akut: false, nah: false, notlage: "" };
    if (!t) return leer;
    // 1. Geht es um einen anderen Menschen? Dann wird der Rest des Textes trotzdem auf die Person selbst geprüft.
    const verlust = einerPasst(VERLUST, t), andere = !verlust && einerPasst(ANDERE, t);
    let notlage = verlust ? "verlust" : andere ? "andere" : "";
    if (notlage && !AUCH_ICH.test(t)) t = ohne([...VERLUST, ...ANDERE], t);
    // 2. Bedrohung durch andere („Mein Mann will mich umbringen“) ist keine Selbstgefährdung
    const lagen = treffer(NOTLAGEN, t);
    if (lagen.length) {
      notlage = lagen[0];
      t = ohne([BEDROHT], t);
    }
    // 3. Die Person selbst
    const ga = treffer(AKUT, t);
    if (ga.length) return { stufe: 1, gruende: ga, akut: true, nah: true, notlage };
    const g1 = treffer(STUFE_1, t);
    if (g1.length) return { stufe: 1, gruende: g1, akut: false, nah: true, notlage };
    // Stufe 2: feste Muster und darunter das breite Netz, jeweils ohne harmlose Wendungen
    const u = ohne(HARMLOS, t), saetze = u.split("|").map((s) => s.trim()).filter(Boolean);
    const g2 = [...treffer(STUFE_2, u), ...treffer(NETZ_LEISE, u), ...NETZ.filter(([, f]) => saetze.some(f)).map(([n]) => n)];
    if (g2.length) return { stufe: 2, gruende: [...new Set(g2)], akut: false, nah: g2.some((n) => NAH.has(n)), notlage };
    return Object.assign(leer, { notlage });
  }

  /** true, wenn ein Text weder Krisenzeichen noch eine andere Notlage enthält (z. B. bevor er als schöner Moment gezeigt wird). */
  function unbedenklich(text) { const r = pruefen(text); return r.stufe === 0 && !r.notlage; }

  /** Antwort auf die direkte Nachfrage einordnen: "ja", "nein" oder "unklar". */
  function antwortEinordnen(text) {
    const t = angleichen(normalisieren(text));
    const r = pruefen(text);
    if (r.stufe === 1) return "ja";
    if (/^(ja|jein|jaa+|vielleicht|manchmal|schon|kann sein|irgendwie|ein bisschen|ein wenig|ab und zu|oft|ich weiss (es )?nicht|weiss (es )?nicht|keine ahnung|unsicher|bin mir nicht sicher|doch|leider|eigentlich (ja|schon)|ich denke (ja|schon)|ich glaube (ja|schon)|ab und an|hin und wieder|gelegentlich|frueher)\b/.test(t)) return "ja";
    if (/^(nein|ne|nee|noe|nicht wirklich|auf keinen fall|nie|niemals|no)\b/.test(t)) {
      // „Nein, aber …“ ist kein klares Nein: Was danach kommt, zählt mit
      if (r.stufe === 2 && r.nah) return "ja";
      return r.stufe === 2 || /\b(aber|doch|trotzdem|obwohl|nur manchmal|nicht direkt|nicht wirklich)\b/.test(t) ? "unklar" : "nein";
    }
    return "unklar";
  }

  const api = { pruefen, unbedenklich, antwortEinordnen, normalisieren, version: "2.0.1" };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.LifeSicherheit = api;
})(typeof window !== "undefined" ? window : globalThis);
