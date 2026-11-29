'use strict';
/* ───────── Grunddaten: Bereiche, Basics 24/7, Goldene Regeln, Do's & Don'ts, Challenges, Lernpfad, Quiz ───────── */
window.HUND = window.HUND || {};

/* ── Trainingsbereiche ── */
HUND.cats = [
  { id: 'grundlagen', n: 'Fundament', e: '🧱', d: 'Markersignal, Name, Touch, Sitz, Platz, Bleib, „Lass es“, Tauschen – die Werkzeuge für alles andere.' },
  { id: 'leine', n: 'Leinenführigkeit', e: '🦮', d: 'Lockere Leine durch Belohnungsposition, Stopp-and-go, Richtungswechsel und Schnüffeln als Belohnung. Dazu: Schleppleine sicher nutzen.' },
  { id: 'rueckruf', n: 'Rückruf', e: '📣', d: 'Notfall-Pfiff, Alltags-Rückruf, Umorientierung, Check-ins und Stopp-Signal – Schritt für Schritt an der Schleppleine.' },
  { id: 'allein', n: 'Alleinbleiben', e: '🏠', d: 'Messen statt raten, kleine Schritte mit variabler Dauer, Rituale entkoppeln. Bei echter Trennungsangst: professionelle Hilfe.' },
  { id: 'ruhe', n: 'Ruhe & Entspannung', e: '😌', d: 'Deckentraining, Hundebox, konditionierte Entspannung, Runterfahren, Ruhe draußen – und genug Schlaf als Basis für alles.' },
  { id: 'impuls', n: 'Impulskontrolle & Frust', e: '⏸️', d: 'Warten können an Napf, Tür und Spielzeug, Frust aushalten, zwischen Aufregung und Ruhe wechseln.' },
  { id: 'handling', n: 'Akzeptanz & Pflege', e: '🩺', d: 'Kooperatives Handling: Kinn auflegen, Krallen, Zähne, Maulkorb, Geschirr, Tierarzt, richtiges Tragen.' },
  { id: 'sozial', n: 'Begegnungen & Toleranz', e: '🐕‍🦺', d: 'Hunde, Menschen, Kinder, Besuch, Radfahrer: Abstand, Bogen, „Schau mal“, Kehrtwende, faire Kontakte – und ein Plan, wenn ein freilaufender Hund auf euch zukommt.' },
  { id: 'umwelt', n: 'Umwelt & Alltag', e: '🏙️', d: 'Auto, Bus und Bahn, Stadt, Geräusche, Untergründe, Neues und Gruseliges, Silvester – gelassen durch den Alltag.' },
  { id: 'jagd', n: 'Jagdverhalten', e: '🦌', d: 'Antijagdtraining für Dackel × Bracke: Jagdsequenz verstehen, Anzeigen statt Hetzen, Umorientierung, Jagdersatz, Management.' },
  { id: 'nase', n: 'Nasenarbeit & Suchen', e: '👃', d: 'Futtersuche, Kartonsuche, Fährte, Gegenstand, Personensuche, Zielgeruch – die Superkraft deines Hundes nutzen.' },
  { id: 'spiel', n: 'Spiel & Tricks', e: '🎾', d: 'Zerrspiel mit Regeln, Bringen, Denkspiele, rückenschonende Tricks und Fitness, Shaping.' },
  { id: 'problem', n: 'Problemverhalten', e: '🧩', d: 'Bellen, Anspringen, Ressourcen, Klauen, Buddeln, Leinenpöbeln, Kot fressen, Stubenreinheit und Markieren, Knurren verstehen.' },
  { id: 'mensch', n: 'Dein Verhalten', e: '🧑', d: 'Timing, Belohnungen, Körpersprache, Signale, Leinenhandling, Hundesprache lesen, eigene Ruhe, Familienregeln.' },
];

/* ── Basics 24/7: tägliche Grundlagen (abhaken) ── */
HUND.basics = [
  { id: 'ruhe', e: '😴', n: 'Genug Schlaf & Ruhe ermöglicht', t: 'Rund 11–14 h Schlaf plus viele Ruhephasen: Ruheplatz ungestört, keine Dauerbespaßung, Ruhe nach Aktivität.', on: 1 },
  { id: 'nase', e: '👃', n: 'Mind. 10 Min Nasenarbeit', t: 'Schnüffeln beim Gassi, Futtersuche, Schnüffelteppich – geistige Auslastung.', on: 1 },
  { id: 'schnueffel', e: '🌿', n: 'Gassi mit Schnüffelzeit', t: 'Mindestens ein Spaziergang, auf dem der Hund Hund sein darf.', on: 1 },
  { id: 'kauen', e: '🦴', n: 'Kau- oder Schleckzeit', t: 'Kauen und Schlecken bauen Stress ab und entspannen.', on: 1 },
  { id: 'belohnt', e: '⭐', n: 'Gutes Verhalten belohnt', t: 'Ruhe, Blickkontakt, lockere Leine, Kommen ohne Ruf „einfangen“.', on: 1 },
  { id: 'training', e: '🎯', n: 'Kurze Trainingseinheit', t: '3–5 Minuten, eine Übung, mit Erfolg beenden.', on: 1 },
  { id: 'management', e: '🛡️', n: 'Management statt Fehler üben', t: 'Schleppleine im Wildgebiet, Mülleimer zu, Begegnungen ausweichen – keine Gelegenheit für unerwünschtes Verhalten.', on: 1 },
  { id: 'beziehung', e: '❤️', n: 'Beziehungszeit', t: 'Gemeinsames Spiel, Kuscheln nach Wunsch des Hundes, Zeit ohne Anforderungen.', on: 1 },
  { id: 'ruecken', e: '🦴', n: 'Rücken stark halten', t: 'Mind. 30 Min abwechslungsreiche Bewegung, Normalgewicht, hohe Sprünge (Kofferraum, Bett) vermeiden – Rampe oder Tragen.', on: 1 },
  { id: 'handling', e: '🖐️', n: 'Kurzer Handling-Moment', t: 'Pfoten, Ohren, Zähne kurz ansehen und belohnen.', on: 0 },
  { id: 'wasser', e: '💧', n: 'Fütterung in Ruhe & frisches Wasser', t: 'Fressen ungestört, Napf nicht wegnehmen, Wasser jederzeit.', on: 0 },
  { id: 'selbst', e: '🧘', n: 'Ich war klar, ruhig & fair', t: 'Selbstcheck: Signale nur einmal, keine Wut, keine Strafe, Geduld.', on: 1 },
  { id: 'allein', e: '🚪', n: 'Kurze, unaufgeregte Abwesenheit', t: 'Raumwechsel oder kurzes Weggehen ohne Drama – im Rahmen des Allein-Trainings.', on: 0 },
];

/* ── Goldene Regeln: gelten immer ── */
HUND.rules = [
  { e: '⭐', n: 'Belohne, was dir gefällt', t: 'Verhalten, das sich lohnt, wird häufiger. Achte bewusst auf das Gute – sonst bekommt nur das Unerwünschte Aufmerksamkeit.' },
  { e: '🛡️', n: 'Management vor Training', t: 'Was der Hund nicht üben kann, festigt sich nicht. Schleppleine, Türgitter, Deckel auf den Mülleimer – so lange, bis das Training trägt.' },
  { e: '📣', n: 'Signale nur einmal – und nur, wenn es klappen kann', t: 'Wiederholte oder unerfüllbare Signale verlieren ihre Bedeutung. Lieber hingehen oder die Situation leichter machen.' },
  { e: '🎺', n: 'Den Rückruf nie vergiften', t: 'Nach dem Rückruf passiert nie etwas Unangenehmes – kein Schimpfen, nicht immer Leine dran und heim.' },
  { e: '🪢', n: 'Schleppleine nur am Geschirr', t: 'Am Halsband drohen bei plötzlichem Stopp schwere Verletzungen. Leine nie um die Hand wickeln.' },
  { e: '🚫', n: 'Keine Strafe, keine Schmerzen', t: 'Leinenruck, Schreckreize, Anschreien oder Würgen erzeugen Angst und Stress und schaden der Beziehung. Stachelhalsbänder und schmerzhafte Mittel sind in Deutschland bei der Ausbildung verboten (§ 2 Tierschutz-Hundeverordnung).' },
  { e: '📏', n: 'Unterhalb der Schwelle trainieren', t: 'Ein Hund, der bellt, springt oder nicht mehr frisst, kann nicht lernen. Mehr Abstand, weniger Ablenkung, leichter machen.' },
  { e: '⏱️', n: 'Kurz und erfolgreich', t: '3–5 Minuten, 5–15 Wiederholungen. Aufhören, wenn es gut läuft.' },
  { e: '😴', n: 'Ruhe ist Training', t: 'Gelerntes festigt sich im Schlaf. Übermüdete Hunde sind reizbar.' },
  { e: '🗣️', n: 'Knurren ist Kommunikation', t: 'Nie bestrafen – sonst fällt die Warnung weg. Ursache suchen.' },
  { e: '🩺', n: 'Plötzliche Veränderung? Erst zum Tierarzt', t: 'Schmerzen sind eine häufige Ursache für Verhaltensprobleme – bei Dackeln besonders der Rücken.' },
  { e: '🐾', n: 'Hund sein lassen', t: 'Schnüffeln, Buddeln, Erkunden sind Grundbedürfnisse. Lenke sie, statt sie zu verbieten.' },
];

