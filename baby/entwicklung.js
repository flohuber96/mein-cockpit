'use strict';
/* ───────── Entwicklung im Überblick: Zeitleisten je Bereich, Motorik-Fenster (WHO), Vorsorge & Impfungen ─────────
   Alle Altersangaben sind Normbereiche: gesunde Kinder erreichen Schritte früher oder später.
   lo/hi = Alter in Monaten, in dem die Zeile für das Baby „gerade aktuell“ ist (nur für die Markierung). */
const AREAS = [
  { k: 'motorik', e: '🤸', t: 'Bewegung',
    intro: 'Von der Kopfkontrolle bis zum Rennen. Die Reihenfolge ist ziemlich fest, das Tempo sehr individuell. Auslassen einzelner Schritte (z. B. Krabbeln) ist normal.',
    rows: [
      { a: 'Neugeborenes', lo: 0, hi: 0.7, txt: 'Beugehaltung von Armen und Beinen, Kopf fällt ohne Stütze, Reflexbewegungen. In Bauchlage dreht es den Kopf kurz zur Seite.', tip: 'Immer Kopf und Nacken stützen. Viel Hautkontakt, Tragen, sanftes Wiegen.' },
      { a: '1–2 Monate', lo: 0.7, hi: 2.5, txt: 'Hebt den Kopf in Bauchlage kurz an, strampelt, hat die Hände oft als Faust. Der Kopf wackelt beim Hochnehmen noch.', tip: 'Kurze Bauchlage-Einheiten im Wachzustand (auf deiner Brust ist ein guter Start).' },
      { a: '3 Monate', lo: 2.5, hi: 3.5, txt: 'Stützt sich auf die Unterarme, hält den Kopf ziemlich stabil, bringt die Hände zur Mitte, führt sie zum Mund.', tip: 'Spielzeug in Greifnähe halten; auf dem Rücken die Hände entdecken lassen.' },
      { a: '4–5 Monate', lo: 3.5, hi: 5.5, txt: 'Stützt sich auf gestreckte Arme, dreht sich oft vom Rücken auf die Seite, greift gezielt, spielt mit den Füßen.', tip: 'Viel Platz am Boden; Spielzeug leicht außerhalb der Reichweite für Drehversuche.' },
      { a: '6–7 Monate', lo: 5.5, hi: 7.5, txt: 'Dreht sich in beide Richtungen, sitzt mit Stütze, „Flugzeug“-Haltung in Bauchlage, robbt oder schiebt sich rückwärts.', tip: 'Nicht hinsetzen – es kommt von selbst, wenn die Muskulatur so weit ist. Bauchlage und Drehen fördern die Rumpfkraft.' },
      { a: '8–9 Monate', lo: 7.5, hi: 9.5, txt: 'Sitzt frei, kommt in den Vierfüßlerstand, robbt oder krabbelt (manche gar nicht), zieht sich an Möbeln hoch.', tip: 'Sicheren Boden-Bereich, niedrige stabile Möbel zum Hochziehen, Gefahren in Bodennähe sichern.' },
      { a: '10–12 Monate', lo: 9.5, hi: 12.5, txt: 'Steht mit Festhalten, geht seitwärts an Möbeln entlang, steht kurz frei, manche machen erste freie Schritte.', tip: 'Barfuß oder Stoppersocken, keine Lauflernhilfe. Hände zum Festhalten anbieten, ohne zu ziehen.' },
      { a: '13–18 Monate', lo: 12.5, hi: 18.5, txt: 'Läuft frei (Normbereich bis ca. 18 Monate), hockt, geht Treppen krabbelnd, trägt Dinge.', tip: 'Schiebe-Spielzeuge, Treppe mit Aufsicht üben, draußen laufen lassen.' },
      { a: '19–24 Monate', lo: 18.5, hi: 30, txt: 'Rennt, kickt einen Ball, steigt Treppen mit Festhalten, hüpft ein wenig, klettert.', tip: 'Draußen toben, Ball, Rutsche, Balancieren auf niedrigen Flächen mit Aufsicht.' },
    ],
    watch: 'Besprechen, wenn mit ca. 4 Monaten der Kopf nicht gehalten wird, mit ca. 9 Monaten kein freies Sitzen, mit 12 Monaten kein Hochziehen/Stützen auf den Beinen, mit 18 Monaten kein freies Gehen – oder wenn eine Körperseite deutlich anders bewegt wird, oder Fähigkeiten verloren gehen.' },
  { k: 'sehen', e: '👁️', t: 'Sehen',
    intro: 'Sehen muss gelernt werden: Die Augen sind bei der Geburt fertig, das Gehirn lernt, die Bilder zu verarbeiten. Gesichter und Kontraste sind zuerst am interessantesten.',
    rows: [
      { a: 'Geburt', lo: 0, hi: 0.7, txt: 'Sehschärfe nur etwa 2–5 % eines Erwachsenen. Scharf sieht es auf ca. 20–30 cm – der Abstand beim Stillen und Füttern. Erkennt Hell/Dunkel und starke Kontraste, bevorzugt Gesichter.', tip: 'Gesicht in 20–30 cm zeigen, ruhig sprechen. Schwarz-Weiß-Muster sind spannend.' },
      { a: '1 Monat', lo: 0.7, hi: 1.5, txt: 'Fixiert Gesicht oder Gegenstand kurz, folgt langsamen Bewegungen ein kleines Stück. Erste Farbunterscheidung (Rot) beginnt.', tip: 'Nahe Gesichter, langsame Bewegungen, Blickkontakt beim Wickeln.' },
      { a: '2 Monate', lo: 1.5, hi: 2.5, txt: 'Folgt Gesicht oder Gegenstand über die Mitte, sucht Blickkontakt und lächelt dich an. Farben werden besser unterschieden.', tip: 'Langsam hin und her bewegen, Mobile über (nicht direkt vor) dem Gesicht anbringen.' },
      { a: '3–4 Monate', lo: 2.5, hi: 4.5, txt: 'Folgt Bewegungen in weitem Bogen, entdeckt die eigenen Hände, beginnt Hand-Auge-Koordination (hinschauen und greifen). Farbsehen fast wie bei Erwachsenen; räumliches Sehen beginnt ca. ab 4–5 Monaten.', tip: 'Greiflinge in Reichweite, Spiegel, bunte Gegenstände.' },
      { a: '5–6 Monate', lo: 4.5, hi: 6.5, txt: 'Schätzt Entfernungen besser ein, greift gezielt, erkennt vertraute Gesichter auch weiter weg. Sehschärfe etwa 10–20 % eines Erwachsenen.', tip: 'Bilderbücher mit großen, klaren Bildern; Dinge im Raum zeigen und benennen.' },
      { a: '9 Monate', lo: 6.5, hi: 10, txt: 'Verfolgt auch schnelle Bewegungen, sucht verschwundene Gegenstände, erkennt Dinge auf Bildern, sieht kleine Krümel.', tip: 'Guck-guck, Versteckspiele mit Tuch, Fingerfood.' },
      { a: '12 Monate', lo: 10, hi: 15, txt: 'Sehschärfe ca. 30–50 % eines Erwachsenen. Zeigt auf Dinge im Buch, erkennt Bilder, schätzt Tiefe (Kante, Treppe) besser.', tip: 'Gemeinsam Bilderbücher ansehen und zeigen lassen.' },
      { a: '24 Monate', lo: 15, hi: 30, txt: 'Sehschärfe ca. 50–80 %. Die volle Sehschärfe wird erst zwischen dem 4. und 6. Lebensjahr erreicht.', tip: 'Einfache Puzzle, Kritzeln, Perlen auffädeln. Kontrolle beim Kinderarzt bei der U7.' },
    ],
    watch: 'Besprechen bei: dauerhaftem Schielen nach dem 4.–6. Monat (gelegentliches Schielen davor ist normal), zitternden Augenbewegungen, weißlichem Pupillenreflex auf Fotos, Lichtscheu/tränenden Augen, wenn mit 2–3 Monaten kein Blickkontakt/Folgen erkennbar ist.' },
  { k: 'hoeren', e: '👂', t: 'Hören',
    intro: 'Hören funktioniert schon vor der Geburt. Die Stimme der Eltern kennt das Baby bereits; Sprache und Musik sind die wichtigste „Nahrung“ für die Sprachentwicklung.',
    rows: [
      { a: 'Geburt', lo: 0, hi: 0.7, txt: 'Hört seit der Schwangerschaft, erkennt Stimme (v. a. Mutter) und Herzschlag. Schreckt bei lauten Geräuschen zusammen. Das Neugeborenen-Hörscreening prüft das Gehör in den ersten Tagen.', tip: 'Viel sprechen und singen, ruhige Umgebung, Lärm vermeiden.' },
      { a: '1–2 Monate', lo: 0.7, hi: 2.5, txt: 'Beruhigt sich bei vertrauter Stimme, wird bei Geräuschen still, hört zu, wenn du sprichst; Augen oder Kopf bewegen sich zur Geräuschquelle (noch unsicher).', tip: 'Ruhig sprechen, „Gespräche“ mit Pausen, sanfte Musik.' },
      { a: '3–4 Monate', lo: 2.5, hi: 4.5, txt: 'Dreht Kopf gezielt zu Stimmen und Geräuschen, reagiert auf Musik und Melodie, „antwortet“ mit Lauten.', tip: 'Von der Seite ansprechen, Rassel, Spieluhr, Lieder.' },
      { a: '5–6 Monate', lo: 4.5, hi: 6.5, txt: 'Ortet Geräusche gut (auch unten/oben), reagiert auf Tonfall (freundlich/streng), spielt mit der eigenen Stimme.', tip: 'Verschiedene Geräuschquellen, Reime, Fingerspiele.' },
      { a: '7–9 Monate', lo: 6.5, hi: 10, txt: 'Reagiert auf den eigenen Namen, versteht Tonfall von „Nein“, erkennt Alltagsgeräusche (Tür, Löffel).', tip: 'Namen oft benutzen, Alltagsgeräusche benennen.' },
      { a: '12 Monate', lo: 10, hi: 15, txt: 'Versteht einfache Wörter („Mama“, „Ball“, „tschüss“) und kleine Aufforderungen mit Geste.', tip: 'Wörter benennen und zeigen, einfache Aufforderungen.' },
      { a: '24 Monate', lo: 15, hi: 30, txt: 'Versteht viel mehr, als es sagt, folgt einfachen Zwei-Schritt-Aufforderungen.', tip: 'Vorlesen, Lieder, Gespräche über den Tag.' },
    ],
    watch: 'Hörtest (Pädaudiologie) besprechen, wenn mit 3–4 Monaten keine Reaktion auf Stimmen/Geräusche, mit 9–10 Monaten kein Lallen, mit 12–15 Monaten kein Wort, bei häufigen Mittelohrentzündungen oder wenn ihr unsicher seid. Je früher, desto besser.' },
  { k: 'sprache', e: '🗣️', t: 'Sprache',
    intro: 'Sprachverständnis kommt vor dem Sprechen. Babys lernen durch Zuhören und gemeinsame Aufmerksamkeit. Mehrsprachigkeit ist kein Nachteil.',
    rows: [
      { a: '0–1 Monat', lo: 0, hi: 1.5, txt: 'Schreien ist Kommunikation (Hunger, Müdigkeit, Nähe). Kleine Laute beim Trinken.', tip: 'Auf Weinen reagieren, mit ruhiger Stimme antworten.' },
      { a: '2 Monate', lo: 1.5, hi: 3, txt: 'Gurren („aah“, „ooh“), erste Vokale, antwortet mit Lauten auf deine Stimme.', tip: 'Laute nachmachen und Pausen lassen – kleine „Dialoge“.' },
      { a: '4 Monate', lo: 3, hi: 5, txt: 'Lacht laut, quietscht, „Gurr-Gespräche“ im Wechsel mit dir.', tip: 'Gesicht, Mimik, Singen, Reime.' },
      { a: '6 Monate', lo: 5, hi: 8, txt: 'Erste Silben („ba“, „da“, „ma“), Lippenblubbern, spielt mit der eigenen Stimme.', tip: 'Silben nachsprechen, benennen, was ihr tut.' },
      { a: '9 Monate', lo: 8, hi: 11, txt: 'Silbenketten („mamama“, „bababa“), reagiert auf den Namen, versteht „Nein“, zeigt und winkt.', tip: 'Zeigen und benennen, Fingerspiele, Wortspiele.' },
      { a: '12 Monate', lo: 11, hi: 14, txt: '1–3 gezielte Wörter (z. B. „Mama“, „Papa“), Zeigegeste, versteht deutlich mehr (etwa 20–50 Wörter).', tip: 'Gegenstände benennen, Bilderbücher, kurz und klar sprechen.' },
      { a: '18 Monate', lo: 14, hi: 21, txt: 'Wortschatz sehr unterschiedlich: grob 10–50 Wörter. Ab etwa jetzt „Wortschatzspurt“.', tip: 'Wörter erweitern („Ball“ → „ja, ein roter Ball“), täglich vorlesen.' },
      { a: '24 Monate', lo: 21, hi: 30, txt: 'Etwa 50 bis über 200 Wörter, erste Zwei-Wort-Sätze („mehr Saft“). Weite Bandbreite.', tip: 'Gespräche, Lieder, Reime, Rollenspiele. Nicht korrigieren, sondern richtig wiederholen.' },
    ],
    watch: '„Late Talker“-Verdacht (mit Kinderarzt klären): mit 24 Monaten unter 50 Wörtern oder keine Zwei-Wort-Kombinationen; früher: kein Lallen mit 9–10 Monaten, kein gezieltes Wort mit 15 Monaten, keine Zeigegeste mit 12–15 Monaten, kein Reagieren auf Namen.' },
  { k: 'greifen', e: '✋', t: 'Greifen & Hände',
    intro: 'Die Hände lernen vom Reflex zum präzisen Greifen. Das Ergebnis ist die Basis für Essen, Spielen, Malen.',
    rows: [
      { a: '0–2 Monate', lo: 0, hi: 2.5, txt: 'Greifreflex: Die Faust schließt sich, wenn du die Handfläche berührst. Hände sind meist zur Faust geballt.', tip: 'Finger in die Hand legen lassen, über Hände streicheln.' },
      { a: '3 Monate', lo: 2.5, hi: 3.7, txt: 'Hände öffnen sich, werden betrachtet, zum Mund geführt. Greift noch nicht gezielt.', tip: 'Greifling oder Tuch in Hand legen, Hände spielen lassen.' },
      { a: '4–5 Monate', lo: 3.7, hi: 5.5, txt: 'Greift gezielt nach Gegenständen (meist mit der ganzen Hand), hält kurz fest, steckt alles in den Mund.', tip: 'Greifspielzeug in Reichweite, verschiedene Texturen.' },
      { a: '6–7 Monate', lo: 5.5, hi: 7.5, txt: 'Reicht Dinge von Hand zu Hand, schlägt Gegenstände aneinander, hält einen Löffel.', tip: 'Rasseln, Holzlöffel, Tücher – gefahrlos zum Erkunden.' },
      { a: '8–9 Monate', lo: 7.5, hi: 9.5, txt: 'Scherengriff (Daumen gegen Handkante), erste Zangenbewegungen, lässt Dinge absichtlich fallen.', tip: 'Fingerfood (weich), Bauklötze, Fallenlassen erlauben – es lernt Ursache und Wirkung.' },
      { a: '10–12 Monate', lo: 9.5, hi: 12.5, txt: 'Pinzettengriff (Daumen und Zeigefingerspitze), zeigt mit dem Zeigefinger, legt Dinge in einen Behälter.', tip: 'Rein-Raus-Spiele, Stapelbecher, Fingerfood (nur weiche Stücke).' },
      { a: '13–15 Monate', lo: 12.5, hi: 16, txt: 'Stapelt 2 Klötze, kritzelt nach Vorbild, versucht mit dem Löffel zu essen.', tip: 'Dicke Stifte, Bauklötze, Löffel zum Üben.' },
      { a: '18–24 Monate', lo: 16, hi: 30, txt: 'Turm aus 3–6 Klötzen, kritzelt spontan, blättert Buchseiten um, schraubt Deckel.', tip: 'Puzzle, Perlen, Knete, Malen, Wasser umgießen.' },
    ],
    watch: 'Besprechen, wenn mit 4–5 Monaten nie gegriffen wird, nach dem 4. Monat die Hände dauerhaft geballt sind, eine Hand deutlich bevorzugt/ignoriert wird (vor 12–18 Monaten ist Händigkeit noch nicht festgelegt), oder mit 12 Monaten kein Greifen von kleinen Dingen.' },
  { k: 'essen', e: '🍽️', t: 'Essen & Zähne',
    intro: 'Von der Milch zum Familientisch. Beikostreife und Zahnen sind individuell, nach Zeichen des Babys richten.',
    rows: [
      { a: '0–4 Monate', lo: 0, hi: 4.5, txt: 'Saug- und Suchreflex, Milch deckt den ganzen Bedarf. Der Zungenstoßreflex schützt vor Verschlucken.', tip: 'Nach Bedarf füttern, auf Hunger- und Sättigungszeichen achten.' },
      { a: '5–6 Monate', lo: 4.5, hi: 6.5, txt: 'Beikostreife: sitzt mit Unterstützung, Kopf stabil, Zungenstoß lässt nach, zeigt Interesse am Essen. Beikost-Start zwischen Anfang 5. und Ende 7. Monat.', tip: 'Ein Gemüse nach dem anderen, kleine Mengen, Löffel zum Kennenlernen.' },
      { a: '7–9 Monate', lo: 6.5, hi: 9.5, txt: 'Breimahlzeiten, erste Fingerfood-Stücke, kaut mit den Kiefern. Erste Zähne kommen zwischen 4 und 10 Monaten (meist untere Schneidezähne).', tip: 'Weiche Stücke zum Greifen, Becher zum Üben, ab dem ersten Zahn Zähne putzen.' },
      { a: '10–12 Monate', lo: 9.5, hi: 12.5, txt: 'Pinzettengriff zum Fingerfood, trinkt mit Hilfe aus dem Becher, isst langsam mit am Familientisch.', tip: 'Essen ohne Salz/Honig, gemeinsame Mahlzeiten.' },
      { a: '13–18 Monate', lo: 12.5, hi: 18.5, txt: 'Isst fast alles mit, versucht selbst zu löffeln, Backenzähne erscheinen oft zwischen 12 und 18 Monaten.', tip: 'Kleckern gehört zum Lernen. Flasche schrittweise durch Becher ersetzen.' },
      { a: '19–24 Monate', lo: 18.5, hi: 30, txt: 'Löffelt und gabelt selbstständig, 12–20 Milchzähne. Das komplette Milchgebiss (20 Zähne) ist meist mit 2,5–3 Jahren da.', tip: 'Zähneputzen 2× täglich mit reiskorngroßer fluoridhaltiger Zahnpasta.' },
    ],
    watch: 'Besprechen bei: Gewichtsabnahme oder stagnierender Kurve, wiederholtem Verschlucken/Husten beim Essen, starkem Spucken, anhaltender Trinkunlust, Blut im Stuhl oder wenn Zahnen mit hohem Fieber (>38,5 °C) einhergeht – das ist kein typisches Zahnungssymptom.' },
  { k: 'schlaf', e: '😴', t: 'Schlafen',
    intro: 'Der Schlaf reift mit: Zuerst kurze Phasen Tag und Nacht, später ein Rhythmus. Die Bandbreite ist groß – der Schlaf-Bedarf variiert individuell.',
    rows: [
      { a: '0–3 Monate', lo: 0, hi: 3.5, txt: 'Etwa 14–17 Stunden in 24 Stunden, in Phasen von 2–4 Stunden, kein Tag-Nacht-Rhythmus. Häufiges Wachwerden zum Trinken ist normal.', tip: 'Tag hell und lebendig, Nacht dunkel und ruhig. Früh Müdigkeitszeichen beachten.' },
      { a: '4–6 Monate', lo: 3.5, hi: 6.5, txt: 'Etwa 12–15 Stunden, 3 Tagesschläfchen. Längere Nachtphasen von 5–8 Stunden sind möglich.', tip: 'Feste Einschlafrituale beginnen.' },
      { a: '7–9 Monate', lo: 6.5, hi: 9.5, txt: 'Etwa 12–15 Stunden, 2–3 Tagesschläfchen. Phasen mit mehr Wachwerden (Fremdeln, Krabbeln, Zahnen) sind normal.', tip: 'Beruhigungsrituale, Nähe geben, nachts wenig Licht.' },
      { a: '10–12 Monate', lo: 9.5, hi: 12.5, txt: 'Etwa 12–15 Stunden, meist 2 Tagesschläfchen. Trennungsangst kann Einschlafen erschweren.', tip: 'Vorhersehbarer Ablauf, ein vertrauter Gegenstand (sicher, nicht im Bett bis 1 Jahr).' },
      { a: '13–24 Monate', lo: 12.5, hi: 30, txt: 'Etwa 11–14 Stunden insgesamt, ab ca. 15–18 Monaten oft nur noch 1 Mittagsschlaf.', tip: 'Feste Zeiten, Abendritual, Mittagsschlaf nicht zu spät.' },
    ],
    watch: 'Nur zum Wissen: „Durchschlafen“ heißt 5–6 Stunden am Stück; viele schaffen das zwischen 3 und 6 Monaten, viele erst später. Besprechen, wenn das Baby extrem wenig schläft, beim Schlafen auffällig atmet (Pausen, Schnarchen), nicht erweckbar ist oder dauerhaft stark überreizt wirkt. Sicherer Schlaf: Rückenlage, keine Decken/Kissen.' },
  { k: 'sozial', e: '💞', t: 'Gefühle & Soziales',
    intro: 'Bindung ist die Basis. Ein Baby, das sich sicher gebunden fühlt, erkundet mutiger die Welt.',
    rows: [
      { a: '0–1 Monat', lo: 0, hi: 1.5, txt: 'Bindung entsteht durch Nähe, Stimme, Geruch, Hautkontakt. Weinen ist die einzige Sprache.', tip: 'Schnell und verlässlich trösten – das verwöhnt nicht.' },
      { a: '2 Monate', lo: 1.5, hi: 3, txt: 'Soziales Lächeln (meist 6–8 Wochen), sucht Blickkontakt, beruhigt sich bei dir.', tip: 'Zurücklächeln, Mimik spielen, Blickkontakt.' },
      { a: '3–4 Monate', lo: 3, hi: 5, txt: 'Lacht, „unterhält“ sich, freut sich über Spiel, beobachtet genau. Zeigt Hunger und Sättigung.', tip: 'Spiele, Singen, Lachen, Spiegel.' },
      { a: '6–9 Monate', lo: 5, hi: 9.5, txt: 'Fremdeln beginnt (typisch ab 6–9 Monaten), zeigt Freude, Ärger, Überraschung; spielt Guck-guck.', tip: 'Bei Fremdeln Nähe geben, Fremde langsam kennenlernen lassen.' },
      { a: '9–12 Monate', lo: 9.5, hi: 12.5, txt: 'Trennungsangst, winkt, zeigt Dinge, Blick folgt deinem Zeigen (gemeinsame Aufmerksamkeit), ahmt nach.', tip: 'Abschiedsrituale, zuverlässig zurückkommen, kurz verabschieden.' },
      { a: '13–18 Monate', lo: 12.5, hi: 18.5, txt: 'Zeigt Zuneigung, hilft beim Anziehen, erkundet und sucht Rückversicherung, erstes „Nein“.', tip: 'Klare, freundliche Grenzen, Sicherheit beim Erkunden.' },
      { a: '19–24 Monate', lo: 18.5, hi: 30, txt: 'Beginn der Autonomiephase („Trotz“), Parallelspiel neben anderen Kindern, bemerkt Gefühle anderer.', tip: 'Gefühle benennen, Wahlmöglichkeiten geben, ruhig bleiben.' },
    ],
    watch: 'Besprechen, wenn mit 3 Monaten kein Lächeln, mit 6 Monaten kein Interesse an Gesichtern/Zuwendung, mit 9–12 Monaten kein Reagieren auf Namen, Zeigen oder Winken, oder wenn Fähigkeiten verloren gehen.' },
  { k: 'denken', e: '🧠', t: 'Denken & Lernen',
    intro: 'Babys lernen wie kleine Forscher: durch Ausprobieren, Wiederholen, Nachahmen.',
    rows: [
      { a: '0–2 Monate', lo: 0, hi: 2.5, txt: 'Lernt über die Sinne: erkennt Stimme, Geruch, Gesicht; gewöhnt sich an Bekanntes.', tip: 'Wiederholung und Ruhe: gleiche Lieder, gleicher Ablauf.' },
      { a: '3–4 Monate', lo: 2.5, hi: 4.5, txt: 'Ursache-Wirkung beginnt (schlägt, es raschelt), betrachtet die eigenen Hände, erinnert sich an bekannte Dinge.', tip: 'Rasselnde, quietschende, knisternde Spielzeuge.' },
      { a: '5–7 Monate', lo: 4.5, hi: 7.5, txt: 'Erkundet alles mit Mund und Händen, reicht Dinge weiter, erkennt Bekanntes wieder.', tip: 'Sichere Gegenstände unterschiedlicher Form, Material, Gewicht.' },
      { a: '8–10 Monate', lo: 7.5, hi: 10.5, txt: 'Objektpermanenz: sucht Verstecktes (ca. ab 8–10 Monaten), erforscht Ursache-Wirkung gezielt, ahmt nach.', tip: 'Guck-guck, Tuch-Spiele, Dinge in Behälter legen.' },
      { a: '11–15 Monate', lo: 10.5, hi: 15.5, txt: 'Experimentiert (fallen lassen, ausschütten), benutzt Dinge funktional (Telefon, Löffel), zeigt auf Wünsche.', tip: 'Einfache Steck- und Stapelspiele, Alltag mitmachen lassen.' },
      { a: '16–24 Monate', lo: 15.5, hi: 30, txt: 'Symbolspiel („so tun als ob“), einfache Puzzle, Zuordnen, mehr Gedächtnis und Planen.', tip: 'Rollenspiele, Formen sortieren, Bilderbücher, Alltagsgespräche.' },
    ],
    watch: 'Besprechen, wenn das Kind mit 9–12 Monaten keine Dinge sucht, die man versteckt, mit 18 Monaten Handlungen/Wörter nicht nachahmt, oder wenn sich Fähigkeiten zurückentwickeln.' },
  { k: 'reflexe', e: '🔄', t: 'Reflexe',
    intro: 'Neugeborenen-Reflexe schützen das Baby und verschwinden mit der Hirnreifung wieder. Das Verschwinden ist ein Entwicklungszeichen.',
    rows: [
      { a: 'Saug- & Suchreflex', lo: 0, hi: 4.5, txt: 'Berührt man die Wange, dreht sich der Kopf und der Mund sucht. Bis ca. 3–4 Monate, danach willkürlich.', tip: 'Beim Füttern nutzen.' },
      { a: 'Moro-Reflex', lo: 0, hi: 6, txt: 'Bei Erschütterung oder Lagewechsel breitet das Baby Arme und Beine aus und zieht sie zusammen. Wird nach 2–3 Monaten schwächer, verschwindet bis ca. 4–6 Monate.', tip: 'Fest wickeln, Nähe, sanfte Lagewechsel.' },
      { a: 'Greifreflex (Hand)', lo: 0, hi: 6, txt: 'Faust schließt sich bei Berührung der Handfläche. Verschwindet bis ca. 5–6 Monate.', tip: 'Finger anbieten, Hände öffnen lassen.' },
      { a: 'Schreitreflex', lo: 0, hi: 3, txt: 'Aufgestellt „läuft“ das Baby, bis ca. 2–3 Monate. Hat nichts mit späterem Laufen zu tun.', tip: 'Nicht trainieren.' },
      { a: 'Fechterreflex (ATNR)', lo: 0, hi: 6, txt: 'Dreht der Kopf zur Seite, streckt sich der Arm dieser Seite. Verschwindet bis ca. 4–6 Monate.', tip: 'Abwechselnd rechts und links ansprechen.' },
      { a: 'Fußgreifreflex', lo: 0, hi: 12, txt: 'Zehen krümmen sich bei Berührung der Fußsohle, verschwindet bis ca. 9–12 Monate.', tip: 'Barfußzeit.' },
      { a: 'Schutzreaktion (Fallschirm)', lo: 6, hi: 30, txt: 'Ab ca. 6–9 Monaten fängt sich das Baby mit den Händen ab – bleibt ein Leben lang.', tip: 'Sicherer, weicher Spielbereich.' },
    ],
    watch: 'Besprechen bei: Reflexen, die nach den genannten Zeiträumen deutlich bleiben, oder bei Fehlen, Asymmetrie (einseitig) oder sehr schwachen Reflexen im Neugeborenenalter. Die Vorsorgeuntersuchungen prüfen das routinemäßig.' },
];

