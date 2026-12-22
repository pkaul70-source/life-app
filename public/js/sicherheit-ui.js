/* LIFE – Dein Begleiter · Statische Hilfe & Sicherheit
 * Keine automatische Krisenerkennung, keine Bewertung von Tagebuchtexten.
 * Die Hilfeseite ist jederzeit freiwillig über die Navigation erreichbar.
 */
(function (root) {
  "use strict";
  const T = () => root.LIFE_SICHERHEIT;
  function el(tag, attrs, ...kinder) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (k === "text") e.textContent = v;
      else e.setAttribute(k, v);
    }
    kinder.flat().forEach((k) => k && e.appendChild(typeof k === "string" ? document.createTextNode(k) : k));
    return e;
  }
  const telLink = (tel, text, klasse) => el("a", { href: "tel:" + tel, class: "btn-call " + (klasse || ""), text });
  const webLink = (url, text) => el("a", { href: url, target: "_blank", rel: "noopener noreferrer", class: "safety-weblink", text: text + " ↗" });

  /** Zeigt eine Antwort des Begleiters an. Format: { text, angebot?: {seite, text} } (siehe begleiter.js). */
  function nachricht(text, normaleAntwort) {
    const antwort = normaleAntwort(text);
    root.addBubble(antwort.text, "bot");
    if (antwort.angebot) {
      const chat = document.getElementById("chat");
      chat.appendChild(el("div", { class: "bubble-actions" },
        el("button", { class: "ghost", "data-action": "showPage", "data-page": antwort.angebot.seite, text: antwort.angebot.text })));
      chat.scrollTop = chat.scrollHeight;
    }
  }
  function zuruecksetzen() {}
  function befinden() {}
  function eintrag() {}

  function hilfeSeite(zielId) {
    const ziel = document.getElementById(zielId || "helpContacts");
    if (!ziel) return;
    const d = T();
    ziel.innerHTML = "";
    ziel.appendChild(el("div", { class: "panel help-urgent" },
      el("h2", { text: "Bei unmittelbarer Gefahr" }),
      el("p", { text: "Wenn du oder eine andere Person akut in Gefahr ist, rufe bitte den Notruf 112 an oder gehe in die nächste Notaufnahme." }),
      el("div", { class: "safety-actions" }, telLink(d.notruf.tel, "☎ 112 – Notruf", "call-urgent call-big"))));
    const ts = d.telefonseelsorge;
    ziel.appendChild(el("div", { class: "panel" },
      el("h2", { text: ts.name + " (Deutschland)" }),
      el("p", { text: ts.text + " Du musst nicht wissen, was du sagen sollst." }),
      el("div", { class: "safety-actions" }, ts.nummern.map((n) => telLink(n.tel, "☎ " + n.anzeige, "call-calm"))),
      el("p", {}, webLink(ts.chat.url, ts.chat.anzeige), el("br"), webLink(ts.web.url, ts.web.anzeige))));
    ziel.appendChild(el("div", { class: "panel" },
      el("h2", { text: "Weitere Unterstützung" }),
      d.weitere.map((w) => el("div", { class: "entry" }, el("b", { text: w.name }), el("p", { class: "muted", text: w.text }), telLink(w.tel, "☎ " + w.anzeige, "call-calm"))),
      el("p", { text: "Du kannst dich auch an eine vertraute Person, deine Hausarztpraxis oder eine psychotherapeutische Praxis wenden." })));
    ziel.appendChild(el("div", { class: "notice" },
      el("b", { text: "Wichtiger Hinweis: " }),
      "LIFE ist ein Tagebuch- und Alltagsbegleiter. Die App bewertet keine Nachrichten oder Tagebucheinträge, erkennt keine Krisen und kann keinen Notruf auslösen. Sie ist kein Notdienst und ersetzt keine professionelle Hilfe.",
      el("p", { class: "muted", text: "Telefonnummern können ohne Internet angerufen werden. Webseiten und Chat-Angebote benötigen eine Internetverbindung." })));
  }
  root.LifeSicherheitUI = { nachricht, zuruecksetzen, befinden, eintrag, hilfeSeite };
})(window);