/* ── Do's & Don'ts nach Lebensbereich ── */
HUND.dd = [
  { id: 'zuhause', n: 'Zuhause & Garten', e: '🏡',
    do: ['Ruheplatz abseits der Laufwege – ungestört, auch von Kindern und Besuch', 'Feste Tagesstruktur mit Aktivitäts- und Ruhephasen', 'Rampe zum Sofa/Bett oder Sofa-Verbot – kein Springen', 'Rutschfeste Läufer auf glatten Böden (Gelenke, Rücken)', 'Giftpflanzen aus Garten und Wohnung entfernen (z. B. Eibe, Oleander, Maiglöckchen, Dieffenbachie)', 'Buddelecke im Garten anbieten'],
    dont: ['Dauerbespaßung – Hunde brauchen viel Ruhe', 'Hund unbeaufsichtigt im Garten bellen lassen (Zaunrennen festigt Bellen)', 'Kabel, Medikamente, Schokolade, Xylit-Kaugummis offen liegen lassen', 'Treppenlaufen in großer Menge (beim Dackel lieber tragen oder begrenzen)', 'Den Hund ins Körbchen „strafen“ – Ruheplatz muss positiv bleiben'] },
  { id: 'fuettern', n: 'Fütterung & Ressourcen', e: '🥣',
    do: ['In Ruhe fressen lassen, eigener Platz', 'Leckerli vom Tagesfutter abziehen – Normalgewicht schützt den Rücken', 'Rippen sollten fühlbar, aber nicht sichtbar sein (Body Condition Score 4–5 von 9)', 'Teil des Futters über Suchen und Denkspiele geben', 'Beim Vorbeigehen am Napf etwas dazuwerfen (vorbeugend gegen Futterneid)'],
    dont: ['Napf wegnehmen, „um Rangordnung zu klären“', 'Vom Tisch füttern', 'Giftiges füttern: Schokolade, Xylit, Trauben/Rosinen, Zwiebeln/Knoblauch, Macadamia, Alkohol, Koffein, gekochte Knochen (splittern)', 'Rohes Schweine- oder Wildschweinfleisch (Aujeszky-Virus – für Hunde tödlich)', 'Direkt vor oder nach wildem Toben füttern (bei großen Hunden Magendrehung – auch bei kleinen ist Ruhe nach dem Fressen sinnvoll)'] },
  { id: 'gassi', n: 'Gassi & Leine', e: '🦮',
    do: ['Gut sitzendes Y-Geschirr statt Halsband bei Zug', 'Schnüffelzeit einplanen – Schnüffeln ist geistige Auslastung', 'Lockere Leine belohnen, an der Hosennaht', 'Leine 2–3 m, damit Lockerheit überhaupt möglich ist', 'Kotbeutel dabei und benutzen', 'Wasser bei Wärme mitnehmen'],
    dont: ['Leinenruck oder Rucken am Halsband', 'Flexi-Leine (ständige Spannung, Verletzungsrisiko, unpraktisch beim Training)', 'Den ganzen Spaziergang „Fuß“ verlangen', 'Mit Handy in der Hand dauernd abgelenkt sein – du verpasst die guten Momente zum Belohnen', 'Hund an Leine mit anderen Hunden verheddern lassen'] },
  { id: 'freilauf', n: 'Freilauf, Wald & Wild', e: '🌲',
    do: ['Schleppleine am Geschirr in Wildgebieten', 'Leinenpflichten beachten (Brut- und Setzzeit, Naturschutzgebiete, Ortsrecht)', 'Auf Wegen bleiben, besonders in der Dämmerung', 'Rückruf, Umorientierung und Anzeigen regelmäßig trainieren', 'Nach dem Wald auf Zecken absuchen', 'GPS-Tracker bei jagdlich motivierten Hunden'],
    dont: ['Freilauf „weil er ja noch nie weg war“', 'Hund durch Felder und Unterholz stöbern lassen', 'Rufen, wenn er schon hetzt (das verbraucht das Signal)', 'Hinterherrennen – du bist langsamer als jeder Hund', 'Schleppleine um die Hand wickeln'] },
  { id: 'begegnung', n: 'Hundebegegnungen', e: '🐕',
    do: ['Früh reagieren, Bogen laufen, Abstand halten', 'Andere Halter fragen, bevor Hunde Kontakt haben', 'Kontakte an der Leine kurz halten (ca. 3 Sekunden)', 'Nach der Begegnung schnüffeln lassen (Stressabbau)', 'Dich zwischen deinen Hund und den anderen stellen, wenn nötig'],
    dont: ['Frontal aufeinander zugehen lassen', 'Leine kurz und straff nehmen – das signalisiert Gefahr', '„Die regeln das unter sich“', 'Angeleinte Hunde vom freilaufenden Hund bedrängen lassen – du darfst deinen Hund schützen', 'Kontakt erzwingen, wenn einer unsicher ist'] },
  { id: 'menschen', n: 'Menschen, Besuch & Kinder', e: '👨‍👩‍👧',
    do: ['Besuch erst ignorieren lassen, dann ruhige Begrüßung', 'Rückzugsort, an dem Kinder und Besuch ihn nicht stören', 'Kontakt Kind–Hund immer aktiv beaufsichtigen', 'Kindern beibringen: Hund kommen lassen, seitlich streicheln, Pausen machen', 'Fremden sagen dürfen: „Bitte nicht streicheln“'],
    dont: ['Umarmen, Küssen, über den Hund beugen', 'Hund beim Fressen oder Schlafen stören', 'Hund und Kleinkind unbeaufsichtigt lassen – auch nicht kurz', 'Hund zum Kontakt mit Fremden zwingen', 'Aufgeregte Begrüßungen beim Heimkommen'] },
  { id: 'allein', n: 'Alleinbleiben', e: '🚪',
    do: ['In kleinen, variablen Schritten aufbauen', 'Kamera nutzen, um Stress zu erkennen', 'Vor dem Alleinsein: Gassi, dann Ruhe-Ritual', 'Abschied und Rückkehr unaufgeregt', 'Während des Trainings Betreuung organisieren, damit es keine Überforderung gibt'],
    dont: ['Bestrafen für Zerstörung oder Pfützen – der Hund verknüpft das nicht, es verstärkt die Angst', 'Plötzlich stundenlang allein lassen', 'Großes Abschiedsdrama', 'Regelmäßig länger als 4–6 Stunden allein', 'Bei Panik abwarten – Trennungsangst ist behandelbar, hol dir Hilfe'] },
  { id: 'training', n: 'Training & Kommunikation', e: '🎯',
    do: ['Kurze Einheiten (3–5 Min), mit Erfolg beenden', 'Jedes Signal nur einmal', 'Gutes Timing: Marker im richtigen Moment', 'Belohnung passend zum Schwierigkeitsgrad', 'Generalisieren: an vielen Orten üben', 'Bei Fehlern: leichter machen, nicht lauter werden'],
    dont: ['Strafen, Schreckreize, Wasserpistole, Rappeldose', 'Stachel-, Würge- oder Stromhalsbänder (verboten bzw. tierschutzwidrig)', 'Wochenlang nur am selben Ort üben', 'Training, wenn du gestresst oder wütend bist', 'Mehrere Themen gleichzeitig steigern'] },
  { id: 'spiel', n: 'Spiel & Beschäftigung', e: '🎾',
    do: ['Spiele mit klarem Start und Ende', 'Nasenarbeit als Hauptbeschäftigung (Dackel × Bracke = Spürnase)', 'Zerrspiel bodennah und mit „Aus“', 'Pausen einbauen', 'Danach zur Ruhe kommen lassen'],
    dont: ['Endloses Ballwerfen (Übererregung, Gelenke)', 'Hochspringen nach Spielzeug oder Frisbee (Dackel-Rücken)', 'Stöckchen werfen (Pfählungsverletzungen im Maul)', 'Spiel mit den Händen, die gebissen werden dürfen', 'Wilde Rempelspiele mit großen Hunden'] },
  { id: 'pflege', n: 'Pflege & Tierarzt', e: '🩺',
    do: ['Handling regelmäßig und belohnt üben', 'Wöchentliche Gesundheitskontrolle (Ohren, Zähne, Krallen, Haut)', 'Impfungen nach StIKo Vet, Entwurmung/Kotprobe nach Risiko (ESCCAP)', 'Zeckenschutz in der Saison', 'Medical Training und „Happy Visits“ in der Praxis'],
    dont: ['Festhalten und durchziehen gegen massive Gegenwehr', 'Menschenmedikamente geben (Ibuprofen, Paracetamol, Diclofenac sind giftig)', 'Ohren mit Wattestäbchen reinigen', 'Krallen „auf einen Schlag“ mit Gerangel schneiden'] },
  { id: 'auto', n: 'Auto & Reisen', e: '🚗',
    do: ['Hund im Auto sichern (Box oder Sicherheitsgeschirr)', 'Rampe oder Tragen statt Springen', 'Pausen alle 2 Stunden bei langen Fahrten', 'EU-Heimtierausweis, Chip und Tollwutimpfung für Auslandsreisen', 'Reiseziel auf Krankheiten prüfen (z. B. Leishmaniose im Mittelmeerraum)'],
    dont: ['Hund im warmen Auto lassen – Lebensgefahr', 'Kopf aus dem Fenster (Augen- und Ohrverletzungen)', 'Ungesichert auf dem Schoß', 'Springen aus dem Kofferraum'] },
  { id: 'stadt', n: 'Stadt, Café & Öffis', e: '☕',
    do: ['Decke mitnehmen, Platz in einer ruhigen Ecke', 'Kurz bleiben und gehen, solange es gut ist', 'Maulkorb vorher üben, falls vorgeschrieben', 'Asphalt-Temperatur prüfen (Handrücken-Test, 7 Sekunden)', 'Rolltreppen meiden – Hund tragen'],
    dont: ['Erster Café-Besuch zur Stoßzeit', 'Hund im Durchgang liegen lassen', 'Überforderung ignorieren (Hecheln, Futterverweigerung, Unruhe)'] },
  { id: 'ruecken', n: 'Rücken & Gesundheit (Dackel)', e: '🦴',
    do: ['Normalgewicht halten', 'Täglich mindestens 30 Minuten abwechslungsreiche Bewegung (in Studien mit geringerem Risiko verbunden)', 'Muskulatur aufbauen: Fitness-Übungen, Bergauf gehen, Schwimmen (wenn er mag)', 'Kastration mit dem Tierarzt abwägen – frühe Kastration war mit höherem Bandscheiben-Risiko verbunden', 'Richtig hochheben: Brust und Po stützen, waagerecht', 'Rampe für Sofa, Bett und Auto', 'Warnzeichen kennen: Rundrücken, Zittern, Schreien beim Hochheben, Bewegungsunlust, Wackeln der Hinterbeine', 'Hundebox als Lieblingsplatz aufbauen – falls nach einem Vorfall wochenlang Boxenruhe nötig ist'],
    dont: ['Hohe Sprünge mit hartem Aufprall (Kofferraum, Bett, Mauern)', 'Männchen machen, auf Hinterbeinen stehen', 'Hochspringen nach Spielzeug', 'Lähmungserscheinungen abwarten – das ist ein Notfall, sofort in die Tierklinik', 'Am Halsband ziehen (Halswirbelsäule)', 'Den Hund aus Angst vor dem Rücken in Watte packen – zu wenig Bewegung erhöht das Risiko'] },
  { id: 'wetter', n: 'Hitze, Kälte, Silvester', e: '🌡️',
    do: ['Hitze: Gassi früh morgens und spät abends, Schatten, Wasser', 'Kälte: Kurzhaarige, bodennahe Hunde frieren schnell – ggf. Mantel', 'Streusalz von den Pfoten waschen', 'Silvester: Rückzugsort, Rollläden zu, Leine doppelt sichern', 'Bei starker Geräuschangst frühzeitig mit dem Tierarzt sprechen'],
    dont: ['Mittagshitze-Spaziergänge, Joggen oder Radfahren bei Wärme', 'Hund im Auto lassen', 'An Silvester ohne Leine raus', 'Angst „wegtrainieren“ wollen, während das Feuerwerk läuft'] },
  { id: 'selbst', n: 'Dein Verhalten & deine Stimmung', e: '🧘',
    do: ['Ruhig atmen, bevor schwierige Situationen kommen', 'Realistische Erwartungen – Rückschritte sind normal', 'Gutes sehen und belohnen', 'Training, wenn du Zeit und Nerven hast; sonst Management', 'Hilfe holen, wenn du nicht weiterkommst'],
    dont: ['Frust am Hund auslassen', 'Vergleich mit „perfekten“ Hunden aus dem Internet', 'Dem Hund Absicht unterstellen („Der macht das extra“)', 'Ratschläge zu Dominanz und Rangordnung befolgen – das Konzept ist wissenschaftlich überholt'] },
];