/* ── WHO-Fenster für motorische Meilensteine (1.–99. Perzentile, Monate) ── */
// Quelle: WHO Multicentre Growth Reference Study (2006), Windows of achievement
const MOTOR = [
  { k: 'sit', n: 'Frei sitzen', lo: 3.8, med: 5.9, hi: 9.2, e: '🪑' },
  { k: 'stand_h', n: 'Mit Hilfe stehen', lo: 4.8, med: 7.6, hi: 11.4, e: '🧍' },
  { k: 'crawl', n: 'Krabbeln', lo: 5.2, med: 8.5, hi: 13.5, e: '🐾' },
  { k: 'walk_h', n: 'Mit Hilfe gehen', lo: 5.9, med: 9.2, hi: 13.7, e: '🚶' },
  { k: 'stand', n: 'Frei stehen', lo: 6.9, med: 11.0, hi: 16.9, e: '🧍' },
  { k: 'walk', n: 'Frei gehen', lo: 8.2, med: 12.1, hi: 17.6, e: '🏃' },
];
const progMo = key => { const d = S.prog && S.prog[key], b = S.settings.birth; return d && b ? (fromKey(d) - fromKey(b)) / DAY / 30.4375 : null; };
function motorChart() {
  const W = 350, rowH = 38, ml = 106, mr = 12, mt = 12, mb = 28, H = mt + MOTOR.length * rowH + mb, w = W - ml - mr, x1 = 19;
  const X = m => ml + m / x1 * w, a = ageMonths();
  let g = '';
  for (let m = 0; m <= 18; m += 3) g += `<line class="gl v" x1="${X(m)}" x2="${X(m)}" y1="${mt}" y2="${H - mb}"/><text class="ax" x="${X(m)}" y="${H - mb + 15}" text-anchor="middle">${m}</text>`;
  const bars = MOTOR.map((r, i) => {
    const y = mt + i * rowH + 7, mo = progMo('mot-' + r.k);
    const out = mo != null && (mo < r.lo || mo > r.hi);
    return `<text class="ax mlbl" x="${ml - 8}" y="${y + 13}" text-anchor="end">${esc(r.n)}</text>
      <rect class="mwin" x="${X(r.lo)}" y="${y}" width="${X(r.hi) - X(r.lo)}" height="18" rx="9"/>
      <line class="mmed" x1="${X(r.med)}" x2="${X(r.med)}" y1="${y - 2}" y2="${y + 20}"/>
      ${mo != null ? `<circle class="mdone ${out ? 'out' : ''}" cx="${X(Math.max(0, Math.min(x1, mo)))}" cy="${y + 9}" r="7"/><text class="mtick" x="${X(Math.max(0, Math.min(x1, mo)))}" y="${y + 13}" text-anchor="middle">✓</text>` : ''}`;
  }).join('');
  const now = a != null && a <= x1 ? `<line class="mnow" x1="${X(a)}" x2="${X(a)}" y1="${mt - 4}" y2="${H - mb}"/><text class="ax mnowl" x="${X(a)}" y="${H - mb + 26}" text-anchor="middle">heute</text>` : '';
  return `<svg class="curve motor" viewBox="0 0 ${W} ${H}" role="img" aria-label="Motorische Meilensteine: WHO-Normbereiche">${g}${bars}${now}<text class="ax" x="${W - mr}" y="${H - 3}" text-anchor="end">Alter in Monaten</text></svg>`;
}
function motorHTML() {
  const a = ageMonths();
  return `<div class="card" style="padding:14px 12px">
    <div class="kb-h" style="padding:0 4px">📈 Wann lernen Kinder was? (WHO-Normbereich)</div>
    <p class="small muted" style="margin:0 4px 8px">Der Balken zeigt, in welchem Alter 98 von 100 gesunden Kindern den Schritt schaffen; der Strich ist der Median. <b>Alles im Balken ist normal</b> – auch am Rand.</p>
    ${motorChart()}
    <div class="curve-leg"><span><i class="l3m"></i>Normbereich (1.–99. Perzentile)</span><span><i class="lmed"></i>Median</span><span><i class="ldot"></i>erreicht</span>${a != null ? '<span><i class="lnow"></i>heute</span>' : ''}</div>
    <div class="kb-lbl" style="margin:12px 4px 4px">Wann hat dein Baby es geschafft?</div>
    ${MOTOR.map(r => { const d = S.prog && S.prog['mot-' + r.k], mo = progMo('mot-' + r.k), st = mo == null ? null : mo < r.lo ? 'früher als üblich' : mo > r.hi ? 'später als üblich' : 'im Normbereich'; return `<label class="motrow"><span class="mn">${esc(r.n)}<small>Normbereich ${num(r.lo)}–${num(r.hi)} Mon., Median ${num(r.med)}</small></span><span class="md"><input type="date" data-change="prog" data-k="mot-${r.k}" value="${d || ''}" aria-label="${esc(r.n)} erreicht am">${mo != null ? `<small class="${st === 'im Normbereich' ? 'okc' : 'chkc'}">mit ${ageStr(mo)} · ${st}</small>` : ''}</span></label>`; }).join('')}
    <p class="small muted" style="margin:10px 4px 0">Das Drehen (Rücken↔Bauch) war nicht Teil der WHO-Studie; üblich ist es zwischen 4 und 7 Monaten. Manche Kinder lassen das Krabbeln aus (robben, rutschen) und laufen trotzdem normal. Mit 18 Monaten ohne freies Gehen: ärztlich abklären. Quelle: WHO Multicentre Growth Reference Study, Acta Paediatr Suppl 2006.</p>
  </div>`;
}

