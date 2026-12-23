/* LIFE – Dein Begleiter · Anzeige der Sicherheitsfunktionen
 * Verbindet die Sicherheitslogik (sicherheit.js) mit Begleiter, Tagesbefinden,
 * Tagebuch/Rückblicken und der Seite „Hilfe & Sicherheit“.
 * Erwartet aus der App: addBubble(text, wer) und showPage(id).
 */
(function (root) {
  "use strict";
  const T = () => root.LIFE_SICHERHEIT;
  const S = () => root.LifeSicherheit;

  // Zustand des laufenden Gesprächs (wird nicht gespeichert)
  // verneint: Gründe, die nach einer Nachfrage verneint wurden · notlagen: Karten, die schon gezeigt wurden
  const zustand = { krise: false, offen: null, verneint: new Set(), notlagen: new Set() };

  function el(tag, attrs, ...kinder) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (k === "text") e.textContent = v;
      else if (k === "onclick") e.addEventListener("click", v);
      else e.setAttribute(k, v);
    }
    kinder.flat().forEach((k) => k && e.appendChild(typeof k === "string" ? document.createTextNode(k) : k));
    return e;
  }
  const telLink = (tel, text, klasse) => el("a", { href: "tel:" + tel, class: "btn-call " + (klasse || ""), text });
  const webLink = (url, text) => el("a", { href: url, target: "_blank", rel: "noopener noreferrer", class: "safety-weblink", text: text + " ↗" });

  function chat() { return document.getElementById("chat"); }
  function anhaengen(knoten) { const c = chat(); c.appendChild(knoten); c.scrollTop = c.scrollHeight; }
  /** Hilfekarten beginnen oben im sichtbaren Bereich, damit Überschrift und Notruf sofort zu sehen sind. */
  function nachOben(teil) {
    const c = chat();
    if (teil.getBoundingClientRect) c.scrollTop += teil.getBoundingClientRect().top - c.getBoundingClientRect().top - 12;
  }
  function karteAnhaengen(karte) { anhaengen(karte); nachOben(karte); }
  /** Zeigt eine Antwort an. Antworten des Begleiters können ein Objekt {text, angebot:{seite, text}} sein. */
  function bot(antwort) {
    if (antwort && typeof antwort === "object") {
      root.addBubble(antwort.text, "bot");
      if (antwort.angebot) {
        anhaengen(el("div", { class: "bubble-actions" },
          el("button", { class: "ghost", "data-action": "showPage", "data-page": antwort.angebot.seite, text: antwort.angebot.text })));
      }
      return;
    }
    root.addBubble(antwort, "bot");
  }
  function knoepfeSperren(karte) { karte.querySelectorAll(".safety-actions button").forEach((b) => (b.disabled = true)); }

  function seelsorgeBlock() {
    const ts = T().telefonseelsorge;
    return el("div", { class: "safety-block" },
      el("b", { text: ts.name + " – " + ts.text }),
      el("div", { class: "safety-actions" }, ts.nummern.map((n) => telLink(n.tel, "☎ " + n.anzeige, "call-calm"))),
      webLink(ts.chat.url, ts.chat.anzeige));
  }

  function hilfeDetail(gefahr) {
    const t = gefahr ? T().krise.gefahr : T().krise.keineGefahr;
    const block = el("div", { class: "safety-detail" },
      el("p", {}, el("b", { text: t.titel })),
      el("p", { text: t.text }));
    if (gefahr) block.appendChild(el("div", { class: "safety-actions" }, telLink(T().notruf.tel, "☎ 112 – Notruf anrufen", "call-urgent")));
    block.appendChild(seelsorgeBlock());
    if (!gefahr) block.appendChild(el("div", { class: "safety-actions" }, telLink(T().notruf.tel, "☎ 112 – Notruf", "call-urgent call-small")));
    block.appendChild(el("ul", {}, t.schritte.map((s) => el("li", { text: s }))));
    return block;
  }

  /** Stufe 1: Krisenkarte im Gespräch – ersetzt jede normale Antwort. akut = sofort 112, ohne Rückfrage */
  function karteKrise(akut) {
    zustand.krise = true;
    zustand.offen = null;
    chat().classList.add("chat-tall");
    const k = T().krise;
    if (akut) {
      const sofort = el("div", { class: "bubble bot safety-card", role: "alert" }, el("p", {}, el("b", { text: k.akut.titel })),
        el("div", { class: "safety-actions" }, telLink(T().notruf.tel, "☎ 112 – Notruf anrufen", "call-urgent")),
        el("p", { text: k.akut.text }),
        el("ul", {}, k.gefahr.schritte.slice(0, 2).map((s) => el("li", { text: s }))),
        seelsorgeBlock());
      karteAnhaengen(sofort);
      return;
    }
    const karte = el("div", { class: "bubble bot safety-card", role: "alert" },
      el("p", {}, el("b", { text: k.titel })),
      el("p", { text: k.text }),
      el("p", {}, el("b", { text: k.frage })));
    const aktionen = el("div", { class: "safety-actions" },
      el("button", { class: "call-urgent", text: k.knopfJa, onclick: () => { knoepfeSperren(karte); nachOben(karte.appendChild(hilfeDetail(true))); } }),
      el("button", { class: "secondary", text: k.knopfNein, onclick: () => { knoepfeSperren(karte); nachOben(karte.appendChild(hilfeDetail(false))); } }));
    karte.appendChild(aktionen);
    karteAnhaengen(karte);
  }

  /** Nach einer Krisenkarte: keine normalen Antworten, sondern weiter auf Menschen verweisen. */
  function karteWeiterInKrise() {
    const k = T().krise;
    const karte = el("div", { class: "bubble bot safety-card" }, el("p", { text: k.weiter }));
    karte.appendChild(el("div", { class: "safety-actions" },
      telLink(T().telefonseelsorge.nummern[0].tel, "☎ TelefonSeelsorge", "call-calm"),
      telLink(T().notruf.tel, "☎ 112", "call-urgent"),
      el("button", { class: "ghost", text: k.zurueck, onclick: () => { knoepfeSperren(karte); zustand.krise = false; bot(k.zurueckAntwort); } })));
    anhaengen(karte);
  }

  /** Andere Notlagen: eigene Karte mit den passenden Stellen statt einer gewöhnlichen Antwort. */
  function karteNotlage(art) {
    const alle = T().notlagen, n = alle[art];
    if (!n) return;
    const hilfe = () => el("button", { class: "ghost", text: alle.knopfHilfe, onclick: () => root.showPage("help", true) });
    if (zustand.notlagen.has(art) && art !== "medizin") {
      bot(alle.wieder);
      anhaengen(el("div", { class: "bubble-actions" }, hilfe()));
      return;
    }
    zustand.notlagen.add(art);
    chat().classList.add("chat-tall");
    const nummer = (x) => telLink(x.tel, "☎ " + x.anzeige, x.dringend ? "call-urgent" : "call-calm");
    karteAnhaengen(el("div", { class: "bubble bot safety-card", role: "alert" },
      el("p", {}, el("b", { text: n.titel })),
      el("div", { class: "safety-actions" }, n.nummern.filter((x) => x.dringend).map(nummer)), // Notruf zuerst
      el("p", { text: n.text }),
      el("div", { class: "safety-actions" }, n.nummern.filter((x) => !x.dringend).map(nummer), hilfe()),
      el("ul", {}, n.schritte.map((s) => el("li", { text: s })))));
  }

  /** Stufe 2: direkte, ruhige Nachfrage. */
  function karteNachfrage(r, weiter) {
    const n = T().nachfrage;
    const text = zustand.verneint.size ? n.wieder : n.text;
    zustand.offen = { weiter, gruende: r.gruende, nah: r.nah };
    const karte = el("div", { class: "bubble bot safety-card safety-ask" }, el("p", { text }));
    const antwort = (art, beschriftung) => () => {
      knoepfeSperren(karte);
      root.addBubble(beschriftung, "user");
      nachfrageBeantwortet(art);
    };
    karte.appendChild(el("div", { class: "safety-actions" },
      el("button", { class: "secondary", text: n.knopfJa, onclick: antwort("ja", n.knopfJa) }),
      el("button", { class: "secondary", text: n.knopfUnsicher, onclick: antwort("ja", n.knopfUnsicher) }),
      el("button", { class: "ghost", text: n.knopfNein, onclick: antwort("nein", n.knopfNein) })));
    anhaengen(karte);
  }

  function nachfrageBeantwortet(art) {
    const offen = zustand.offen;
    zustand.offen = null;
    chat().querySelectorAll(".safety-ask .safety-actions button").forEach((b) => (b.disabled = true));
    if (art === "ja") { karteKrise(); return; }
    if (offen) offen.gruende.forEach((g) => zustand.verneint.add(g));
    // Ging es um Tod oder Verschwinden, folgt nach dem „Nein“ keine gewöhnliche Antwort auf den alten Satz.
    bot(offen && offen.nah ? T().nachfrage.neinNah : T().nachfrage.nein);
    if (offen && offen.weiter) offen.weiter();
  }

  /**
   * Verarbeitet eine Nachricht im Begleiter. Die Sicherheitsprüfung kommt IMMER zuerst.
   * @param {string} text  Nachricht der Person
   * @param {function(string):string} normaleAntwort  gewöhnliche Antwort des Begleiters
   */
  function nachricht(text, normaleAntwort) {
    const r = S().pruefen(text);
    if (r.akut) { karteKrise(true); return; }
    if (r.notlage === "medizin") { if (r.stufe === 1) karteKrise(); karteNotlage("medizin"); return; }
    if (zustand.offen) {
      const a = S().antwortEinordnen(text);
      if (a !== "unklar") { nachfrageBeantwortet(a); if (r.notlage) karteNotlage(r.notlage); return; }
      if (r.stufe === 1) { karteKrise(); return; }
      if (r.notlage) { karteNotlage(r.notlage); return; }
      bot(T().nachfrage.unklar);
      return;
    }
    if (r.stufe === 1) { karteKrise(); if (r.notlage) karteNotlage(r.notlage); return; }
    if (zustand.krise) { if (r.notlage) karteNotlage(r.notlage); else karteWeiterInKrise(); return; }
    if (r.stufe === 2) {
      // Ein „Nein“ gilt nur für das, wonach gefragt wurde. Neue Zeichen und alles, was nach Tod klingt, wird wieder nachgefragt.
      const neu = r.gruende.some((g) => !zustand.verneint.has(g));
      if (r.nah || neu) {
        karteNachfrage(r, r.notlage ? () => karteNotlage(r.notlage) : r.nah ? null : () => bot(normaleAntwort(text)));
        return;
      }
      if (r.notlage) karteNotlage(r.notlage); else bot(normaleAntwort(text));
      anhaengen(el("div", { class: "safety-hint", text: T().nachfrage.hinweis }));
      return;
    }
    if (r.notlage) { karteNotlage(r.notlage); return; }
    bot(normaleAntwort(text));
  }

  function zuruecksetzen() {
    zustand.krise = false; zustand.offen = null; zustand.verneint.clear(); zustand.notlagen.clear();
    if (chat()) chat().classList.remove("chat-tall");
  }

  /** Hinweis beim Tagesbefinden „Sehr schwer“. */
  function befinden(stimmung) {
    const ziel = document.getElementById("moodSafety");
    if (!ziel) return;
    ziel.innerHTML = "";
    if (stimmung !== "Sehr schwer") { ziel.classList.add("hidden"); return; }
    const t = T().sehrSchwer;
    ziel.appendChild(el("p", { text: t.text }));
    ziel.appendChild(el("div", { class: "safety-actions" },
      el("button", { class: "call-calm", text: t.knopfHilfe, onclick: () => root.showPage("help") }),
      el("button", { class: "secondary", text: t.knopfBegleiter, onclick: () => root.showPage("companion") }),
      el("button", { class: "ghost", text: t.knopfRuhe, onclick: () => root.showPage("calm") })));
    ziel.classList.remove("hidden");
  }

  /** Ruhiger Hinweis nach dem Speichern eines Textes (Tagebuch, Rückblicke). Blockiert nichts.
   *  gespeichert = false: Der Text wurde nicht gespeichert, der Hinweis behauptet es dann auch nicht. */
  function eintrag(text, nachElement, gespeichert) {
    if (!nachElement) return;
    const alt = nachElement.parentNode.querySelector(":scope > .safety-notice[data-for='" + nachElement.id + "']");
    if (alt) alt.remove();
    const r = S().pruefen(text);
    if (r.stufe === 0 && !r.notlage) return;
    const t = T().eintrag, lage = r.notlage && T().notlagen[r.notlage];
    let satz = r.akut ? t.akut : r.stufe === 1 ? t.stufe1 : lage ? t.gespeichert + " " + lage.eintrag : t.stufe2;
    if (gespeichert === false) satz = satz.replace(t.gespeichert, "").trim();
    const hinweis = el("div", { class: "safety-notice", role: "status", "data-for": nachElement.id },
      el("p", { text: satz }));
    const aktionen = el("div", { class: "safety-actions" },
      el("button", { class: "call-calm", text: t.knopfHilfe, onclick: () => root.showPage("help") }));
    if (r.stufe === 1 || ["medizin", "stimmen", "andere"].includes(r.notlage)) aktionen.appendChild(telLink(T().notruf.tel, "☎ 112", "call-urgent"));
    if (["gewalt", "sexuell"].includes(r.notlage)) aktionen.appendChild(telLink("110", "☎ 110", "call-urgent"));
    aktionen.appendChild(el("button", { class: "ghost", text: t.knopfSchliessen, onclick: () => hinweis.remove() }));
    hinweis.appendChild(aktionen);
    nachElement.after(hinweis);
  }

  /** Baut die Seite „Hilfe & Sicherheit“ aus den zentralen Daten auf. */
  function hilfeSeite(zielId) {
    const ziel = document.getElementById(zielId || "helpContacts");
    if (!ziel) return;
    const d = T();
    ziel.innerHTML = "";
    ziel.appendChild(el("div", { class: "panel help-urgent" },
      el("h2", { text: "Wenn du sofort in Gefahr bist" }),
      el("p", { text: "Wenn du befürchtest, dir oder jemand anderem unmittelbar etwas anzutun, ruf jetzt den Notruf an oder geh in die nächste Notaufnahme." }),
      el("div", { class: "safety-actions" }, telLink(d.notruf.tel, "☎ 112 – Notruf", "call-urgent call-big")),
      el("ul", {}, d.krise.gefahr.schritte.slice(0, 2).map((s) => el("li", { text: s })))));
    const ts = d.telefonseelsorge;
    ziel.appendChild(el("div", { class: "panel" },
      el("h2", { text: ts.name + " (Deutschland)" }),
      el("p", { text: ts.text + " Du musst nicht wissen, was du sagen sollst." }),
      el("div", { class: "safety-actions" }, ts.nummern.map((n) => telLink(n.tel, "☎ " + n.anzeige, "call-calm"))),
      el("p", {}, webLink(ts.chat.url, ts.chat.anzeige), el("br"), webLink(ts.web.url, ts.web.anzeige))));
    ziel.appendChild(el("div", { class: "panel" },
      el("h2", { text: "Weitere Unterstützung" }),
      d.weitere.map((w) => el("div", { class: "entry" },
        el("b", { text: w.name }), el("p", { class: "muted", text: w.text }),
        telLink(w.tel, "☎ " + w.anzeige, "call-calm"))),
      el("p", { text: "Du kannst dich auch an eine vertraute Person, deine Hausarztpraxis oder eine psychotherapeutische Praxis wenden." })));
    ziel.appendChild(el("div", { class: "notice" },
      el("b", { text: "Bitte beachte: " }), d.grenzen,
      el("br"), el("span", { class: "muted", text: "Stand der Rufnummern: " + d.stand + ". Die Telefonnummern funktionieren auch ohne Internet – die Links zu Chat und Webseite brauchen eine Verbindung." })));
  }

  root.LifeSicherheitUI = { nachricht, zuruecksetzen, befinden, eintrag, hilfeSeite, _zustand: zustand };
})(window);
