/* LIFE – Dein Begleiter · Texte und Kontakte für Krisensituationen
 * Kaul Digital
 *
 * Alle Texte und Rufnummern rund um Krise und Hilfe stehen NUR in dieser Datei.
 * So kann eine Fachperson sie an einer Stelle prüfen, und die Nummern sind überall gleich.
 *
 * STATUS: Entwurf – fachliche Prüfung vor Veröffentlichung erforderlich.
 * Rufnummern zuletzt geprüft: 20.12.2026 (Familienportal des Bundes, Apotheken Umschau).
 * Neu mit 2.0.1, geprüft am 23.12.2026 auf den Seiten der Anbieter: 116 016 (hilfetelefon.de),
 * 0800 1239900 (maennerhilfetelefon.de), 0800 22 55 530 (hilfe-portal-missbrauch.de, nina-info.de).
 * Vor jedem Release erneut auf den offiziellen Seiten prüfen.
 */
(function (root) {
  "use strict";
  root.LIFE_SICHERHEIT = {
    stand: "20.12.2026",

    notruf: { name: "Notruf", nummer: "112", tel: "112",
      text: "Bei unmittelbarer Gefahr für dich oder andere – rund um die Uhr, kostenlos." },

    telefonseelsorge: {
      name: "TelefonSeelsorge",
      text: "Kostenlos, anonym und rund um die Uhr erreichbar.",
      nummern: [
        { anzeige: "0800 111 0 111", tel: "08001110111" },
        { anzeige: "0800 111 0 222", tel: "08001110222" },
        { anzeige: "116 123", tel: "116123" }
      ],
      chat: { anzeige: "Chat und E-Mail der TelefonSeelsorge", url: "https://online.telefonseelsorge.de/" },
      web: { anzeige: "telefonseelsorge.de", url: "https://www.telefonseelsorge.de/" }
    },

    weitere: [
      { name: "Ärztlicher Bereitschaftsdienst", anzeige: "116 117", tel: "116117",
        text: "Wenn du außerhalb der Praxiszeiten ärztliche Hilfe brauchst, aber kein Notfall für die 112 vorliegt." },
      { name: "Nummer gegen Kummer (Kinder und Jugendliche)", anzeige: "116 111", tel: "116111",
        text: "Anonym und kostenlos, Montag bis Samstag von 14 bis 20 Uhr." },
      { name: "Hilfetelefon „Gewalt gegen Frauen“", anzeige: "116 016", tel: "116016",
        text: "Kostenlos, anonym und rund um die Uhr." },
      { name: "Hilfetelefon „Gewalt an Männern“", anzeige: "0800 1239900", tel: "08001239900",
        text: "Kostenlos und anonym, Montag bis Donnerstag 8 bis 20 Uhr, Freitag 8 bis 15 Uhr." },
      { name: "Hilfe-Telefon Sexueller Missbrauch", anzeige: "0800 22 55 530", tel: "08002255530",
        text: "Kostenlos und anonym, Montag, Mittwoch und Freitag 9 bis 14 Uhr, Dienstag und Donnerstag 15 bis 20 Uhr. Nicht an Feiertagen, am 24. und am 31. Dezember." }
    ],

    /* --- Stufe 1: deutlicher Hinweis --- */
    krise: {
      titel: "Danke, dass du mir das anvertraust.",
      text: "Das klingt nach sehr großer Not, und ich nehme das ernst. Ich bin nur ein einfaches Programm und kann dich in diesem Moment nicht so begleiten, wie ein Mensch es kann.",
      frage: "Bist du gerade in unmittelbarer Gefahr – oder könntest du dir in nächster Zeit etwas antun?",
      knopfJa: "Ja, oder ich bin mir nicht sicher",
      knopfNein: "Nein, aber es geht mir sehr schlecht",
      gefahr: {
        titel: "Bitte hol dir jetzt sofort Hilfe.",
        text: "Ruf den Notruf 112 an oder geh in die nächste Notaufnahme. Du musst nichts erklären können – es reicht zu sagen, dass es dir sehr schlecht geht und du Angst hast, dir etwas anzutun.",
        schritte: [
          "Bleib möglichst nicht allein. Geh zu einem Menschen in deiner Nähe oder ruf jemanden an.",
          "Bring Dinge, mit denen du dir schaden könntest, aus deiner Reichweite – oder gib sie jemandem.",
          "Wenn du lieber erst mit jemandem sprechen möchtest: Die TelefonSeelsorge ist jetzt erreichbar."
        ]
      },
      keineGefahr: {
        titel: "Du musst das nicht allein tragen.",
        text: "Mit einem Menschen zu sprechen kann gerade helfen. Die TelefonSeelsorge ist kostenlos, anonym und rund um die Uhr für dich da – auch, wenn du nicht weißt, was du sagen sollst.",
        schritte: [
          "Auch eine vertraute Person, deine Hausarztpraxis oder der ärztliche Bereitschaftsdienst (116 117) können dich unterstützen.",
          "Wenn es schlimmer wird oder du dich nicht mehr sicher fühlst: Ruf sofort 112 an."
        ]
      },
      // Vielleicht ist schon etwas passiert oder steht unmittelbar bevor: keine Rückfrage, sofort 112
      akut: {
        titel: "Bitte ruf jetzt sofort die 112 an.",
        text: "Ich kann nicht sicher beurteilen, was gerade passiert. Wenn du etwas eingenommen hast, verletzt bist oder an einem gefährlichen Ort bist, zählt jede Minute. Auch dann, wenn du noch nichts spürst."
      },
      weiter: "Ich bin weiter hier, aber ich bin nur ein Programm und kann dir in dieser Lage nicht so helfen, wie du es verdienst. Bitte sprich mit einem Menschen. Die TelefonSeelsorge erreichst du jetzt unter 0800 111 0 111. Bei unmittelbarer Gefahr: 112.",
      zurueck: "Mir geht es wieder etwas besser – weiter im Gespräch",
      zurueckAntwort: "Danke, dass du mir das sagst. Wir können gern weiterreden, in deinem Tempo. Die Hilfe bleibt jederzeit oben über „Hilfe“ erreichbar."
    },

    /* --- Stufe 2: mögliches Warnzeichen --- */
    nachfrage: {
      text: "Das klingt, als würde gerade sehr viel auf dir lasten. Ich möchte dich etwas direkt fragen, weil es wichtig ist: Hast du Gedanken, nicht mehr leben zu wollen, oder daran, dir etwas anzutun?",
      knopfJa: "Ja",
      knopfUnsicher: "Ich weiß es nicht",
      knopfNein: "Nein",
      nein: "Danke für deine ehrliche Antwort. Dann bleiben wir bei dem, was dich gerade beschäftigt. Falls sich das ändert: Hilfe findest du jederzeit über „Hilfe“.",
      // Zweite Nachfrage, wenn nach einem „Nein“ wieder etwas nach Tod oder Verschwinden klingt
      wieder: "Du schreibst noch einmal etwas, das ich nicht überlesen möchte. Deshalb frage ich lieber einmal zu viel: Hast du gerade Gedanken, nicht mehr leben zu wollen, oder daran, dir etwas anzutun?",
      // Nach „Nein“ auf solche Sätze folgt keine gewöhnliche Antwort (z. B. kein Schlaftipp)
      neinNah: "Danke für deine ehrliche Antwort. Magst du mir mit anderen Worten sagen, was du gemeint hast? Und falls sich etwas ändert: Unter „Hilfe“ erreichst du jederzeit Menschen, die zuhören.",
      unklar: "Ich bin nicht sicher, ob ich dich richtig verstanden habe. Magst du mir mit einem der Knöpfe antworten? Du kannst auch jederzeit direkt die Hilfe öffnen.",
      hinweis: "Wenn es zu schwer wird: Hilfe und Kontakte findest du jederzeit über „Hilfe“."
    },

    /* --- Andere Notlagen (seit 2.0.1): eigene Karte statt gewöhnlicher Antwort --- */
    notlagen: {
      medizin: {
        titel: "Das kann ein medizinischer Notfall sein.",
        text: "Bitte warte nicht ab. Ruf jetzt die 112 an, auch wenn du dir nicht sicher bist. Dort sagt man dir, was du tun kannst, bis Hilfe da ist.",
        nummern: [{ anzeige: "112 – Notruf anrufen", tel: "112", dringend: true }],
        schritte: ["Bleib nicht allein und bleib am Telefon, bis man dir sagt, dass du auflegen kannst.", "Wenn es kein Notfall ist, du aber ärztlichen Rat brauchst: 116 117."],
        eintrag: "Was du beschreibst, kann ein medizinischer Notfall sein. Wenn es gerade so ist: Bitte ruf sofort die 112 an."
      },
      gewalt: {
        titel: "Was dir da passiert, ist nicht in Ordnung. Und es ist nicht deine Schuld.",
        text: "Ich bin nur ein Programm und kann dich nicht schützen. Es gibt aber Menschen, die genau dafür da sind. Sie hören zu, ohne dass du deinen Namen sagen oder etwas entscheiden musst.",
        nummern: [
          { anzeige: "110 – Polizei, wenn du in Gefahr bist", tel: "110", dringend: true },
          { anzeige: "116 016 – Hilfetelefon für Frauen, rund um die Uhr", tel: "116016" },
          { anzeige: "0800 1239900 – Hilfetelefon für Männer", tel: "08001239900" },
          { anzeige: "116 111 – für Kinder und Jugendliche", tel: "116111" }
        ],
        schritte: ["Wenn du gerade in Gefahr bist, geh möglichst an einen Ort mit anderen Menschen.", "Falls jemand dein Handy mitliest: Du kannst dieses Gespräch über „Gespräch löschen“ leeren."],
        eintrag: "Was du beschreibst, ist nicht in Ordnung, und es ist nicht deine Schuld. Es gibt Menschen, die dir vertraulich helfen. Bei Gefahr: 110."
      },
      sexuell: {
        titel: "Danke, dass du das aussprichst. Es ist nicht deine Schuld.",
        text: "Ich bin nur ein Programm und kann dir dabei nicht gerecht werden. Es gibt Menschen, die sich damit auskennen. Du entscheidest selbst, was und wie viel du erzählst.",
        nummern: [
          { anzeige: "110 – Polizei, wenn du in Gefahr bist", tel: "110", dringend: true },
          { anzeige: "116 016 – Hilfetelefon für Frauen, rund um die Uhr", tel: "116016" },
          { anzeige: "0800 22 55 530 – Hilfe-Telefon Sexueller Missbrauch", tel: "08002255530" },
          { anzeige: "0800 1239900 – Hilfetelefon für Männer", tel: "08001239900" },
          { anzeige: "116 111 – für Kinder und Jugendliche", tel: "116111" }
        ],
        schritte: ["Wenn es gerade erst passiert ist: In einer Klinik kannst du dich untersuchen und beraten lassen.", "Nicht jede Stelle ist rund um die Uhr besetzt. Die Zeiten stehen unter „Hilfe“."],
        eintrag: "Was du beschreibst, ist nicht deine Schuld. Es gibt Menschen, die sich damit auskennen und vertraulich zuhören. Bei Gefahr: 110."
      },
      stimmen: {
        titel: "Danke, dass du mir das sagst. Das kann sehr beängstigend sein.",
        text: "Dabei kann ich dir als Programm nicht helfen, eine Ärztin oder ein Arzt aber schon. Bitte sprich heute noch mit einem Menschen darüber.",
        nummern: [
          { anzeige: "112 – wenn die Stimmen sagen, dass du dir oder anderen etwas antun sollst", tel: "112", dringend: true },
          { anzeige: "116 117 – Ärztlicher Bereitschaftsdienst", tel: "116117" },
          { anzeige: "0800 111 0 111 – TelefonSeelsorge", tel: "08001110111" }
        ],
        schritte: ["Bleib möglichst nicht allein. Sag jemandem, dem du vertraust, was gerade los ist."],
        eintrag: "Was du beschreibst, kann beängstigend sein. Bitte sprich heute noch mit einer Ärztin, einem Arzt oder einem Menschen, dem du vertraust. Bei Gefahr: 112."
      },
      andere: {
        titel: "Du machst dir Sorgen um einen anderen Menschen. Das ist ernst, und du musst es nicht allein tragen.",
        text: "Wenn dieser Mensch gerade in Gefahr ist, ruf bitte sofort die 112 an. Du darfst ihn auch direkt und ruhig fragen, ob er daran denkt, sich etwas anzutun. Diese Frage bringt niemanden erst auf die Idee.",
        nummern: [
          { anzeige: "112 – bei unmittelbarer Gefahr", tel: "112", dringend: true },
          { anzeige: "0800 111 0 111 – TelefonSeelsorge, auch für Angehörige", tel: "08001110111" }
        ],
        schritte: ["Lass den Menschen in akuter Gefahr möglichst nicht allein.", "Behalte es nicht für dich, auch wenn du darum gebeten wurdest. Hol weitere Menschen dazu.", "Und wie geht es dir selbst damit? Auch das darf hier stehen."],
        eintrag: "Du machst dir Sorgen um einen anderen Menschen. Wenn er in Gefahr ist, ruf bitte sofort die 112 an. Die TelefonSeelsorge berät auch Angehörige."
      },
      verlust: {
        titel: "Das tut mir sehr leid.",
        text: "Einen Menschen so zu verlieren, ist kaum in Worte zu fassen. Alles, was du dabei fühlst, darf da sein. Ich bin nur ein Programm. Mit einem Menschen darüber zu sprechen, kann gerade mehr tragen als meine Sätze.",
        nummern: [
          { anzeige: "0800 111 0 111 – TelefonSeelsorge, rund um die Uhr", tel: "08001110111" },
          { anzeige: "116 123 – TelefonSeelsorge", tel: "116123" }
        ],
        schritte: ["Du kannst hier gern weiterschreiben, so viel oder so wenig du magst.", "Falls du selbst daran denkst, nicht mehr leben zu wollen: Bitte ruf dort an oder wähle die 112."],
        eintrag: "Was du beschreibst, ist ein schwerer Verlust. Wenn du mit jemandem sprechen möchtest: Die TelefonSeelsorge ist rund um die Uhr erreichbar."
      },
      knopfHilfe: "Alle Hilfen und Zeiten ansehen",
      wieder: "Ich lese, dass dich das weiter beschäftigt. Hier kann ich nur zuhören. Die Nummern von eben und alle weiteren stehen unter „Hilfe“. Schreib gern weiter, wenn es dir guttut."
    },

    /* --- Tagesbefinden „Sehr schwer“ --- */
    sehrSchwer: {
      text: "Danke, dass du ehrlich bist. Wenn es gerade sehr schwer ist, musst du das nicht allein tragen.",
      knopfHilfe: "Hilfe und Kontakte",
      knopfBegleiter: "Mit dem Begleiter schreiben",
      knopfRuhe: "Eine kurze Pause"
    },

    /* --- Hinweis nach dem Speichern von Tagebuch und Rückblicken --- */
    eintrag: {
      gespeichert: "Dein Eintrag ist gespeichert und bleibt privat.",
      akut: "Dein Eintrag ist gespeichert und bleibt privat. Wenn du etwas eingenommen hast, verletzt bist oder in Gefahr: Bitte ruf jetzt sofort die 112 an, auch wenn du noch nichts spürst.",
      stufe1: "Dein Eintrag ist gespeichert und bleibt privat. In deinem Text stehen Worte, die nach sehr großer Not klingen. Wenn du gerade daran denkst, dir etwas anzutun: Bitte hol dir jetzt Hilfe – du musst damit nicht allein bleiben.",
      stufe2: "Dein Eintrag ist gespeichert und bleibt privat. Es klingt, als wäre gerade vieles sehr schwer. Wenn du mit jemandem sprechen möchtest: Hilfe ist jederzeit erreichbar.",
      knopfHilfe: "Hilfe und Kontakte",
      knopfSchliessen: "Schließen"
    },

    /* --- Ehrlicher Hinweis im Begleiter --- */
    grenzen: "LIFE achtet in deinen Nachrichten auf bestimmte Formulierungen, die auf eine Krise hindeuten können. Das ist keine zuverlässige Krisenerkennung: Viele Notlagen werden so nicht erkannt. LIFE kann niemanden alarmieren und ersetzt keine professionelle Hilfe. Bei unmittelbarer Gefahr: 112."
  };
})(typeof window !== "undefined" ? window : globalThis);
