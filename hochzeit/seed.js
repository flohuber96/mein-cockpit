'use strict';
/* ───────── Startdaten der Hochzeits-App ─────────
   Alles hier wird beim ersten Öffnen einmalig in die App übernommen (jeder Eintrag nur einmal,
   erkennbar an seiner festen id). Danach gehört alles dir: ändern und löschen geht in der App,
   gelöschte Einträge kommen nicht zurück.

   NEUE Orte nachliefern: unten bei SEED.places eintragen (feste, eindeutige id!) – sie erscheinen
   dann beim nächsten Öffnen automatisch, ohne vorhandene Daten zu überschreiben.

   Ort-Felder (alle optional außer id/name/type):
     type      'venue' Location · 'stay' Unterkunft · 'civil' Standesamt · 'other' Sonstiges
     status    'idee' · 'angefragt' · 'antwort' · 'reserviert' · 'gebucht' · 'abgesagt'
     role      nur Unterkunft: 'main' Haupt-Unterkunft · 'alt' Alternative
     near      nur Unterkunft: id der Location, zu der sie gehört
     address   Adresse / Ort            kmA / kmB   Autokilometer ab Ampfing / ab Nürtingen
     price     Zahl in €              unit        'total' pauschal · 'person' p. Person · 'night' p. Nacht · 'pn' p. Person & Nacht
     nights    nur Unterkunft: Nächte  capacity    Personen (Location) bzw. Betten (Unterkunft)
     rooms     Zimmer/Einheiten        contact     Ansprechpartner / Telefon / Mail
     reqDate   'JJJJ-MM-TT' Anfrage gesendet am
     info      Beschreibung / Infos    fav         true = Favorit
     links     [{ label, url }]        photos      [Bild-URL, …]
     notes     [{ id, ts, text }]      Kommentare
*/

