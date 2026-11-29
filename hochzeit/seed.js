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

  window.SEED = { guests, places: [], tasks };
})();
