'use strict';
/* ───────── Wissen: Entwicklung, Themen, Quellen ─────────
   Inhalte sind Orientierung, kein Ersatz für ärztliche Beratung. Grundlage: CDC „Learn the Signs. Act Early.“ (Meilensteine 2022),
   WHO, AAP, DGKJ, BZgA, Netzwerk Gesund ins Leben, STIKO/RKI, BfR (siehe Quellen am Ende). */

// Meilensteine: bis zum Ende des jeweiligen Monats erreichen laut CDC (2022) mindestens 75 % der Kinder diese Schritte.
const CHECKPOINTS = [
  { m: 2, mil: {
      '❤️ Sozial & Gefühle': ['Beruhigt sich kurz, wenn du mit ihm sprichst oder es hochnimmst', 'Schaut dir ins Gesicht', 'Wirkt ruhig oder aufmerksam, wenn du dich näherst', 'Lächelt dich an (soziales Lächeln)'],
      '🗣️ Sprache': ['Macht andere Laute als Weinen (Gurren, „Aah“)', 'Reagiert auf laute Geräusche'],
      '🧠 Denken & Lernen': ['Beobachtet dich beim Bewegen', 'Schaut einen Gegenstand kurz an'],
      '🤸 Bewegung': ['Hält den Kopf in Bauchlage kurz hoch', 'Bewegt beide Arme und Beine', 'Öffnet die Hände kurz'] },
    foerd: ['Viel Haut- und Blickkontakt, in ca. 20–30 cm Abstand (so weit sieht es scharf)', 'Täglich mehrmals kurze Bauchlage im Wachzustand, immer unter Aufsicht', 'Vorsingen, ruhig sprechen, Laute des Babys „beantworten“', 'Kontrastreiche Muster oder dein Gesicht langsam hin und her bewegen'],
    arzt: ['Schaut nicht in Gesichter, folgt nichts mit den Augen', 'Reagiert gar nicht auf laute Geräusche', 'Bewegt Arme/Beine kaum oder nur eine Körperseite auffällig anders'] },
  { m: 4, mil: {
      '❤️ Sozial & Gefühle': ['Lächelt von sich aus, um deine Aufmerksamkeit zu bekommen', 'Kichert oder lacht', 'Schaut zu dir, wenn du etwas tust'],
      '🗣️ Sprache': ['Macht „Gespräche“: Laute abwechselnd mit dir', 'Dreht den Kopf zu Stimmen'],
      '🧠 Denken & Lernen': ['Schaut seine Hände interessiert an', 'Zeigt Hunger- und Sättigungszeichen (z. B. Kopf wegdrehen)'],
      '🤸 Bewegung': ['Hält den Kopf ohne Stütze stabil', 'Hält ein Spielzeug, wenn man es in die Hand legt', 'Schlägt mit dem Arm nach Spielzeug', 'Bringt Hände zum Mund', 'Stützt sich in Bauchlage auf Ellbogen/Unterarme'] },
    foerd: ['Bauchlage verlängern (insgesamt ca. 30 min pro Tag, auf mehrere Mahlzeiten verteilt, wach & beaufsichtigt)', 'Greifbare Dinge anbieten: Rassel, Greifling, weiche Tücher', 'Spiegel auf Bodenhöhe, „Gespräche“ mit Lauten und Mimik', 'Spielzeug seitlich/oben zeigen, damit es Kopf und Augen bewegt'],
    arzt: ['Hält den Kopf nicht stabil', 'Lächelt Menschen nicht an', 'Schaut Dingen nicht nach, Augen weichen dauerhaft stark ab', 'Bringt nichts zum Mund'] },
  { m: 6, mil: {
      '❤️ Sozial & Gefühle': ['Kennt vertraute Gesichter, erkennt Fremde', 'Betrachtet sich gern im Spiegel', 'Lacht'],
      '🗣️ Sprache': ['Wechselt sich mit dir bei Lauten ab', 'Macht „Proster“ (Lippenblubbern)', 'Quietscht'],
      '🧠 Denken & Lernen': ['Steckt Dinge zum Erkunden in den Mund', 'Greift nach Spielzeug', 'Zeigt mit geschlossenen Lippen, dass es keinen Brei/Nahrung mehr möchte'],
      '🤸 Bewegung': ['Dreht sich von Bauch auf Rücken', 'Stützt sich mit gestreckten Armen in Bauchlage', 'Sitzt mit Abstützen auf den Händen'] },
    foerd: ['Gemeinsames Spielen auf dem Boden, viel Platz zum Drehen', 'Verschiedene Texturen und sichere Dinge zum Greifen und Erkunden (Mund ist Forscher-Werkzeug!)', 'Laute nachahmen, benennen was ihr tut („Jetzt ziehen wir die Socke an“)', 'Gemeinsam Bilderbücher mit großen, einfachen Bildern anschauen', 'Bei Beikoststart: ab ca. 5.–7. Monat, wenn Beikostreife-Zeichen da sind'],
    arzt: ['Greift nicht nach Dingen in Reichweite', 'Zeigt keine Zuneigung zu Bezugspersonen', 'Reagiert nicht auf Geräusche um sich herum', 'Sehr steife oder sehr schlaffe Muskulatur', 'Dreht sich nie oder wirkt sehr einseitig'] },
  { m: 9, mil: {
      '❤️ Sozial & Gefühle': ['Fremdeln: schüchtern oder anhänglich bei Fremden', 'Zeigt verschiedene Gesichtsausdrücke (froh, traurig, wütend, überrascht)', 'Reagiert, wenn du weggehst (schaut, greift, weint)', 'Lächelt oder lacht beim Guck-guck-Spiel'],
      '🗣️ Sprache': ['Schaut, wenn du den Namen rufst', 'Silbenketten wie „mamama“, „bababa“', 'Hebt die Arme, um hochgenommen zu werden'],
      '🧠 Denken & Lernen': ['Sucht Dinge, die aus dem Blickfeld gefallen sind (Objektpermanenz)', 'Schlägt zwei Dinge aneinander'],
      '🤸 Bewegung': ['Kommt selbst in die Sitzposition', 'Sitzt frei ohne Stütze', 'Reicht Dinge von einer Hand in die andere', 'Rakelt mit den Fingern Essen zu sich'] },
    foerd: ['Guck-guck, Verstecken von Spielzeug unter einem Tuch', 'Gefahrlosen Raum zum Krabbeln und Entdecken schaffen', 'Fingerfood und Becher zum Üben anbieten', 'Namen und Dinge benennen, Silben nachsprechen, Fingerspiele', 'Beim Fremdeln: Nähe geben – das ist ein gutes Entwicklungszeichen'],
    arzt: ['Stützt sich nicht auf die Beine, wenn man es aufstellt', 'Sitzt nicht, auch nicht mit Hilfe', 'Macht keine Silbenlaute (z. B. „mama“, „baba“)', 'Spielt nicht mit anderen / zeigt keine Freude an Interaktion', 'Reagiert nicht auf den eigenen Namen', 'Schaut nicht dorthin, wo du hinzeigst'] },
  { m: 12, mil: {
      '❤️ Sozial & Gefühle': ['Spielt Spiele mit dir (Hoppe-Reiter, Pat-a-Cake)'],
      '🗣️ Sprache': ['Winkt zum Abschied', 'Sagt „Mama“ oder „Papa“ oder einen besonderen Namen', 'Versteht „Nein“ (hält kurz inne oder stoppt, wenn du es sagst)'],
      '🧠 Denken & Lernen': ['Legt etwas in ein Gefäß (z. B. Klötzchen in einen Becher)', 'Sucht Dinge, die du sichtbar versteckst'],
      '🤸 Bewegung': ['Zieht sich zum Stehen hoch', 'Geht an Möbeln entlang (Seitwärtsgang)', 'Trinkt aus einem Becher ohne Deckel, wenn du ihn hältst', 'Nimmt kleine Dinge zwischen Daumen und Zeigefinger (Pinzettengriff)'] },
    foerd: ['Sicheren Raum zum Hochziehen und Entlanghangeln (stabile Möbel)', 'Barfuß oder mit Stoppersocken laufen üben lassen, keine Lauflernhilfe', 'Einfache Reime, Lieder, Bücher; Gegenstände benennen', 'Bauklötze, Stapeln, Rein-Raus-Spiele, Stapelbecher', 'Eigenes Essen mit Fingern, offener Becher'],
    arzt: ['Zieht sich nicht hoch, kriecht/krabbelt nicht, stützt nicht auf den Beinen', 'Sucht Dinge nicht, die man vor ihren Augen versteckt', 'Winkt nicht, zeigt/deutet nicht', 'Verlust bereits erworbener Fähigkeiten'] },
  { m: 15, mil: {
      '❤️ Sozial & Gefühle': ['Ahmt andere Kinder nach', 'Zeigt dir etwas, das es mag', 'Klatscht, wenn es sich freut', 'Umarmt Puppe oder Kuscheltier', 'Zeigt Zuneigung zu Vertrauten'],
      '🗣️ Sprache': ['Versucht ein bis zwei Wörter außer „Mama/Papa“ zu sagen', 'Schaut auf bekannte Dinge, wenn du sie nennst', 'Folgt einfachen Aufforderungen mit Geste und Wort', 'Zeigt, um etwas zu bekommen oder Hilfe zu holen'],
      '🧠 Denken & Lernen': ['Probiert Dinge aus (Löffel, Telefon …) richtig zu benutzen', 'Stapelt mindestens zwei kleine Gegenstände'],
      '🤸 Bewegung': ['Macht ein paar Schritte alleine', 'Isst Fingerfood selbst'] },
    foerd: ['Alltag begleiten sprechen, Dinge benennen, Bilderbuch gemeinsam anschauen und zeigen lassen', 'Spielen „Wo ist …?“, zeigen und benennen', 'Bewegung: Drücken/Schieben von stabilen Spielzeugen, Treppen mit Aufsicht üben', 'Selbst essen lassen – Kleckern gehört dazu'],
    arzt: ['Zeigt nichts von sich aus (z. B. mit dem Finger)', 'Geht nicht, auch nicht entlang von Möbeln', 'Lernt keine neuen Fähigkeiten, verliert Fähigkeiten'] },
  { m: 18, mil: {
      '❤️ Sozial & Gefühle': ['Entfernt sich, schaut aber, ob du nahe bist', 'Zeigt dir interessante Dinge', 'Streckt Hände zum Waschen aus', 'Hilft beim Anziehen'],
      '🗣️ Sprache': ['Versucht drei oder mehr Wörter außer „Mama/Papa“', 'Folgt einfachen Aufforderungen ohne Geste („Gib mir den Ball“)'],
      '🧠 Denken & Lernen': ['Kopiert Alltagshandlungen (z. B. Telefon, Besen)', 'Kritzelt', 'Blättert Bilderbuchseiten um'],
      '🤸 Bewegung': ['Geht frei', 'Trinkt aus offenem Becher (kann kleckern)', 'Isst selbst mit den Fingern, versucht den Löffel', 'Klettert auf und von der Couch'] },
    foerd: ['Vorlesen jeden Tag, über Bilder sprechen', 'Rollenspiele: Puppe füttern, Telefonieren, Kochen', 'Dicke Stifte, Bausteine, Sandspiel', 'Wörter wiederholen und erweitern (Kind: „Ball“ → du: „Ja, der rote Ball“)', 'Bildschirmzeit weitgehend vermeiden (AAP: bis 18 Monate nur Videochat)'],
    arzt: ['Zeigt nicht auf Dinge, um sie dir zu zeigen', 'Geht nicht', 'Ahmt Handlungen nicht nach', 'Sagt keine Wörter außer „Mama/Papa“', 'Verlust von Sprache oder Fähigkeiten'] },
  { m: 24, mil: {
      '❤️ Sozial & Gefühle': ['Bemerkt, wenn andere traurig oder verletzt sind', 'Schaut in dein Gesicht, um zu sehen, wie es auf Neues reagieren soll'],
      '🗣️ Sprache': ['Zeigt auf Dinge im Buch, wenn du fragst', 'Sagt mindestens zwei Wörter zusammen („mehr Milch“)', 'Zeigt auf mindestens zwei Körperteile', 'Nutzt mehr Gesten als Winken und Zeigen'],
      '🧠 Denken & Lernen': ['Hält etwas mit einer Hand und benutzt die andere (z. B. Deckel abnehmen)', 'Probiert Knöpfe, Hebel, Drehknöpfe aus'],
      '🤸 Bewegung': ['Kickt einen Ball', 'Rennt', 'Geht mit/ohne Hilfe ein paar Treppenstufen hinauf', 'Isst mit Löffel'] },
    foerd: ['Viel Sprechen, Vorlesen, Singen; Zwei-Wort-Sätze erweitern', 'Draußen toben: Rennen, Klettern, Ball, Schaukel (mit Aufsicht)', 'Einfache Puzzles, Bausteine, Malen, Rollenspiel', 'Gefühle benennen („Du bist traurig“) und Trost anbieten', 'Feste Routinen geben Sicherheit; Autonomiephase mit klaren, liebevollen Grenzen begleiten'],
    arzt: ['Sagt keine Zwei-Wort-Kombinationen', 'Zeigt nicht auf Dinge, ahmt Handlungen/Wörter nicht nach', 'Folgt einfachen Anweisungen nicht', 'Kann nicht stabil gehen', 'Verlust von Fähigkeiten'] },
];

