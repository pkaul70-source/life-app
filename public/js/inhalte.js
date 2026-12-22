/* LIFE – Dein Begleiter · Inhalte (Kaul Digital)
 * Alle Texte für Motivationsgedanken, Gesprächsbibliothek und kleine Schritte.
 * Aus dem Prototyp 1.0 unverändert übernommen (Phase 2). Überarbeitung des Begleiters folgt in Phase 5.
 * Krisentexte stehen NICHT hier, sondern in js/sicherheit-texte.js.
 */
window.LIFE_INHALTE = {
 /* 124 Motivationsgedanken. Anzahl nicht ohne Weiteres ändern: gedankeFuerTag() unten wechselt so durch alle Texte,
    dass sich 124 Tage lang nichts wiederholt (Schrittweite und Anzahl dürfen keinen gemeinsamen Teiler haben). */
 gedanken: [
 "Du musst nicht alles heute schaffen. Es reicht, wenn du heute gut zu dir bist.",
 "Auch ein langsamer Schritt bringt dich weiter als Stillstand aus Angst vor dem Anfang.",
 "Du bist mehr als das, was du heute geschafft hast.",
 "Manchmal ist Durchatmen schon ein mutiger Anfang.",
 "Du darfst Pausen machen, ohne sie dir verdienen zu müssen.",
 "Ein schwerer Tag sagt nichts darüber aus, wie schönere Tage werden können.",
 "Sei heute so freundlich zu dir, wie du es bei einem Menschen wärst, den du lieb hast.",
 "Kleine Dinge zählen. Besonders an Tagen, an denen alles groß erscheint.",
 "Du musst nicht stark wirken. Du darfst einfach echt sein.",
 "Nicht jeder Fortschritt ist sichtbar. Manches wächst ganz leise.",
 "Heute ist eine neue Gelegenheit, dir selbst ein wenig näherzukommen.",
 "Du darfst neu anfangen – auch mitten am Tag.",
 "Ein freundlicher Gedanke an dich selbst ist ein guter Anfang.",
 "Es ist in Ordnung, wenn dein Tempo heute ein anderes ist.",
 "Du musst den ganzen Weg nicht kennen. Der nächste kleine Schritt genügt.",
 "Auch wenn du es gerade nicht spürst: Deine Geschichte ist noch voller Möglichkeiten.",
 "Du darfst Hilfe annehmen. Du musst nicht alles allein tragen.",
 "Ein ruhiger Moment kann ein Anfang sein, kein verlorener Tag.",
 "Du bist nicht gescheitert, nur weil heute etwas nicht geklappt hat.",
 "Gib dir selbst ein bisschen Zeit. Nicht alles muss sofort leichter werden.",
 "Heute darf einfach heute sein. Morgen kommt später.",
 "Du musst nicht jedem Gedanken glauben, der dich klein macht.",
 "Es gibt Wert in dir, auch an Tagen ohne Energie und große Pläne.",
 "Vielleicht wird nicht der ganze Tag gut. Vielleicht wird nur der nächste Moment etwas leichter.",
 "Du darfst stolz auf Dinge sein, die sonst niemand sieht.",
 "Atme. Du bist hier. Für diesen Moment reicht das.",
 "Ein kleiner Lichtblick muss nicht groß sein, um wichtig zu sein.",
 "Du kannst freundlich mit dir umgehen, auch wenn du noch nicht zufrieden bist.",
 "Es ist kein Rückschritt, wenn du heute mehr Ruhe brauchst.",
 "Du musst nicht alles lösen. Manchmal reicht es, den ersten Knoten zu lockern.",
 "Vergiss nicht: Auch du verdienst Geduld, Verständnis und einen guten Umgang.",
 'Du musst dich nicht mit gestern messen. Heute darf anders aussehen.',
 'Auch wenn du gerade wenig Kraft hast, bist du nicht weniger wert.',
 'Ein Nein zu einer Sache kann ein Ja zu deiner eigenen Ruhe sein.',
 'Du darfst deinen Weg in deinem eigenen Rhythmus gehen.',
 'Es ist mutig, ehrlich zu sagen: Heute fällt es mir schwer.',
 'Du musst nicht erst alles im Griff haben, um freundlich zu dir zu sein.',
 'Manchmal ist genug wirklich genug.',
 'Ein Tag mit weniger Erwartungen kann mehr Platz zum Atmen lassen.',
 'Du darfst dich ausruhen, ohne dich dafür zu rechtfertigen.',
 'Was heute klein wirkt, kann trotzdem bedeutsam sein.',
 'Du bist nicht deine To-do-Liste.',
 'Auch ein stiller Tag gehört zu einem erfüllten Leben.',
 'Du darfst Dinge Schritt für Schritt lernen – auch den liebevollen Umgang mit dir.',
 'Es ist okay, wenn dein Lächeln heute eine Pause macht.',
 'Du musst nicht wissen, wie es weitergeht, um den nächsten Atemzug zu schaffen.',
 'Manchmal beginnt Veränderung damit, sich selbst nicht länger zu verurteilen.',
 'Du darfst Unterstützung brauchen und trotzdem selbstbestimmt sein.',
 'Dein Wert wird nicht an deiner Produktivität gemessen.',
 'Ein kleiner Moment von Frieden ist es wert, bemerkt zu werden.',
 'Du kannst heute sanft mit dir umgehen, auch wenn gestern schwierig war.',
 'Nicht alles, was dringend wirkt, ist wichtiger als dein Wohlbefinden.',
 'Du darfst Grenzen setzen, auch ohne eine lange Erklärung.',
 'Es gibt keinen Preis für das schnellste Gesundwerden oder Weiterkommen.',
 'Du musst nicht alles allein tragen, nur weil du es bisher versucht hast.',
 'Ein guter Anfang kann auch ein tiefer Atemzug sein.',
 'Du darfst dich über kleine Dinge freuen, ohne das Schwere zu verleugnen.',
 'Auch an grauen Tagen bist du ein Mensch voller Möglichkeiten.',
 'Du darfst heute nur das tun, wofür gerade Kraft da ist.',
 'Sei nicht streng mit dir, nur weil du gerade Unterstützung brauchst.',
 'Ein neuer Versuch muss nicht groß sein. Er darf ganz leise beginnen.',
 'Du bist wichtig – nicht wegen dessen, was du leistest, sondern weil du da bist.',
 /* ab 2.0 */
 "Der Tag muss nichts Besonderes werden, um ein guter Tag zu sein.",
 "Irgendwo scheint gerade Sonne auf eine alte Mauer. Ein bisschen davon darf auch zu dir.",
 "Du darfst dir Zeit lassen wie ein Olivenbaum. Der hat es auch nie eilig.",
 "Eine Tasse Kaffee in Ruhe ist keine verlorene Zeit.",
 "Was du heute nicht schaffst, verurteilt dich nicht.",
 "Schau einen Moment aus dem Fenster. Die Welt wartet gern so lange.",
 "Es gibt Tage zum Segeln und Tage zum Ankern. Beide gehören zur Reise.",
 "Du bist nicht zu langsam. Du gehst nur deinen eigenen Weg.",
 "Ein gutes Gespräch kann einen ganzen Nachmittag wärmen.",
 "Auch das Meer ist nicht jeden Tag ruhig. Und bleibt doch das Meer.",
 "Erlaube dir heute eine Sache, die einfach nur schön ist.",
 "Vielleicht ist heute ein Tag für leise Freude.",
 "Manche Antworten kommen erst, wenn man aufhört, nach ihnen zu suchen.",
 "Du darfst Dinge gut finden, die andere nicht einmal bemerken.",
 "Ein Spaziergang ohne Ziel kommt immer an.",
 "Was dir wichtig ist, muss niemand sonst verstehen.",
 "Der Morgen fragt nicht, wie gestern war.",
 "Es ist schön, dass es dich gibt. Ganz ohne Begründung.",
 "Lass etwas liegen. Es läuft dir nicht davon.",
 "Manchmal ist das Beste am Tag ein Augenblick, den niemand fotografiert hat.",
 "Du darfst deine Meinung über dich selbst ändern – zum Freundlicheren.",
 "Auch im Schatten einer Zypresse ist es noch Sommer.",
 "Heute genügt es, einmal bewusst zu lächeln. Oder auch nicht.",
 "Du hast schon viele schwere Tage hinter dich gebracht. Das zählt.",
 "Ein offenes Fenster, frische Luft, ein ruhiger Moment. Mehr braucht es manchmal nicht.",
 "Wer sich ausruht, ist nicht faul, sondern klug.",
 "Gönn dem Tag eine zweite Chance. Er hat ja noch ein paar Stunden.",
 "Nicht jede Nachricht braucht sofort eine Antwort.",
 "Das Leben findet auch zwischen den großen Ereignissen statt. Vor allem dort.",
 "Du musst dich nicht vergleichen. Es gibt kein Original von dir außer dir.",
 "Lavendel blüht nicht schneller, wenn man an ihm zieht.",
 "Heute darf etwas leicht sein.",
 "Es ist nie zu spät für einen kleinen schönen Moment.",
 "Sag einmal öfter Nein. Und einmal öfter Ja zu dir.",
 "Die Sonne geht jeden Abend unter und macht daraus kein Drama. Nur Farben.",
 "Du darfst Fragen offen lassen.",
 "Ein Lieblingslied kann ein halbes Zuhause sein.",
 "Was dir guttut, ist kein Luxus.",
 "Du brauchst heute keine Glanzleistung. Ein bisschen Leben reicht.",
 "Vielleicht ist genau jetzt ein guter Moment, die Schultern sinken zu lassen.",
 "Auch kleine Wellen erreichen das Ufer.",
 "Freu dich ruhig zu früh. Dann freust du dich zweimal.",
 "Manches wird schön, weil man sich Zeit dafür nimmt.",
 "Du hast das Recht auf einen gewöhnlichen Tag.",
 "Wenn du nicht weißt, wohin: Setz dich erst einmal hin.",
 "Ein freundliches Wort kostet wenig und bleibt lange.",
 "Du musst nicht jede Welle nehmen.",
 "Zwischen zwei Aufgaben ist Platz für einen Atemzug.",
 "Alte Mauern haben Risse. Genau dort wachsen die Blumen.",
 "Dein Tag gehört dir, auch wenn viele daran ziehen.",
 "Etwas nicht zu tun, kann auch eine gute Entscheidung sein.",
 "Die schönsten Umwege standen auf keinem Plan.",
 "Heute zählt auch, was niemand sieht: Geduld, Zuhören, Durchhalten.",
 "Mach es dir ein wenig schöner als nötig.",
 "Du darfst dich auf etwas freuen, ohne zu wissen, ob es klappt.",
 "Ein warmes Licht am Abend macht aus jedem Zimmer ein Zuhause.",
 "Es muss nicht perfekt sein. Es darf dir gehören.",
 "Lass den Tag ausklingen wie ein Lied: nicht abrupt, sondern langsam leiser.",
 "Es gibt Menschen, die gern an dich denken, ohne es dir zu sagen.",
 "Neugier ist ein guter Anfang. Man braucht dafür keinen Mut, nur einen kleinen Blick.",
 "Du kannst heute etwas säen, das erst später blüht.",
 "Ein bisschen mehr Leben passt in fast jeden Tag."
],

 /* 10 Themen mit je 20 Situationen */
 gespraeche: {"Antriebslosigkeit": ["Ich komme morgens kaum aus dem Bett", "Der Start in den Tag fühlt sich riesig an", "Ich kann mich zu nichts aufraffen", "Selbst kleine Aufgaben wirken schwer", "Ich schiebe alles vor mir her", "Mir fehlt jeder Antrieb", "Ich weiß nicht, womit ich anfangen soll", "Ich bleibe den ganzen Tag auf dem Sofa", "Ich habe keine Energie für Haushalt", "Ich sage Verabredungen kurzfristig ab", "Ich schaffe nur das Nötigste", "Ich fühle mich wie festgefahren", "Ich möchte etwas ändern, aber beginne nicht", "Ich habe Angst vor dem ersten Schritt", "Ich verliere schnell die Motivation", "Ich brauche ständig Pausen", "Ich fühle mich innerlich leer", "Ich kann mich kaum konzentrieren", "Ich habe heute gar nichts vor", "Ich wünsche mir wieder mehr Schwung"], "Einsamkeit": ["Ich fühle mich trotz Menschen allein", "Mir fehlt jemand zum Reden", "Ich habe kaum soziale Kontakte", "Ich vermisse einen vertrauten Menschen", "Ich fühle mich nicht verstanden", "Ich traue mich nicht, mich zu melden", "Ich habe Angst, andere zu stören", "Ich verbringe die Wochenenden allein", "Ich fühle mich ausgeschlossen", "Ich vermisse Nähe und Geborgenheit", "Ich habe niemanden für schlechte Tage", "Ich ziehe mich immer mehr zurück", "Ich fühle mich in Gesellschaft fremd", "Ich habe einen Kontakt verloren", "Ich weiß nicht, wie ich Freundschaften knüpfen soll", "Ich wünsche mir mehr Austausch", "Ich fühle mich vergessen", "Ich bin allein mit meinen Gedanken", "Ich vermeide Einladungen", "Ich möchte wieder Anschluss finden"], "Selbstzweifel": ["Ich bin zu nichts zu gebrauchen", "Ich mache mir ständig Vorwürfe", "Ich vergleiche mich mit anderen", "Ich habe Angst, nicht zu genügen", "Ich sehe nur meine Fehler", "Ich kann Erfolge nicht annehmen", "Ich schäme mich für meine Situation", "Ich glaube, ich enttäusche alle", "Ich bin zu streng mit mir", "Ich fühle mich als Belastung", "Ich zweifle an jeder Entscheidung", "Ich denke, ich müsste mehr leisten", "Ich habe Angst vor Kritik", "Ich traue mir nichts mehr zu", "Ich fühle mich wertlos", "Ich kann mir selbst nichts verzeihen", "Ich habe das Gefühl zu versagen", "Ich erkenne meine Stärken nicht", "Ich denke oft schlecht über mich", "Ich wünsche mir mehr Selbstvertrauen"], "Überforderung": ["Alles kommt gleichzeitig auf mich zu", "Ich weiß nicht, wo ich anfangen soll", "Meine To-do-Liste macht mir Angst", "Ich kann keine Entscheidung treffen", "Ich habe zu viele Verpflichtungen", "Ich fühle mich von Erwartungen erdrückt", "Ich brauche dringend eine Pause", "Ich kann nicht abschalten", "Ich habe Angst, etwas zu vergessen", "Ich verliere den Überblick", "Ich muss für alle funktionieren", "Ich kann gerade keine Nachrichten beantworten", "Ich habe zu viele offene Baustellen", "Ich fühle mich unter Zeitdruck", "Ich kann keine Prioritäten setzen", "Ich bin reizüberflutet", "Ich habe keine Kraft für Gespräche", "Ich fühle mich innerlich angespannt", "Ich brauche Hilfe, frage aber nicht", "Ich möchte alles einfach ausblenden"], "Traurigkeit": ["Ich bin heute grundlos traurig", "Mir ist ständig zum Weinen", "Ich vermisse frühere Zeiten", "Nichts fühlt sich richtig schön an", "Ich fühle mich innerlich schwer", "Ich kann meine Gefühle nicht einordnen", "Ich bin enttäuscht worden", "Ich trauere um einen Verlust", "Ich fühle mich leer", "Ich habe einen besonders schweren Tag", "Ich vermisse mein früheres Ich", "Ich kann mich über nichts freuen", "Ich fühle mich hoffnungslos", "Ich bin schnell den Tränen nah", "Ich habe das Gefühl, festzustecken", "Ich fühle mich emotional erschöpft", "Ich denke viel an Vergangenes", "Ich fühle mich verletzlich", "Ich weiß nicht, was mir fehlt", "Ich wünsche mir etwas Trost"], "Angst und Sorgen": ["Ich mache mir ständig Sorgen", "Ich habe Angst vor der Zukunft", "Mein Kopf malt schlimme Szenarien aus", "Ich habe Angst vor schlechten Nachrichten", "Ich fühle mich plötzlich unruhig", "Ich habe Angst vor einem Gespräch", "Ich sorge mich um meine Familie", "Ich habe Angst, Fehler zu machen", "Ich grüble über Dinge, die ich nicht ändern kann", "Ich fürchte mich vor dem Alleinsein", "Ich habe Angst vor dem nächsten Tag", "Ich fühle mich unsicher", "Ich habe Herzklopfen vor Sorge", "Ich vermeide eine schwierige Situation", "Ich habe Angst vor Veränderungen", "Ich kann meine Gedanken nicht stoppen", "Ich mache mir Sorgen um meine Arbeit", "Ich habe Angst, die Kontrolle zu verlieren", "Ich brauche gerade Sicherheit", "Ich weiß nicht, wie ich mit Ungewissheit umgehen soll"], "Schlafprobleme": ["Ich kann abends nicht einschlafen", "Ich wache nachts immer wieder auf", "Ich werde viel zu früh wach", "Meine Gedanken halten mich wach", "Ich habe Angst vor einer weiteren schlechten Nacht", "Ich fühle mich morgens nicht erholt", "Mein Schlafrhythmus ist durcheinander", "Ich bin abends erschöpft und trotzdem wach", "Ich grüble im Bett", "Ich schlafe tagsüber und nachts kaum", "Ich wache mit Unruhe auf", "Ich habe belastende Träume", "Ich komme abends nicht zur Ruhe", "Ich schaue nachts ständig auf die Uhr", "Ich fühle mich wegen Schlafmangel gereizt", "Ich habe keinen festen Abendrhythmus", "Ich bin vor dem Schlafengehen angespannt", "Ich mache mir Druck, schlafen zu müssen", "Ich bin tagsüber sehr müde", "Ich wünsche mir eine ruhigere Nacht"], "Alltagsprobleme": ["Der Haushalt wächst mir über den Kopf", "Ich habe Papierkram aufgeschoben", "Ich muss einen Anruf erledigen und schaffe es nicht", "Einkaufen ist gerade zu anstrengend", "Ich vergesse wichtige Kleinigkeiten", "Ich habe Schwierigkeiten mit meiner Tagesstruktur", "Ich esse unregelmäßig", "Ich trinke zu wenig", "Ich komme kaum vor die Tür", "Ich habe einen Termin und bin nervös", "Ich muss um Hilfe bitten", "Ich habe Streit mit einem Menschen", "Ich weiß nicht, wie ich den Tag planen soll", "Ich habe finanzielle Sorgen", "Ich fühle mich von Arbeit belastet", "Ich brauche Ordnung, weiß aber nicht wo anfangen", "Ich habe eine Aufgabe vor mir, die mir Angst macht", "Ich schaffe meine Routinen nicht", "Ich fühle mich von Kleinigkeiten gestresst", "Ich brauche einen machbaren Tagesplan"], "Positive Momente": ["Mir ist heute etwas Gutes gelungen", "Ich hatte einen schönen kleinen Moment", "Ich habe mich über etwas gefreut", "Jemand war freundlich zu mir", "Ich habe eine Aufgabe geschafft", "Ich war kurz draußen und es tat gut", "Ich konnte über etwas lachen", "Ich habe mich jemandem anvertraut", "Ich habe mir eine Pause erlaubt", "Ich habe etwas Neues ausprobiert", "Ich fühle mich gerade etwas leichter", "Ich habe gut für mich gesorgt", "Ich habe einen schönen Augenblick bemerkt", "Ich habe eine Grenze gesetzt", "Ich habe Unterstützung angenommen", "Ich bin stolz auf einen kleinen Schritt", "Ich habe etwas Kreatives gemacht", "Ich konnte einen Gedanken loslassen", "Ich habe mich mit jemandem verbunden gefühlt", "Ich möchte diesen Moment festhalten"], "Schwierige Tage": ["Heute ist einfach alles zu viel", "Ich habe einen Rückschritt erlebt", "Ein Plan ist heute gescheitert", "Ich bin enttäuscht von mir", "Ich habe mich zurückgezogen", "Ich komme gerade nicht weiter", "Ich habe einen Fehler gemacht", "Ich fühle mich nach einem Gespräch schlecht", "Heute fehlt mir jede Hoffnung", "Ich habe einen schweren Jahrestag", "Ich bin von Nachrichten belastet", "Ich fühle mich wieder am Anfang", "Ich habe etwas nicht geschafft", "Ich bin gereizt und dünnhäutig", "Ich brauche heute einen Neustart", "Ich habe Angst, dass es so bleibt", "Ich kann gerade keine Ratschläge hören", "Ich möchte einfach nur durch den Tag kommen", "Ich habe das Gefühl, niemand sieht meine Mühe", "Ich brauche einen freundlichen Umgang mit mir selbst"]},

 /* Antworten des Begleiters (früher themenHilfe/nachfragen): seit Phase 5 in js/begleiter-texte.js */

 /* Startaufgaben bei „Kleine Schritte“ */
 startSchritte: ['Ein Glas Wasser trinken','Ein Fenster öffnen','Ein paar Minuten frische Luft schnappen','Etwas Kleines essen','Einer vertrauten Person schreiben','Bequem hinsetzen und kurz ausruhen'],

 /* Tägliche Einladung bei „Kleine Schritte“ (seit 2.0): klein, freiwillig, ohne Leistung */
 schrittEinladungen: [
 "Den ersten Schluck Kaffee oder Tee bewusst genießen","Kurz ans Fenster treten und in den Himmel schauen","Ein Lied hören, das du lange nicht gehört hast",
 "Die Schultern einmal sinken lassen","Jemandem ein ehrliches Danke sagen","Eine Kerze oder ein warmes Licht anmachen",
 "Fünf Minuten draußen gehen, ohne Ziel","Eine Pflanze gießen oder ein Blatt genauer anschauen","Etwas Obst schneiden und in Ruhe essen",
 "Eine einzige Sache an ihren Platz räumen","Das Handy für zehn Minuten weglegen","Frische Bettwäsche oder ein frisches Kissen aufziehen",
 "Eine alte Fotografie anschauen","Dir selbst einen freundlichen Satz schreiben","Die Hände warm waschen und eincremen",
 "Einen Moment die Sonne im Gesicht spüren","Jemandem ein Foto von etwas Schönem schicken","Zwei Seiten in einem Buch lesen",
 "Etwas kochen, das nach früher schmeckt","Dich einmal ausgiebig strecken","Eine Nachricht heute bewusst nicht beantworten",
 "Dem Regen oder dem Wind zuhören","Den Abend zehn Minuten früher ruhig werden lassen","Eine Sache aufschreiben, auf die du dich freust"
 ],
 /* Rückmeldung, wenn ein kleiner Schritt gegangen ist */
 schrittRueckmeldungen: [
 "Schön. Das war für dich.","Ein kleiner Schritt, und er zählt.","Gut gemacht, ganz in deinem Tempo.","Das hast du dir Gutes getan.",
 "Wie schön, dass du dir das genommen hast.","Das bleibt. Auch in deinem Garten.","Mehr muss es heute gar nicht sein.","Ein bisschen mehr Leben, genau so."
 ],
 /* „Die kleinen Dinge“ auf der Startseite. art = feste Kennung (nicht ändern), text erscheint im Wochenrückblick */
 kleineMomente: [
 { art: "kaffee", symbol: "tasse", name: "Ein guter Kaffee oder Tee", klein: "Wenn für einen Moment alles stillsteht." },
 { art: "sonne", symbol: "sonne", name: "Sonnenlicht im Gesicht", klein: "Ein paar warme Sekunden, drinnen oder draußen." },
 { art: "gespraech", symbol: "gespraech", name: "Ein nettes Gespräch", klein: "Oder nur ein freundliches Wort." },
 { art: "naehe", symbol: "herz", name: "Ein vertrauter Blick", klein: "Die Nähe eines Menschen oder eines Tieres." },
 { art: "lied", symbol: "note", name: "Ein Lied, das bewegt", klein: "Eine Erinnerung, ein kleines Gefühl." },
 { art: "luft", symbol: "blatt", name: "Frische Luft", klein: "Ein kurzer Moment draußen, ganz ohne Ziel." },
 { art: "abend", symbol: "untergang", name: "Ein schöner Sonnenuntergang", klein: "Oder einfach ein weiter Himmel." },
 { art: "ruhe", symbol: "wellen", name: "Ein Moment der Ruhe", klein: "Einmal nichts tun, und es ist gut." }
 ],

 /** Tagesgedanke: hängt nur vom Datum ab. Schrittweite 53 und 124 Texte sind teilerfremd, also wiederholt sich 124 Tage lang nichts. */
 gedankeFuerTag(d) {
  const tag = Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
  return this.gedanken[(tag * 53) % this.gedanken.length];
 },
 einladungFuerTag(d, weiter) {
  const tag = Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
  return this.schrittEinladungen[(tag * 7 + (weiter || 0)) % this.schrittEinladungen.length];
 }
};
