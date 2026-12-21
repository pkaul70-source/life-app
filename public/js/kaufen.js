/* LIFE – Dein Begleiter · Kaufseite (kaufen.html)
 * Lädt den PayPal Hosted Button. Die Zahlung wird über PayPal abgewickelt; Lizenzschlüssel werden
 * nach bestätigtem Zahlungseingang von Kaul Digital erstellt und versendet.
 * WICHTIG: Diese Seite schaltet NICHTS frei. Freischaltung gibt es nur mit einem gültigen, signierten Lizenzschlüssel.
 * Werte unverändert aus LIFE 1.0.4 (js/lizenz-ui.js) übernommen.
 */
(function () {
  "use strict";
  const PAYPAL_CLIENT_ID = "BAAkgym5c6XWw76kO9mekEz22E2UZaX2_2pl9T-Qz1-EhQSIfKEage5ncDSYEKUNy3nxBOAd06fabUzYbw";
  const PAYPAL_BUTTON_ID = "8888489BXXLXW";
  const status = document.getElementById("kaufStatus");

  function fehler(text) { if (status) status.textContent = text; }

  // Schutz gegen Einbetten in fremde Seiten (Clickjacking). GitHub Pages kann dafür keinen Header setzen,
  // und frame-ancestors wirkt nicht in einer <meta>-CSP. Darum: in einem Rahmen keinen Bezahlknopf zeigen.
  if (window.top !== window.self) {
    fehler("Aus Sicherheitsgründen kann hier nur direkt gekauft werden. Bitte öffne die Kaufseite in einem eigenen Fenster.");
    return;
  }

  const script = document.createElement("script");
  script.src = "https://www.paypal.com/sdk/js?client-id=" + encodeURIComponent(PAYPAL_CLIENT_ID) + "&components=hosted-buttons&disable-funding=venmo&currency=EUR";
  script.async = true;
  script.onload = function () {
    if (!window.paypal || typeof window.paypal.HostedButtons !== "function") { fehler("Der PayPal-Button konnte nicht geladen werden. Bitte lade die Seite erneut oder versuche es später."); return; }
    try {
      window.paypal.HostedButtons({ hostedButtonId: PAYPAL_BUTTON_ID }).render("#paypal-button-container")
        .then(function () { if (status) status.remove(); })
        .catch(function () { fehler("Der PayPal-Button konnte nicht geladen werden. Bitte lade die Seite erneut oder versuche es später."); });
    } catch (e) { fehler("Der PayPal-Button konnte nicht geladen werden. Bitte lade die Seite erneut oder versuche es später."); }
  };
  script.onerror = function () { fehler("PayPal ist gerade nicht erreichbar. Bitte prüfe deine Internetverbindung und lade die Seite erneut."); };
  document.head.appendChild(script);
})();