/* ── Daily Challenges (Pool). c: gassi | training | alltag | mensch, l = Mindest-Stufe ── */
HUND.challenges = [
  // Gassi
  { id: 'g1', c: 'gassi', l: 1, n: '10 Check-ins', t: 'Belohne beim Spaziergang 10 freiwillige Blicke zu dir. Zähle sie im Gassi-Modus unter „Orientierung“.' },
  { id: 'g2', c: 'gassi', l: 1, n: 'Schnüffel-Spaziergang', t: 'Mindestens 15 Minuten: Der Hund bestimmt Tempo und Richtung (an der Schleppleine). Keine Übungen.' },
  { id: 'g3', c: 'gassi', l: 1, n: '5× „Geh schnüffeln“', t: 'Fünfmal Schnüffeln als Belohnung für lockere Leine einsetzen.' },
  { id: 'g4', c: 'gassi', l: 1, n: '3 Rückruf-Jackpots', t: 'Rufe 3× in leichter Situation und gib jedes Mal einen Jackpot (Futterregen, 5–10 Stück).' },
  { id: 'g5', c: 'gassi', l: 1, n: 'Neue Strecke', t: 'Geh eine Runde, die dein Hund noch nicht kennt. Neue Gerüche = viel geistige Auslastung.' },
  { id: 'g6', c: 'gassi', l: 1, n: 'Leckerli-Spur', t: 'Lege unterwegs eine kleine Spur aus 10 Leckerli ins Gras und lass ihn sie suchen.' },
  { id: 'g7', c: 'gassi', l: 1, n: 'Richtungswechsel-Spiel', t: '10 Richtungswechsel mit „Hier lang“, jeder gelungene Wechsel wird belohnt.' },
  { id: 'g8', c: 'gassi', l: 1, n: 'Bank-Pause', t: 'Setz dich 5 Minuten auf eine Bank. Belohne ruhiges Beobachten mit dem ruhigen Marker.' },
  { id: 'g9', c: 'gassi', l: 1, n: 'Lockere 50 Meter', t: 'Schaffe eine Strecke von 50 m mit durchgehend lockerer Leine – belohne großzügig.' },
  { id: 'g10', c: 'gassi', l: 1, n: 'Umorientierung ×5', t: 'Fünfmal das Umorientierungssignal in leichter Ablenkung – jedes Umdrehen wird belohnt.' },
  { id: 'g11', c: 'gassi', l: 1, n: 'Touch-Slalom', t: 'Fünfmal „Touch“ im Gehen, abwechselnd links und rechts.' },
  { id: 'g12', c: 'gassi', l: 2, n: 'Schau mal!', t: 'Übe „Look at That“ mit einem Hund oder Menschen auf sicherem Abstand – mindestens 5 Wiederholungen.' },
  { id: 'g13', c: 'gassi', l: 2, n: 'Versteckspiel', t: 'Versteck dich (mit Helfer an der Schleppleine) hinter einem Baum und lass dich finden. Feiere die Ankunft!' },
  { id: 'g14', c: 'gassi', l: 2, n: 'Wildspuren lesen', t: 'Wenn er eine Spur anzeigt: an der Schleppleine 5–10 m gemeinsam folgen, dann „Fertig“ – belohnen.' },
  { id: 'g15', c: 'gassi', l: 2, n: 'Lass-es-Parcours', t: 'Lege 3 Leckerli oder Spielzeuge auf den Weg und geh mit „Lass es“ vorbei. Belohnung aus der Tasche.' },
  { id: 'g16', c: 'gassi', l: 2, n: 'Futterbeutel-Jagd', t: 'Werfe den Futterbeutel ins Gras, lass ihn suchen und bringen. 3 Runden.' },
  { id: 'g17', c: 'gassi', l: 2, n: 'Kehrtwende-Training', t: 'Übe 5× die Notfall-Kehrtwende ohne Reiz – mit Futterregen.' },
  { id: 'g18', c: 'gassi', l: 2, n: 'Pfiff-Test', t: 'Ein Notfall-Pfiff in einer sicheren, leichten Situation (Schleppleine) – mit riesigem Jackpot.' },
  { id: 'g19', c: 'gassi', l: 2, n: 'Begegnungs-Bogen', t: 'Laufe bei jeder Hundebegegnung einen Bogen und belohne ruhiges Verhalten. Zähle sie im Gassi-Modus.' },
  { id: 'g20', c: 'gassi', l: 2, n: 'Stadt-Runde', t: '10 Minuten in belebterer Umgebung – Neugier und Ruhe belohnen, rechtzeitig gehen.' },
  { id: 'g21', c: 'gassi', l: 2, n: 'Stopp im Gehen', t: 'Übe 5× das Stopp-Signal (Steh/Platz) aus dem Gehen, Belohnung in der Position.' },
  { id: 'g22', c: 'gassi', l: 2, n: 'Wiesen-Fährte', t: 'Lege eine 10–20 m Futterfährte (Leckerli in jedem Tritt) und lass ihn ausarbeiten.' },
  { id: 'g23', c: 'gassi', l: 3, n: 'Wild-Anzeigen', t: 'Belohne jedes Innehalten bei Wildgeruch oder Wildsichtung mit einem Jackpot – nur an der Schleppleine.' },
  { id: 'g24', c: 'gassi', l: 3, n: 'Café-Besuch', t: '15 Minuten im Außenbereich eines Cafés, Hund liegt auf seiner Decke.' },
  { id: 'g25', c: 'gassi', l: 3, n: 'Radius-Gassi', t: 'Ganze Runde an der 10-m-Schleppleine, ohne dass er ins Leinenende läuft (vorher stoppen und belohnen).' },
  { id: 'g26', c: 'gassi', l: 3, n: 'Rückruf aus dem Schnüffeln', t: 'Rufe 3× ab, während er intensiv schnüffelt – Jackpot und danach „Geh schnüffeln“ zurück zur Stelle.' },
  { id: 'g27', c: 'gassi', l: 3, n: 'Parallel-Walk', t: 'Verabrede dich mit einem ruhigen Hundekumpel zum Parallel-Spaziergang mit Abstand.' },
  { id: 'g28', c: 'gassi', l: 1, n: 'Ruhiges Ankommen', t: 'Die letzten 5 Minuten jeder Runde ganz langsam und schnüffelnd gehen.' },
  // Training (drinnen/tagsüber)
  { id: 't1', c: 'training', l: 1, n: '3 Mini-Einheiten', t: 'Drei Trainingseinheiten à 3 Minuten über den Tag verteilt (trag sie in der App ein).' },
  { id: 't2', c: 'training', l: 1, n: 'Marker-Auffrischung', t: '15× Markerwort + Leckerli ohne Anforderung – der Marker bleibt stark.' },
  { id: 't3', c: 'training', l: 1, n: 'Handtarget überall', t: '„Touch“ in 3 verschiedenen Räumen und in verschiedenen Höhen.' },
  { id: 't4', c: 'training', l: 1, n: 'Kartonsuche', t: '5 Kartons, einer mit Futter – 5 Durchgänge.' },
  { id: 't5', c: 'training', l: 1, n: 'Deckentraining', t: '5 Minuten Deckentraining – belohne besonders Entspannungszeichen.' },
  { id: 't6', c: 'training', l: 1, n: 'Ping-Pong-Rückruf', t: 'Zwei Personen rufen sich den Hund 10× in der Wohnung oder im Garten zu.' },
  { id: 't7', c: 'training', l: 1, n: 'Tauschbörse', t: '5× ein Spielzeug gegen ein Top-Leckerli tauschen – und meistens zurückgeben.' },
  { id: 't8', c: 'training', l: 1, n: '„Lass es“ – Faust', t: '10 Wiederholungen „Lass es“ auf der aktuellen Stufe.' },
  { id: 't9', c: 'training', l: 1, n: 'Neuer Trick', t: 'Beginne einen neuen Trick aus dem Bereich „Spiel & Tricks“.' },
  { id: 't10', c: 'training', l: 1, n: 'Nicht folgen', t: '10 kurze Raumwechsel, er bleibt entspannt liegen.' },
  { id: 't11', c: 'training', l: 1, n: 'Schlüssel-Bingo', t: '5× Schlüssel/Jacke nehmen, ohne wegzugehen. Er bleibt liegen? Super.' },
  { id: 't12', c: 'training', l: 2, n: 'Bleib-Leiter', t: 'Bleib mit Variation: 5 – 15 – 3 – 25 – 10 Sekunden. Belohnung in der Position.' },
  { id: 't13', c: 'training', l: 2, n: 'Shaping-Session', t: '3 Minuten „101 Dinge mit dem Karton“ – nur markern, nicht helfen.' },
  { id: 't14', c: 'training', l: 2, n: 'Allein-Schritt', t: 'Eine Alleinbleib-Einheit auf deiner aktuellen Stufe, per Kamera beobachtet.' },
  { id: 't15', c: 'training', l: 2, n: 'Futter-Fährte drinnen', t: 'Lege eine Leckerli-Spur durch die Wohnung mit Jackpot am Ende.' },
  { id: 't16', c: 'training', l: 2, n: 'Spiel – Pause – Spiel', t: '5 Wechsel aus Zerrspiel und Ruhe. Ende ruhig.' },
  { id: 't17', c: 'training', l: 2, n: 'Warten am Spielzeug', t: '5× Spielzeug werfen, er wartet auf die Freigabe.' },
  { id: 't18', c: 'training', l: 2, n: 'Rückwärts-Schritte', t: 'Übe Rückwärtsgehen im Flur – 3 saubere Schritte.' },
  { id: 't19', c: 'training', l: 2, n: 'Fitness-Programm', t: 'Stangen am Boden, Vorderpfoten aufs Kissen, 5 langsame Sitz-Steh-Wechsel.' },
  { id: 't20', c: 'training', l: 3, n: 'Zielgeruch', t: 'Eine Nosework-Einheit mit deinem Zielgeruch.' },
  { id: 't21', c: 'training', l: 3, n: 'Personensuche', t: 'Ein Familienmitglied versteckt sich – „Such“! Mit Geruchsartikel.' },
  { id: 't22', c: 'training', l: 3, n: 'Reizangel-Regeln', t: '3 Minuten Reizangel mit Start, Stopp und Abbruch – bodennah.' },
  { id: 't23', c: 'training', l: 3, n: 'Stopp auf Distanz', t: '5 Wiederholungen Stopp-Signal auf deiner aktuellen Stufe.' },
  // Alltag & Beziehung
  { id: 'a1', c: 'alltag', l: 1, n: 'Handling-Moment', t: 'Pfoten, Ohren und Zähne kurz ansehen – jede Stelle wird belohnt.' },
  { id: 'a2', c: 'alltag', l: 1, n: 'Kau-Zeit', t: 'Biete heute einen passenden Kauartikel oder eine Schleckmatte an.' },
  { id: 'a3', c: 'alltag', l: 1, n: 'Ruhe einfangen ×5', t: 'Belohne 5× ruhiges Liegen mit dem ruhigen Marker – leise hingehen, Leckerli hinlegen.' },
  { id: 'a4', c: 'alltag', l: 1, n: 'Futter erarbeiten', t: 'Eine Mahlzeit komplett über Suchen oder Schnüffelteppich geben.' },
  { id: 'a5', c: 'alltag', l: 1, n: 'Kuschel-Check', t: 'Streichle 3 Sekunden, dann Pause. Fordert er mehr? Weiter. Geht er weg? Respektieren.' },
  { id: 'a6', c: 'alltag', l: 1, n: 'Geschirr-Party', t: '3× Geschirr anziehen, ohne dass es rausgeht – jedes Mal belohnen.' },
  { id: 'a7', c: 'alltag', l: 1, n: 'Zähneputzen', t: 'Eine Runde Zahnpflege (Hundezahnpasta).' },
  { id: 'a8', c: 'alltag', l: 1, n: 'Klingel neutral', t: '5× Klingel/Klopfen (oder Aufnahme) – jedes Mal ein Leckerli auf die Decke.' },
  { id: 'a9', c: 'alltag', l: 1, n: 'Denkspiel', t: 'Muffinblech, Handtuch-Wickel oder Klopapierrollen – ein Denkspiel heute.' },
  { id: 'a10', c: 'alltag', l: 1, n: 'Rampe statt Sprung', t: 'Heute kein einziger Sprung von Sofa oder Auto – Rampe nutzen oder tragen.' },
  { id: 'a11', c: 'alltag', l: 2, n: 'Kinn-Auflegen', t: 'Übe das Kinn-Auflegen 5× und baue eine kurze Pfotenberührung ein.' },
  { id: 'a12', c: 'alltag', l: 2, n: 'Maulkorb-Minute', t: 'Maulkorbtraining auf deiner aktuellen Stufe – mit Leberwurst.' },
  { id: 'a13', c: 'alltag', l: 2, n: 'Krallen-Check', t: 'Eine Kralle stressfrei kürzen oder feilen – mehr nicht.' },
  { id: 'a14', c: 'alltag', l: 2, n: 'Geräusch-Training', t: '5 Minuten Geräusch-Training auf leiser Stufe mit Futter.' },
  { id: 'a15', c: 'alltag', l: 2, n: 'Tierarzt-Spiel', t: 'Untersuchung zuhause simulieren: Abtasten, Ohren, Pfote halten.' },
  { id: 'a16', c: 'alltag', l: 2, n: 'Wiegen', t: 'Wiege deinen Hund und trage das Gewicht unter „Gesundheit“ ein.' },
  { id: 'a17', c: 'alltag', l: 3, n: 'Happy Visit', t: 'Kurzer Besuch in der Tierarztpraxis nur für Leckerli und Wiegen.' },
  { id: 'a18', c: 'alltag', l: 3, n: 'Bus-Station', t: 'Eine Station Bus oder Bahn fahren – Decke dabei.' },
  // Mensch
  { id: 'm1', c: 'mensch', l: 1, n: 'Ein Signal = einmal', t: 'Sag heute jedes Signal nur einmal. Klappt es nicht: leichter machen.' },
  { id: 'm2', c: 'mensch', l: 1, n: '50-Leckerli-Tag', t: 'Verteile 50 Leckerli aus der Tagesration für erwünschtes Verhalten.' },
  { id: 'm3', c: 'mensch', l: 1, n: 'Video-Analyse', t: 'Film eine Trainingssituation und schau dir deine Körpersprache an.' },
  { id: 'm4', c: 'mensch', l: 1, n: 'Wissen tanken', t: 'Lies einen Artikel im Wissensteil.' },
  { id: 'm5', c: 'mensch', l: 1, n: 'Timing-Übung', t: 'Übe dein Marker-Timing 5 Minuten ohne Hund (Ball fallen lassen).' },
  { id: 'm6', c: 'mensch', l: 1, n: 'Atem vor Begegnung', t: 'Vor jeder Hundebegegnung heute: einmal tief und lang ausatmen.' },
  { id: 'm7', c: 'mensch', l: 1, n: 'Stresszeichen-Detektiv', t: 'Notiere heute 3 Stresssignale, die du an deinem Hund beobachtest.' },
  { id: 'm8', c: 'mensch', l: 2, n: 'Belohnungs-Ranking', t: 'Mach den Futter-Wahltest mit 4 Sorten und aktualisiere die Hitliste.' },
  { id: 'm9', c: 'mensch', l: 2, n: 'Lexikon-Abgleich', t: 'Besprich das Signal-Lexikon mit allen im Haushalt.' },
  { id: 'm10', c: 'mensch', l: 2, n: 'Wochenplanung', t: 'Lege 2–3 Schwerpunkte für die nächste Woche fest.' },
];

