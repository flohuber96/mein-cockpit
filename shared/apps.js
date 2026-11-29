/* ═══════════════════════════════════════════════════════════════════
   Mein Cockpit – zentrale App-Liste mit Versionen und Update-Verlauf
   EINZIGE Stelle für Version, Name und Verlauf aller Apps.
   • Aktuelle Version = oberster (neuester) Eintrag in "history".
   • Neue Version eintragen:  node tools/apps.mjs release <id> <version> "Kurze Beschreibung"
   • Neue App / externe App:  Eintrag ergänzen ("path" für Apps in diesem Ordner,
                              "url" für Apps, die woanders liegen) und  node tools/apps.mjs sync
   Der Block zwischen DATA-START und DATA-END wird vom Skript umgeschrieben (gültiges JSON lassen).
   ═══════════════════════════════════════════════════════════════════ */
window.COCKPIT_APPS = /*DATA-START*/[
  {"id":"essen","path":"essen/","name":"Haushalt","title":"Haushalt","desc":"Essensplan, Rezepte, Einkauf, Routinen & To-dos","history":[
    {"v":"6.2","d":"2026-11-29","t":"Versionsanzeige und Update-Verlauf oben im Kopf, Zugang über „Apps“"},
    {"v":"6.1","d":"2026-11-24","t":"Neue Oliv-Farbpalette und einheitlicher Aufbau wie in allen Apps"},
    {"v":"6.0","d":"2026-11-23","t":"Routinen, Wissen und To-dos in einer App – aus dem Essensplaner wird der Haushalt"},
    {"v":"5.1","d":"2026-11-20","t":"Fortlaufender Plan, Einkauf nach Supermarkt-Abteilungen, weniger Rezepte"},
    {"v":"5.0","d":"2026-11-20","t":"Rezeptanalyse, Fotos-Grundlage, Filter und Timer"},
    {"v":"4.1","d":"2026-11-13","t":"Feinschliff nach ersten Tests"},
    {"v":"4.0","d":"2026-11-13","t":"iPad-Layout, robusterer Speicher, sicherer Datenbank-Abgleich"},
    {"v":"3.3","d":"2026-11-11","t":"Essens-Tinder: Rezepte bewerten (Fee & Flo), Ranking und Vorschläge"},
    {"v":"3.2","d":"2026-11-09","t":"Online-Datenbank (Sync) und iPhone-Feinschliff: kein Zoom beim Antippen, ab iOS 14"},
    {"v":"3.1","d":"2026-11-08","t":"Fisch & Meeresfrüchte: 53 neue Rezepte und Fisch-Filter"},
    {"v":"3.0","d":"2026-11-08","t":"500 neue Rezepte, Protein-Anteil und Kochmodus"},
    {"v":"2.0","d":"2026-11-08","t":"Bring!-Einkaufsliste, 182 vegetarische Rezepte und Nährwerte"},
    {"v":"1.0","d":"2026-11-08","t":"Erste Version als Essensplaner für den iPhone-Home-Bildschirm"}
  ]},
  {"id":"baby","path":"baby/","name":"Baby","title":"Baby-Tagebuch","desc":"Fläschchen, Windeln und Statistik","history":[
    {"v":"2.4","d":"2026-11-29","t":"Versionsanzeige und Update-Verlauf oben im Kopf, Zugang über „Apps“"},
    {"v":"2.3","d":"2026-11-24","t":"Neue Oliv-Farbpalette und einheitlicher Aufbau wie in allen Apps"},
    {"v":"2.2","d":"2026-11-23","t":"Farbpalette Oliv & Beige"},
    {"v":"2.1","d":"2026-11-23","t":"Zubereitung wählbar: Milchautomat (Stufe) oder per Hand (Löffel)"},
    {"v":"2.0","d":"2026-11-23","t":"Aufgeräumtes Layout, jetzt nur noch für Fläschchen"},
    {"v":"1.6","d":"2026-11-23","t":"Schutz vor Datenverlust, bessere Bedienung und Anzeige"},
    {"v":"1.5","d":"2026-11-20","t":"Schlaf-Knopf und Schlaf-Statistik entfernt"},
    {"v":"1.4","d":"2026-11-20","t":"Übersichtlicher: ohne Brust und To-do, Vitamin D als Kachel, Pulver/Wasser"},
    {"v":"1.3","d":"2026-11-11","t":"Zeitrad schließt sich nicht mehr, „nächste“ steht mittig"},
    {"v":"1.2","d":"2026-11-09","t":"To-do-Seite mit Wochentagen und Filter, Mahlzeiten-Timer mit einstellbarer Optimalzeit"},
    {"v":"1.1","d":"2026-11-09","t":"Server-Sync über Supabase (mehrere Handys, offline-fähig) und iPhone-Feinschliff"},
    {"v":"1.0","d":"2026-11-09","t":"Stillen, Flasche, Schlaf, Windeln und To-dos tracken"}
  ]},
  {"id":"hund","path":"hund/","name":"Hund","title":"Hunde-Coach","desc":"Tagesplan, Übungen, Gassi & Wissen","history":[
    {"v":"1.4","d":"2026-11-29","t":"Versionsanzeige und Update-Verlauf oben im Kopf, Zugang über „Apps“"},
    {"v":"1.3","d":"2026-11-29","t":"Klarer Lernpfad mit Voraussetzungen, neue Themen und eine Fehlerbehebung"},
    {"v":"1.2","d":"2026-11-24","t":"Neue Oliv-Farbpalette und einheitlicher Aufbau wie in allen Apps"},
    {"v":"1.1","d":"2026-11-23","t":"Tagesplan, Übungsmodus, Kommentare & Auswertung, Familie, geprüfte Methoden"},
    {"v":"1.0","d":"2026-11-23","t":"Erste Version: Erziehung für den Dackel-Bracke-Mix"}
  ]},
  {"id":"koerper","path":"koerper/","name":"Körper","title":"Körper-Coach","desc":"Tagesform, Beschwerden, Kraft, Mobility & Rad","history":[
    {"v":"2.2","d":"2026-11-29","t":"Versionsanzeige und Update-Verlauf oben im Kopf, Zugang über „Apps“"},
    {"v":"2.1","d":"2026-11-29","t":"Routine-Assistent, 14 neue Routinen, Favoriten-Stern, Animation melden"},
    {"v":"2.0","d":"2026-11-24","t":"Training-App ist im Körper-Coach aufgegangen, Daten werden automatisch übernommen"},
    {"v":"1.8","d":"2026-11-24","t":"Neue Oliv-Farbpalette und einheitlicher Aufbau wie in allen Apps"},
    {"v":"1.7","d":"2026-11-19","t":"Fehlerhafte Bewegungsdarstellungen korrigiert"},
    {"v":"1.6","d":"2026-11-17","t":"Eigene Kraft-Vorlagen, Anstrengung, Übungssuche, Mobility-Verlauf und Ansagen"},
    {"v":"1.5","d":"2026-11-16","t":"Wochenplan, Kalender, Wochenbericht, messbare Tests, Schmerzverlauf, Muskel-Bilanz"},
    {"v":"1.4","d":"2026-11-16","t":"Rad: Zonentabelle, Trainingseinheiten mit Watt-Vorgaben, Puls-Zonen, Verlaufskurve"},
    {"v":"1.3","d":"2026-11-16","t":"Ausrüstungs-Filter mit Profilen und automatischem Ersatz"},
    {"v":"1.2","d":"2026-11-15","t":"Bewegungs-Animationen und Rad-Analyse auf Profi-Niveau"},
    {"v":"1.1","d":"2026-11-14","t":"Schutz vor Datenverlust beim Online-Abgleich"},
    {"v":"1.0","d":"2026-11-14","t":"Erste Version: Kraft, Mobility, Körper, Rad und Wohlbefinden"}
  ]},
  {"id":"kaffee","path":"kaffee/","name":"Kaffee","title":"Kaffee-Logbuch","desc":"Espresso-Shots tracken & einstellen","history":[
    {"v":"2.6","d":"2026-11-29","t":"Versionsanzeige und Update-Verlauf oben im Kopf, Zugang über „Apps“"},
    {"v":"2.5","d":"2026-11-29","t":"Sortenleiste rastet mit korrektem Randabstand ein"},
    {"v":"2.4","d":"2026-11-29","t":"Sortenleiste, Einstellungs-Leiste, schlankere Kacheln, fester Speichern-Knopf"},
    {"v":"2.3","d":"2026-11-24","t":"Neue Oliv-Farbpalette und einheitlicher Aufbau wie in allen Apps"},
    {"v":"2.2","d":"2026-11-21","t":"Schwachstellen aus der Analyse behoben"},
    {"v":"2.1","d":"2026-11-20","t":"Neues Eingabe-Layout, feste Diagramm-Achsen, freie Dosis"},
    {"v":"2.0","d":"2026-11-19","t":"Radikal vereinfacht: pro Sorte Eingabe, Diagramm und Historie"},
    {"v":"1.3","d":"2026-11-15","t":"Klarere Anzeige, „Dein Weg“ pro Bohne und Wissensseite"},
    {"v":"1.2","d":"2026-11-14","t":"Melitta Bella Crema und Decaf zu einer Sorte zusammengefasst"},
    {"v":"1.1","d":"2026-11-14","t":"Notizbuch-Daten übernommen (34 Shots, 4 Sorten)"},
    {"v":"1.0","d":"2026-11-14","t":"Espresso-Shots tracken mit Dial-in-Empfehlung"}
  ]},
  {"id":"hochzeit","path":"hochzeit/","name":"Hochzeit","title":"Hochzeitsplaner","desc":"Gäste, Locations, Unterkünfte & Anfragen","history":[
    {"v":"1.1","d":"2026-11-29","t":"Versionsanzeige und Update-Verlauf oben im Kopf, Zugang über „Apps“"},
    {"v":"1.0","d":"2026-11-29","t":"Gästeliste, Orte mit Anfragestatus, Unterkunft-Kapazität, Kosten & Aufgaben"}
  ]}
]/*DATA-END*/;

(function () {
  var apps = window.COCKPIT_APPS;
  function get(id) { for (var i = 0; i < apps.length; i++) if (apps[i].id === id) return apps[i]; return null; }
  function version(a) { return a && a.history && a.history[0] ? a.history[0].v : ''; }
  window.CockpitApps = {
    list: function () { return apps; },
    get: get,
    version: function (id) { return version(get(id)); },
    // z. B. „Kaffee-Logbuch v2.6“
    label: function (id) { var a = get(id); return a ? (a.title || a.name) + ' v' + version(a) : ''; }
  };
})();
