/* LIFE – Dein Begleiter · Texte des Begleiters (Kaul Digital)
 *
 * ENTWURF – vor der Veröffentlichung fachlich prüfen lassen (z. B. Psychologin/Psychologe).
 * Leitlinien für alle Texte: kein Druck, keine Schuldgefühle, keine Diagnosen, keine Heilsversprechen,
 * keine Abhängigkeit („Ich bin immer für dich da“), Fachhilfe wird nicht ersetzt, die Person entscheidet.
 * Krisentexte stehen NICHT hier, sondern in sicherheit-texte.js.
 *
 * Aufbau je Thema:
 *   einstiege   – erste Antwort auf ein Thema (der erste Eintrag ist der Text aus dem Prototyp 1.0)
 *   nachfragen  – verstehen wollen (die ersten beiden stammen aus dem Prototyp)
 *   zuhoeren    – für den Modus „Einfach zuhören“: offen, ohne Tipps
 *   schritte    – für den Modus „Kleinen Schritt suchen“: freiwillig, sehr klein, mit Ausweg
 *   abschluss   – nach einigen Antworten, zusammen mit einem Angebot in der App
 *   angebot     – Seite der App, die zum Thema passt
 * situationen: je Thema 20 eigene Einstiege, in derselben Reihenfolge wie LIFE_INHALTE.gespraeche.
 */