/* ── Lernpfad (empfohlene Reihenfolge für deinen Dackel-Bracke-Mix) ──
   Jede Übung der App steht genau einmal im Pfad – als Kern einer Phase (ex), als Option einer Phase (opt) oder in einer Dauerthemen-Gruppe (tracks).
   ex  = Kernübungen, in Aufbau-Reihenfolge. Nur sie zählen für den Phasenfortschritt (70 % „sitzt“) und für die Tagesempfehlung.
   opt = passende Ergänzungen: sinnvoll in dieser Phase, aber kein Muss (Ausrüstung, Neigung, Lebenssituation). */
HUND.path = [
  { n: 'Phase 1 · Fundament & Management', w: 'Woche 1–2', d: 'Werkzeuge aufbauen (Marker, Name, Touch, Sitz, Platz), Management einrichten, Ruhe als Basis. Hier entscheidet sich, wie leicht alles Weitere wird.',
    ex: ['g-marker', 'g-name', 'g-touch', 'g-sitz', 'g-platz', 'ha-geschirr', 'le-schlepp', 'ru-decke', 'ru-schlaf', 'ja-management', 'na-such', 'me-belohnung', 'me-familie'],
    opt: ['ru-capturing', 'na-gassi', 'sp-denk'] },
  { n: 'Phase 2 · Alltagsbasis', w: 'Woche 3–6', d: 'Leine, Rückruf und Alleinbleiben systematisch aufbauen. Dazu Bleib, Verzicht, Tauschen und Pflege.',
    ex: ['le-position', 'le-stopgo', 'g-bleib', 'le-schnueffel', 'rk-pfiff', 'rk-hier', 'rk-umorient', 'rk-griff', 'g-lassen', 'g-tausch', 'al-check', 'al-folgen', 'al-aufbau', 'ha-koerper', 'ha-tragen', 'im-tuer'],
    opt: ['le-richtung', 'rk-spiele', 'al-kauen', 'al-rituale', 'ru-wort', 'ru-protokoll', 'ru-runter', 'ru-box', 'im-napf', 'ha-zaehne', 'ha-pflege', 'ha-krallen', 'um-geraeusche', 'um-untergrund', 'um-neues', 'na-boxen', 'so-besuch'] },
  { n: 'Phase 3 · Jagd & Begegnungen', w: 'Woche 7–12', d: 'Antijagdtraining mit Anzeigen, Umorientierung und Jagdersatz. Begegnungen mit Abstand und Bogen – auch wenn ein Hund frei auf euch zukommt.',
    ex: ['ja-sequenz', 'ja-anzeigen', 'ja-futterbeutel', 'ja-spur', 'ja-reizangel', 'rk-checkin', 'rk-stopp', 'im-spielzeug', 'so-lat', 'so-bogen', 'so-uturn', 'so-freilauf', 'na-spur'],
    opt: ['ja-weiter', 'so-menschen', 'so-kontakt', 'so-parallel', 'so-hundespiel', 'im-frust', 'im-wechsel', 'na-gegenstand'] },
  { n: 'Phase 4 · Generalisieren & Feinschliff', w: 'ab Woche 13', d: 'Alles an neuen Orten festigen, Ruhe draußen, Pflege und Kooperation, anspruchsvolle Nasenarbeit.',
    ex: ['ru-draussen', 'um-auto', 'um-stadt', 'ha-kinn', 'ha-maulkorb', 'ha-tierarzt', 'ja-umorient', 'na-person', 'sp-fitness', 'le-ablenkung', 'so-bewegung'],
    opt: ['le-modi', 'na-zielgeruch', 'um-oepnv', 'um-silvester', 'ha-medizin'] },
];

