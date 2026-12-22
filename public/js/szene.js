/* LIFE – Dein Begleiter · Lebendige Landschaft (Kaul Digital)
 *
 * Zeichnet eine Meeresbucht direkt auf der Grafikkarte (WebGL, ohne Bibliothek, ohne Bilddateien):
 * Himmel, Sonne, Mond in der echten Mondphase, Sterne, Wolken, Wellen, Küste mit Lichtern und Regen.
 * Die Tageszeit folgt der Uhr des Geräts; Sonnenauf- und -untergang passen ungefähr zur Jahreszeit
 * (Rechnung für die Mitte Deutschlands, es wird KEIN Standort abgefragt).
 *
 * Schont den Akku: höchstens 30 Bilder pro Sekunde, Pause wenn unsichtbar, kleinere Auflösung bei
 * langsamen Geräten. Bei „weniger Bewegung“ wird ein Standbild gezeichnet.
 * Ohne WebGL liefert erstellen() null – dann bleibt der Farbverlauf aus dem Stylesheet sichtbar.
 */
(function (root) {
  "use strict";

  /* ================= Zeit, Sonne, Mond (reine Rechnung, in Node testbar) ================= */
  /** Ungefährer Sonnenauf- und -untergang in Ortszeit-Stunden für die Mitte Deutschlands (51° N, 10° O). */
  function sonnenzeiten(datum) {
    const d = datum || new Date();
    const n = Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(d.getFullYear(), 0, 0)) / 86400000);
    const deklination = -23.44 * Math.cos((2 * Math.PI * (n + 10)) / 365) * Math.PI / 180;
    const breite = 51 * Math.PI / 180;
    const cosH = (Math.sin(-0.0145) - Math.sin(breite) * Math.sin(deklination)) / (Math.cos(breite) * Math.cos(deklination));
    const halb = Math.acos(Math.max(-1, Math.min(1, cosH))) * 12 / Math.PI;
    const b = (2 * Math.PI * (n - 81)) / 364;
    const zeitgleichung = (9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b)) / 60;
    const mittag = 12 - zeitgleichung + 1 / 3 + (-d.getTimezoneOffset() / 60 - 1);
    return { auf: mittag - halb, unter: mittag + halb };
  }
  /** Rechnet die Uhrzeit auf die „Szenenzeit“ um: Aufgang liegt immer bei 6, Untergang bei 20 Uhr. */
  function szenenStunde(datum) {
    const d = datum || new Date(), h = d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600;
    const { auf, unter } = sonnenzeiten(d);
    if (h >= auf && h <= unter) return 6 + ((h - auf) / (unter - auf)) * 14;
    const nacht = 24 - (unter - auf), seit = h > unter ? h - unter : h + 24 - unter;
    return (20 + (seit / nacht) * 10) % 24;
  }
  /** Mondphase 0…1 (0 = Neumond, 0.5 = Vollmond). */
  function mondphase(datum) {
    const tage = ((datum || new Date()).getTime() - Date.UTC(2000, 0, 6, 18, 14)) / 86400000;
    return (((tage / 29.530588853) % 1) + 1) % 1;
  }
  function tagesabschnitt(stunde) {
    if (stunde >= 5 && stunde < 11) return "morgen";
    if (stunde >= 11 && stunde < 18) return "tag";
    if (stunde >= 18 && stunde < 22) return "abend";
    return "nacht";
  }

  // Farbstimmungen: [Stunde, Himmel oben, Himmel am Horizont, Meer tief, Licht, Wolken]
  const STIMMUNG = [
    [0, "#070d1c", "#1a2740", "#081120", "#c9d6ee", "#1c2740"],
    [4.6, "#0d1730", "#33405f", "#0c1a2e", "#c9d6ee", "#2a3552"],
    [5.8, "#33476f", "#e0a08a", "#22405a", "#ffc59a", "#a97f88"],
    [6.8, "#6f93b8", "#ffd2a3", "#3d6f86", "#ffdba8", "#f3c6ae"],
    [9, "#5f9fca", "#dcebe8", "#2f7f95", "#fff1cf", "#f7f4ec"],
    [13, "#4a93c8", "#d3e9ee", "#23788f", "#fff7e0", "#ffffff"],
    [17, "#5f99c2", "#f3e2c0", "#2d7488", "#ffe7ae", "#fff3e0"],
    [19, "#5d6f9f", "#ffb877", "#2f5a75", "#ffbe73", "#f0a98a"],
    [20, "#3a4679", "#f08a62", "#28425f", "#ff9a5c", "#b5707c"],
    [21, "#1a2548", "#6d5674", "#14233c", "#e6b3a0", "#4b4563"],
    [22.3, "#0a1124", "#202c49", "#0a1424", "#c9d6ee", "#222c46"],
    [24, "#070d1c", "#1a2740", "#081120", "#c9d6ee", "#1c2740"]
  ];
  const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16) / 255);
  function farben(stunde) {
    const h = ((stunde % 24) + 24) % 24;
    let i = 0;
    while (i < STIMMUNG.length - 2 && STIMMUNG[i + 1][0] <= h) i++;
    const a = STIMMUNG[i], b = STIMMUNG[i + 1];
    let t = (h - a[0]) / (b[0] - a[0]);
    t = t * t * (3 - 2 * t);
    return [1, 2, 3, 4, 5].map((k) => { const x = hex(a[k]), y = hex(b[k]); return x.map((v, j) => v + (y[j] - v) * t); });
  }

  /* ================= Grafik ================= */
  const VERTEX = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
  const FRAGMENT = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uR; uniform float uT,uH,uRegen,uMond,uNacht,uHor;