(function (root) {
  "use strict";
  const T = {};

  T.themen = {
    "Antriebslosigkeit": {
      einstiege: [
        "Wenn selbst kleine Dinge viel Kraft kosten, ist das keine Charakterschwäche. Wir müssen daraus heute keinen großen Plan machen.",
        "Wenn der Antrieb fehlt, fühlt sich schon der Anfang wie ein Berg an. Das ist anstrengend – und kein Zeichen von Faulheit.",
        "Es gibt Tage, an denen der Akku einfach leer ist. Du musst ihn nicht mit Gewalt aufladen.",
        "Danke, dass du das so ehrlich sagst. Wenig Energie zu haben, ist schon belastend genug – da braucht es keine Vorwürfe obendrauf.",
        "Manchmal ist schon das Aufschreiben ein kleiner Schritt. Den hast du gerade gemacht."
      ],
      nachfragen: [
        "Was wäre eine winzige Sache, die sich gerade am ehesten machbar anfühlt – oder wäre Ausruhen hilfreicher?",
        "Wäre es leichter, wenn wir die Sache auf weniger als zwei Minuten verkleinern – oder brauchst du gerade eher Erholung?",
        "Wie sieht dein Tag bisher aus – eher ruhig, oder zieht trotzdem vieles an dir?",
        "Gibt es etwas, das dir sonst ein kleines bisschen Energie gibt, auch wenn es gerade schwerfällt?",
        "Fehlt eher die Kraft, oder fehlt gerade die Lust auf das, was ansteht? Beides darf so sein."
      ],
      zuhoeren: [
        "Erzähl gern, wie sich dieser Zustand für dich anfühlt – ohne dass wir etwas ändern müssen.",
        "Du musst hier nichts leisten, auch nicht im Gespräch. Schreib einfach, was gerade da ist.",
        "Magst du erzählen, seit wann es sich so zäh anfühlt?",
        "Was ist das Schwerste daran für dich gerade?"
      ],
      schritte: [
        "Ein möglicher Mini-Schritt: nur aufsetzen und einen Schluck Wasser trinken. Mehr nicht. Wäre das denkbar – oder lieber gar nichts?",
        "Wie wäre es, eine Aufgabe auf zwei Minuten zu schrumpfen? Zum Beispiel nur eine Tasse wegräumen statt der ganzen Küche.",
        "Manchmal hilft ein Ortswechsel: vom Bett aufs Sofa oder ans Fenster. Fühlt sich so etwas machbar an?",
        "Du könntest dir eine einzige Sache für heute aussuchen und alles andere bewusst auf morgen legen. Was wäre diese eine Sache?"
      ],
      abschluss: [
        "Was auch immer du heute noch schaffst oder nicht: Du bist mehr als deine Erledigungen.",
        "Vielleicht ist Ausruhen heute genau das Richtige. Das darfst du selbst entscheiden.",
        "Wenn du magst, findest du unter „Kleine Schritte“ ein paar ganz leichte Vorschläge – ohne Pflicht."
      ],
      angebot: { seite: "steps", text: "Kleine Schritte ansehen" }
    },

    "Einsamkeit": {
      einstiege: [
        "Sich allein oder nicht verbunden zu fühlen, kann sehr schmerzhaft sein. Danke, dass du es hier aussprichst.",
        "Einsamkeit kann sich auch mitten unter Menschen zeigen. Es ist gut, dass du sie hier benennst.",
        "Sich nach Verbindung zu sehnen, ist zutiefst menschlich. Daran ist nichts falsch.",
        "Das klingt nach einem stillen, schweren Gefühl. Danke, dass du es nicht nur für dich behältst.",
        "Wenn niemand da zu sein scheint, kann ein Tag sehr lang werden. Ich nehme ernst, dass es sich gerade so anfühlt."
      ],
      nachfragen: [
        "Gibt es einen Menschen, bei dem ein kleiner Kontakt sich sicher anfühlen könnte? Du musst dich zu nichts drängen.",
        "Wäre eine kurze Nachricht an jemanden denkbar, bei dem du dich nicht verstellen musst? Auch nur ein „Denk an dich“ reicht.",
        "Fehlt dir eher ein bestimmter Mensch oder allgemein mehr Austausch?",
        "Gab es früher Kontakte oder Orte, an denen du dich wohler gefühlt hast?",
        "Was würde Verbindung für dich gerade bedeuten – ein Gespräch, Nähe oder einfach nicht allein in einem Raum zu sein?"
      ],
      zuhoeren: [
        "Wie zeigt sich die Einsamkeit bei dir – eher abends, am Wochenende oder die ganze Zeit?",
        "Erzähl gern, was dir gerade durch den Kopf geht. Du musst es nicht ordnen.",
        "Wie lange begleitet dich dieses Gefühl schon?",
        "Was ist im Moment am schwersten daran?"
      ],
      schritte: [
        "Ein kleiner Schritt könnte eine kurze Nachricht sein – nur „Ich musste an dich denken“. Gibt es jemanden, bei dem das passt?",
        "Manchmal tut es gut, unter Menschen zu sein, ohne reden zu müssen: ein Café, eine Bibliothek, ein Park. Wäre so etwas denkbar?",
        "Viele Orte bieten offene Treffen an, etwa Vereine, Kurse oder Nachbarschaftstreffs. Möchtest du darüber nachdenken – ganz ohne Eile?",
        "Wenn ein Gespräch mit vertrauten Menschen gerade schwer ist: Die TelefonSeelsorge hört auch bei Einsamkeit zu, nicht nur in Krisen. Die Nummern stehen unter „Hilfe & Sicherheit“."
      ],
      abschluss: [
        "Dein Wunsch nach Nähe ist berechtigt – auch wenn er gerade unerfüllt ist.",
        "Echte Verbindung zu Menschen kann ich als Programm nicht ersetzen. Es ist gut, dass du dir erlaubst, dir mehr davon zu wünschen.",
        "Unter „Kleine Schritte“ steht auch „Einer vertrauten Person schreiben“ – nur als Möglichkeit."
      ],
      angebot: { seite: "steps", text: "Kleine Schritte ansehen" }
    },

    "Selbstzweifel": {
      einstiege: [
        "Es klingt, als würdest du gerade sehr hart mit dir umgehen. Ein schwieriger Moment sagt nicht alles über deinen Wert aus.",
        "Die innere Stimme kann sehr laut und sehr streng sein. Was sie sagt, ist nicht automatisch die Wahrheit.",
        "Es klingt, als würdest du dich gerade an einem sehr hohen Maßstab messen.",
        "Danke, dass du das aussprichst. Zweifel an sich selbst sind schwer auszuhalten – und viele Menschen kennen sie.",
        "Du bist mehr als dieser eine Gedanke über dich."
      ],
      nachfragen: [
        "Würdest du mit einem Menschen, den du gern hast, genauso streng sprechen? Was wäre ein etwas freundlicherer Satz an dich selbst?",
        "Was würdest du einem guten Freund sagen, der gerade so über sich denkt?",
        "Gab es einen bestimmten Moment, der diese Gedanken heute ausgelöst hat?",
        "Wessen Stimme klingt da eigentlich mit – deine eigene oder die von jemand anderem?",
        "Was hast du in letzter Zeit geschafft, auch wenn es dir klein vorkommt?"
      ],
      zuhoeren: [
        "Ich bewerte nichts davon. Erzähl gern, was dir gerade über dich durch den Kopf geht.",
        "Du musst diese Gedanken hier nicht widerlegen. Magst du erzählen, wann sie besonders laut sind?",
        "Was ist das Schmerzhafteste an diesem Gefühl?",
        "Wie lange trägst du diese Zweifel schon mit dir herum?"
      ],
      schritte: [
        "Ein kleiner Schritt: Schreib dir einen Satz auf, den du einem guten Freund in deiner Lage sagen würdest. Magst du es versuchen?",
        "Vielleicht notierst du heute Abend eine Sache, die dir gelungen ist – egal wie klein. Wäre das in Ordnung?",
        "Wenn der Vergleich mit anderen wehtut, kann eine kleine Pause von sozialen Medien entlasten. Wäre das etwas für dich?",
        "Du könntest den strengen Gedanken einmal umformulieren: statt „Ich kann das nicht“ vielleicht „Das fällt mir gerade schwer“. Wie klingt das für dich?"
      ],
      abschluss: [
        "Dein Wert hängt nicht an Leistung oder Fehlern.",
        "Freundlich mit sich zu sein, ist eine Übung – kein Test, den man bestehen muss.",
        "Wenn du magst, halte im Tagebuch einen freundlichen Satz an dich fest."
      ],
      angebot: { seite: "diary", text: "Zum Tagebuch" }
    },

    "Überforderung": {
      einstiege: [
        "Das klingt nach zu vielen Dingen auf einmal. Wir müssen nicht alles gleichzeitig lösen und nichts davon muss sofort perfekt werden.",
        "Wenn alles gleichzeitig ruft, ist es kein Wunder, dass der Kopf voll ist.",
        "Das klingt nach sehr viel auf einmal. Gut, dass du kurz innehältst.",
        "Du musst nicht für alles gleichzeitig zuständig sein – auch wenn es sich gerade so anfühlt.",
        "Überforderung ist ein Signal, keine Schwäche. Sie zeigt, dass gerade mehr anliegt, als ein Mensch gut tragen kann."
      ],
      nachfragen: [
        "Was ist wirklich dringend – und was darf warten? Wir können auch nur einen einzigen nächsten Schritt anschauen.",
        "Lass uns nur das Nächste betrachten. Was muss heute wirklich sein – und was darf warten?",
        "Was davon liegt wirklich bei dir – und was könnte jemand anderes übernehmen?",
        "Wann hattest du zuletzt eine echte Pause, ohne etwas zu erledigen?",
        "Wenn du nur eine Sache von deiner Liste streichen dürftest: Welche wäre es?"
      ],
      zuhoeren: [
        "Magst du einfach einmal aufzählen, was gerade an dir zieht? Ohne Reihenfolge.",
        "Du musst hier nichts sortieren. Erzähl, was am meisten drückt.",
        "Wie fühlt sich dein Körper gerade an, wenn du an all das denkst?",
        "Seit wann ist es so viel?"
      ],
      schritte: [
        "Ein kleiner Schritt: Schreib alles auf einen Zettel. Was auf dem Papier steht, muss der Kopf nicht mehr festhalten. Magst du das probieren?",
        "Was wäre, wenn du heute nur eine einzige Aufgabe angehst und den Rest bewusst parkst?",
        "Fünf Minuten Pause, ganz ohne Handy, können schon etwas Druck herausnehmen. Wäre das gerade möglich?",
        "Gibt es eine Aufgabe, bei der du um Hilfe bitten oder die du verschieben könntest?"
      ],
      abschluss: [
        "Nicht alles muss heute fertig werden. Auch morgen ist ein Tag.",
        "Du darfst langsamer sein, als die Liste es verlangt.",
        "Unter „Ruhe finden“ gibt es eine kurze Atempause, falls dir das guttut."
      ],
      angebot: { seite: "calm", text: "Ruhe finden öffnen" }
    },

    "Traurigkeit": {
      einstiege: [
        "Du musst dieses Gefühl nicht wegdrücken oder sofort erklären. Es darf gerade da sein, und wir können ihm einen Moment Raum geben.",
        "Traurigkeit darf sein, auch wenn du nicht genau weißt, woher sie kommt.",
        "Es tut mir leid, dass es dir gerade so schwer ums Herz ist.",
        "Manche Tage sind einfach grau. Du musst sie nicht schönreden.",
        "Danke, dass du dieses Gefühl hier teilst. Es braucht Mut, Traurigkeit auszusprechen."
      ],
      nachfragen: [
        "Möchtest du erzählen, was heute besonders schwer wiegt, oder wäre es angenehmer, einfach kurz bei dir anzukommen?",
        "Möchtest du dem Gefühl noch etwas Raum geben, oder wäre ein kleiner tröstlicher Moment gerade angenehmer?",
        "Gibt es etwas oder jemanden, das dir in traurigen Momenten früher ein wenig Trost gegeben hat?",
        "Ist die Traurigkeit heute neu, oder begleitet sie dich schon länger?",
        "Was würde dir jetzt ein kleines bisschen Wärme geben – eine Decke, ein Tee, Musik?"
      ],
      zuhoeren: [
        "Du kannst so viel oder so wenig erzählen, wie du möchtest.",
        "Tränen sind in Ordnung. Magst du erzählen, was gerade in dir los ist?",
        "Wie fühlt sich die Traurigkeit an – eher schwer, eher leer oder wie ein Kloß im Hals?",
        "Was ist heute anders als an anderen Tagen?"
      ],
      schritte: [
        "Ein kleiner Schritt: etwas Warmes trinken und dich bequem hinsetzen. Mehr musst du gerade nicht tun.",
        "Vielleicht hilft es, die Traurigkeit aufzuschreiben – im Tagebuch, nur für dich. Möchtest du das?",
        "Ein paar Minuten am Fenster oder draußen können manchmal etwas Weite schenken. Wäre das stimmig?",
        "Gibt es einen Menschen, dem du heute sagen könntest, dass es dir nicht gut geht?"
      ],
      abschluss: [
        "Traurigkeit ist kein Fehler. Sie zeigt oft, dass dir etwas wichtig ist.",
        "Du darfst heute sanft mit dir sein.",
        "Wenn die Traurigkeit über Wochen bleibt, kann ein Gespräch mit einer Ärztin, einem Arzt oder einer Beratungsstelle entlasten. Unter „Ruhe finden“ kannst du jetzt erst einmal durchatmen."
      ],
      angebot: { seite: "calm", text: "Ruhe finden öffnen" }
    },

    "Angst und Sorgen": {
      einstiege: [
        "Sorgen können sehr laut werden, besonders wenn vieles ungewiss ist. Ich nehme ernst, dass sich das gerade belastend anfühlt.",
        "Wenn die Gedanken kreisen, kann es sich anfühlen, als würde der Kopf nie stillstehen. Gut, dass du sie hier aufschreibst.",
        "Angst ist unangenehm, aber sie will dich eigentlich schützen. Wir können sie uns ganz ruhig anschauen.",
        "Sorgen fühlen sich oft größer an, solange sie nur im Kopf sind.",
        "Es ist verständlich, dass dich das beunruhigt. Du musst damit nicht sofort fertig werden."
      ],
      nachfragen: [
        "Geht es um etwas, das jetzt konkret ansteht, oder eher um Gedanken über mögliche Dinge in der Zukunft?",
        "Was davon ist gerade tatsächlich da, und was ist eine Befürchtung für später?",
        "Gibt es einen Teil der Sorge, auf den du Einfluss hast, und einen Teil, den du gerade nicht ändern kannst?",
        "Wo spürst du die Unruhe gerade im Körper?",
        "Was hat dir in früheren unruhigen Momenten ein wenig geholfen?"
      ],
      zuhoeren: [
        "Erzähl gern, was dich gerade beschäftigt.",
        "Du musst die Sorgen hier nicht kleinreden. Was geht dir durch den Kopf?",
        "Seit wann begleitet dich diese Unruhe?",
        "Was macht dir daran am meisten zu schaffen?"
      ],
      schritte: [
        "Ein kleiner Schritt: ein paar Mal langsam atmen, dabei länger aus als ein. Unter „Ruhe finden“ gibt es dafür eine Anleitung. Magst du es probieren?",
        "Du könntest deine Sorgen zehn Minuten lang aufschreiben und das Blatt dann bewusst zur Seite legen. Wäre das etwas?",
        "Schau dich im Raum um und nenne fünf Dinge, die du siehst. Das holt die Aufmerksamkeit sanft ins Jetzt. Magst du es versuchen?",
        "Gibt es jemanden, mit dem du über diese Sorge sprechen könntest?"
      ],
      abschluss: [
        "Nicht jede Befürchtung wird Wirklichkeit, auch wenn sie sich gerade sehr echt anfühlt.",
        "Du musst heute nicht alles klären, was ungewiss ist.",
        "Unter „Ruhe finden“ findest du Übungen, um im Moment anzukommen."
      ],
      angebot: { seite: "calm", text: "Ruhe finden öffnen" }
    },

    "Schlafprobleme": {
      einstiege: [
        "Wenn der Schlaf nicht kommt, kann das zusätzlich Druck machen. Du musst dich nicht dazu zwingen, jetzt sofort einzuschlafen.",
        "Schlaflose Nächte sind zermürbend. Es ist verständlich, dass dich das beschäftigt.",
        "Wenn der Kopf nachts nicht abschaltet, fühlt sich die Nacht oft endlos an.",
        "Müdigkeit kann alles schwerer machen – auch die Stimmung am Tag.",
        "Danke, dass du davon erzählst. Schlaf lässt sich nicht erzwingen, aber wir können den Druck etwas herausnehmen."
      ],
      nachfragen: [
        "Was hält dich gerade eher wach – kreisende Gedanken, körperliche Unruhe oder die Sorge vor der nächsten Nacht?",
        "Vielleicht nehmen wir den Druck heraus: Was würde dir jetzt Ruhe geben, auch wenn Schlaf nicht sofort kommt?",
        "Wie sehen deine Abende normalerweise aus, bevor du ins Bett gehst?",
        "Gibt es etwas, das dir früher beim Einschlafen geholfen hat?",
        "Ist es eher das Einschlafen oder das Durchschlafen, das gerade schwerfällt?"
      ],
      zuhoeren: [
        "Erzähl gern, wie deine Nächte gerade aussehen.",
        "Was geht dir durch den Kopf, wenn du wach liegst?",
        "Wie lange geht das schon so?",
        "Was ist am anstrengendsten daran?"
      ],
      schritte: [
        "Ein kleiner Schritt: das Handy für die nächste halbe Stunde außer Reichweite legen. Wäre das in Ordnung?",
        "Wenn du nicht schlafen kannst, darfst du auch kurz aufstehen und etwas Ruhiges tun, bis die Müdigkeit kommt. Wie klingt das?",
        "Eine langsame Atemübung kann den Körper zur Ruhe einladen. Unter „Ruhe finden“ gibt es eine. Magst du sie ausprobieren?",
        "Kreisende Gedanken lassen sich manchmal auf einem Zettel neben dem Bett parken. Möchtest du das versuchen?"
      ],
      abschluss: [
        "Auch Ruhe ohne Schlaf ist Erholung für deinen Körper.",
        "Wenn Schlafprobleme länger anhalten, kann ein Gespräch mit einer Ärztin oder einem Arzt sinnvoll sein.",
        "Ich wünsche dir eine ruhigere Nacht."
      ],
      angebot: { seite: "calm", text: "Ruhe finden öffnen" }
    },

    "Alltagsprobleme": {
      einstiege: [
        "Alltagsaufgaben können in belastenden Zeiten erstaunlich groß wirken. Wir dürfen sie kleiner machen, statt dich dafür zu kritisieren.",
        "Alltag kann ganz schön viel sein, besonders wenn die Kraft gerade knapp ist.",
        "Es ist verständlich, dass sich solche Dinge anstauen. Das passiert vielen Menschen.",
        "Liegengebliebenes kann sich wie ein Berg anfühlen. Wir können ihn in kleine Steine zerlegen.",
        "Danke, dass du das ansprichst. Schon das Benennen bringt etwas Ordnung hinein."
      ],
      nachfragen: [
        "Welche Aufgabe würde am meisten entlasten, wenn sie nur fünf Minuten Aufmerksamkeit bekäme? Sie darf auch warten.",
        "Welche Aufgabe wäre in einer sehr kleinen Version machbar – oder darf sie heute liegen bleiben?",
        "Was davon drückt am meisten – und was stört eher nur?",
        "Gibt es jemanden, der dir bei einer Sache helfen könnte?",
        "Wie viel Zeit und Kraft hast du heute realistisch dafür?"
      ],
      zuhoeren: [
        "Was liegt gerade alles an?",
        "Erzähl gern, was dich daran am meisten stresst.",
        "Wie geht es dir, wenn du an diese Aufgaben denkst?",
        "Seit wann begleitet dich das schon – ganz ohne Vorwurf gefragt?"
      ],
      schritte: [
        "Ein kleiner Schritt: Stell dir einen Wecker auf fünf Minuten und mach nur so lange. Danach darfst du aufhören. Wäre das machbar?",
        "Wie wäre es, nur den ersten Handgriff zu machen – zum Beispiel den Brief öffnen, ohne ihn gleich zu bearbeiten?",
        "Du könntest eine Aufgabe unter „Kleine Schritte“ eintragen. Dann ist sie aus dem Kopf. Magst du das?",
        "Gibt es eine Aufgabe, die du heute bewusst auf einen anderen Tag verschieben möchtest?"
      ],
      abschluss: [
        "Es muss nicht alles perfekt sein. Erledigt ist manchmal gut genug.",
        "Kleine Fortschritte zählen – auch wenn man sie kaum sieht.",
        "Unter „Kleine Schritte“ kannst du dir eigene Aufgaben notieren."
      ],
      angebot: { seite: "steps", text: "Kleine Schritte ansehen" }
    },

    "Positive Momente": {
      einstiege: [
        "Schön, dass du diesen Moment bemerkst und festhalten möchtest. Er muss nichts beweisen und darf einfach ein guter Augenblick sein.",
        "Wie schön! Solche Momente dürfen ruhig ein bisschen Platz bekommen.",
        "Das klingt gut. Danke, dass du es teilst.",
        "Schön, dass es diesen Moment gab.",
        "Gute Momente sind oft leise. Schön, dass du diesen bemerkt hast."
      ],
      nachfragen: [
        "Was genau möchtest du davon in Erinnerung behalten – ein Gefühl, einen Menschen oder etwas, das du getan hast?",
        "Was an diesem Moment möchtest du gern mitnehmen?",
        "Wie hat sich das angefühlt?",
        "Wer oder was hat zu diesem Moment beigetragen?",
        "Was hast du selbst dazu beigetragen?"
      ],
      zuhoeren: [
        "Erzähl gern mehr davon, wenn du magst.",
        "Was war das Schönste daran?",
        "Wie geht es dir jetzt, wenn du daran zurückdenkst?",
        "Gab es in letzter Zeit noch mehr solcher Momente?"
      ],
      schritte: [
        "Vielleicht magst du den Moment im Tagebuch festhalten, damit du später darauf zurückschauen kannst.",
        "Du könntest ihn als „guten Moment“ in deinem Tagesrückblick notieren. Wäre das schön für dich?",
        "Gibt es jemanden, mit dem du diese Freude teilen möchtest?",
        "Was könnte dir helfen, morgen wieder so einen kleinen Moment zu bemerken?"
      ],
      abschluss: [
        "Gute Momente zählen – auch die kleinen.",
        "Schön, dass es heute so einen Augenblick gab.",
        "Im Tagebuch kannst du solche Momente sammeln."
      ],
      angebot: { seite: "diary", text: "Im Tagebuch festhalten" }
    },

    "Schwierige Tage": {
      einstiege: [
        "Es tut mir leid, dass dieser Tag so schwer ist. Ein schwieriger Tag macht nicht alle bisherigen Schritte zunichte.",
        "Manche Tage sind einfach schwer. Du musst heute nichts mehr beweisen.",
        "Rückschläge tun weh. Sie gehören trotzdem zum Weg und machen ihn nicht ungültig.",
        "Das klingt nach einem wirklich anstrengenden Tag. Danke, dass du davon erzählst.",
        "Ein Tag, der schiefläuft, sagt nichts darüber aus, wer du bist."
      ],
      nachfragen: [
        "Was würde dir helfen, die nächste Stunde etwas sanfter zu gestalten – weniger Anforderungen, eine Pause oder Kontakt zu jemandem?",
        "Was würde die nächste Stunde ein kleines bisschen leichter machen?",
        "Was war heute der schwerste Moment?",
        "Gab es trotzdem irgendetwas, das dich heute ein wenig gehalten hat?",
        "Was brauchst du heute Abend am meisten?"
      ],
      zuhoeren: [
        "Erzähl, was heute los war – so viel du möchtest.",
        "Du musst den Tag nicht schönreden. Was war besonders schwer?",
        "Wie geht es dir gerade, jetzt in diesem Moment?",
        "Was beschäftigt dich davon am meisten?"
      ],
      schritte: [
        "Ein kleiner Schritt: Für heute nichts mehr vornehmen und dir etwas Gutes gönnen. Wäre das erlaubt?",
        "Vielleicht hilft eine kurze Pause unter „Ruhe finden“, um den Tag etwas abzuschütteln. Magst du?",
        "Du könntest aufschreiben, was heute schwer war – und das Tagebuch dann bewusst zuklappen. Wie klingt das?",
        "Gibt es jemanden, der dir heute ein bisschen Rückenwind geben könnte?"
      ],
      abschluss: [
        "Morgen ist ein neuer Tag – mit oder ohne Neustart-Gefühl.",
        "Du hast diesen Tag bis hierher getragen. Das ist schon etwas.",
        "Sei heute so freundlich zu dir, wie du es zu einem Freund wärst."
      ],
      angebot: { seite: "calm", text: "Ruhe finden öffnen" }
    }
  };

  /* Seit 2.0: Themen, für die es keine vorbereiteten Situationen gibt, die in freien Nachrichten aber oft vorkommen */
  T.themen["Streit und Beziehungen"] = {
    einstiege: [
      "Streit mit jemandem, der einem etwas bedeutet, geht selten spurlos vorbei.",
      "Wenn es zwischen zwei Menschen knirscht, nimmt man das oft den ganzen Tag mit.",
      "Das tut weh, gerade wenn einem der andere nicht egal ist.",
      "Sich nicht gehört zu fühlen, kann sehr einsam machen. Gut, dass du davon erzählst.",
      "Solche Gespräche hallen nach. Wer recht hatte, braucht hier niemand zu entscheiden."
    ],
    nachfragen: [
      "Was hat dich daran am meisten getroffen?",
      "Was hättest du dir in dem Moment vom anderen gewünscht?",
      "Ist es ein alter Punkt zwischen euch, oder kam es überraschend?",
      "Was hast du gesagt, und was ist ungesagt geblieben?",
      "Wie ist es dir danach gegangen?"
    ],
    zuhoeren: [
      "Erzähl ruhig deine Seite. Hier musst du nicht ausgewogen sein.",
      "Was davon geht dir gerade immer wieder durch den Kopf?",
      "Magst du erzählen, wie es dazu gekommen ist?",
      "Wut, Enttäuschung, Traurigkeit: Alles davon darf hier Platz haben."
    ],
    schritte: [
      "Du könntest aufschreiben, was du sagen möchtest, ohne es abzuschicken. Magst du das probieren?",
      "Manchmal hilft Abstand mehr als ein schnelles Gespräch. Wäre eine Nacht darüber schlafen gerade besser?",
      "Ein kleiner Anfang könnte ein Satz sein, der mit „Mir war wichtig, dass …“ beginnt. Wie würde er bei dir weitergehen?",
      "Du könntest heute etwas tun, das gar nichts mit dem Streit zu tun hat. Worauf hättest du ein wenig Lust?"
    ],
    abschluss: [
      "Ob und wann du das Gespräch noch einmal suchst, bestimmst du. Vielleicht hilft es, die Gedanken vorher aufzuschreiben.",
      "Beziehungen dürfen kompliziert sein. Im Tagebuch kannst du sagen, was gerade kein anderer hören soll.",
      "Wenn dich jemand bedroht oder dir wehtut, musst du das nicht allein klären. Unter „Hilfe & Sicherheit“ stehen Menschen, die zuhören."
    ],
    angebot: { seite: "diary", text: "Ungesagtes aufschreiben" }
  };
  T.themen["Arbeit"] = {
    einstiege: [
      "Arbeit kann einen ganz schön mit nach Hause begleiten, auch wenn man längst Feierabend hat.",
      "Das klingt nach einem Arbeitsalltag, der gerade viel von dir verlangt.",
      "So viel Zeit, wie man mit Arbeit verbringt, ist es kein Wunder, wenn sie einem nachgeht.",
      "Es ist anstrengend, wenn es dort nicht rundläuft. Das bleibt ja nicht im Büro oder in der Werkstatt.",
      "Du bist mehr als deine Arbeit. Trotzdem darf sie dich beschäftigen."
    ],
    nachfragen: [
      "Sind es eher die Aufgaben, die Menschen oder die Menge?",
      "Was genau hängt dir von dort gerade nach?",
      "Gibt es an deinem Arbeitstag einen Moment, der sich gut anfühlt?",
      "Wie leicht fällt es dir, nach Feierabend wirklich aufzuhören?",
      "Was müsste sich ändern, damit es ein kleines Stück leichter wird?"
    ],
    zuhoeren: [
      "Lass ruhig alles raus, was sich dort angestaut hat.",
      "Wie war denn der heutige Tag dort?",
      "Was davon sieht dort niemand?",
      "Seit wann fühlt es sich so an?"
    ],
    schritte: [
      "Du könntest dir einen kleinen Feierabend-Moment aussuchen: umziehen, Tee kochen, einmal um den Block. Was würde passen?",
      "Vielleicht schreibst du auf, was morgen dran ist. Dann muss dein Kopf es heute nicht festhalten. Wäre das etwas?",
      "Gibt es eine Sache, die du morgen abgeben oder verschieben kannst? Nur eine.",
      "Wie wäre es, die Arbeitsnachrichten heute Abend einmal nicht mehr anzuschauen?"
    ],
    abschluss: [
      "Der Feierabend gehört dir. Vielleicht magst du ihn mit einer kurzen Pause beginnen.",
      "Heute lässt sich dort vermutlich nichts mehr lösen. Hier darf es für einen Moment ruhig werden.",
      "Was auch immer dort offen ist: Du darfst jetzt nach Hause kommen, auch im Kopf."
    ],
    angebot: { seite: "calm", text: "Feierabend im Ruheraum" }
  };
  T.themen["Geldsorgen"] = {
    einstiege: [
      "Sorgen ums Geld sind zäh, weil sie bei fast allem mitlaufen.",
      "Das ist ein Thema, über das wenige offen sprechen. Gut, dass du es hier tust.",
      "Wenn das Geld knapp ist, wird vieles schwer, was andere kaum bemerken.",
      "Geldsorgen haben nichts damit zu tun, was du wert bist.",
      "Es kostet Kraft, ständig rechnen zu müssen."
    ],
    nachfragen: [
      "Geht es um etwas Bestimmtes, das ansteht, oder eher um das Gefühl insgesamt?",
      "Was macht dir daran am meisten Sorgen?",
      "Weiß jemand in deiner Nähe davon, oder trägst du es für dich?",
      "Gibt es einen Brief oder eine Zahl, um die du gerade einen Bogen machst?",
      "Was wäre die kleinste Klarheit, die dir schon helfen würde?"
    ],
    zuhoeren: [
      "Erzähl, was dich daran gerade nicht loslässt.",
      "Du musst mir keine Zahlen nennen. Wie fühlt es sich an?",
      "Wie lange begleitet dich das schon?",
      "Was ist daran am unangenehmsten?"
    ],
    schritte: [
      "Ein erster Schritt könnte sein, alle offenen Briefe auf einen Stapel zu legen. Nur legen, nicht öffnen. Wäre das machbar?",
      "Schuldnerberatungen von Wohlfahrtsverbänden, Städten und Verbraucherzentralen helfen oft kostenlos. Magst du dir eine in deiner Nähe heraussuchen?",
      "Du könntest eine einzige Rechnung anschauen und notieren, bis wann sie Zeit hat. Welche wäre das?",
      "Viele Stellen lassen über Raten mit sich reden, wenn man sich früh meldet. Wer könnte dir beim Anruf zur Seite sitzen?"
    ],
    abschluss: [
      "Mit solchen Sorgen muss niemand allein rechnen. Eine Beratungsstelle hat das schon oft gesehen und urteilt nicht.",
      "Heute Abend lässt sich wohl keine Rechnung mehr klären. Eine Pause ist trotzdem erlaubt.",
      "Vielleicht wird ein kleiner Teil davon leichter, wenn er einmal auf Papier steht."
    ],
    angebot: { seite: "diary", text: "Gedanken sortieren" }
  };
  T.themen["Körper und Gesundheit"] = {
    einstiege: [
      "Wenn der Körper nicht mitspielt, wird alles andere gleich mühsamer.",
      "Das klingt anstrengend. Schmerzen und Krankheit kosten Kraft, die man ihnen von außen oft nicht ansieht.",
      "Es tut mir leid, dass es dir körperlich nicht gut geht.",
      "Krank zu sein heißt auch, viel auszuhalten. Und oft, viel zu warten."
    ],
    nachfragen: [
      "Wie wirkt sich das gerade auf deinen Tag aus?",
      "Hast du jemanden, der dich ein wenig unterstützt?",
      "Ist das neu, oder begleitet es dich schon länger?",
      "Was fehlt dir dadurch gerade am meisten?"
    ],
    zuhoeren: [
      "Magst du erzählen, wie es dir damit geht? Nicht nur körperlich.",
      "Was nervt oder belastet dich daran am meisten?",
      "Du musst hier nicht tapfer sein.",
      "Was verstehen andere daran oft nicht?"
    ],
    schritte: [
      "Medizinisch kann ich dir nichts raten. Wäre es dran, in der Praxis anzurufen oder den ärztlichen Bereitschaftsdienst unter 116117 zu fragen?",
      "Was würde es dir jetzt gerade etwas bequemer machen? Ein Kissen, eine Decke, etwas Warmes?",
      "Du könntest aufschreiben, was du beim nächsten Arzttermin fragen möchtest. Magst du damit anfangen?",
      "Gibt es etwas, das heute jemand anders für dich erledigen könnte?"
    ],
    abschluss: [
      "Hör gut auf deinen Körper. Wenn etwas neu, stark oder beunruhigend ist, gehört es in ärztliche Hände. Im Notfall 112.",
      "Ich hoffe, dass es dir bald leichter fällt. Bis dahin ist jede Pause erlaubt.",
      "Du darfst langsam machen. Der Rest wartet."
    ],
    angebot: { seite: "calm", text: "Eine ruhige Pause" }
  };

  T.allgemein = {
    // „Ich bin müde“ ist noch kein Schlafproblem
    muede: [
      "Dann lass uns langsam machen. Ist es die Müdigkeit nach einem vollen Tag, oder begleitet sie dich schon länger?",
      "Müde sein darf man. Fehlt dir eher Schlaf, oder fehlt eine Pause von allem?",
      "Das klingt nach einem Akku, der Ruhe möchte. Könntest du dir heute noch eine gönnen?"
    ],
    // Kein Thema erkannt
    offen: [
      "Danke, dass du das mit mir teilst. Ich möchte dich nicht vorschnell beraten. Magst du erzählen, was daran gerade am schwierigsten ist? Oder wäre dir lieber, dass wir gemeinsam einen kleinen nächsten Schritt suchen?",
      "Danke, dass du davon erzählst. Magst du noch etwas mehr dazu sagen, damit ich es besser verstehe?",
      "Was beschäftigt dich daran am meisten?",
      "Das klingt, als würde dich gerade etwas bewegen. Wie fühlt es sich für dich an?",
      "Danke für deine Offenheit. Möchtest du erzählen – oder wäre ein kleiner nächster Schritt hilfreicher?",
      "Ich möchte dich gut verstehen. Was wäre gerade am wichtigsten für dich?",
      "Erzähl gern weiter. Was ist danach passiert?",
      "Wie war das für dich?",
      "Und was davon klingt jetzt noch in dir nach?",
      "Danke, dass du mich ein Stück mitnimmst. Was gehört noch dazu?",
      "War das eher etwas Leichtes oder etwas, das dich beschäftigt?",
      "Gibt es an dieser Sache etwas, das du gern anders hättest?"
    ],
    // Kein Thema erkannt, aber der Satz klingt belastet: ehrlich sagen, dass ein Programm nicht alles versteht (seit 2.0.1)
    vorsichtig: [
      "Ich bin nur ein Programm und verstehe nicht jeden Satz richtig. Ich möchte nichts Wichtiges überlesen. Magst du es mir mit anderen Worten sagen?",
      "Das klingt nicht leicht, und ich bin nicht sicher, ob ich es richtig erfasse. Was davon wiegt gerade am meisten?",
      "Hier stoße ich als Programm an eine Grenze: Ich lese deine Worte, aber ich verstehe sie vielleicht nicht ganz. Wenn es sehr schwer ist, kann ein Mensch besser zuhören als ich.",
      "Ich möchte darauf keine vorschnelle Antwort geben. Magst du mir sagen, wie es dir damit gerade geht?",
      "Danke, dass du das schreibst. Falls ich an dir vorbeirede, sag es ruhig. Und wenn du lieber mit einem Menschen sprechen möchtest, findest du unter „Hilfe“ Nummern."
    ],
    // „Das hilft mir nicht“, „du verstehst mich nicht“
    hilftNicht: [
      "Danke, dass du das so ehrlich sagst. Ich bin ein einfaches Programm und treffe nicht immer das Richtige. Ein Mensch kann dir wahrscheinlich besser zuhören. Wenn du magst, findest du unter „Hilfe“ Nummern.",
      "Das kann gut sein. Ich habe nur vorbereitete Sätze, und deine Lage ist sicher größer als sie. Möchtest du mir sagen, was du gerade gebraucht hättest?",
      "Es tut mir leid, dass das nicht gepasst hat. Du musst es nicht noch einmal erklären. Gibt es einen Menschen, mit dem du darüber sprechen möchtest?"
    ],
    // Jemand ist gestorben
    trauerfall: [
      "Das tut mir sehr leid. Es braucht hier keine passenden Worte. Wenn du magst, erzähl mir von diesem Verlust.",
      "Mein Beileid. So ein Abschied braucht seine eigene Zeit, und niemand darf dir vorgeben, wie lange. Was ist dir gerade am nächsten?",
      "Das ist ein schwerer Verlust. Trauer kann laut sein oder ganz still, beides ist richtig. Möchtest du etwas davon erzählen?"
    ],
    zuhoeren: [
      "Ich bin da und lasse dir Raum. Du musst nichts ordnen oder schön formulieren. Was möchtest du noch loswerden?",
      "Schreib einfach weiter, wenn du magst.",
      "Du musst nichts erklären oder begründen.",
      "Alles, was du schreibst, darf hier stehen bleiben.",
      "Nimm dir Zeit. Was möchtest du noch sagen?"
    ],
    schritt: [
      "Wir halten es ganz klein. Was ist im Moment am ehesten beeinflussbar: etwas trinken, kurz aufstehen, eine Nachricht schreiben oder eine Aufgabe für heute bewusst verschieben? Du kannst auch „nichts davon“ sagen.",
      "Lass uns ganz klein anfangen: Was wäre in den nächsten zehn Minuten machbar und angenehm?",
      "Ein kleiner Schritt kann auch sein, bewusst nichts zu tun. Was davon fühlt sich gerade richtiger an?",
      "Unter „Kleine Schritte“ findest du einfache Ideen, etwa ein Glas Wasser oder frische Luft. Möchtest du dort schauen?"
    ],
    // Kurze Bestätigung, wenn das Gespräch beim selben Thema bleibt
    bestaetigung: [
      "Danke, dass du das genauer beschreibst.",
      "Das klingt nachvollziehbar.",
      "Ich verstehe.",
      "Danke für deine Offenheit.",
      "Das ergibt Sinn.",
      "Ich merke, wie sehr dich das beschäftigt.",
      "Mhm. Das kann ich mir gut vorstellen.",
      "Ja, das hat Gewicht.",
      "Gut, dass du das so sagst.",
      "Das darf hier genau so stehen.",
      "Ich lese das ganz in Ruhe.",
      "So wird es für mich klarer.",
      "Da steckt viel drin.",
      "Danke, dass du dranbleibst, ohne es schönzureden."
    ],
    // Wenn sich das Thema im Gespräch verändert
    uebergang: [
      "Da kommt noch etwas dazu.",
      "Das ist noch einmal etwas anderes, oder vielleicht hängt es zusammen.",
      "Gut, dann schauen wir dorthin.",
      "Das eine zieht manchmal das andere nach sich.",
      "Dann lassen wir das andere kurz liegen."
    ],
    // Lange Nachrichten verdienen eine eigene Reaktion
    langerText: [
      "Danke, dass du dir die Zeit genommen hast, das alles aufzuschreiben.",
      "Das ist einiges, was da zusammenkommt.",
      "Du hast viel erzählt. Du musst nichts davon noch einmal zusammenfassen.",
      "Da ist eine Menge in Bewegung bei dir."
    ],
    // Ab und zu keine Frage, sondern einfach ein Satz, der Raum lässt
    raum: [
      "Lass es ruhig einen Moment so stehen.",
      "Du musst darauf nichts antworten.",
      "Schreib weiter, wenn noch etwas kommt. Oder lass es für jetzt gut sein.",
      "Vielleicht reicht es im Augenblick, dass es einmal ausgesprochen ist.",
      "Nimm dir so viel Zeit, wie du magst.",
      "Hier drängt nichts."
    ],
    nein: [
      "In Ordnung. Dann lassen wir das. Worüber magst du lieber sprechen?",
      "Kein Problem, das war nur eine Möglichkeit. Du gibst die Richtung vor.",
      "Gut, dass du das klar sagst. Dann eben anders. Oder gar nicht.",
      "Alles klar. Wir müssen da nicht weiter hin."
    ],
    wieGehts: [
      "Nett, dass du fragst. Als Programm habe ich keine guten oder schlechten Tage. Aber bei dir ist ja ein ganzer Tag passiert. Wie war er?",
      "Danke der Nachfrage. Bei mir gibt es nur Buchstaben, bei dir einen ganzen Tag. Erzähl mir davon, wenn du magst.",
      "Ich habe keine Gefühle, die ich dir ehrlich beschreiben könnte. Umso mehr Platz ist hier für deine. Wie sieht es bei dir aus?"
    ],
    gehtGut: [
      "Das ist schön zu lesen. Was hat dazu beigetragen?",
      "Wie schön. Das darf ruhig einen Moment so bleiben.",
      "Das freut mich für dich. Magst du festhalten, was heute gut war?",
      "Schön. Gab es einen kleinen Augenblick, der dir besonders gefallen hat?"
    ],
    gehtMittel: [
      "Also irgendwo dazwischen. Auch das ist eine ehrliche Antwort. Was zieht den Tag eher nach unten, und was hält ihn ein wenig oben?",
      "So lala darf sein. Nicht jeder Tag muss eine Richtung haben. Gibt es etwas, das gerade besonders da ist?",
      "Verstehe, nicht gut und nicht schlimm. Magst du erzählen, was den Tag so gemacht hat?"
    ],
    gehtSchlecht: [
      "Das tut mir leid. Danke, dass du es nicht überspielst. Magst du erzählen, was gerade am meisten drückt?",
      "Das klingt nach einem schweren Tag. Du musst es nicht erklären. Was würdest du gern loswerden?",
      "Gut, dass du es sagst. Ist heute etwas passiert, oder liegt es schon länger auf dir?",
      "Dann muss hier gerade nichts gut sein. Möchtest du erzählen, oder tut dir eher ein ruhiger Moment gut?"
    ],
    langeweile: [
      "Langeweile kann ganz schön zäh sein. Wäre dir eher nach etwas Ruhigem oder nach ein wenig Bewegung?",
      "Manchmal ist Langeweile einfach ein leerer Raum, in dem noch nichts steht. Worauf hattest du früher an solchen Tagen Lust?"
    ],
    entschuldigung: [
      "Du musst dich hier für nichts entschuldigen.",
      "Alles gut. Schreib einfach so, wie es kommt."
    ],
    // „Ich weiß nicht“, „keine Ahnung“
    unklar: [
      "Das ist völlig in Ordnung. Du musst keine Antwort parat haben.",
      "„Ich weiß es nicht“ ist auch eine ehrliche Antwort. Wir müssen nichts lösen.",
      "Kein Problem. Manchmal ist es schwer, etwas in Worte zu fassen. Magst du beschreiben, wie es sich gerade anfühlt?"
    ],
    begruessung: [
      "Hallo. Schön, dass du da bist. Was beschäftigt dich gerade?",
      "Hallo! Wie geht es dir heute – ganz ehrlich?",
      "Schön, dass du vorbeischaust. Was möchtest du erzählen?",
      "Hallo. Setz dich in Gedanken ruhig einen Moment dazu. Was ist heute bei dir los?"
    ],
    // Erster Satz im Gespräch, passend zur Tageszeit
    ankommen: {
      morgen: ["Guten Morgen. Wie bist du in den Tag gekommen?", "Guten Morgen. Noch ist der Tag ganz neu. Was bringst du mit hinein?"],
      tag: ["Hallo. Schön, dass du hier bist. Wie läuft dein Tag?", "Hallo. Einen Moment durchatmen, dann erzähl gern. Was ist los?"],
      abend: ["Guten Abend. Was vom Tag ist noch bei dir?", "Guten Abend. Magst du erzählen, wie dein Tag war?"],
      nacht: ["Es ist spät, und du bist noch wach. Was hält dich gerade beschäftigt?", "Eine stille Stunde. Möchtest du erzählen, was dir durch den Kopf geht?"]
    },
    danke: [
      "Gern. Schön, dass du dir diese Zeit genommen hast.",
      "Danke dir für das Gespräch. Pass gut auf dich auf.",
      "Gern geschehen. Du kannst wiederkommen, wann immer du magst."
    ],
    abschied: [
      "Mach’s gut. Pass gut auf dich auf.",
      "Bis bald – und sei freundlich zu dir.",
      "Danke für das Gespräch. Mach’s gut."
    ],
    guteNacht: [
      "Gute Nacht. Ich wünsche dir eine ruhige Nacht.",
      "Schlaf gut – und wenn der Schlaf nicht gleich kommt, ist auch Ausruhen schon gut."
    ],
    // Anrede mit Namen – nur am Anfang eines Gesprächs, nie mitten im Satz
    anrede: [
      "Danke, dass du das teilst, {name}.",
      "Gut, dass du es aufschreibst, {name}.",
      "Ich höre dir zu, {name}."
    ],
    anredeGruss: [
      "Hallo, {name}. Schön, dass du da bist. Was beschäftigt dich gerade?",
      "Hallo, {name}! Wie geht es dir heute – ganz ehrlich?"
    ],
    // Ehrlich sein, was LIFE ist
    transparenz: "Ich bin kein Mensch und keine künstliche Intelligenz, sondern ein einfaches Programm mit vorbereiteten Texten. Ich kann zuhören, Fragen stellen und kleine Anregungen geben. Menschen, die dir nahestehen, oder Fachleute kann ich nicht ersetzen.",
    faehigkeit: "Ich kann dir zuhören, Fragen stellen und kleine Schritte vorschlagen. Ich kann keine Diagnosen stellen und keine professionelle Hilfe ersetzen. Wenn du Unterstützung von Menschen möchtest, findest du Kontakte unter „Hilfe & Sicherheit“.",
    modusZuhoeren: "Das ist völlig in Ordnung. Ich gebe dir keine Tipps. Erzähl einfach so viel oder so wenig, wie du möchtest. Was soll ich gerade verstehen?",
    modusZuhoerenSituation: "In Ordnung – dann gibt es von mir keine Ratschläge. Was möchtest du loswerden?"
  };
  T.hilfeAngebot = { seite: "help", text: "Hilfe & Sicherheit öffnen" };

  /* Je ein eigener Einstieg für jede der 200 Situationen – gleiche Reihenfolge wie LIFE_INHALTE.gespraeche */
  T.situationen = {
    "Antriebslosigkeit": [
      "Wenn schon das Aufstehen schwerfällt, beginnt der Tag mit einem Kraftakt. Dafür musst du dich nicht verurteilen. Was macht den Morgen für dich gerade am schwersten?",
      "Ein ganzer Tag kann wie ein Berg wirken, wenn man ihn auf einmal ansieht. Wir können ihn in kleine Stücke teilen. Was wäre das allererste kleine Stück?",
      "Sich nicht aufraffen zu können, ist zermürbend – gerade wenn man eigentlich möchte. Gibt es etwas, das sich trotzdem ein kleines bisschen leichter anfühlt als der Rest?",
      "Wenn selbst Kleinigkeiten schwer wirken, ist dein Akku vermutlich ziemlich leer. Das ist kein Versagen. Welche kleine Aufgabe liegt dir gerade am meisten im Magen?",
      "Aufschieben hat oft verständliche Gründe – Erschöpfung, Unsicherheit oder einfach zu viel auf einmal. Was davon könnte bei dir eine Rolle spielen?",
      "Wenn der Antrieb ganz fehlt, fühlt sich alles zäh an. Du musst ihn nicht herbeizwingen. Wie lange fühlt es sich schon so an?",
      "Wenn vieles ansteht, ist die Frage nach dem Anfang oft das Schwerste. Es muss nicht der richtige Anfang sein – nur irgendeiner. Was fällt dir als Erstes ein?",
      "Manchmal braucht der Körper Ruhe, und manchmal fühlt sich das Sofa eher wie Festhalten an. Wie ist es bei dir gerade – erholsam oder eher bedrückend?",
      "Haushalt kostet mehr Kraft, als viele denken – besonders an schweren Tagen. Was würde dich am meisten entlasten, wenn es erledigt wäre?",
      "Absagen kann erleichtern und gleichzeitig ein ungutes Gefühl hinterlassen. Was geht in dir vor, kurz bevor du absagst?",
      "Das Nötigste zu schaffen, ist an manchen Tagen schon eine ganze Menge. Was gehört für dich gerade zum Nötigsten?",
      "Festgefahren zu sein, fühlt sich an, als würde sich nichts bewegen. Gibt es einen Bereich, in dem es besonders zäh ist?",
      "Der Wunsch nach Veränderung ist schon da – das ist ein wichtiger Teil. Was hält dich davon ab, anzufangen?",
      "Der erste Schritt fühlt sich oft am größten an, weil man noch nicht weiß, was danach kommt. Wie könnte eine ganz kleine Version davon aussehen?",
      "Motivation kommt und geht – bei allen Menschen. Was hast du zuletzt angefangen, und wann ist die Lust verschwunden?",
      "Viele Pausen können ein Zeichen sein, dass dein Körper gerade mehr Erholung braucht. Ärgerst du dich über die Pausen, oder tun sie dir gut?",
      "Innere Leere ist schwer zu beschreiben und oft schwer auszuhalten. Danke, dass du es versuchst. Wie zeigt sich diese Leere bei dir im Alltag?",
      "Wenn die Konzentration fehlt, rutschen Gedanken einfach weg. Das kann sehr frustrierend sein. Wobei merkst du es gerade am meisten?",
      "Ein Tag ohne Plan kann Freiheit sein oder sich leer anfühlen. Wie ist es heute für dich?",
      "Der Wunsch nach mehr Schwung zeigt, dass ein Teil von dir nach vorn schaut. Was hat dir früher Energie gegeben?"
    ],
    "Einsamkeit": [
      "Allein zu sein unter Menschen kann sich sogar einsamer anfühlen als echtes Alleinsein. Was fehlt dir in diesen Momenten am meisten?",
      "Jemanden zum Reden zu haben, ist ein echtes Grundbedürfnis. Worüber würdest du gerade am liebsten mit jemandem sprechen?",
      "Wenig Kontakte zu haben, kann viele Gründe haben und ist nichts, wofür du dich schämen musst. Wie geht es dir damit gerade?",
      "Einen vertrauten Menschen zu vermissen, tut weh. Magst du erzählen, wer dir fehlt?",
      "Sich nicht verstanden zu fühlen, kann sehr einsam machen. In welcher Situation hast du das zuletzt gespürt?",
      "Sich zu melden, kann viel Mut kosten – besonders nach einer längeren Pause. Was hält dich gerade zurück?",
      "Viele Menschen haben Sorge, anderen zur Last zu fallen. Oft freuen sich andere aber über ein Lebenszeichen. Gibt es jemanden, bei dem du dir unsicher bist?",
      "Wochenenden können besonders still werden, wenn andere scheinbar Pläne haben. Wie verbringst du sie meistens?",
      "Ausgeschlossen zu werden, schmerzt – das ist eine ganz menschliche Reaktion. Was ist passiert, dass du dich so fühlst?",
      "Der Wunsch nach Nähe und Geborgenheit ist tief und berechtigt. Wann hast du dich zuletzt ein wenig geborgen gefühlt?",
      "An schlechten Tagen niemanden zu haben, macht sie noch schwerer. Was würdest du dir an solchen Tagen von einem Menschen wünschen?",
      "Sich zurückzuziehen kann schützen und gleichzeitig einsam machen. Was bringt dich gerade dazu, dich zurückzuziehen?",
      "Sich unter anderen fremd zu fühlen, ist unangenehm und kann verunsichern. In welchen Runden fühlt es sich so an?",
      "Einen Kontakt zu verlieren, kann traurig machen, auch wenn es leise geschehen ist. Magst du erzählen, was passiert ist?",
      "Freundschaften entstehen als Erwachsene oft langsamer – das liegt nicht an dir allein. Wo würdest du am ehesten gern Menschen kennenlernen?",
      "Austausch tut gut – über Großes und über Alltägliches. Welche Art von Gesprächen fehlt dir am meisten?",
      "Sich vergessen zu fühlen, ist schmerzhaft. Gibt es einen bestimmten Anlass, bei dem du das gerade besonders spürst?",
      "Mit vielen Gedanken allein zu sein, kann sehr belastend werden. Magst du ein paar davon hier aufschreiben?",
      "Einladungen zu vermeiden, hat oft verständliche Gründe – Unsicherheit, Erschöpfung oder die Sorge, nicht dazuzupassen. Was ist es bei dir?",
      "Wieder Anschluss finden zu wollen, ist ein schöner und mutiger Wunsch. Was wäre für dich ein erster, ganz kleiner Kontakt?"
    ],
    "Selbstzweifel": [
      "Dieser Gedanke klingt sehr hart und schmerzhaft. Er ist ein Gefühl, kein Urteil über deinen Wert. Was ist passiert, dass er gerade so laut ist?",
      "Sich ständig Vorwürfe zu machen, ist erschöpfend. Worum kreisen die Vorwürfe gerade am meisten?",
      "Vergleiche zeigen oft nur die Sonnenseite der anderen. Mit wem oder womit vergleichst du dich gerade?",
      "Die Angst, nicht zu genügen, kennen sehr viele Menschen. Wessen Erwartungen möchtest du da gerade erfüllen?",
      "Wenn der Blick nur auf Fehler fällt, gerät vieles andere aus dem Bild. Was hast du in letzter Zeit gut gemacht, auch wenn es klein ist?",
      "Erfolge kleinzureden, passiert oft ganz automatisch. Welchen Erfolg fällt es dir gerade schwer anzunehmen?",
      "Scham ist ein sehr schweres Gefühl, und es ist mutig, sie anzusprechen. Was an deiner Situation fühlt sich am meisten danach an?",
      "Das Gefühl, alle zu enttäuschen, kann eine große Last sein. Hat dir jemand das so gesagt, oder ist es eher eine Befürchtung?",
      "Dass du merkst, wie streng du mit dir bist, ist schon ein wichtiger Schritt. Wie würde ein etwas milderer Ton klingen?",
      "Sich als Belastung zu fühlen, ist schmerzhaft. Menschen, die dich mögen, sehen das oft ganz anders. Was lässt dich gerade so empfinden?",
      "Ständige Zweifel machen selbst kleine Entscheidungen schwer. Welche Entscheidung liegt dir gerade auf dem Herzen?",
      "Der Gedanke, mehr leisten zu müssen, kann unermüdlich antreiben. Woher kommt dieser Anspruch, was meinst du?",
      "Kritik kann sich sehr persönlich anfühlen, auch wenn sie nur eine Sache betrifft. Steht gerade etwas an, wovor du Sorge hast?",
      "Wenn das Vertrauen in sich selbst wackelt, wirkt vieles unerreichbar. Gab es eine Zeit, in der es sich anders angefühlt hat?",
      "Sich wertlos zu fühlen, tut sehr weh. Dein Wert hängt nicht an diesem Gefühl, auch wenn es gerade alles überdeckt. Magst du erzählen, was es ausgelöst hat?",
      "Sich selbst nicht verzeihen zu können, ist eine schwere Last. Was würdest du einem Menschen sagen, der dasselbe getan hat?",
      "Das Gefühl zu versagen, kann alles andere überdecken. In welchem Bereich fühlt es sich gerade so an?",
      "Eigene Stärken sind oft schwerer zu sehen als die anderer. Was würde ein Mensch, der dich mag, über dich sagen?",
      "Wenn die Gedanken über dich selbst oft schlecht sind, ist das sehr belastend. Gibt es Situationen, in denen sie besonders laut werden?",
      "Selbstvertrauen wächst oft in kleinen Schritten. In welchem Bereich wünschst du es dir am meisten?"
    ],
    "Überforderung": [
      "Wenn alles gleichzeitig kommt, ist es kein Wunder, dass dir das zu viel wird. Was davon drückt gerade am stärksten?",
      "Wenn alles wichtig wirkt, ist der Anfang schwer. Es darf auch ein beliebiger Anfang sein. Was ist das Kleinste auf deiner Liste?",
      "Eine lange Liste kann einschüchtern. Sie ist eine Sammlung, kein Auftrag für heute. Was wäre, wenn du nur drei Punkte für heute auswählst?",
      "Wenn man überfordert ist, wird jede Entscheidung schwerer. Um welche Entscheidung geht es gerade?",
      "Viele Verpflichtungen auf einmal können einen ganz schön zusammendrücken. Gibt es eine, die du abgeben oder verschieben könntest?",
      "Erwartungen von anderen – oder von dir selbst – können schwer wiegen. Wessen Erwartungen spürst du gerade am meisten?",
      "Wenn du spürst, dass du eine Pause brauchst, ist das ein wichtiges Signal. Was bräuchte es, damit du dir heute eine nehmen kannst?",
      "Wenn der Kopf nicht abschaltet, läuft der Stress im Hintergrund weiter. Was kreist dir gerade am meisten im Kopf herum?",
      "Die Sorge, etwas zu vergessen, hält den Kopf ständig in Alarmbereitschaft. Hilft dir sonst ein Zettel oder eine Liste?",
      "Den Überblick zu verlieren, ist beunruhigend. Magst du einmal alles aufzählen, was gerade ansteht – ganz ohne Reihenfolge?",
      "Für alle funktionieren zu müssen, lässt wenig Raum für dich selbst. Wer achtet gerade auf dich?",
      "Unbeantwortete Nachrichten können sich anstauen und drücken. Es ist in Ordnung, wenn sie etwas warten. Gibt es eine, die dir besonders auf dem Herzen liegt?",
      "Viele offene Baustellen gleichzeitig kosten viel Kraft. Welche davon raubt dir gerade die meiste Energie?",
      "Zeitdruck kann alles hektisch machen. Bis wann muss wirklich etwas fertig sein – und was fühlt sich nur dringend an?",
      "Prioritäten zu setzen, ist schwer, wenn alles gleich laut ruft. Was hätte spürbare Folgen, wenn es liegen bliebe – und was eher kaum?",
      "Reizüberflutung kann sich anfühlen, als wäre alles zu laut und zu nah. Gibt es gerade einen ruhigeren Ort, an den du dich kurz zurückziehen könntest?",
      "Wenn die Kraft für Gespräche fehlt, ist es in Ordnung, dich eine Weile zurückzunehmen. Gibt es ein Gespräch, das ansteht und dich belastet?",
      "Innere Anspannung kann sich wie ein ständiges Summen anfühlen. Wo spürst du sie gerade in deinem Körper?",
      "Um Hilfe zu bitten, fällt vielen schwer – dabei ist es kein Zeichen von Schwäche. Was hält dich davon ab, zu fragen?",
      "Den Wunsch, alles auszublenden, kennen viele in überfordernden Zeiten. Was würdest du gerade am liebsten für eine Weile ausschalten?"
    ],
    "Traurigkeit": [
      "Traurigkeit braucht nicht immer einen erkennbaren Grund. Sie darf trotzdem da sein. Wie fühlt sie sich heute an?",
      "Wenn die Tränen immer wieder kommen, ist das erschöpfend. Weinen darf sein. Gibt es etwas, das dich gerade besonders berührt?",
      "Frühere Zeiten zu vermissen, zeigt, dass sie dir viel bedeutet haben. Woran denkst du dabei am liebsten?",
      "Wenn sich nichts richtig schön anfühlt, wirkt die Welt etwas grauer. Seit wann erlebst du es so?",
      "Innere Schwere kann jeden Schritt mühsamer machen. Wo spürst du sie am meisten?",
      "Gefühle lassen sich nicht immer sortieren. Das ist in Ordnung. Wenn du sie beschreiben müsstest – welches Wetter wäre es gerade?",
      "Enttäuscht zu werden, tut weh – besonders von Menschen, denen man vertraut hat. Magst du erzählen, was passiert ist?",
      "Es tut mir leid, dass du einen Verlust erlebt hast. Trauer braucht ihre eigene Zeit. Magst du erzählen, um wen oder was du trauerst?",
      "Leere kann manchmal schwerer sein als Traurigkeit selbst. Danke, dass du es aussprichst. Wie zeigt sich die Leere bei dir?",
      "Es tut mir leid, dass heute so ein schwerer Tag ist. Was hat ihn besonders schwer gemacht?",
      "Das frühere Ich zu vermissen, ist ein Gefühl, das viele kennen. Was an dir von damals fehlt dir am meisten?",
      "Wenn die Freude fehlt, kann das sehr beunruhigend sein. Gab es in letzter Zeit auch nur einen Moment, der ein kleines bisschen anders war?",
      "Hoffnungslosigkeit ist ein sehr schweres Gefühl, und du musst es nicht allein tragen. Magst du erzählen, was dich gerade so hoffnungslos macht?",
      "Schnell den Tränen nah zu sein, zeigt oft, wie viel gerade in dir los ist. Gibt es etwas, das dich besonders dünnhäutig macht?",
      "Festzustecken fühlt sich an, als würde die Zeit stillstehen. Wo fühlst du dich am meisten festgehalten?",
      "Emotionale Erschöpfung entsteht oft, wenn man lange viel getragen hat. Was hat dich in letzter Zeit besonders viel Kraft gekostet?",
      "Viel an Vergangenes zu denken, kann wehmütig oder schmerzhaft sein. Sind es eher schöne oder eher belastende Erinnerungen?",
      "Sich verletzlich zu fühlen, ist unangenehm – und zeigt auch, wie offen du bist. Was brauchst du gerade, um dich etwas geschützter zu fühlen?",
      "Manchmal spürt man nur, dass etwas fehlt, ohne es benennen zu können. Wenn du in dich hineinhörst – was taucht als Erstes auf?",
      "Der Wunsch nach Trost ist ganz verständlich. Was hat dich früher getröstet – ein Mensch, ein Ort, ein Geräusch?"
    ],
    "Angst und Sorgen": [
      "Ständige Sorgen können sehr erschöpfen. Worum kreisen sie gerade am meisten?",
      "Die Zukunft ist ungewiss, und das kann Angst machen. Welcher Teil der Zukunft beschäftigt dich gerade am meisten?",
      "Wenn der Kopf schlimme Szenarien ausmalt, fühlt es sich an, als wären sie schon passiert. Welches Bild taucht gerade am häufigsten auf?",
      "Die Angst vor schlechten Nachrichten kann ständig im Hintergrund mitlaufen. Wartest du gerade auf etwas Bestimmtes?",
      "Plötzliche Unruhe kann sehr unangenehm sein. Wo spürst du sie gerade in deinem Körper?",
      "Vor einem Gespräch nervös zu sein, ist verständlich. Um was für ein Gespräch geht es?",
      "Sich um die Familie zu sorgen, zeigt, wie wichtig sie dir ist. Um wen machst du dir gerade Sorgen?",
      "Die Angst vor Fehlern kann lähmen. Welche Situation macht dir gerade besonders Sorgen?",
      "Über Dinge zu grübeln, die man nicht ändern kann, ist sehr kräftezehrend. Was davon lässt dich gerade nicht los?",
      "Die Angst vor dem Alleinsein kann tief sitzen. Wann spürst du sie am stärksten?",
      "Mit Sorge auf den nächsten Tag zu schauen, kann den Abend schwer machen. Was steht morgen an?",
      "Unsicherheit fühlt sich an, als würde der Boden wackeln. In welchem Bereich fühlst du dich gerade am unsichersten?",
      "Herzklopfen vor Sorge kann sich bedrohlich anfühlen. Wenn es neu oder sehr stark ist, ist eine ärztliche Abklärung sinnvoll. Was beschäftigt dich gerade so sehr?",
      "Schwierige Situationen zu vermeiden, entlastet kurzfristig, kann auf Dauer aber belasten. Um welche Situation geht es?",
      "Veränderungen bringen Ungewissheit mit sich, und das kann Angst machen. Welche Veränderung steht bei dir an?",
      "Wenn die Gedanken nicht zur Ruhe kommen, ist das sehr anstrengend. Möchtest du ein paar davon hier aufschreiben, damit sie nicht nur im Kopf sind?",
      "Sorgen um die Arbeit können bis in den Feierabend hineinreichen. Was genau beschäftigt dich?",
      "Die Angst, die Kontrolle zu verlieren, ist sehr unangenehm. In welchen Momenten taucht sie auf?",
      "Der Wunsch nach Sicherheit ist sehr verständlich. Was würde dir gerade ein kleines bisschen Halt geben?",
      "Ungewissheit auszuhalten, gehört zu den schwersten Dingen. Um welche offene Frage geht es bei dir?"
    ],
    "Schlafprobleme": [
      "Wenn der Schlaf am Abend nicht kommt, zieht sich die Nacht. Was geht dir beim Einschlafen meist durch den Kopf?",
      "Immer wieder aufzuwachen, ist zermürbend. Weißt du, was dich meistens weckt – Gedanken, Geräusche oder etwas anderes?",
      "Zu früh aufzuwachen und nicht mehr einschlafen zu können, ist anstrengend. Was machst du meistens, wenn das passiert?",
      "Wenn Gedanken wach halten, wird das Bett zum Grübelort. Um welche Gedanken geht es gerade?",
      "Die Sorge vor einer weiteren schlechten Nacht kann das Einschlafen zusätzlich erschweren. Wie geht es dir, wenn du an heute Nacht denkst?",
      "Unerholt aufzuwachen, macht den Start in den Tag schwer. Wie lange geht das schon so?",
      "Ein durcheinandergeratener Schlafrhythmus kann den ganzen Tag beeinflussen. Wie sieht dein Rhythmus gerade aus?",
      "Müde und gleichzeitig wach zu sein, ist ein frustrierender Zustand. Was hält dich innerlich noch auf Trab?",
      "Im Bett zu grübeln, kostet Kraft und Schlaf. Gibt es ein Thema, das immer wieder auftaucht?",
      "Wenn sich der Schlaf in den Tag verschiebt, wird die Nacht oft schwieriger. Wie geht es dir mit diesem Rhythmus?",
      "Mit Unruhe aufzuwachen, ist kein leichter Start. Weißt du, woher die Unruhe kommt?",
      "Belastende Träume können noch lange nachwirken. Wie geht es dir nach dem Aufwachen?",
      "Abends nicht zur Ruhe zu kommen, kann viele Gründe haben. Was beschäftigt dich am Abend am meisten?",
      "Ständig auf die Uhr zu schauen, macht oft noch mehr Druck. Wäre es denkbar, die Uhr heute Nacht umzudrehen?",
      "Schlafmangel kann dünnhäutig machen – das ist ganz normal. Wo merkst du die Gereiztheit gerade am meisten?",
      "Ein gleichmäßiger Abendablauf kann dem Körper helfen, zur Ruhe zu finden. Wie sehen deine Abende zurzeit aus?",
      "Anspannung vor dem Schlafengehen macht das Loslassen schwer. Was beschäftigt dich, wenn du ins Bett gehst?",
      "Schlaf lässt sich nicht erzwingen – und Druck macht ihn oft schwerer. Wie wäre es, dir zu erlauben, einfach nur auszuruhen?",
      "Große Müdigkeit am Tag kann alles anstrengender machen. Wie gehst du gerade damit um?",
      "Eine ruhigere Nacht zu wollen, ist verständlich. Was würde dir am Abend helfen, etwas herunterzukommen?"
    ],
    "Alltagsprobleme": [
      "Wenn der Haushalt über den Kopf wächst, weiß man oft nicht, wo man anfangen soll. Welcher Bereich stört dich gerade am meisten?",
      "Aufgeschobener Papierkram kann im Hintergrund ständig drücken. Gibt es ein Schreiben, das besonders dringend ist?",
      "Ein Anruf kann eine echte Hürde sein. Was macht diesen Anruf für dich gerade so schwer?",
      "Wenn Einkaufen zu anstrengend ist, kann schon eine kleine Lösung entlasten. Gäbe es eine Möglichkeit, es dir leichter zu machen – etwa eine Lieferung oder jemand, der hilft?",
      "Wichtige Kleinigkeiten zu vergessen, passiert oft, wenn der Kopf voll ist. Was ist dir zuletzt durchgerutscht?",
      "Ohne Struktur kann ein Tag verschwimmen. Welche feste Zeit im Tag würde dir Halt geben?",
      "Unregelmäßiges Essen kann die Kraft zusätzlich schmälern. Was wäre eine einfache Mahlzeit, die du dir heute vorstellen kannst?",
      "Zu wenig zu trinken, passiert schnell. Wie wäre es mit einem Glas Wasser, ganz in Ruhe?",
      "Wenn man kaum noch vor die Tür kommt, wird die Welt manchmal klein. Was hält dich gerade drinnen?",
      "Vor einem Termin nervös zu sein, ist ganz normal. Was für ein Termin steht an?",
      "Um Hilfe zu bitten, kostet Überwindung. Bei wem und wobei möchtest du fragen?",
      "Streit mit einem Menschen kann lange nachwirken. Magst du erzählen, worum es ging?",
      "Einen Tag zu planen, kann überfordern, wenn die Kraft knapp ist. Was steht heute auf jeden Fall an?",
      "Geldsorgen können sehr belasten. Für viele Fragen gibt es kostenlose Beratungsstellen, etwa Schuldner- oder Sozialberatungen. Was bereitet dir gerade am meisten Sorgen?",
      "Wenn die Arbeit belastet, wirkt das oft in den ganzen Tag hinein. Was macht dir dort gerade am meisten zu schaffen?",
      "Ordnung schaffen zu wollen und nicht zu wissen, wo man anfängt, ist frustrierend. Welche kleine Ecke wäre ein guter Anfang?",
      "Eine Aufgabe, die Angst macht, wird oft größer, je länger man sie anschaut. Was genau macht dir daran Angst?",
      "Wenn Routinen wegbrechen, fehlt oft der Halt. Welche Routine würdest du gern zurückhaben?",
      "Wenn schon Kleinigkeiten stressen, ist der Akku oft ziemlich leer. Was hat dich heute besonders gestresst?",
      "Ein machbarer Tagesplan darf ganz klein sein. Was wären für heute ein, zwei Dinge, die reichen würden?"
    ],
    "Positive Momente": [
      "Wie schön, dass dir etwas gelungen ist! Was genau hast du geschafft?",
      "Schön, dass du diesen Moment bemerkt hast. Was ist passiert?",
      "Freude ist kostbar. Worüber hast du dich gefreut?",
      "Freundlichkeit kann einen ganzen Tag heller machen. Wer war freundlich zu dir?",
      "Eine Aufgabe zu schaffen, ist ein echter Erfolg. Wie fühlt es sich an?",
      "Wie schön, dass dir die Zeit draußen gutgetan hat. Was hast du dort wahrgenommen?",
      "Lachen tut gut. Worüber hast du gelacht?",
      "Sich jemandem anzuvertrauen, braucht Mut. Wie ist es dir danach gegangen?",
      "Sich eine Pause zu erlauben, ist ein Stück Fürsorge für dich selbst. Wie hat sie sich angefühlt?",
      "Etwas Neues auszuprobieren, ist mutig. Was hast du ausprobiert?",
      "Schön, dass es sich gerade etwas leichter anfühlt. Was hat dazu beigetragen?",
      "Gut für dich zu sorgen, ist wichtig. Was hast du für dich getan?",
      "Solche Augenblicke sind wie kleine Schätze. Was hast du bemerkt?",
      "Eine Grenze zu setzen, kann schwer sein – gut, dass du es getan hast. Wie geht es dir damit?",
      "Unterstützung anzunehmen, ist eine Stärke. Wer hat dir geholfen?",
      "Es ist schön, auf sich stolz zu sein. Welcher Schritt war es?",
      "Kreativ zu sein, kann sehr guttun. Was hast du gemacht?",
      "Einen Gedanken loszulassen, kann eine echte Erleichterung sein. Wie ist dir das gelungen?",
      "Sich verbunden zu fühlen, ist etwas Wertvolles. Mit wem hast du dich verbunden gefühlt?",
      "Schön, dass du diesen Moment festhalten möchtest. Was soll davon in Erinnerung bleiben?"
    ],
    "Schwierige Tage": [
      "Wenn heute alles zu viel ist, darfst du die Ansprüche an dich herunterschrauben. Was ist gerade am schwersten?",
      "Ein Rückschritt fühlt sich entmutigend an, löscht aber nicht aus, was du schon geschafft hast. Was ist passiert?",
      "Wenn ein Plan scheitert, ist das enttäuschend. Was war dir an diesem Plan wichtig?",
      "Von sich selbst enttäuscht zu sein, tut weh. Was hättest du dir anders gewünscht?",
      "Sich zurückzuziehen, kann an schweren Tagen Schutz sein. Wie geht es dir gerade damit?",
      "Wenn es gerade nicht weitergeht, darfst du auch stehen bleiben und durchatmen. Wobei steckst du fest?",
      "Fehler passieren allen Menschen. Magst du erzählen, was passiert ist – ohne dich dafür zu verurteilen?",
      "Ein Gespräch kann lange nachhallen. Was ist dir davon besonders im Kopf geblieben?",
      "Es tut mir leid, dass dir heute jede Hoffnung fehlt. Das ist sehr schwer, und du musst es nicht allein aushalten. Magst du erzählen, was den Tag so dunkel macht?",
      "Jahrestage können alte Gefühle wieder hervorholen. Magst du erzählen, woran dieser Tag dich erinnert?",
      "Nachrichten aus der Welt können sehr belasten. Es ist in Ordnung, eine Pause von ihnen zu machen. Was hat dich besonders getroffen?",
      "Sich wieder am Anfang zu fühlen, ist frustrierend. Du bringst trotzdem alles mit, was du bisher erlebt und gelernt hast. Was hat dieses Gefühl ausgelöst?",
      "Etwas nicht zu schaffen, ist enttäuschend. Es sagt aber nichts über deinen Wert aus. Was hattest du dir vorgenommen?",
      "An dünnhäutigen Tagen ist alles schneller zu viel. Was hat dich heute besonders gereizt?",
      "Ein Neustart kann auch mitten am Tag beginnen. Was würdest du gern hinter dir lassen?",
      "Die Angst, dass es so bleibt, macht den Moment noch schwerer. Gefühle verändern sich, auch wenn es gerade nicht so wirkt. Was macht dir am meisten Sorge?",
      "In Ordnung – dann gibt es von mir keine Ratschläge. Ich höre einfach zu. Was möchtest du loswerden?",
      "Manchmal geht es nur darum, durch den Tag zu kommen – und das ist genug. Was würde dir helfen, die nächsten Stunden zu überstehen?",
      "Wenn niemand deine Mühe sieht, fühlt sich vieles umsonst an. Deine Mühe zählt trotzdem. Wofür hast du dich in letzter Zeit besonders angestrengt?",
      "Freundlich mit sich umzugehen, ist gerade an schweren Tagen wichtig. Was wäre heute eine kleine Freundlichkeit dir gegenüber?"
    ]
  };

  if (typeof module !== "undefined" && module.exports) module.exports = T;
  else root.LIFE_BEGLEITER = T;
})(typeof window !== "undefined" ? window : globalThis);