/* ── Dauerthemen: laufen neben den Phasen und haben keine feste Reihenfolge ── */
HUND.tracks = [
  { id: 'mensch', n: 'Du als Trainer', e: '🧑', d: 'Timing, Signale, Körpersprache, Hundesprache lesen, eigene Ruhe. Du kannst jederzeit mit einer dieser Übungen einsteigen – je früher, desto besser.',
    ex: ['me-timing', 'me-signal', 'me-koerper', 'me-leine', 'me-lesen', 'me-ruhe', 'me-50', 'me-plan'] },
  { id: 'problem', n: 'Bei Bedarf: Problemverhalten', e: '🧩', d: 'Kein Pflichtprogramm: Greif zur passenden Übung, wenn das Verhalten auftritt. Voraussetzungen stehen in der jeweiligen Übung. Bei Aggression, Panik oder Beißvorfällen immer Fachleute hinzuziehen.',
    ex: ['pr-alarm', 'pr-fordern', 'pr-anspringen', 'pr-ressourcen', 'pr-klauen', 'pr-buddeln', 'pr-reaktiv', 'pr-kot', 'pr-betteln', 'pr-knurren', 'pr-zerstoeren', 'pr-stuben'] },
  { id: 'extras', n: 'Extras: Spiel & Tricks', e: '🎾', d: 'Beziehung, Beschäftigung und Spaß. Rückenschonend gewählt – ideal für Regentage und als Belohnung für gutes Training.',
    ex: ['sp-zerr', 'sp-apport', 'sp-pfote', 'sp-dreh', 'sp-rueckwaerts', 'sp-verbeugung', 'sp-shaping'] },
];