(function () {
  // Rohliste exakt wie geliefert; Schreibweise wird nur vereinheitlicht („Lewi+1“ → „Lewi +1“).
  const fix = n => n.trim().replace(/\s*\+\s*1$/, ' +1').replace(/^(kind)\s*(\d)$/i, 'Kind $2').replace(/^./, c => c.toUpperCase()).replace(/ (\w)/g, (m, c) => ' ' + c.toUpperCase());
  const isChild = n => /(^|\s)kind(\s*\d)?$/i.test(n.trim());

  const LIST = [
    // [Seite, Kategorie, Namen …]   core = Kernliste · opt = Optional · sta = Optional, nur Standesamt
    ['fee', 'core', 'Oli', 'Britta', 'Lewi', 'Lewi+1', 'Gina', 'Lukas', 'Kind', 'Lena', 'Nico', 'Kind', 'Lilly', 'Lilly+1', 'Felix', 'Hannah'],
    ['flo', 'core', 'Kathi', 'Sepp', 'Bene', 'Maria', 'Kind1', 'Kind2', 'Kili', 'Kili+1', 'Josi', 'Josi +1', 'Ben', 'Ben +1', 'Ida', 'Ida +1',
      'Vinz', 'vinz+1', 'Kind1', 'kind2', 'Michi', 'Michi +1', 'kind'],
    ['fee', 'opt', 'Alina', 'Vicky', 'Jakob', 'Judith', 'Patrick', 'Mara', 'Mara+1'],
    ['flo', 'opt', 'Steve', 'Antonio', 'Antonio +1', 'Alex', 'alex+1', 'niki', 'niki+1', 'Robert', 'robert+1', 'Robert kind', 'tobi', 'tobi+1'],
    ['fee', 'sta', 'Oma', 'Opa', 'Oma', 'Opa'],
    ['flo', 'sta', 'Tobias', 'Tobias+1', 'Christina'],
  ];

  const guests = [{ id: 'g000', name: 'Fee', side: 'paar', tier: 'core', child: false, rsvp: 'zu', stay: '', note: '', o: 1 },
                  { id: 'g001', name: 'Flo', side: 'paar', tier: 'core', child: false, rsvp: 'zu', stay: '', note: '', o: 2 }];
  let n = 2;
  for (const [side, tier, ...names] of LIST) {
    for (const raw of names) {
      n++;
      guests.push({ id: 'g' + String(n).padStart(3, '0'), name: fix(raw), side, tier, child: isChild(raw), rsvp: 'offen', stay: '', note: '', o: n });
    }
  }

  const tasks = ['Hochzeitsdatum festlegen', 'Locations sichten und anfragen', 'Unterkünfte für die Gäste anfragen',
    'Standesamt: Termin und Unterlagen', 'Gästeliste finalisieren (Optionale entscheiden)', 'Budget festlegen', 'Save-the-Date verschicken']
    .map((text, i) => ({ id: 't' + (i + 1), text, done: false, o: i + 1 }));

  // Locations (Stand: Links von Flo; Details aus der Websuche, noch NICHT auf den Webseiten selbst geprüft).
  // Preise, Kilometer, Kontakte und Fotos werden ergänzt, sobald die Seiten gelesen werden können.
  const SRC = 'Quelle: Websuche, noch nicht auf der Webseite geprüft. ';
  const mk = (i, o) => ({ type: 'venue', status: 'idee', fav: false, role: '', near: '', address: '', kmA: '', kmB: '', price: '', unit: 'total', nights: '', capacity: '', rooms: '', contact: '', reqDate: '', info: '', links: [], photos: [], notes: [], ...o, id: 'p-' + i, o: 100 + Object.keys(PLACE_IDS).length });
  const PLACE_IDS = {};
  const places = [
    ['severins', { name: 'Severins – The Alpine Retreat', address: 'Stubenbach 273, Lech am Arlberg (Österreich)', links: [{ label: 'Restaurant', url: 'https://www.severins-lech.at/essen-und-trinken/restaurant/' }],
      main: 'Nur 9–10 Zimmer – vermutlich zu klein für alle Gäste; Hochzeitsangebot unklar', info: SRC + 'Kleines Luxus-Hotel (9–10 Zimmer/Suiten, dazu eine „Residence“ für 8 Personen); privates Dinner im Weinkeller möglich. Hochzeitsangebot: nicht gefunden – direkt anfragen.' }],
    ['luesnerhof', { name: 'Naturhotel Lüsnerhof', address: 'Lüsen, Südtirol (Italien)', contact: 'Tel. +39 0472 413633', links: [{ label: 'Webseite', url: 'https://www.luesnerhof.it' }],
      main: 'Zimmer ab ca. 99 € p. P.; Hochzeitsangebot unklar → anfragen', info: SRC + 'Naturhotel in Lüsen bei Brixen. Zimmerpreise laut Portalen ca. 99–190 € pro Person/Nacht (je nach Zimmer und Saison, Quellen widersprüchlich). Hochzeitsangebot: nicht gefunden – direkt anfragen.' }],
    ['fermesdemarie', { name: 'Les Fermes de Marie', address: 'Megève (Frankreich)', capacity: 200, links: [{ label: 'Hochzeiten & Events', url: 'https://www.fermesdemarie.com/en/hiver/weddings-and-events' }],
      main: 'Groß genug (Saal bis ~200), aber nur Sommer-Privatisierung und 5★-Preisniveau', info: SRC + 'Luxushotel (5★) in Megève. Hochzeiten/Privatisierung vor allem im Sommer (laut FAQ öffnet das Haus dann exklusiv für Hochzeiten und Events, bevor Anfang Juli der normale Betrieb startet). Veranstaltungsräume: bis ca. 200 Personen sitzend, größter Saal „Bouquetin“ (160 m²). Zimmerzahl je nach Quelle 67–79. Preise: nicht gefunden.' }],
    ['laposch', { name: 'LaPosch', address: '', links: [{ label: 'Hochzeiten', url: 'https://www.laposch.com/de/genuss/hochzeiten/' }],
      main: 'Ort und Details noch offen', info: SRC + 'Gastgeber Amelie und Dominik Posch, Hotel nahe der Loisach (Region/Adresse noch klären). Hochzeitsseite vorhanden, Details noch nicht gelesen.' }],
    ['kolfuschgerhof', { name: 'Chalet Kolfuschgerhof', fav: true, address: 'Kolfuschg / Colfosco, Alta Badia, Südtirol (Italien)', links: [{ label: 'Online-Anfrage', url: 'https://www.chaletkolfuschgerhof.it/de/online-anfrage.asp' }],
      main: 'Favorit – Haus noch eindeutig zuordnen, Hochzeit möglich?', info: SRC + 'In der Suche gefunden: „Kolfuschgerhof Mountain Resort“ (5★-Hotel in Kolfuschg, Junior-Suiten im Chalet-Stil). Ob das mit dem „Chalet Kolfuschgerhof“ identisch ist, noch prüfen. Favorit.' }],
    ['passieu', { name: 'La Ferme du Passieu', fav: true, address: 'Saint-Nicolas-la-Chapelle (Frankreich)', links: [{ label: 'Webseite', url: 'https://lafermedupassieu.com' }],
      main: 'Favorit – eher kleine Gesellschaft, Kapazität/Betten prüfen', info: SRC + 'Laut Hochzeitsfotografen-Verzeichnis ein „Luxus-Hideaway“ und Hochzeitslocation, eher für kleinere Gesellschaften. Unterbringung, Preise, Kapazität: nicht gefunden. Favorit.' }],
    ['chiemgauhof', { name: 'Chiemgauhof', fav: true, address: '', links: [{ label: 'Bildergalerie', url: 'https://www.chiemgauhof.com/de/bildergalerie.html' }],
      main: 'Favorit – Details folgen', info: 'Favorit. In der Websuche nichts Eindeutiges gefunden – Details folgen, sobald die Webseite gelesen werden kann.' }],
  ].map(([id, o]) => { PLACE_IDS[id] = 1; return mk(id, o); });

  window.SEED = { guests, places, tasks };
})();
