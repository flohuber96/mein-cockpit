'use strict';
/* ═══════════════════════════════════════════════════════════════════════════
   RAD-VORBEREITUNG · Projektdaten (Stand der Google-Drive-Dateien im Ordner „Rad“)
   Quellen:
   - „Fahrrad“ (Google Doc, 22.02.2026): Masterplan Großglockner Classic 2026 – Sub 2h
   - „training metrics complete.xlsx“ (24.06.2026): alle Sessions mit Watt, Puls, TSS
   - „Fahrrad-Aktivitäten Export“ + „MyWhoosh-Aktivitäten Export“: Distanzen ab 09/2025
   - „Rennrad-Leistungsuebersicht_V3_Vollstaendig“: Zusammenführung Signa/Onelapfit/MyWhoosh
   - „leistung fahrrad“ (Tabelle): Leistungsrechner mit Glockner-Szenarien
   ═══════════════════════════════════════════════════════════════════════════ */
window.RAD = {
  // ── Ziel & Athlet (Masterplan, Abschnitt 1) ──
  plan: {
    title: 'Großglockner Classic 2026',
    goalMin: 120,
    created: '2026-02-22',
    athlete: { age: 29, cm: 181, kg: 85, kgGoal: 79, ftp: 220, ftpGoal: 270 },
    focus: 'Steigerung des Leistungsgewichts von 2,59 W/kg auf ~3,42 W/kg.'
  },

  // ── Strecke: Bruck (757 m) → Ferleiten/Mautstelle (1.151 m) → Fuscher Törl (2.428 m)
  //    27,3 km · 1.672 Hm laut Masterplan. Abschnitte nach der Pacing-Strategie,
  //    der Schlussteil ab 2.000 m ist getrennt, weil dort ~10 % weniger Leistung eingeplant sind.
  course: {
    km: 27.3, hm: 1672,
    segs: [
      { n: 'Bruck → Ferleiten', km: 14.0, from: 757, to: 1151, tip: 'Konservativ im Windschatten fahren, Körner sparen.' },
      { n: 'Mautstelle → 2.000 m', km: 8.85, from: 1151, to: 2000, tip: 'In den K3-Rhythmus wechseln, konstante Leistung an der Schwelle halten.' },
      { n: '2.000 m → Ziel', km: 4.45, from: 2000, to: 2428, alt: true, tip: 'Weniger Sauerstoff: Leistung um ca. 10 % zurücknehmen, gleichmäßig bleiben.' }
    ]
  },

  // ── Rad (Masterplan, Abschnitt 2) ──
  bike: {
    n: 'Cannondale CAAD10',
    specs: [
      ['Rahmen', 'Cannondale Aluminium, Rahmenhöhe 56 cm'],
      ['Gruppe', 'Shimano Ultegra (Schaltwerk, Bremsen)'],
      ['Kurbel', 'FSA SL-K Light Carbon, 110 mm BCD'],
      ['Übersetzung', '50/34 vorne · 11-28 hinten (Upgrade auf 11-32 geplant)'],
      ['Laufräder', 'Mavic Ksyrium Elite'],
      ['Reifen', 'Continental Grand Prix 5000'],
      ['Letzter Service', '10/2022 – neue Züge, Lager gewartet, Räder zentriert']
    ],
    service: '2022-10',
    parts: [
      { id: 'cas', n: 'Kassette', m: 'Shimano Ultegra CS-R8000 (11-32T)', pn: 'ICSR800011132' },
      { id: 'rd', n: 'Schaltwerk', m: 'Shimano Ultegra RD-R8000-GS (mittellanger Käfig)', pn: 'IRDR8000GS' },
      { id: 'ch', n: 'Kette', m: 'Shimano CN-HG701-11 (116 Glieder)', pn: 'ICNHG70111116' }
    ],
    chainrings: [50, 34],
    cassettes: { now: [11, 12, 13, 14, 15, 17, 19, 21, 23, 25, 28], up: [11, 12, 13, 14, 16, 18, 20, 22, 25, 28, 32] }
  },

  // ── Wochenplan (Masterplan, Abschnitt 3) – Index 0 = Montag ──
  week: [
    { d: 'Mo', am: 'Zirkel A: Beine & Core', pm: 'Recovery Spin (45′ Z1 locker)', f: 'Kraft & Erholung', k: 'ez' },
    { d: 'Di', am: '', pm: 'Key Session: Sweet Spot', f: 'FTP-Steigerung', k: 'key', w: 'ss' },
    { d: 'Mi', am: '', pm: 'Fußballtennis (Puls < 130 bpm)', f: 'Aktive Regeneration', k: 'ez' },
    { d: 'Do', am: 'Zirkel B: Oberkörper & Pull', pm: 'Key Session: K3 Bergreiz', f: 'Bergkraft', k: 'key', w: 'k3' },
    { d: 'Fr', am: 'Ruhetag', pm: '', f: 'Absolute Erholung', k: 'rest' },
    { d: 'Sa', am: '', pm: 'Grundlage (2,5–3,5 h Z2)', f: 'Ausdauerhärte', k: 'long' },
    { d: 'So', am: 'Zirkel C: Ganzkörper', pm: 'Optional: Mobilisation/Yoga', f: 'Stabilität', k: 'ez' }
  ],

  // ── Workouts (Masterplan, Abschnitt 4) – Watt im Plan bei FTP 220 ──
  workouts: {
    ss: { n: 'Sweet Spot', where: 'MyWhoosh / Smarttrainer', steps: [['15′', 'Warm-up'], ['3 × 12′', '@ 210 W · 90 UpM', 210, 210], ['5′', 'Pause zwischen den Blöcken'], ['10′', 'Cool-down']], why: 'Hebt die Schwelle (FTP) mit vertretbarer Ermüdung.' },
    k3: { n: 'K3 Kraftausdauer', where: 'MyWhoosh / Smarttrainer', steps: [['15′', 'Warm-up'], ['4 × 8′', '@ 195–200 W · 55–60 UpM', 195, 200], ['4′', 'Pause zwischen den Blöcken']], why: 'Niedrige Trittfrequenz unter Last – genau das, was die steilen Rampen nach der Mautstelle verlangen.' }
  },
  circuits: [
    { n: 'Zirkel A · Beine & Core', ex: ['Bulgarian Split Squats (R/L)', 'Goblet Squats', 'Rumänisches Kreuzheben', 'Planks', 'Beinheben'] },
    { n: 'Zirkel B · Oberkörper & Pull', ex: ['Klimmzüge (oder Negative)', 'Liegestütze', 'Einarmiges Rudern', 'Schulterdrücken', 'Russian Twists'] },
    { n: 'Zirkel C · Ganzkörper', ex: ['Ganzkörper-Variante aus A und B'] }
  ],
  circuitRule: '45 s Belastung / 15 s Pause, zu Hause, unter 30 Minuten',
  cooldown: ['Pigeon Stretch (2 Min.)', 'Cobra Stretch (1,5 Min.)', "Child's Pose (1,5 Min.)"],

  // ── Ernährung (Masterplan, Abschnitt 5) ──
  food: { proteinG: 160, note: 'High-Protein zur Unterstützung des Muskelaufbaus bei gleichzeitigem Gewichtsmanagement.' },

  /* ── Sessions ──
     [Datum, Ort (i = indoor MyWhoosh, o = outdoor Tacho), Art, km, min, Hm, Ø Watt, Ø Puls, TSS, Notiz]
     Indoor-Watt und -Puls sind gemessen. Für Outdoor-Fahrten gibt es keine Wattmessung –
     ihre TSS-Werte in der Auswertung beruhen auf geschätzter Leistung (180/140/120 W). */
  sessions: [
    ['2026-06-12', 'i', 'Pacing/Tempo', 12.08, 32.0, 210, 167, 141, 31],
    ['2026-06-07', 'o', 'Hills', 27.72, 143.9, 1630, null, null, 161, 'Strecke und Höhenmeter passen zur Glockner-Auffahrt'],
    ['2026-06-07', 'o', 'Kurzstrecke', 2.33, 5.6, null, null, null, null, '3 kurze Teilstücke am selben Tag zusammengefasst'],
    ['2026-06-02', 'i', 'Endurance', 6.79, 20.2, 84, 150, 120, 16],
    ['2026-06-02', 'i', 'Endurance', 5.53, 13.2, 16, 122, 111, 7],
    ['2026-05-31', 'o', 'Recovery', 13.86, 35.6, 188, null, null, 24],
    ['2026-05-31', 'o', 'Recovery', 11.75, 30.9, 246, null, null, 21],
    ['2026-05-29', 'o', 'Hills', 40.90, 102.7, 585, null, null, 115],
    ['2026-05-29', 'o', 'Recovery', 10.58, 28.7, 165, null, null, 19],
    ['2026-05-26', 'o', 'Hills', 51.99, 139.9, 753, null, null, 156],
    ['2026-05-23', 'o', 'Hills', 58.99, 148.4, 779, null, null, 166],
    ['2026-05-22', 'o', 'Endurance', 24.59, 63.0, 428, null, null, 43],
    ['2026-05-21', 'i', 'Aerobic Capacity', 16.67, 45.2, 188, 153, 139, 36],
    ['2026-05-20', 'i', 'FTP Test', 11.96, 30.2, 136, 170, 141, 30],
    ['2026-05-19', 'i', 'VO2 Max', 8.84, 36.0, 212, 143, 131, 25],
    ['2026-05-18', 'i', 'Z2 Steady State', 21.29, 60.0, 237, 142, 125, 42],
    ['2026-05-09', 'o', 'Hills', 81.70, 210.4, 1206, null, null, 235],
    ['2026-04-29', 'o', 'Endurance', 25.17, 65.5, null, null, null, 44],
    ['2026-04-26', 'o', 'Long Ride', 80.06, 214.1, null, null, null, 106],
    ['2026-04-24', 'i', 'Aerobic Capacity', 20.36, 70.0, 485, 156, 137, 59],
    ['2026-04-21', 'i', 'Max Aerobic', 9.08, 34.0, 224, 162, 122, 31],
    ['2026-04-09', 'i', 'Intervals', 13.78, 31.7, 136, 189, 147, 39],
    ['2026-04-07', 'i', 'Climb', 21.84, 70.0, 449, 170, 142, 70],
    ['2026-04-05', 'i', 'Endurance', 18.10, 45.8, 192, 164, 138, 42],
    ['2026-04-03', 'i', 'Sweet Spot', 13.85, 58.0, 433, 161, 131, 52],
    ['2026-03-29', 'i', 'Endurance', 10.53, 32.5, 183, 160, 133, 29],
    ['2026-03-28', 'i', 'Aerobic Capacity', 26.54, 70.0, 294, 154, 126, 57],
    ['2026-03-23', 'i', 'Recovery', 15.25, 48.0, 188, 132, 122, 29],
    ['2026-03-22', 'i', 'Recovery', 11.93, 38.0, 243, 165, 135, 36],
    ['2026-03-21', 'i', 'Threshold', 10.28, 36.0, 280, 177, 149, 39],
    ['2026-03-17', 'i', 'Anaerobic Capacity', 4.60, 23.5, 188, 171, 145, 24],
    ['2026-03-17', 'i', 'FTP Test', 5.08, 31.2, 242, 155, 138, 26],
    ['2026-03-15', 'i', 'Intervals', 11.14, 44.0, 310, 157, 141, 37],
    ['2026-03-13', 'i', 'Z2 Steady State', 6.63, 59.0, 463, 143, 131, 42],
    ['2026-03-05', 'i', 'Endurance', 19.31, 51.0, 192, 150, 135, 40],
    ['2026-02-28', 'i', 'Aerobic Capacity', 16.04, 60.2, 365, 150, 138, 47],
    ['2026-02-23', 'i', 'VO2 Max', 20.75, 52.2, 212, 166, 157, 50],
    ['2026-02-21', 'i', 'Max Aerobic', 9.57, 38.0, 262, 162, 128, 34],
    ['2026-02-14', 'i', 'Endurance', 12.38, 71.2, 540, 153, 131, 57],
    ['2026-02-10', 'i', 'Climb', 9.20, 39.5, 235, 141, 129, 27],
    ['2026-02-03', 'i', 'Climb', 9.98, 40.0, 294, 170, 147, 40],
    ['2026-02-01', 'i', 'Climb', 5.01, 25.3, 190, 160, 142, 22],
    ['2026-01-20', 'i', 'Endurance', 8.65, 32.5, 202, 158, 134, 28],
    ['2026-01-17', 'i', 'Tempo', 25.57, 53.3, 80, 154, 130, 44],
    // Ab hier nur Distanz bekannt (MyWhoosh-Export ohne Details)
    ['2026-01-10', 'i', 'MyWhoosh', 26.82],
    ['2026-01-07', 'i', 'MyWhoosh', 20.70],
    ['2025-12-21', 'i', 'MyWhoosh', 35.04],
    ['2025-12-16', 'i', 'MyWhoosh', 7.07],
    ['2025-12-05', 'i', 'MyWhoosh', 21.04],
    ['2025-12-01', 'i', 'MyWhoosh', 21.59],
    ['2025-11-08', 'i', 'MyWhoosh', 21.99],
    ['2025-11-03', 'i', 'MyWhoosh', 7.55],
    ['2025-11-03', 'i', 'MyWhoosh', 0.73],
    ['2025-10-28', 'i', 'MyWhoosh', 13.69],
    ['2025-10-27', 'i', 'MyWhoosh', 4.02],
    ['2025-10-26', 'i', 'MyWhoosh', 1.75],
    ['2025-10-19', 'o', 'Long Ride', 81.02, 208.2, 640, null, null, null, '80 km über Tübingen · im Export auf den 20.09. datiert, Datum und Höhenmeter laut Leistungsrechner'],
    ['2025-09-20', 'o', 'Long Ride', 100.04, 273.2, 346, null, null, 135, '100 km über Tübingen mit Nico'],
    ['2025-09-20', 'o', 'Endurance', 43.32, 27.4, 17, null, null, null, 'Unplausibel (94,8 km/h) – vermutlich Aufzeichnungsfehler', 'bad'],
    ['2025-09-11', 'o', 'Endurance', 24.42, 67.6, null, null, null, 46]
  ],

  // ── Szenarien aus der Tabelle „leistung fahrrad“ (Glockner-Spalten) ──
  scenarios: [
    { kg: 86, bike: 10, min: 110 },
    { kg: 81, bike: 9, min: 110 },
    { kg: 76, bike: 8, min: 150 },
    { kg: 86, bike: 14, min: 190 }
  ],

  sources: [
    ['Fahrrad', 'Masterplan (Google Doc, Feb. 2026)', 'https://docs.google.com/document/d/1-SJUXKYeEtjAie9Rf8pWv9_VO17ZbxWkFoyrTLEK-9k/edit'],
    ['training metrics complete.xlsx', 'Sessions mit Watt, Puls, TSS (Juni 2026)', 'https://drive.google.com/file/d/1PkLJ1VHzjRqjekbOJNnjtKVvpO2gXJf3/view'],
    ['Fahrrad-Aktivitäten Export', 'Distanzen aller Quellen ab 09/2025', 'https://docs.google.com/spreadsheets/d/1VZgBlTIW7piXDbEcq7SXPtJIfAz__XPitCqGmofNjvg/edit'],
    ['Rennrad-Leistungsuebersicht V3', 'Signa · Onelapfit · MyWhoosh', 'https://docs.google.com/spreadsheets/d/1cenE4vtg3tlCMif5LWR8f1PiydIm1U68aQD3UfyIExw/edit'],
    ['leistung fahrrad', 'Leistungsrechner mit Glockner-Szenarien', 'https://docs.google.com/spreadsheets/d/1zbmZObLzk4j56-NEe9OO39TBDfUU_-4rAlOkHwSZZ2A/edit']
  ]
};