/* ── Zeitleisten je Bereich ── */
function areaHTML() {
  const k = ui.area || 'motorik', A = AREAS.find(x => x.k === k) || AREAS[0], a = ageMonths();
  return `<div id="areaWrap">
    <div class="chiprow wrap areachips">${AREAS.map(x => `<button type="button" class="chip ${x.k === A.k ? 'on' : ''}" data-act="areaSet" data-k="${x.k}"><span>${x.e}</span> ${esc(x.t)}</button>`).join('')}</div>
    <div class="card" style="padding:14px 16px;margin-top:10px">
      <div class="kb-h">${A.e} ${esc(A.t)} – Verlauf</div>
      <p class="kb-intro">${esc(A.intro)}</p>
      <div class="tl">${A.rows.map(r => { const cur = a != null && a >= r.lo && a < r.hi; return `<div class="tlr ${cur ? 'cur' : ''}"><div class="tla"><b>${esc(r.a)}</b>${cur ? '<small>jetzt</small>' : ''}</div><div class="tlt"><p>${esc(r.txt)}</p>${r.tip ? `<p class="tip">💡 ${esc(r.tip)}</p>` : ''}</div></div>`; }).join('')}</div>
      <div class="kb-card warn" style="margin:12px 0 0;box-shadow:none;background:var(--card2);padding:12px 14px"><div class="kb-h" style="font-size:14px">⚠️ Wann abklären?</div><p style="margin:0;font-size:14px;line-height:1.5">${esc(A.watch)}</p></div>
    </div>
  </div>`;
}