uniform vec3 cOben,cHor,cMeer,cLicht,cWolke; uniform vec2 uSonne,uMondPos;
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*noise(p);p=p*2.03+vec2(17.1,9.2);a*=.5;}return s;}
vec3 himmel(vec2 p,float mitWolken){
 float y=max(0.,(p.y-uHor)/(1.-uHor));
 vec3 c=mix(cHor,cOben,pow(y,.62));
 float ds=length(p-uSonne);
 float tag=1.-uNacht;
 c+=cLicht*(.34*exp(-ds*3.4)+.22*exp(-ds*10.))*tag*(1.-uRegen*.7);
 c=mix(c,vec3(1.6,1.57,1.5),smoothstep(.043,.036,ds)*tag*mitWolken*(1.-uRegen)); // Scheibe nur am Himmel, nicht als Klecks im Wasser
 if(uNacht>.01){
  vec2 g=p*vec2(74.,74.);vec2 id=floor(g);float h=hash(id);
  vec2 o=vec2(hash(id+3.1),hash(id+7.7))*.7+.15;
  float st=smoothstep(.13,.0,length(fract(g)-o))*step(.88,h);
  st*=.55+.45*sin(uT*(.5+h*1.6)+h*60.);
  c+=vec3(.93,.95,1.)*st*uNacht*smoothstep(.05,.4,y);
  vec2 m=(p-uMondPos)/.043;float r=length(m);
  if(r<1.){
   float z=sqrt(1.-r*r);float w=uMond*6.28318;
   float licht=smoothstep(-.06,.12,dot(vec3(m,z),vec3(sin(w),0.,-cos(w))));
   vec3 mc=mix(vec3(.13,.17,.26),vec3(.97,.95,.88)*(.84+.16*noise(m*2.6+4.)),licht);
   c=mix(c,mc,smoothstep(1.,.93,r)*uNacht*mitWolken*(1.-uRegen*.6));
  }
  float hell=.5-.5*cos(uMond*6.28318);
  c+=vec3(.62,.7,.9)*(.05+.2*hell)*exp(-length(p-uMondPos)*6.)*uNacht;
 }
 if(mitWolken>.5){
  vec2 q=vec2(p.x*1.5+uT*.007,y*3.8+p.x*.12);
  float f=fbm(q+fbm(q*1.8+uT*.011)*.55);
  float d=smoothstep(.5-uRegen*.34,.84-uRegen*.3,f)*smoothstep(1.25,.25,y)*(.62+.35*uRegen);
  vec3 w=mix(cWolke,cWolke*.62+cOben*.18,uRegen*.75);
  w+=cLicht*.18*exp(-ds*3.)*tag*(1.-uRegen);
  c=mix(c,w,d);
 }
 return mix(c,vec3(dot(c,vec3(.3,.55,.15)))*vec3(.92,.98,1.05),uRegen*.42);
}
float kueste(float x,float k){
 float a=k<.5?smoothstep(.62,1.9,x)*.17:smoothstep(1.02,1.95,x)*.30;
 return uHor+a*(.72+.42*noise(vec2(x*(3.5+k*2.),k*9.)))+(k<.5?.004:.007)*noise(vec2(x*42.,k))*step(.0005,a);
}
void main(){
 vec2 uv=gl_FragCoord.xy/uR.y; float breite=uR.x/uR.y;
 vec2 p=vec2(uv.x+(breite<1.1?1.09+.16*smoothstep(.5,1.1,breite)-breite*.5:1.8-breite),uv.y); // Sonne und Küste bleiben auch im Hochformat sichtbar
 vec3 c;
 if(p.y>uHor){
  c=himmel(p,1.);
  float k0=kueste(p.x,0.),k1=kueste(p.x,1.);
  vec3 land=mix(cMeer*.55+cHor*.18,vec3(.29,.35,.20)*(cHor*.55+cOben*.35)*1.25,.55);
  float px=1.4/uR.y;
  c=mix(c,mix(land*(.9+.2*fbm(p*vec2(14.,30.))),cHor,.42),smoothstep(px,-px,p.y-k0));
  vec3 dahinter=c;
  if(p.y<k1+px){
   float hang=fbm(p*vec2(22.,38.)+3.),busch=noise(p*vec2(120.,150.));
   c=land*(.56+.62*hang+.24*busch)+cHor*.05*smoothstep(uHor,uHor+.3,p.y);
   // Kleines Dorf am Hang: unregelmäßig versetzt, zum Wasser hin dichter
   vec2 g=vec2(p.x*44.+floor(p.y*50.)*.37,p.y*50.),id=floor(g);float h=hash(id+11.),h2=hash(id+5.3),h3=hash(id+23.7);
   float dicht=.66+.30*smoothstep(uHor,uHor+.17,p.y);
   float haus=step(dicht,h)*step(p.y,k1-.022)*step(uHor+.012,p.y)*smoothstep(1.22,1.34,p.x);
   vec2 q=fract(g)-vec2(.3+.4*h2,.42);vec2 gr=vec2(.17+.13*h3,.17+.09*h2);
   float wand=smoothstep(.05,-.02,max(abs(q.x)-gr.x,abs(q.y)-gr.y))*haus;
   float dach=smoothstep(.05,-.02,max(abs(q.x)-gr.x-.04,abs(q.y-gr.y-.03)-.055))*haus;
   vec3 hell=(cHor*.55+cOben*.25+.10)*(1.-uNacht*.55);
   c=mix(c,mix(vec3(.98,.93,.85),vec3(.90,.78,.66),h3)*hell,wand*.92);
   c=mix(c,vec3(.72,.42,.31)*hell,dach*.9);
   float an=step(.35,h3)*uNacht*(.88+.12*sin(uT*1.1+h*90.));
   vec2 f=q-vec2((h2-.5)*.16,-.02);
   c+=vec3(1.,.70,.34)*an*haus*(smoothstep(.09,.03,max(abs(f.x),abs(f.y)*.8))+.16*smoothstep(.42,.0,length(f)));
   c=mix(dahinter,c,smoothstep(px,-px,p.y-k1));
  }
 }else{
  float d=uHor-p.y; float z=.055/(d+.012);
  vec2 w=vec2((p.x-1.)*z*6.5,z*9.);
  float t=uT*.55;
  float n=noise(w*vec2(1.,1.7)+vec2(t*.5,t*1.5))+.55*noise(w*vec2(2.3,3.9)-vec2(t*.7,-t*2.1))-.77;
  float n2=noise(w*vec2(4.6,8.)+vec2(-t,t*3.2))-.5;
  float ruhe=smoothstep(0.,.2,d);
  vec2 r=vec2(p.x+(n*.05+n2*.02)*ruhe,uHor+d*1.15+abs(n)*.07);
  vec3 spiegel=himmel(r,0.);
  float fres=mix(.86,.27,smoothstep(0.,.36,d));
  c=mix(cMeer*(.92+.4*n),spiegel,fres);
  float sx=mix(uSonne.x,uMondPos.x,uNacht);
  float bahn=exp(-pow(abs(p.x-sx+n*.05)/(.03+d*.42),1.5));
  float glitzer=smoothstep(.30,.72,n2+n*.6+.24);
  float kraft=mix(.95*smoothstep(-.12,.12,uSonne.y-uHor+.12),.5*(.25+.75*(.5-.5*cos(uMond*6.28318))),uNacht);
  c+=cLicht*bahn*(glitzer*.95+.12)*kraft*(1.-uRegen*.85);
  // Brandung am unteren Rand
  float s1=.045+.022*sin(uT*.42)+.016*noise(vec2(p.x*4.,uT*.16));
  float schaum=smoothstep(.020,.0,abs(p.y-s1))*(.35+.65*noise(p*vec2(60.,90.)+uT*.3));
  vec3 sand=mix(vec3(.86,.76,.60),vec3(.72,.62,.47),noise(p*vec2(9.,40.)))*(cHor*.55+cOben*.25+.10);
  c=mix(c,sand,smoothstep(s1+.004,s1-.012,p.y));
  c+=(cHor*.5+.12)*schaum*.62;
  c=mix(c,vec3(dot(c,vec3(.3,.55,.15)))*vec3(.92,.98,1.05),uRegen*.38);
 }
 if(uRegen>.01){
  float s=0.;
  for(int i=0;i<3;i++){
   float f=float(i);vec2 g=vec2(uv.x*(46.+f*24.)+uv.y*3.,uv.y*(3.+f)+uT*(4.4-f*.8));
   vec2 id=floor(g);float h=hash(id+f*19.);vec2 q=fract(g);
   s+=step(.74,h)*smoothstep(.09,.0,abs(q.x-.5))*smoothstep(0.,.45,q.y)*smoothstep(.95,.5,q.y)*(.5-f*.12);
  }
  c+=vec3(.72,.8,.88)*s*uRegen*.42*(1.-uNacht*.5);
 }
 c+=(hash(gl_FragCoord.xy+fract(uT))-.5)/160.; // gegen sichtbare Farbstufen
 gl_FragColor=vec4(clamp(c,0.,1.),1.);
}`;

  function programm(gl) {
    const bauen = (art, text) => {
      const s = gl.createShader(art); gl.shaderSource(s, text); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error("Shader: " + gl.getShaderInfoLog(s));
      return s;
    };
    const p = gl.createProgram();
    gl.attachShader(p, bauen(gl.VERTEX_SHADER, VERTEX)); gl.attachShader(p, bauen(gl.FRAGMENT_SHADER, FRAGMENT));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error("Shader: " + gl.getProgramInfoLog(p));
    return p;
  }

  /**
   * Landschaft in ein Canvas zeichnen.
   * @param {HTMLCanvasElement} canvas
   * @param {{horizont?:number, stillstand?:function():boolean}} optionen
   * @returns {null|{stunde:function, regen:function, start:function, stopp:function, zeichnen:function, messung:function}}
   */
  function erstellen(canvas, optionen) {
    const o = Object.assign({ horizont: 0.42, stillstand: () => false }, optionen || {});
    let gl = null;
    try { gl = canvas.getContext("webgl", { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "low-power" }); } catch (e) { /* unten */ }
    if (!gl) return null;
    let ort = {}, prog;
    function einrichten() {
      prog = programm(gl); gl.useProgram(prog);
      const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const a = gl.getAttribLocation(prog, "p"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
      ort = {};
      ["uR", "uT", "uRegen", "uMond", "uNacht", "uHor", "cOben", "cHor", "cMeer", "cLicht", "cWolke", "uSonne", "uMondPos"].forEach((n) => { ort[n] = gl.getUniformLocation(prog, n); });
    }
    try { einrichten(); } catch (e) { console.warn("LIFE: Landschaft nicht verfügbar.", e.message); return null; }

    let wunsch = null;                 // null = echte Uhrzeit
    let stunde = szenenStunde(), regen = 0, regenZiel = 0;
    let laeuft = false, imBild = true, bild = 0, letzte = 0, zeit = 40, skala = 1, langsam = 0, verloren = false, gezeichnet = 0;

    function groesse() {
      const r = canvas.getBoundingClientRect();
      if (!r.width || !r.height) return false;
      const f = Math.min(root.devicePixelRatio || 1, 1.5) * skala, max = 1100;
      const k = Math.min(1, max / Math.max(r.width * f, r.height * f));
      const w = Math.max(2, Math.round(r.width * f * k)), h = Math.max(2, Math.round(r.height * f * k));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      return true;
    }
    function zeichnen() {
      if (verloren || !groesse()) return;
      gl.viewport(0, 0, canvas.width, canvas.height);
      const [a, b, m, l, w] = farben(stunde);
      const tagAnteil = (stunde - 6) / 14, hor = o.horizont;
      const sonne = [1.12 - 0.16 * Math.max(-0.1, Math.min(1.1, tagAnteil)), hor + Math.sin(Math.PI * Math.max(-0.12, Math.min(1.12, tagAnteil))) * 0.44];
      const nachtZeit = ((stunde - 20 + 24) % 24) / 10;
      const mond = [1.0 + 0.3 * Math.min(1, nachtZeit), hor + 0.18 + 0.2 * Math.sin(Math.PI * Math.min(1, nachtZeit))];
      const glatt = (x, y, v) => { const t = Math.max(0, Math.min(1, (v - x) / (y - x))); return t * t * (3 - 2 * t); };
      const nacht = stunde > 12 ? glatt(20.2, 21.8, stunde) : 1 - glatt(4.4, 5.9, stunde);
      gl.uniform2f(ort.uR, canvas.width, canvas.height); gl.uniform1f(ort.uT, zeit);
      gl.uniform1f(ort.uRegen, regen); gl.uniform1f(ort.uMond, mondphase()); gl.uniform1f(ort.uNacht, nacht); gl.uniform1f(ort.uHor, hor);
      gl.uniform3fv(ort.cOben, a); gl.uniform3fv(ort.cHor, b); gl.uniform3fv(ort.cMeer, m); gl.uniform3fv(ort.cLicht, l); gl.uniform3fv(ort.cWolke, w);
      gl.uniform2fv(ort.uSonne, sonne); gl.uniform2fv(ort.uMondPos, mond);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gezeichnet++;
    }
    function zielStunde() { return wunsch === null ? szenenStunde() : wunsch; }
    function takt(jetzt) {
      if (!laeuft) return;
      bild = root.requestAnimationFrame(takt);
      const dt = jetzt - letzte;
      if (dt < 31) return; // höchstens rund 30 Bilder pro Sekunde
      letzte = jetzt;
      const s = Math.min(dt, 100) / 1000;
      zeit = (zeit + s) % 3600;
      // Tageszeit und Regen gleiten sanft zum Ziel (kürzester Weg um die Uhr)
      let diff = ((zielStunde() - stunde + 36) % 24) - 12;
      stunde = (stunde + diff * Math.min(1, s * 0.9) + 24) % 24;
      regen += (regenZiel - regen) * Math.min(1, s * 0.8);
      zeichnen();
      // Langsames Gerät: Auflösung verringern statt zu ruckeln
      if (dt > 55 && dt < 400) langsam++; else langsam = Math.max(0, langsam - 0.5);
      if (langsam > 14 && skala > 0.4) { skala *= 0.75; langsam = 0; }
    }
    function pruefen() {
      const soll = aktiv && imBild && !document.hidden && !o.stillstand() && !verloren;
      if (soll && !laeuft) { laeuft = true; letzte = 0; bild = root.requestAnimationFrame(takt); }
      if (!soll && laeuft) { laeuft = false; root.cancelAnimationFrame(bild); }
      if (!soll && aktiv && !document.hidden) { stunde = zielStunde(); regen = regenZiel; zeichnen(); }
    }
    let aktiv = false;
    canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); verloren = true; pruefen(); });
    canvas.addEventListener("webglcontextrestored", () => { try { einrichten(); verloren = false; pruefen(); } catch (e) { /* Verlauf bleibt sichtbar */ } });
    document.addEventListener("visibilitychange", pruefen);
    if (root.IntersectionObserver) new root.IntersectionObserver((l) => { imBild = l[l.length - 1].isIntersecting; pruefen(); }).observe(canvas);
    if (root.ResizeObserver) new root.ResizeObserver(() => { if (aktiv && !laeuft) zeichnen(); }).observe(canvas);
    return {
      stunde(h, sofort) { wunsch = h; if (sofort) stunde = zielStunde(); if (!laeuft && aktiv) pruefen(); },
      regen(v, sofort) { regenZiel = v; if (sofort) regen = v; if (!laeuft && aktiv) pruefen(); },
      start() { aktiv = true; pruefen(); },
      stopp() { aktiv = false; pruefen(); },
      aktualisieren: pruefen,
      zeichnen,
      messung: () => ({ laeuft, skala, gezeichnet, breite: canvas.width, hoehe: canvas.height, stunde, regen })
    };
  }

  const api = { erstellen, sonnenzeiten, szenenStunde, mondphase, tagesabschnitt, farben };
  root.LifeSzene = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
