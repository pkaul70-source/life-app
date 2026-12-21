/* LIFE – Dein Begleiter · Texte und Kontakte für Krisensituationen
 * Kaul Digital
 *
 * Die Kontaktdaten für die freiwillig aufrufbare Hilfeseite stehen zentral in dieser Datei.
 * Vor Veröffentlichung müssen die Nummern und Erreichbarkeiten erneut überprüft werden.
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

    grenzen: "LIFE ist ein Tagebuch- und Alltagsbegleiter. Die App bewertet keine Nachrichten oder Tagebucheinträge, erkennt keine Krisen und kann keinen Notruf auslösen. Sie ist kein Notdienst und ersetzt keine professionelle Hilfe."
  };
})(typeof window !== "undefined" ? window : globalThis);