/* ── Vorsorge & Impfungen (Abhaken mit Datum) ── */
const VORSORGE = [
  { k: 'U1', t: 'U1 – Geburt', w: 'direkt nach der Geburt', lo: 0, hi: 0.1 },
  { k: 'U2', t: 'U2', w: '3.–10. Lebenstag', lo: 0.1, hi: 0.4 },
  { k: 'U3', t: 'U3', w: '4.–5. Lebenswoche', lo: 0.9, hi: 1.4 },
  { k: 'U4', t: 'U4', w: '3.–4. Monat', lo: 3, hi: 4.4 },
  { k: 'U5', t: 'U5', w: '6.–7. Monat', lo: 6, hi: 7.4 },
  { k: 'U6', t: 'U6', w: '10.–12. Monat', lo: 10, hi: 12.4 },
  { k: 'U7', t: 'U7', w: '21.–24. Monat', lo: 21, hi: 24.4 },
];
const IMPF = [
  { k: 'rota', t: 'Rotavirus (2–3 Gaben)', w: 'ab 6 Wochen', lo: 1.4, hi: 6 },
  { k: 'six1', t: '6-fach · 1. Dosis', w: '2 Monate', lo: 2, hi: 3 },
  { k: 'pn1', t: 'Pneumokokken · 1.', w: '2 Monate', lo: 2, hi: 3 },
  { k: 'mb1', t: 'Meningokokken B · 1.', w: '2 Monate', lo: 2, hi: 3 },
  { k: 'six2', t: '6-fach · 2. Dosis', w: '4 Monate', lo: 4, hi: 5 },
  { k: 'pn2', t: 'Pneumokokken · 2.', w: '4 Monate', lo: 4, hi: 5 },
  { k: 'mb2', t: 'Meningokokken B · 2.', w: '4 Monate', lo: 4, hi: 5 },
  { k: 'six3', t: '6-fach · 3. Dosis', w: '11 Monate', lo: 11, hi: 14 },
  { k: 'pn3', t: 'Pneumokokken · 3.', w: '11 Monate', lo: 11, hi: 14 },
  { k: 'mmr1', t: 'Masern-Mumps-Röteln · 1.', w: 'ab 11 Monate', lo: 11, hi: 15 },
  { k: 'var1', t: 'Windpocken · 1.', w: 'ab 11 Monate', lo: 11, hi: 15 },
  { k: 'mb3', t: 'Meningokokken B · 3.', w: '12 Monate', lo: 12, hi: 15 },
  { k: 'menc', t: 'Meningokokken C', w: 'ab 12 Monate', lo: 12, hi: 18 },
  { k: 'mmr2', t: 'Masern-Mumps-Röteln · 2.', w: '15.–23. Monat', lo: 15, hi: 23 },
  { k: 'var2', t: 'Windpocken · 2.', w: '15.–23. Monat', lo: 15, hi: 23 },
];
function progRow(r, pre) {
  const d = S.prog && S.prog[pre + r.k], a = ageMonths();
  const due = !d && a != null && a >= r.lo && a <= r.hi, late = !d && a != null && a > r.hi + 0.5;
  return `<label class="vrow ${d ? 'done' : due ? 'due' : ''}"><span class="vn">${d ? '✓ ' : ''}${esc(r.t)}<small>${esc(r.w)}${due ? ' · <b class="duec">jetzt fällig</b>' : late ? ' · noch offen? (Impfpass prüfen)' : ''}</small></span><input type="date" data-change="prog" data-k="${pre}${r.k}" value="${d || ''}" aria-label="${esc(r.t)} am"></label>`;
}
function vorsorgeHTML() {
  return `<div class="card" style="padding:6px 16px 12px"><div class="kb-lbl">U-Untersuchungen (gelbes Heft)</div>${VORSORGE.map(r => progRow(r, 'u-')).join('')}
    <div class="kb-lbl" style="margin-top:14px">Impfungen (STIKO-Standard)</div>${IMPF.map(r => progRow(r, 'i-')).join('')}
    <p class="small muted" style="margin:10px 0 0">Datum eintragen, wenn der Termin stattgefunden hat. Die Zeitfenster sind Richtwerte – verbindlich sind Impfpass und Kinderarzt/-ärztin; Empfehlungen (STIKO/RKI) werden aktualisiert.</p></div>`;
}