const KB = [
  { id: 'schlaf', e: '😴', t: 'Schlafen & sicherer Schlaf',
    intro: 'Plötzlicher Kindstod (SIDS) ist selten, aber die Schlafumgebung lässt sich einfach sicher gestalten.',
    dos: ['Rückenlage zum Schlafen – jedes Mal, auch bei Mittagsschlaf', 'Feste, flache Matratze, Bett mit Gitterabstand 4,5–6,5 cm', 'Schlafsack statt Decke, Kopf bleibt frei', 'Schlafen im Elternzimmer, im eigenen Bett (mindestens die ersten 6 Monate)', 'Raumtemperatur ca. 16–18 °C, Baby nicht überwärmen (Nacken fühlen)', 'Rauchfreies Zuhause und rauchfreie Schwangerschaft', 'Schnuller beim Einschlafen darf angeboten werden (Stillen nach etabliertem Stillen)', 'Stillen senkt das SIDS-Risiko'],
    donts: ['Keine Kissen, Nestchen, Felle, Kuscheltiere, Lagerungskissen im Bett', 'Nicht auf Sofa oder Sessel gemeinsam einschlafen', 'Kein Bauch- oder Seitenschlaf', 'Kein Schlafen in Autositz, Tragetuch oder Wippe ohne Aufsicht', 'Kein gemeinsames Bett bei Rauchen, Alkohol/Medikamenten, Frühgeburt oder Baby unter 4 Monaten'],
    tips: ['Neugeborene schlafen ca. 14–17 Stunden in kurzen Phasen – ein fester Tag-Nacht-Rhythmus entsteht erst ab ca. 3–4 Monaten', 'Feste, ruhige Einschlafrituale (Licht dimmen, Lied, gleiche Reihenfolge) helfen ab ca. 3 Monaten', 'Müdigkeitszeichen früh erkennen: Augen reiben, Blick abwenden, quengeln, gähnen'],
    src: 'AAP 2022, BZgA/DGKJ „Sicherer Babyschlaf“' },
  { id: 'ernaehrung', e: '🍼', t: 'Milch, Vitamin D & Beikost',
    intro: 'In den ersten 4–6 Monaten reicht Muttermilch oder Pre-Nahrung. Das Baby zeigt durch Hunger- und Sättigungszeichen, wie viel es braucht.',
    dos: ['Nach Bedarf füttern (Hunger-Zeichen: Suchen, Schmatzen, Hände zum Mund); Sättigung: Kopf wegdrehen, Mund schließen', 'Pulver nach Packungsangabe dosieren (Löffel gestrichen, Wasser vorher einfüllen)', 'Für Pulvernahrung Wasser frisch abkochen und auf ca. 70 °C abkühlen lassen (tötet Keime wie Cronobacter), danach schnell abkühlen auf Trinktemperatur', 'Temperatur am Handgelenk testen (lauwarm ≈ 37 °C)', 'Zubereitete Flasche innerhalb von ca. 1 Stunde füttern, Reste wegschütten', 'Vitamin D: 400–500 IE täglich im ersten Lebensjahr (nach Absprache mit Kinderärztin/Kinderarzt, danach v. a. im Winter weiter)', 'Beikost zwischen Beginn des 5. und Ende des 7. Monats starten, wenn das Baby sitzen kann, Interesse zeigt und der Zungenstoßreflex nachlässt', 'Eisenreiche Kost (Fleisch, Hülsenfrüchte, Vollkorn) in der Beikost', 'Häufige Allergene (Ei, Erdnuss, Fisch, Weizen) nicht vermeiden, in der Beikost einführen – nicht verzögern'],
    donts: ['Keine Mikrowelle für Milch (Hot Spots)', 'Kein Honig im ersten Lebensjahr (Botulismus)', 'Keine Kuhmilch als Hauptgetränk vor dem 1. Geburtstag (kleine Mengen im Brei sind okay)', 'Kein Salz, kein Zucker, keine gesüßten Getränke/Tees', 'Nie mit der Flasche im Bett allein lassen (Verschlucken, Karies)', 'Keine ganzen Nüsse, ganze Weintrauben, Popcorn, harte Rohkost (Erstickungsgefahr)', 'Keine selbst verdünnte oder „gestreckte“ Nahrung'],
    tips: ['Richtwert Trinkmenge: grob bis ca. 150 ml pro kg Körpergewicht und Tag – individuell sehr unterschiedlich; Gewichtszunahme und Windeln sind das bessere Maß', 'Als Zeichen für ausreichend Milch gelten ab Tag 5 mindestens ca. 5–6 nasse Windeln pro Tag', 'Brei-Reihenfolge üblich: Gemüse-Kartoffel-Fleisch → Milch-Getreide → Getreide-Obst', 'Zahnpflege ab dem ersten Zahn: 2× täglich mit reiskorngroßer fluoridhaltiger Zahnpasta (1000 ppm)'],
    src: 'Nationale Stillkommission, Netzwerk Gesund ins Leben, BfR, DGKJ, S3-Leitlinie Allergieprävention' },
  { id: 'baden', e: '🛁', t: 'Baden, Wickeln & Pflege',
    intro: 'Neugeborene brauchen wenig Pflege – oft genügt Waschen mit klarem Wasser. Baden ist ein schönes Ritual, aber kein Muss.',
    dos: ['Wassertemperatur 36–37 °C, mit Badethermometer und Ellbogen prüfen', 'Badezeit kurz halten (ca. 5–10 Minuten), danach zügig abtrocknen und anziehen', '1–2× pro Woche Baden genügt, Gesicht und Windelbereich täglich waschen', 'Alles vorher bereitlegen (Handtuch, Windel, Kleidung)', 'Nabel trocken halten, abtrocknen; nach Abfall des Nabelschnurrests weiter sauber halten', 'Windelbereich mit Wasser oder milder Pflege reinigen, zwischendurch Luft an den Po lassen', 'Wickeln: eine Hand immer am Baby'],
    donts: ['Baby nie, auch nicht für Sekunden, im Wasser oder auf dem Wickeltisch allein lassen', 'Kein Wasser nachlaufen lassen, während das Baby im Bad ist', 'Keine parfümierten Schaumbäder/Seifen, nicht täglich Seife', 'Keine Öle/Cremes als Routine bei gesunder Haut', 'Nicht zu heiß baden (Verbrühungen)'],
    tips: ['Gesunde Neugeborenenhaut braucht meist nur klares Wasser und wenig Pflege (Hautbarriere noch im Aufbau)', 'Wunder Po: häufiger wickeln, Luft, Zinkpaste; bei Pilz/Bläschen/starker Rötung Kinderarzt fragen', 'Windelinhalt beobachten: gelb/grün/senfig ist normal; weißlicher/entfärbter oder blutiger Stuhl → ärztlich abklären'],
    src: 'BZgA, DGKJ, Hebammenverband' },
  { id: 'schreien', e: '😭', t: 'Schreien & Beruhigen',
    intro: 'Schreien ist Kommunikation. Es nimmt typischerweise bis ca. zur 6. Lebenswoche zu und danach bis zum 3.–4. Monat deutlich ab.',
    dos: ['Zuerst Bedürfnisse prüfen: Hunger, Windel, Bäuerchen, Müdigkeit, Wärme/Kälte, Reizüberflutung', 'Körperkontakt: Tragen, Känguru-Methode, Tragetuch', 'Rhythmische Bewegung, gleichmäßiges Rauschen/Summen, Ruhe und gedämpftes Licht', 'Wenn du überfordert bist: Baby sicher hinlegen (z. B. Bett), kurz durchatmen, Hilfe holen', 'Hilfe: Elterntelefon der Nummer gegen Kummer 0800 111 0550 (kostenlos), Schreiambulanzen, Hebamme, Kinderarzt'],
    donts: ['Niemals schütteln – Schütteltrauma kann schwere, lebenslange Schäden verursachen', 'Nicht aus Wut handeln – lieber den Raum verlassen und Hilfe holen', 'Keine Sorge vor „Verwöhnen“: auf Bedürfnisse zu reagieren schadet nicht, es gibt Sicherheit'],
    tips: ['Dreierregel für „Schreibaby“: >3 Stunden/Tag, >3 Tage/Woche, >3 Wochen – dann ärztlich abklären und Unterstützung suchen', 'Plötzlich anderes Schreien (schrill, anhaltend) mit Fieber, Erbrechen oder Trinkverweigerung → ärztlich abklären'],
    src: 'DGKJ, BZgA, Schreiambulanzen, Nummer gegen Kummer' },
  { id: 'sicher', e: '🛡️', t: 'Sicherheit im Alltag',
    intro: 'Die meisten Unfälle passieren zu Hause und sind vermeidbar. Mit Beweglichkeit (Drehen, Krabbeln) steigt das Risiko schlagartig.',
    dos: ['Autositz (ECE R129/i-Size) von Anfang an, rückwärtsgerichtet so lange wie möglich; Beifahrer-Airbag deaktivieren', 'Babys nie auf erhöhten Flächen unbeaufsichtigt (Sofa, Wickeltisch, Bett)', 'Heißgetränke weit weg und nie über dem Baby', 'Steckdosen, Treppen, Fenster sichern, Kleinteile (< 3,5 cm) außer Reichweite', 'Rauchmelder, Medikamente und Reiniger wegschließen', 'Sonne: Babys im ersten Jahr nicht in die direkte Sonne; Schatten, Kleidung, Sonnenhut'],
    donts: ['Keine Lauflernhilfen („Gehfrei“) – hohes Verletzungsrisiko', 'Nicht im Auto mit Winterjacke anschnallen', 'Keine Ketten/Kordeln/Schnullerketten im Bett', 'Autositz/Wippe nicht als dauerhaften Schlafplatz', 'Nie allein im Auto lassen'],
    tips: ['Notruf 112; Giftnotruf der Region (z. B. Giftinformationszentrum) bereithalten', 'Erste-Hilfe-Kurs am Kind (z. B. DRK, Malteser) lohnt sich'],
    src: 'BZgA, DGKJ, ADAC, Bundesarbeitsgemeinschaft „Mehr Sicherheit für Kinder“' },
  { id: 'gesund', e: '🩺', t: 'Fieber, Warnzeichen & Notfall',
    intro: 'Bei Babys gilt: lieber einmal zu früh fragen als zu spät.',
    dos: ['Fieber messen am besten rektal: ab 38,0 °C ist es Fieber', 'Unter 3 Monaten bei Fieber ab 38,0 °C sofort ärztlich abklären', 'Ausreichend trinken anbieten, leicht bekleiden, Raum nicht überheizen', 'Auf Gesamteindruck achten: trinkt es, ist es erweckbar, macht es nasse Windeln?'],
    donts: ['Kein Aspirin (ASS) bei Kindern', 'Keine Wadenwickel/kalten Bäder zwangsweise', 'Fieberzäpfchen nur nach ärztlicher Rücksprache und Dosierung nach Gewicht'],
    tips: ['Sofort Notruf 112 / Notaufnahme bei: Atemnot oder bläulicher Haut/Lippen, Krampfanfall, nicht erweckbar/schlaff, vorgewölbte Fontanelle, nicht wegdrückbarer Hautausschlag, grünes (galliges) Erbrechen, Blut im Stuhl, anhaltend schrilles Schreien, Trinkverweigerung mit wenig nassen Windeln', 'Das Fieberverhalten unter 3 Monaten ist besonders wichtig, weil das Immunsystem noch unreif ist', 'Ärztlichen Bereitschaftsdienst 116 117 nutzen, wenn die Praxis geschlossen ist'],
    src: 'DGKJ, AAP, Leitlinien „Fieber im Kindesalter“' },
  { id: 'vorsorge', e: '📅', t: 'Vorsorge & Impfungen',
    intro: 'Die U-Untersuchungen im gelben Heft prüfen Wachstum und Entwicklung. Impfungen folgen den STIKO-Empfehlungen.',
    dos: ['U1 Geburt · U2 3.–10. Lebenstag · U3 4.–5. Woche · U4 3.–4. Monat · U5 6.–7. Monat · U6 10.–12. Monat · U7 21.–24. Monat · U7a 34.–36. Monat', 'Impfkalender (Standard): Rotavirus ab 6 Wochen; 6-fach-Impfung (Tetanus, Diphtherie, Keuchhusten, Hib, Polio, Hepatitis B) mit 2, 4 und 11 Monaten; Pneumokokken 2, 4 und 11 Monate; Meningokokken B ab 2 Monaten (2, 4, 12 Mon.); Masern-Mumps-Röteln und Windpocken ab 11 Monaten; Meningokokken C ab 12 Monaten', 'RSV-Prophylaxe (Antikörper) in der ersten RSV-Saison mit Kinderarzt besprechen', 'Hör- und Hüftultraschall-Screening in den ersten Wochen wahrnehmen', 'Frühgeborene: eigenes Impfschema (2, 3, 4, 11) – mit Kinderarzt abstimmen'],
    donts: ['Empfohlene Vorsorgen nicht auslassen, auch wenn alles gut aussieht'],
    tips: ['Empfehlungen werden aktualisiert – aktuellen Stand auf rki.de/stiko oder bei Kinderärztin/Kinderarzt prüfen', 'Kleine Impfreaktionen (Rötung, leichtes Fieber, Quengeligkeit) sind häufig und klingen meist nach 1–2 Tagen ab'],
    src: 'STIKO/RKI, G-BA Kinder-Richtlinie' },
  { id: 'doswerden', e: '✅', t: 'Dos & Don’ts auf einen Blick',
    intro: 'Die wichtigsten Punkte zum schnellen Überfliegen.',
    dos: ['Baby auf den Rücken zum Schlafen legen', 'Wach und unter Aufsicht täglich Bauchlage üben', 'Viel sprechen, singen, vorlesen und Blickkontakt halten', 'Auf Hunger- und Sättigungszeichen achten', 'Vitamin D wie empfohlen geben', 'Vorsorgen und Impfungen wahrnehmen', 'Eigene Pausen und Hilfe annehmen – gut versorgte Eltern sind die beste Förderung'],
    donts: ['Nie schütteln', 'Kein Rauchen im Umfeld des Babys', 'Kein Honig im 1. Jahr', 'Kein Baby allein auf Wickeltisch oder im Bad', 'Keine Bildschirme als Beruhigung (WHO: unter 1 Jahr keine, danach höchstens 1 Std./Tag)', 'Keine Vergleiche mit anderen Kindern – jedes Kind hat ein eigenes Tempo'],
    tips: [], src: 'WHO 2019, AAP, DGKJ' },
];