/* ── Voraussetzungen: Übung → Übungen, auf denen sie direkt aufbaut ──
   Nur echte Abhängigkeiten (steht so in der Anleitung oder ist technisch nötig). Die App zeigt sie in der Übung an und
   schlägt eine Übung im Tagesplan erst vor, wenn die Voraussetzungen „sitzen“. Starten kann man trotzdem jederzeit. */
HUND.pre = {
  // Fundament
  'g-name': ['g-marker'], 'g-touch': ['g-marker'], 'g-sitz': ['g-marker'], 'g-platz': ['g-sitz'], 'g-bleib': ['g-sitz', 'g-platz'], 'g-lassen': ['g-marker'],
  // Leine
  'le-schlepp': ['ha-geschirr'], 'le-position': ['g-marker', 'ha-geschirr'], 'le-stopgo': ['le-position'], 'le-richtung': ['g-marker'],
  'le-schnueffel': ['le-stopgo'], 'le-modi': ['le-stopgo'], 'le-ablenkung': ['le-stopgo', 'g-touch'],
  // Rückruf
  'rk-pfiff': ['le-schlepp'], 'rk-spiele': ['le-schlepp'], 'rk-hier': ['g-name', 'le-schlepp'], 'rk-umorient': ['g-marker'], 'rk-checkin': ['g-name', 'le-schlepp'],
  'rk-griff': ['ha-geschirr'], 'rk-stopp': ['g-platz', 'le-schlepp'],
  // Alleinbleiben, Ruhe, Impulskontrolle
  'al-folgen': ['ru-decke'], 'al-kauen': ['ru-decke'], 'al-aufbau': ['al-check', 'al-folgen'],
  'ru-capturing': ['g-marker'], 'ru-protokoll': ['ru-decke'], 'ru-draussen': ['ru-decke'],
  'im-tuer': ['g-bleib'], 'im-spielzeug': ['g-bleib'], 'im-wechsel': ['g-sitz', 'g-platz'],
  // Pflege & Handling
  'ha-kinn': ['g-marker'], 'ha-krallen': ['ha-koerper'], 'ha-tierarzt': ['ha-koerper'],
  // Begegnungen, Umwelt
  'so-lat': ['g-marker'], 'so-kontakt': ['so-bogen'], 'so-parallel': ['so-bogen', 'so-lat'], 'so-menschen': ['so-lat'], 'so-bewegung': ['so-lat'],
  'so-hundespiel': ['so-kontakt'], 'so-besuch': ['ru-decke'], 'so-freilauf': ['so-bogen', 'so-uturn'],
  'um-oepnv': ['ru-decke'], 'um-stadt': ['ru-decke'], 'um-silvester': ['um-geraeusche'], 'um-neues': ['g-marker'],
  // Jagd
  'ja-management': ['le-schlepp'], 'ja-anzeigen': ['g-marker', 'le-schlepp'], 'ja-futterbeutel': ['g-marker'], 'ja-spur': ['ja-anzeigen'],
  'ja-reizangel': ['g-sitz', 'g-tausch'], 'ja-weiter': ['g-marker'], 'ja-umorient': ['rk-umorient', 'rk-hier'],
  // Nase
  'na-boxen': ['na-such'], 'na-spur': ['na-such'], 'na-gegenstand': ['na-such'], 'na-person': ['na-such'], 'na-zielgeruch': ['na-such'],
  // Spiel & Tricks
  'sp-pfote': ['g-marker'], 'sp-dreh': ['g-marker'], 'sp-rueckwaerts': ['g-marker'], 'sp-verbeugung': ['g-platz'], 'sp-shaping': ['g-marker'], 'sp-fitness': ['g-sitz'],
  // Problemverhalten
  'pr-anspringen': ['g-sitz'], 'pr-ressourcen': ['g-tausch'], 'pr-klauen': ['g-lassen', 'g-tausch'], 'pr-reaktiv': ['so-lat', 'so-bogen'],
  'pr-kot': ['g-lassen', 'rk-umorient'], 'pr-betteln': ['ru-decke'],
  // Familie
  'fa-zonen': ['ru-decke'], 'fa-pflege': ['ru-decke'], 'fa-kinderwagen': ['le-stopgo'], 'fa-krabbel': ['g-tausch', 'ru-decke'],
};

/* ── Signal-Lexikon (Vorschlag) ── */
HUND.lexDefault = [
  { w: 'Top', m: 'Markersignal: „Genau das war richtig – Belohnung kommt“', h: '' },
  { w: 'Schöön', m: 'Ruhiger Marker für Ruhe-Übungen', h: '' },
  { w: '(Doppelpfiff)', m: 'Notfall-Rückruf – immer Jackpot', h: 'Pfeife' },
  { w: 'Hier', m: 'Alltags-Rückruf: komm direkt zu mir', h: 'Arme öffnen' },
  { w: '(Schnalzen)', m: 'Umorientierung: dreh dich zu mir', h: '' },
  { w: 'Sitz', m: 'Hinsetzen', h: 'Hand hebt sich' },
  { w: 'Platz', m: 'Hinlegen, bleiben bis Auflösung', h: 'Hand senkt sich' },
  { w: 'Steh', m: 'Stopp – stehen bleiben (auch auf Distanz)', h: 'flache Hand' },
  { w: 'Frei', m: 'Auflösung – Übung beendet', h: '' },
  { w: 'Lass es', m: 'Nicht anrühren, zu mir wenden', h: '' },
  { w: 'Aus', m: 'Loslassen / Tauschen', h: '' },
  { w: 'Touch', m: 'Nase an die Hand', h: 'flache Hand' },
  { w: 'Decke', m: 'Auf die Decke legen und entspannen', h: '' },
  { w: 'Geh schnüffeln', m: 'Erlaubnis zum Schnüffeln', h: '' },
  { w: 'Weiter', m: 'Wir gehen weiter', h: '' },
  { w: 'Hier lang', m: 'Richtungswechsel', h: '' },
  { w: 'Umdrehen', m: 'Notfall-Kehrtwende', h: '' },
  { w: 'Such', m: 'Nasenarbeit starten', h: '' },
  { w: 'Fertig', m: 'Ende: Spiel/Training vorbei', h: 'leere Hände zeigen' },
  { w: 'Hoch', m: 'Ich hebe dich jetzt hoch', h: '' },
];

/* ── Belohnungs-Hitliste (Vorschlag) ── */
HUND.rewDefault = [
  { n: 'Fleischwurst / Hühnchen', v: 5, t: 'Jackpot' },
  { n: 'Leberwurst-Tube', v: 5, t: 'Jackpot, Maulkorbtraining' },
  { n: 'Käsewürfel', v: 4, t: 'draußen' },
  { n: 'Futterbeutel-Jagd', v: 5, t: 'Jagdersatz' },
  { n: 'Spur folgen dürfen', v: 5, t: 'Antijagdtraining' },
  { n: 'Schnüffeln dürfen', v: 4, t: 'Leine (Premack)' },
  { n: 'Zerrspiel', v: 3, t: 'Rückruf, Motivation' },
  { n: 'Trockenfutter', v: 2, t: 'Ruhe, drinnen' },
];

