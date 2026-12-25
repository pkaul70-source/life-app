/* LIFE – Dein Begleiter · Rückfragen und kurze Meldungen (Kaul Digital)
 * Ersetzt die Browser-Fenster alert() und confirm(). Diese wirken unruhig und
 * funktionieren in installierten Web-Apps nicht überall zuverlässig.
 */
(function (root) {
  "use strict";
  let offen = null;

  /**
   * Ruhige Rückfrage. Escape oder „Abbrechen“ bedeutet Nein.
   * @returns {Promise<boolean>}
   */
  function bestaetigen(text, optionen) {
    const o = Object.assign({ ok: "Ja, löschen", abbrechen: "Abbrechen", gefahr: true }, optionen || {});
    if (offen) offen.querySelector("button.ghost").click();
    const d = document.createElement("dialog");
    d.className = "life-dialog";
    d.setAttribute("aria-label", "Rückfrage");
    const p = document.createElement("p"); p.textContent = text;
    const reihe = document.createElement("div"); reihe.className = "row";
    const nein = document.createElement("button"); nein.className = "ghost"; nein.textContent = o.abbrechen; nein.value = "nein";
    const ja = document.createElement("button"); ja.className = o.gefahr ? "danger" : ""; ja.textContent = o.ok; ja.value = "ja";
    reihe.append(nein, ja); d.append(p, reihe);
    document.body.appendChild(d);
    offen = d;
    return new Promise((fertig) => {
      let erledigt = false;
      // Antwort sofort beim Klick weitergeben (das „close“-Ereignis kommt in manchen Browsern verzögert)
      const beenden = (antwort) => {
        if (erledigt) return;
        erledigt = true;
        if (d.open) d.close();
        d.remove();
        if (offen === d) offen = null;
        fertig(antwort);
      };
      nein.addEventListener("click", () => beenden(false));
      ja.addEventListener("click", () => beenden(true));
      d.addEventListener("cancel", (e) => { e.preventDefault(); beenden(false); }); // Escape-Taste
      d.addEventListener("close", () => beenden(false));
      d.showModal();
      nein.focus();
    });
  }

  /**
   * Abfrage eines Passworts / Codes.
   * @param {{titel:string, text?:string, wiederholen?:boolean, ok?:string, min?:number}} o
   * @returns {Promise<string|null>} null = abgebrochen
   */
  function passwort(o) {
    const opt = Object.assign({ ok: "Weiter", min: 6, wiederholen: false, text: "" }, o || {});
    if (offen) offen.querySelector("button.ghost").click();
    const d = document.createElement("dialog");
    d.className = "life-dialog";
    d.setAttribute("aria-label", opt.titel);
    const f = document.createElement("form"); f.noValidate = true;
    const h = document.createElement("h2"); h.className = "h2-small mb5"; h.textContent = opt.titel;
    f.appendChild(h);
    if (opt.text) { const p = document.createElement("p"); p.className = "muted"; p.textContent = opt.text; f.appendChild(p); }
    const feld = (id, beschriftung) => {
      const l = document.createElement("label"); l.htmlFor = id; l.className = "lbl-gap"; l.textContent = beschriftung;
      const i = document.createElement("input"); i.type = "password"; i.id = id; i.className = "field mt7"; i.autocomplete = "new-password";
      f.append(l, i); return i;
    };
    const eins = feld("dlgPw1", opt.wiederholen ? "Passwort" : "Passwort / Code");
    const zwei = opt.wiederholen ? feld("dlgPw2", "Noch einmal eingeben") : null;
    const status = document.createElement("p"); status.className = "muted form-status"; status.setAttribute("aria-live", "assertive");
    const reihe = document.createElement("div"); reihe.className = "row";
    const nein = document.createElement("button"); nein.type = "button"; nein.className = "ghost"; nein.textContent = "Abbrechen";
    const ja = document.createElement("button"); ja.type = "submit"; ja.textContent = opt.ok;
    reihe.append(nein, ja); f.append(status, reihe); d.appendChild(f);
    document.body.appendChild(d);
    offen = d;
    return new Promise((fertig) => {
      let erledigt = false;
      const beenden = (wert) => { if (erledigt) return; erledigt = true; if (d.open) d.close(); d.remove(); if (offen === d) offen = null; fertig(wert); };
      nein.addEventListener("click", () => beenden(null));
      d.addEventListener("cancel", (e) => { e.preventDefault(); beenden(null); });
      d.addEventListener("close", () => beenden(null));
      f.addEventListener("submit", (e) => {
        e.preventDefault();
        const einwand = opt.pruefen ? opt.pruefen(eins.value) : ""; // Regeln für neue Codes (krypto.js)
        if (einwand) { status.textContent = einwand; eins.focus(); return; }
        if (eins.value.length < opt.min) { status.textContent = "Bitte mindestens " + opt.min + " Zeichen eingeben."; eins.focus(); return; }
        if (zwei && zwei.value !== eins.value) { status.textContent = "Die beiden Eingaben stimmen nicht überein."; zwei.focus(); return; }
        beenden(eins.value);
      });
      d.showModal();
      eins.focus();
    });
  }

  let toastZeit = null;
  /** Kurze, unaufdringliche Meldung */
  function meldung(text) {
    let t = document.getElementById("lifeToast");
    if (!t) {
      t = document.createElement("div");
      t.id = "lifeToast"; t.className = "toast"; t.setAttribute("role", "status"); t.setAttribute("aria-live", "polite");
      document.body.appendChild(t);
    }
    t.textContent = text; t.hidden = false;
    clearTimeout(toastZeit);
    toastZeit = setTimeout(() => { t.hidden = true; }, 3200);
  }

  root.LifeDialog = { bestaetigen, passwort, meldung };
})(window);