const SOURCES = [
  'WHO Child Growth Standards (2006): Gewicht, Länge, Kopfumfang je Alter – who.int/tools/child-growth-standards',
  'WHO (2019): Guidelines on physical activity, sedentary behaviour and sleep for children under 5 years of age',
  'CDC: „Learn the Signs. Act Early.“ – überarbeitete Meilensteine 2022',
  'AAP (2022): Safe Sleep Recommendations; AAP-Empfehlungen zu Bildschirmzeit',
  'DGKJ / BZgA: Empfehlungen „Sicherer Babyschlaf“, Vitamin-D-Prophylaxe, Fluoridierung',
  'Netzwerk Gesund ins Leben / Nationale Stillkommission: Ernährung im 1. Lebensjahr, Beikost',
  'STIKO / Robert Koch-Institut: Impfempfehlungen; G-BA Kinder-Richtlinie (U-Untersuchungen)',
  'BfR: Zubereitung von Säuglingsnahrung (Hygiene); S3-Leitlinie Allergieprävention',
];

/* ── Wissen-Seite ── */
const ageMonths = () => { const b = S.settings.birth; return b ? (new Date() - fromKey(b)) / DAY / 30.4375 : null; };
// Vorgewählt: der nächste Meilenstein-Zeitpunkt (z. B. 3,5 Monate → „4 Monate“)
function curCp() {
  if (ui.cp) return ui.cp;
  const a = ageMonths(); if (a == null) return 2;
  const cp = CHECKPOINTS.find(c => a <= c.m + 0.5); return cp ? cp.m : 24;
}
function devHTML() {
  const sel = curCp(), cp = CHECKPOINTS.find(c => c.m === sel), a = ageMonths();
  return `<div id="devWrap">
    <div class="chiprow wrap devchips">${CHECKPOINTS.map(c => `<button type="button" class="chip ${c.m === sel ? 'on' : ''}" data-act="cpSet" data-m="${c.m}">${c.m} Mon.</button>`).join('')}</div>
    ${a != null ? `<p class="small muted" style="margin:8px 4px">Dein Baby ist ca. ${num(a)} Monate alt${S.settings.name ? ' (' + esc(S.settings.name) + ')' : ''}. Ausgewählt: Stand „${cp.m} Monate“.</p>` : `<p class="small muted" style="margin:8px 4px">Trage in den Einstellungen den Geburtstag ein, dann wird das passende Alter automatisch vorgewählt.</p>`}
    <div class="card kb-card"><div class="kb-h">🎯 Das können die meisten Kinder bis Ende des ${cp.m}. Monats</div>
      ${Object.entries(cp.mil).map(([k, v]) => `<div class="kb-g"><b>${k}</b><ul>${v.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}
      <p class="small muted" style="margin:6px 0 0">Mindestens 75 % der Kinder schaffen das bis zu diesem Alter (CDC 2022). Ein Kind, das etwas noch nicht kann, ist deshalb nicht automatisch auffällig.</p></div>
    <div class="card kb-card"><div class="kb-h">🌱 So kannst du die Entwicklung fördern</div><ul>${cp.foerd.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
    <div class="card kb-card warn"><div class="kb-h">⚠️ Mit Kinderarzt/-ärztin besprechen, wenn …</div><ul>${cp.arzt.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      <p class="small muted" style="margin:6px 0 0">Bei Frühgeborenen gilt das korrigierte Alter. Bei Sorgen nicht abwarten – früh gefördert wird früh geholfen.</p></div>
  </div>`;
}
function kbHTML(t) {
  const list = (a, c) => a.length ? `<ul class="${c}">${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
  return `<details class="card kb"><summary><span class="kb-e">${t.e}</span><span>${esc(t.t)}</span></summary>
    <div class="kb-b"><p class="kb-intro">${esc(t.intro)}</p>
    ${t.dos.length ? `<div class="kb-lbl ok">✓ Das hilft / Do</div>${list(t.dos, 'do')}` : ''}
    ${t.donts.length ? `<div class="kb-lbl no">✗ Besser nicht / Don’t</div>${list(t.donts, 'dont')}` : ''}
    ${t.tips.length ? `<div class="kb-lbl">💡 Gut zu wissen</div>${list(t.tips, 'tip')}` : ''}
    <p class="small muted" style="margin:10px 0 0">Quellen: ${esc(t.src)}</p></div></details>`;
}
function viewWissen() {
  return `<div class="section-t">Entwicklung & Fördern</div>${devHTML()}
  <div class="section-t">Themen</div>${KB.map(kbHTML).join('')}
  <div class="section-t">Quellen</div>
  <div class="card" style="padding:14px 16px"><ul class="kb-src">${SOURCES.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
    <p class="small muted" style="margin:10px 0 0">Die Inhalte fassen allgemein anerkannte Empfehlungen zusammen und ersetzen keine individuelle ärztliche Beratung. Im Zweifel: Kinderärztin/Kinderarzt, Hebamme oder Notruf 112.</p></div>`;
}

/* ───────── Wachstumskurven (WHO-Standards 0–24 Monate) ───────── */
const CURVE = {
  g: { name: 'Gewicht', unit: 'kg', conv: v => v / 1000, dec: 1 },
  cm: { name: 'Länge', unit: 'cm', conv: v => v, dec: 0 },
  kopf: { name: 'Kopfumfang', unit: 'cm', conv: v => v, dec: 0 },
};
const Z = { 3: -1.8808, 15: -1.0364, 50: 0, 85: 1.0364, 97: 1.8808 };
const lmsAt = (sex, k, mo) => {
  const t = WHO[sex][k], x = Math.max(0, Math.min(24, mo)), i = Math.min(23, Math.floor(x)), f = x - i;
  return [0, 1, 2].map(j => t[i][j] + (t[i + 1][j] - t[i][j]) * f);
};
const valAtZ = (sex, k, mo, z) => { const [L, M, S_] = lmsAt(sex, k, mo); return L ? M * Math.pow(1 + L * S_ * z, 1 / L) : M * Math.exp(S_ * z); };
const zOf = (sex, k, mo, v) => { const [L, M, S_] = lmsAt(sex, k, mo); return L ? (Math.pow(v / M, L) - 1) / (L * S_) : Math.log(v / M) / S_; };
function normCdf(z) { // Näherung (Abramowitz/Stegun)
  const t = 1 / (1 + 0.2316419 * Math.abs(z)), d = 0.3989423 * Math.exp(-z * z / 2);
  const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return z > 0 ? 1 - p : p;
}
const pctText = p => p < 1 ? '< 1.' : p > 99 ? '> 99.' : Math.round(p) + '.';

function curvePoints(k) { // Messwerte mit Alter in Monaten
  const b = S.settings.birth; if (!b) return [];
  const b0 = fromKey(b).getTime();
  return S.growth.filter(x => x[k] > 0).map(x => ({ mo: (fromKey(x.d).getTime() - b0) / DAY / 30.4375, v: CURVE[k].conv(x[k]), raw: x[k], d: x.d }))
    .filter(p => p.mo >= -0.1 && p.mo <= 24.2).sort((a, b) => a.mo - b.mo);
}
function curveSVG(sex, k, pts) {
  const W = 340, H = 250, ml = 36, mr = 10, mt = 12, mb = 28, w = W - ml - mr, h = H - mt - mb;
  const ageNow = ageMonths() || 0, maxMo = Math.max(ageNow, ...pts.map(p => p.mo), 0);
  const xmax = maxMo <= 5.5 ? 6 : maxMo <= 11.5 ? 12 : 24;
  const xs = [], ys = Object.fromEntries(Object.keys(Z).map(p => [p, []]));
  for (let m = 0; m <= xmax + 1e-9; m += xmax <= 12 ? .25 : .5) { xs.push(m); for (const p in Z) ys[p].push(valAtZ(sex, k, m, Z[p])); }
  const all = [...ys[3], ...ys[97], ...pts.map(p => p.v)], lo0 = Math.min(...all), hi0 = Math.max(...all);
  const step = (hi0 - lo0) > 12 ? 5 : (hi0 - lo0) > 6 ? 2 : (hi0 - lo0) > 2.5 ? 1 : .5;
  const lo = Math.floor(lo0 / step) * step, hi = Math.ceil(hi0 / step) * step;
  const X = m => ml + m / xmax * w, Y = v => mt + (1 - (v - lo) / (hi - lo)) * h;
  const line = a => a.map((v, i) => `${i ? 'L' : 'M'}${X(xs[i]).toFixed(1)} ${Y(v).toFixed(1)}`).join('');
  const band = (a, b) => line(a) + b.map((v, i) => `L${X(xs[b.length - 1 - i]).toFixed(1)} ${Y(b[b.length - 1 - i]).toFixed(1)}`).join('') + 'Z';
  let g = '';
  for (let v = lo; v <= hi + 1e-9; v += step) g += `<line class="gl" x1="${ml}" x2="${W - mr}" y1="${Y(v)}" y2="${Y(v)}"/><text class="ax" x="${ml - 5}" y="${Y(v) + 4}" text-anchor="end">${num(v)}</text>`;
  const xt = xmax <= 6 ? 1 : xmax <= 12 ? 2 : 3;
  for (let m = 0; m <= xmax; m += xt) g += `<line class="gl v" x1="${X(m)}" x2="${X(m)}" y1="${mt}" y2="${H - mb}"/><text class="ax" x="${X(m)}" y="${H - mb + 16}" text-anchor="middle">${m}</text>`;
  const dots = pts.map(p => `<circle class="pt" cx="${X(p.mo).toFixed(1)}" cy="${Y(p.v).toFixed(1)}" r="5"/>`).join('');
  const path = pts.length > 1 ? `<path class="pl" d="${pts.map((p, i) => `${i ? 'L' : 'M'}${X(p.mo).toFixed(1)} ${Y(p.v).toFixed(1)}`).join('')}"/>` : '';
  return `<svg class="curve" viewBox="0 0 ${W} ${H}" role="img" aria-label="Wachstumskurve ${CURVE[k].name}">
    ${g}<path class="b2" d="${band(ys[3], ys[97])}"/><path class="b1" d="${band(ys[15], ys[85])}"/>
    <path class="c3" d="${line(ys[3])}"/><path class="c3" d="${line(ys[97])}"/><path class="c50" d="${line(ys[50])}"/>
    ${path}${dots}
    <text class="ax" x="${W - mr}" y="${H - 2}" text-anchor="end">Alter in Monaten</text><text class="ax" x="${ml}" y="9">${CURVE[k].name} in ${CURVE[k].unit}</text>
  </svg>`;
}
function curvesHTML() {
  const sex = S.settings.sex, k = S.ui.curve && CURVE[S.ui.curve] ? S.ui.curve : 'g';
  let h = `<div class="section-t">Wachstumskurven (WHO)</div>`;
  if (!S.settings.birth || !sex) {
    return h + `<div class="card" style="padding:14px 16px"><p style="margin:0 0 10px;font-size:15px">Für die Kurven brauchen wir <b>Geschlecht</b> und <b>Geburtstag</b>.</p>
      <div class="seg" style="margin-bottom:10px">${[['f', 'Mädchen'], ['m', 'Junge']].map(([v, n]) => `<button data-act="sexSet" data-v="${v}" class="${sex === v ? 'on' : ''}">${n}</button>`).join('')}</div>
      <label class="setting" style="padding:0"><span class="lbl">Geburtstag</span><input type="date" data-change="birth" value="${S.settings.birth}"></label></div>`;
  }
  const pts = curvePoints(k);
  const last = pts[pts.length - 1];
  h += `<div class="card" style="padding:12px 12px 14px">
    <div class="seg" style="margin-bottom:8px">${Object.entries(CURVE).map(([c, o]) => `<button data-act="curveSet" data-k="${c}" class="${k === c ? 'on' : ''}">${o.name}</button>`).join('')}</div>
    ${curveSVG(sex, k, pts)}
    <div class="curve-leg"><span><i class="l50"></i>Median (P50)</span><span><i class="l15"></i>P15–P85</span><span><i class="l3"></i>P3–P97 (Normbereich)</span><span><i class="ldot"></i>deine Messungen</span></div>
    ${last ? (() => { const z = zOf(sex, k, last.mo, last.v), p = normCdf(z) * 100, ok = p >= 3 && p <= 97; return `<div class="curve-res ${ok ? 'ok' : 'chk'}"><b>Letzte Messung (${fmtDate(fromKey(last.d))}): ${k === 'g' ? last.raw.toLocaleString('de-DE') + ' g' : num(last.raw) + ' cm'}</b><span>≈ ${pctText(p)} Perzentile · ${ok ? 'im Normbereich (P3–P97)' : 'außerhalb des Normbereichs – bitte mit Kinderarzt/-ärztin besprechen'}</span></div>`; })() : `<p class="small muted" style="margin:10px 4px 0">Noch keine ${CURVE[k].name}-Messung. Trage unten eine Messung ein, dann erscheint sie in der Kurve.</p>`}
    <p class="small muted" style="margin:10px 4px 0">Der Verlauf entlang einer Kurve ist aussagekräftiger als ein einzelner Wert. Gesunde Kinder wechseln oft in den ersten Monaten zwischen Perzentilen. WHO-Standards 0–24 Monate (${sex === 'f' ? 'Mädchen' : 'Jungen'}); bei Frühgeborenen bitte korrigiertes Alter und Kinderarzt beachten.</p>
    <div style="margin-top:8px"><button class="btn plain" data-act="sexSet" data-v="${sex === 'f' ? 'm' : 'f'}" style="font-size:13px;padding:8px 12px">Geschlecht ändern (${sex === 'f' ? 'Mädchen' : 'Junge'})</button></div>
  </div>`;
  return h;
}