/* ── Verhaltens-Tagebuch: Typen ── */
HUND.incTypes = [
  { id: 'poebeln', e: '😤', n: 'Leinenpöbeln' },
  { id: 'bellen', e: '🗯️', n: 'Bellen' },
  { id: 'jagen', e: '🦌', n: 'Jagen / Hetzen' },
  { id: 'ziehen', e: '🦮', n: 'Starkes Ziehen' },
  { id: 'angst', e: '😨', n: 'Angst / Schreck' },
  { id: 'anspringen', e: '🦘', n: 'Anspringen' },
  { id: 'ressource', e: '🦴', n: 'Ressource verteidigt' },
  { id: 'allein', e: '🚪', n: 'Stress beim Alleinsein' },
  { id: 'fressen', e: '🗑️', n: 'Aufnehmen / Klauen' },
  { id: 'zerstoeren', e: '🧸', n: 'Zerstören' },
  { id: 'unsauber', e: '💧', n: 'Unsauberkeit' },
  { id: 'gut', e: '🌟', n: 'Erfolgsmoment' },
  { id: 'sonst', e: '📝', n: 'Sonstiges' },
];

/* ── Gesundheit: Eintragstypen (interval = Vorschlag fürs nächste Datum in Tagen) ── */
HUND.healthTypes = [
  { id: 'gewicht', e: '⚖️', n: 'Gewicht', unit: 'kg', interval: 30 },
  { id: 'impfung', e: '💉', n: 'Impfung', interval: 365 },
  { id: 'wurm', e: '🪱', n: 'Entwurmung / Kotprobe', interval: 90 },
  { id: 'zecke', e: '🕷️', n: 'Floh-/Zeckenschutz', interval: 30 },
  { id: 'tierarzt', e: '🩺', n: 'Tierarzt-Check', interval: 365 },
  { id: 'krallen', e: '✂️', n: 'Krallen', interval: 21 },
  { id: 'zahn', e: '🦷', n: 'Zahnkontrolle', interval: 180 },
  { id: 'sonst', e: '📋', n: 'Sonstiges' },
];

/* ── Level-Titel ── */
HUND.titles = ['Neues Team', 'Leckerli-Lehrling', 'Schnüffel-Scout', 'Leinen-Lotse', 'Rückruf-Rookie', 'Spurenleser', 'Alltags-Ass', 'Ruhepol', 'Fährtenfuchs', 'Teckel-Taktiker', 'Nasen-Navigator', 'Wald-Profi', 'Herz & Leine', 'Bracken-Flüsterer', 'Dream Team'];

