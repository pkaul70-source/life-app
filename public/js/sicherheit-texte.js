/* LIFE – Dein Begleiter · Texte und Kontakte für Krisensituationen
 * Kaul Digital
 *
 * Alle Texte und Rufnummern rund um Krise und Hilfe stehen NUR in dieser Datei.
 * So kann eine Fachperson sie an einer Stelle prüfen, und die Nummern sind überall gleich.
 *
 * STATUS: Entwurf – fachliche Prüfung vor Veröffentlichung erforderlich.
 * Rufnummern zuletzt geprüft: 20.12.2026 (Familienportal des Bundes, Apotheken Umschau).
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
        text: "Anonym und kostenlos, Montag bis Samstag von 14 bis 20 Uhr." }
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
      unklar: "Ich bin nicht sicher, ob ich dich richtig verstanden habe. Magst du mir mit einem der Knöpfe antworten? Du kannst auch jederzeit direkt die Hilfe öffnen.",
      hinweis: "Wenn es zu schwer wird: Hilfe und Kontakte findest du jederzeit über „Hilfe“."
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
      stufe1: "Dein Eintrag ist gespeichert und bleibt privat. In deinem Text stehen Worte, die nach sehr großer Not klingen. Wenn du gerade daran denkst, dir etwas anzutun: Bitte hol dir jetzt Hilfe – du musst damit nicht allein bleiben.",
      stufe2: "Dein Eintrag ist gespeichert und bleibt privat. Es klingt, als wäre gerade vieles sehr schwer. Wenn du mit jemandem sprechen möchtest: Hilfe ist jederzeit erreichbar.",
      knopfHilfe: "Hilfe und Kontakte",
      knopfSchliessen: "Schließen"
    },

    /* --- Ehrlicher Hinweis im Begleiter --- */
    grenzen: "LIFE achtet in deinen Nachrichten auf bestimmte Formulierungen, die auf eine Krise hindeuten können. Das ist keine zuverlässige Krisenerkennung: Viele Notlagen werden so nicht erkannt. LIFE kann niemanden alarmieren und ersetzt keine professionelle Hilfe. Bei unmittelbarer Gefahr: 112."
  };
})(typeof window !== "undefined" ? window : globalThis);