/* ── Wissens-Quiz ── a = Index der richtigen Antwort, x = Erklärung ── */
HUND.quiz = [
  { id: 'q1', q: 'Wie schnell sollte die Belohnung nach dem gewünschten Verhalten kommen – ohne Markersignal?', o: ['Innerhalb von ca. 1 Sekunde', 'Innerhalb von 10 Sekunden', 'Egal, Hauptsache sie kommt'], a: 0, x: 'Hunde verknüpfen eine Folge nur in einem sehr kurzen Zeitfenster. Ein Markersignal überbrückt die Zeit bis zur Belohnung.' },
  { id: 'q2', q: 'Was ist „positive Verstärkung“?', o: ['Etwas Angenehmes kommt hinzu → Verhalten wird häufiger', 'Den Hund loben, wenn er etwas falsch macht', 'Etwas Unangenehmes hört auf → Verhalten wird häufiger'], a: 0, x: '„Positiv“ heißt in der Lerntheorie „hinzufügen“, „Verstärkung“ heißt „Verhalten wird häufiger“. Die dritte Antwort beschreibt negative Verstärkung.' },
  { id: 'q3', q: 'Woran befestigst du eine Schleppleine?', o: ['Am Geschirr', 'Am Halsband', 'Egal'], a: 0, x: 'Am Halsband drohen bei plötzlichem Stopp schwere Verletzungen an der Halswirbelsäule.' },
  { id: 'q4', q: 'Ab wann solltest du zur nächsten Trainingsstufe gehen?', o: ['Wenn ca. 8 von 10 Wiederholungen klappen', 'Nach einer Woche, egal wie', 'Wenn es einmal geklappt hat'], a: 0, x: 'Die 80-%-Regel ist eine bewährte Faustregel. Unter 50 % solltest du die Übung leichter machen.' },
  { id: 'q5', q: 'Dein Hund knurrt, als du dich seinem Kauknochen näherst. Was tust du?', o: ['Abstand nehmen und später an der Ursache arbeiten', 'Ihn bestrafen, damit er das lässt', 'Den Knochen sofort wegnehmen'], a: 0, x: 'Knurren ist eine Warnung. Wer sie bestraft, riskiert einen Hund, der ohne Vorwarnung schnappt.' },
  { id: 'q6', q: 'Wie lange sollte eine typische Trainingseinheit dauern?', o: ['3–5 Minuten', '30 Minuten', '1 Stunde'], a: 0, x: 'Kurze Einheiten mit Pausen sind effektiver. Lieber mehrmals am Tag kurz üben.' },
  { id: 'q7', q: 'Was bedeutet „unterhalb der Reizschwelle trainieren“?', o: ['Der Hund nimmt den Reiz wahr, kann aber noch ruhig reagieren und Futter nehmen', 'Der Hund sieht den Reiz gar nicht', 'Der Hund bellt nur ein bisschen'], a: 0, x: 'Über der Schwelle (Bellen, Fixieren, kein Futter) ist Lernen kaum möglich.' },
  { id: 'q8', q: 'Was ist ein Extinktionsausbruch?', o: ['Ein Verhalten wird kurzzeitig stärker, wenn es plötzlich nicht mehr belohnt wird', 'Der Hund vergisst ein Signal', 'Der Hund rennt plötzlich weg'], a: 0, x: 'Wer jetzt nachgibt (z. B. beim Forderbellen), verstärkt die intensivere Form.' },
  { id: 'q9', q: 'Welche Lebensmittel sind für Hunde giftig?', o: ['Xylit, Schokolade, Trauben', 'Karotte, Apfel, Gurke', 'Reis, Huhn, Quark'], a: 0, x: 'Xylit (Birkenzucker) ist schon in kleinsten Mengen lebensgefährlich. Auch Schokolade und Trauben/Rosinen sind giftig.' },
  { id: 'q10', q: 'Was senkte in der großen Dackel-Befragung „DachsLife“ das Risiko für Bandscheibenvorfälle?', o: ['Mehr als 30 Minuten Bewegung pro Tag', 'Komplettes Sprungverbot und viel Schonung', 'Frühe Kastration'], a: 0, x: 'Wenig Bewegung und frühe Kastration waren mit höherem Risiko verbunden. Ein Sprungverbot schützte in den Daten nicht – Bewegung und Muskulatur sind die beste belegte Vorsorge.' },
  { id: 'q11', q: 'Wie hebst du einen Dackel richtig hoch?', o: ['Brust und Po stützen, Körper waagerecht', 'Unter den Achseln', 'Am Nackenfell'], a: 0, x: 'So wird die Wirbelsäule nicht belastet.' },
  { id: 'q12', q: 'Was ist das Besondere an der Jagdweise von Bracken?', o: ['Sie verfolgen Spuren ausdauernd mit der Nase und geben dabei Laut', 'Sie apportieren erlegtes Wild', 'Sie jagen nur auf Sicht'], a: 0, x: 'Bracken sind Laufhunde, die „spurlaut“ jagen – also bellend auf der Spur folgen, oft weit und lange.' },
  { id: 'q13', q: 'Wofür wurden Dackel ursprünglich gezüchtet?', o: ['Für die Jagd unter der Erde (Dachs, Fuchs)', 'Als Hütehunde', 'Als Wachhunde für Höfe'], a: 0, x: 'Teckel sind Erdhunde: mutig, selbstständig, ausdauernd beim Buddeln – und bellfreudig.' },
  { id: 'q14', q: 'Wie lange schlafen erwachsene Hunde laut Messstudien im Schnitt pro Tag?', o: ['Rund 11 Stunden – plus viele Ruhephasen', '4–6 Stunden', '20–22 Stunden'], a: 0, x: 'Gemessen wurden im Schnitt knapp 11 Stunden Schlaf (Spanne ca. 8–13,5 h). Mit Dösen und Ruhen kommen viele Hunde auf 16–20 Stunden. Übermüdung macht reizbar und verschlechtert das Lernen.' },
  { id: 'q15', q: 'Was ist bei einem Notfall-Pfiff am wichtigsten?', o: ['Er wird immer mit einem Jackpot belohnt und selten benutzt', 'Er wird bei jeder Gelegenheit benutzt', 'Er wird nur bei Wildsichtung geübt'], a: 0, x: 'So entsteht durch klassische Konditionierung eine fast reflexartige Reaktion.' },
  { id: 'q16', q: 'Was ist das Premack-Prinzip?', o: ['Ein wahrscheinliches Verhalten (z. B. Schnüffeln) belohnt ein weniger wahrscheinliches (z. B. lockere Leine)', 'Belohnung nur mit Futter', 'Strafe durch Ignorieren'], a: 0, x: 'Du nutzt das, was dein Hund ohnehin will, als Belohnung.' },
  { id: 'q17', q: 'Sind Stachelhalsbänder im Hundetraining in Deutschland erlaubt?', o: ['Nein, schmerzhafte Mittel sind bei Ausbildung und Training verboten', 'Ja, mit Sachkundenachweis', 'Ja, bei großen Hunden'], a: 0, x: 'Seit 2022 verbietet § 2 Tierschutz-Hundeverordnung Stachelhalsbänder und andere schmerzhafte Mittel bei Ausbildung, Erziehung und Training.' },
  { id: 'q18', q: 'Was ist „Trigger-Stacking“?', o: ['Mehrere Stressoren addieren sich, bis der Hund überreagiert', 'Ein Trick mit Stapeln', 'Mehrere Signale gleichzeitig'], a: 0, x: 'Nach einem stressigen Erlebnis braucht der Körper Zeit zum Abbau. Darum reagiert ein Hund manchmal „aus heiterem Himmel“.' },
  { id: 'q19', q: 'Was zeigt „Wedeln“ grundsätzlich an?', o: ['Erregung – nicht automatisch Freude', 'Immer Freude', 'Immer Unterwerfung'], a: 0, x: 'Ein steif und hoch wedelnder Hund kann angespannt sein. Achte auf den ganzen Körper.' },
  { id: 'q20', q: 'Welches ist ein typisches Stress-/Beschwichtigungssignal?', o: ['Lefzen lecken ohne Futter, Gähnen, Wegschauen', 'Tiefer Schlaf', 'Weicher, lockerer Körper'], a: 0, x: 'Diese kleinen Signale zeigen früh, dass dem Hund etwas unangenehm ist.' },
  { id: 'q21', q: 'Wie gehst du beim Alleinbleib-Training am besten vor?', o: ['Variable, kleine Schritte unterhalb der Stressgrenze', 'Jeden Tag die Zeit verdoppeln', 'Gleich mehrere Stunden, er gewöhnt sich dran'], a: 0, x: 'Variable Dauer verringert die Erwartungsangst. Steigere um 10–20 %, nicht sprunghaft.' },
  { id: 'q22', q: 'Wann gilt in vielen Bundesländern eine allgemeine Leinenpflicht in Wald und Feld?', o: ['Brut- und Setzzeit, etwa von April bis Mitte Juli', 'Nur im Winter', 'Nie'], a: 0, x: 'Die genauen Zeiten und Regeln unterscheiden sich je nach Bundesland und Kommune.' },
  { id: 'q23', q: 'Was ist „Desensibilisierung und Gegenkonditionierung“?', o: ['Reiz in geringer Intensität + etwas Tolles, langsam steigern → die Emotion ändert sich', 'Reiz so lange aushalten, bis der Hund aufgibt', 'Reiz komplett vermeiden'], a: 0, x: 'Die zweite Antwort beschreibt „Flooding“, das Angst oft verstärkt und tierschutzrelevant sein kann.' },
  { id: 'q24', q: 'Warum sind Leinenkontakte unter Hunden oft heikel?', o: ['Die Hunde können nicht ausweichen, die Leine überträgt Spannung', 'Weil Hunde an der Leine dominant werden', 'Sind sie nicht'], a: 0, x: 'Kurze, freiwillige Kontakte mit lockerer Leine sind besser – oder gar keine.' },
  { id: 'q25', q: 'Welche Impfungen sind laut StIKo-Vet-Leitlinie 2025 beim Hund Core-Impfungen?', o: ['Staupe, Parvovirose und Leptospirose', 'Nur Tollwut', 'Zwingerhusten und Borreliose'], a: 0, x: 'Tollwut ist seit 2025 keine Core-Impfung mehr, weil Deutschland frei von terrestrischer Tollwut ist – für Auslandsreisen bleibt sie Pflicht.' },
  { id: 'q26', q: 'Dein Hund hat plötzlich wackelige Hinterbeine und will sich nicht bewegen. Was tust du?', o: ['Sofort in die Tierklinik – Verdacht auf Bandscheibenvorfall', 'Abwarten bis morgen', 'Mehr bewegen, damit es sich lockert'], a: 0, x: 'Neurologische Ausfälle sind ein Notfall. Je schneller behandelt wird, desto besser die Chancen.' },
  { id: 'q27', q: 'Was ist die beste Reaktion, wenn dein Hund etwas Gefährliches im Maul hat?', o: ['Tauschen gegen etwas Besseres / Futterregen', 'Hinterherrennen', 'Laut schimpfen'], a: 0, x: 'Hinterherrennen wird zum Spiel oder führt zum Runterschlucken.' },
  { id: 'q28', q: 'Was ist das Ziel der Übung „Wild anzeigen“?', o: ['Stehen und Schauen statt Hetzen wird belohnt', 'Den Hund ans Wild heranführen', 'Wild verscheuchen'], a: 0, x: 'Ein früher Teil der Jagdsequenz wird verstärkt und zum neuen Endpunkt gemacht.' },
  { id: 'q29', q: 'Welche Aussage über „Dominanz“ und „Rudelführer“ stimmt?', o: ['Das Konzept, der Mensch müsse sich als „Alpha“ durchsetzen, gilt als wissenschaftlich überholt', 'Hunde wollen den Menschen ständig unterwerfen', 'Man muss als Erster durch die Tür gehen'], a: 0, x: 'Die frühen Wolfsstudien wurden später widerlegt. Hunde lernen über Konsequenzen, nicht über Rangkämpfe mit Menschen.' },
  { id: 'q30', q: 'Was ist bei Hitze ein guter Test für den Asphalt?', o: ['Handrücken 7 Sekunden auf den Boden', 'Fuß mit Schuh draufstellen', 'Wetter-App'], a: 0, x: 'Ist es für deine Hand zu heiß, ist es auch für die Pfoten zu heiß.' },
  { id: 'q31', q: 'Wie oft gibst du ein Signal?', o: ['Einmal', 'So oft, bis er reagiert', 'Immer dreimal'], a: 0, x: 'Wiederholte Signale lehren den Hund, dass erst das x-te gilt.' },
  { id: 'q32', q: 'Wann wird Gelerntes besonders gut gefestigt?', o: ['Im Schlaf nach dem Training', 'Beim Toben direkt danach', 'Gar nicht ohne Wiederholung am selben Tag'], a: 0, x: 'Studien an Hunden zeigen: Schlaf nach dem Lernen verbessert die Gedächtnisleistung.' },
  { id: 'q33', q: 'Was macht eine gute Begrüßung von Besuch aus?', o: ['Besuch ignoriert den Hund zuerst, dann ruhige Begrüßung bei 4 Pfoten am Boden', 'Aufgeregte Begrüßung', 'Hund anspringen lassen, er freut sich ja'], a: 0, x: 'Ruhe wird belohnt, Anspringen nicht.' },
  { id: 'q34', q: 'Welche Leine ist für das Leinenführigkeitstraining ungeeignet?', o: ['Flexi-/Rollleine', '2–3 m Führleine', 'Verstellbare Führleine'], a: 0, x: 'Rollleinen stehen immer unter Zug – der Hund lernt: Zug bringt mich voran.' },
  { id: 'q35', q: 'Wie oft sollte ein Hund mit erhöhtem Parasitenrisiko (frisst Mäuse, jagt) laut ESCCAP etwa entwurmt bzw. untersucht werden?', o: ['Bis zu monatlich, je nach Risiko', 'Einmal im Leben', 'Nie, wenn er gesund aussieht'], a: 0, x: 'ESCCAP empfiehlt eine risikobasierte Häufigkeit: mindestens 4×/Jahr bei unbekanntem Risiko, bei hohem Risiko (z. B. Mäusefressen → Bandwürmer) bis zu monatlich.' },
  { id: 'q36', q: 'Was ist die „Eskalationsleiter“?', o: ['Abfolge von leisen Signalen (Gähnen, Wegdrehen) über Knurren bis zum Beißen', 'Ein Trainingsgerät', 'Ein Trick'], a: 0, x: 'Wer die frühen Stufen erkennt, kann Konflikte rechtzeitig entschärfen.' },
];
