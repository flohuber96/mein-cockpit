'use strict';
/* ═══════════════════════════════════════════════════════════════════════════
   TRAININGSCOACH · Wochenpläne aus dem Claude-Projekt „Trainingscoach“
   Der Coach hängt an jede Wochenplanung einen JSON-Block an (Format unten).
   Hier wird die Antwort eingefügt, gelesen, gespeichert (mit Online-Abgleich)
   und als Wochenansicht dargestellt. Ohne JSON-Block wird der Text angezeigt.
   Läuft vor app.js; nutzt deren Helfer erst zur Laufzeit.
   ═══════════════════════════════════════════════════════════════════════════ */

// Anweisung für das Claude-Projekt (wird in der App zum Kopieren angeboten)
const COACH_PROMPT = `## Ausgabe für meine Trainings-App
Beende jede Wochenplanung (und jede Anpassung eines Wochenplans) mit genau EINEM Codeblock vom Typ json im folgenden Format. Der normale Text davor bleibt wie gewohnt.

Regeln:
- Gültiges JSON, keine Kommentare, keine Abkürzungen wie "…".
- Datum immer JJJJ-MM-TT. "woche" = Montag der geplanten Woche.
- "dauer" in Minuten, Leistung in Watt, "gewicht" in kg.
- Jeden Tag Montag bis Sonntag aufführen; Ruhetage mit einer Einheit "art": "ruhe".
- "art" ist eine von: rad, kraft, mobility, lauf, sport, ruhe. "ort": indoor oder outdoor.
- "key": true für die wichtigsten Einheiten der Woche.
- "rueckblick.fahrten" = alle Radfahrten aus den neuen Exports seit dem letzten Plan.
- Felder ohne Wert weglassen.

\`\`\`json
{
  "format": "trainingscoach-1",
  "woche": "2026-12-07",
  "titel": "Aufbau 1 · Woche 2",
  "fokus": "Sweet Spot verlängern, Gewicht halten",
  "zusammenfassung": "2–3 Sätze: Was diese Woche wichtig ist und warum.",
  "stand": { "datum": "2026-12-06", "ftp": 235, "gewicht": 83.5, "ctl": 42, "atl": 50, "form": -8 },
  "tage": [
    { "datum": "2026-12-07", "einheiten": [
      { "titel": "Sweet Spot 3 × 12", "art": "rad", "ort": "indoor", "key": true, "dauer": 75, "tss": 70,
        "ziel": "3 × 12 min @ 210–215 W, 90 UpM",
        "schritte": [["15 min", "Warm-up locker"], ["3 × 12 min", "210–215 W, 90 UpM"], ["5 min", "Pause zwischen den Blöcken"], ["10 min", "Cool-down"]],
        "hinweis": "Wenn der Puls im letzten Block über 165 geht: auf 205 W runter." }
    ]}
  ],
  "rueckblick": {
    "text": "Kurz: Wie lief die letzte Woche?",
    "fahrten": [
      { "datum": "2026-12-01", "titel": "Endurance", "ort": "indoor", "km": 25.1, "dauer": 60, "hm": 300, "watt": 160, "puls": 135, "tss": 45 }
    ]
  },
  "hinweise": ["Kurze Punkte, z. B. Ernährung, Schlaf, Material."]
}
\`\`\``;

const ART = { rad: ['🚴', 'Rad'], kraft: ['🏋️', 'Kraft'], mobility: ['🧘', 'Mobility'], lauf: ['🏃', 'Laufen'], sport: ['⚽', 'Sport'], ruhe: ['😴', 'Ruhe'] };
const WD = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
const WDL = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];
const mondayOf = k => { const d = fromKey(k); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return dkey(d); };
const addD = (k, n) => { const d = fromKey(k); d.setDate(d.getDate() + n); return dkey(d); };
const isDate = k => typeof k === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(k) && !isNaN(fromKey(k));
const toNum = v => { if (v == null || v === '') return null; const n = typeof v === 'number' ? v : parseFloat(String(v).replace(',', '.')); return isNaN(n) ? null : n; };
const str = v => v == null ? '' : String(v).trim();
const weekLbl = w => { const a = fromKey(w), b = fromKey(addD(w, 6)); return a.getMonth() === b.getMonth() ? `${a.getDate()}.–${b.getDate()}. ${MONTHS[b.getMonth()]}` : `${a.getDate()}. ${MONTHS[a.getMonth()]} – ${b.getDate()}. ${MONTHS[b.getMonth()]}`; };

/* ───────── Antwort lesen ───────── */
function findJson(text) {
  const blocks = [...text.matchAll(/```[a-zA-Z-]*\s*\n([\s\S]*?)```/g)].map(m => ({ body: m[1], raw: m[0] }));
  const cands = blocks.length ? blocks.slice().reverse() : [{ body: text, raw: null }];
  for (const c of cands) {
    const s = c.body.indexOf('{'), e = c.body.lastIndexOf('}');
    if (s < 0 || e < s) continue;
    try {
      const j = JSON.parse(c.body.slice(s, e + 1).replace(/,\s*([}\]])/g, '$1'));
      if (j && typeof j === 'object' && (j.tage || j.woche || j.einheiten)) return { j, raw: c.raw || c.body.slice(s, e + 1) };
    } catch (err) { /* nächster Block */ }
  }
  return null;
}
function normUnit(u) {
  if (typeof u === 'string') return { titel: u, art: /ruhe|frei|pause/i.test(u) ? 'ruhe' : 'rad' };
  if (!u || typeof u !== 'object') return null;
  let art = str(u.art || u.typ || u.type).toLowerCase();
  if (!ART[art]) art = /kraft|zirkel|gym/.test(art) ? 'kraft' : /mob|yoga|dehn/.test(art) ? 'mobility' : /lauf|run/.test(art) ? 'lauf' : /ruhe|rest|frei/.test(art) ? 'ruhe' : /sport|fußball|fussball/.test(art) ? 'sport' : 'rad';
  const o = { titel: str(u.titel || u.name || u.title) || ART[art][1], art };
  const ort = str(u.ort).toLowerCase(); if (ort) o.ort = /in/.test(ort) ? 'indoor' : 'outdoor';
  ['dauer', 'tss', 'km', 'hm'].forEach(k => { const n = toNum(u[k]); if (n != null) o[k] = n; });
  ['ziel', 'hinweis', 'watt', 'puls', 'zone', 'zeit'].forEach(k => { if (str(u[k])) o[k] = str(u[k]); });
  if (Array.isArray(u.schritte)) o.schritte = u.schritte.map(s => Array.isArray(s) ? [str(s[0]), str(s[1])] : typeof s === 'object' && s ? [str(s.dauer || s.zeit || ''), str(s.text || s.ziel || s.beschreibung || '')] : ['', str(s)]).filter(s => s[0] || s[1]);
  if (u.key || u.wichtig) o.key = true;
  return o;
}
function normPlan(j) {
  const p = { format: str(j.format) || 'trainingscoach-1' };
  // Tage: mit Datum oder nur Wochentag
  const tageIn = Array.isArray(j.tage) ? j.tage : [];
  let woche = isDate(j.woche) ? mondayOf(j.woche) : null;
  if (!woche) { const d = tageIn.map(t => t && t.datum).find(isDate); woche = d ? mondayOf(d) : mondayOf(today()); }
  p.woche = woche; p.id = woche;
  p.titel = str(j.titel || j.title); p.fokus = str(j.fokus || j.focus); p.text = str(j.zusammenfassung || j.text || j.summary);
  const tage = {};
  tageIn.forEach(t => {
    if (!t || typeof t !== 'object') return;
    let d = isDate(t.datum) ? t.datum : null;
    if (!d && t.tag) { const i = WD.findIndex(w => str(t.tag).toLowerCase().startsWith(w.toLowerCase())); if (i >= 0) d = addD(woche, i); }
    if (!d) return;
    const us = (Array.isArray(t.einheiten) ? t.einheiten : t.einheit ? [t.einheit] : []).map(normUnit).filter(Boolean);
    tage[d] = (tage[d] || []).concat(us);
    if (str(t.notiz)) tage[d].note = str(t.notiz);
  });
  p.tage = Object.keys(tage).sort().map(d => ({ datum: d, einheiten: tage[d], notiz: tage[d].note || undefined }));
  if (j.stand && typeof j.stand === 'object') {
    const s = {}; ['ftp', 'gewicht', 'ctl', 'atl', 'form'].forEach(k => { const n = toNum(j.stand[k]); if (n != null) s[k] = n; });
    s.datum = isDate(j.stand.datum) ? j.stand.datum : woche;
    if (Object.keys(s).length > 1) p.stand = s;
  }
  const rb = j.rueckblick || j.review;
  if (rb && typeof rb === 'object') {
    p.rueckblick = { text: str(rb.text) };
    if (Array.isArray(rb.fahrten)) p.rueckblick.fahrten = rb.fahrten.filter(f => f && isDate(f.datum)).map(f => {
      const o = { datum: f.datum, titel: str(f.titel || f.art || f.name) || 'Radfahrt', ort: /in/i.test(str(f.ort)) ? 'indoor' : 'outdoor' };
      ['km', 'dauer', 'hm', 'watt', 'puls', 'tss'].forEach(k => { const n = toNum(f[k]); if (n != null) o[k] = n; });
      return o;
    });
  }
  if (Array.isArray(j.hinweise)) p.hinweise = j.hinweise.map(str).filter(Boolean);
  return p;
}
function parseCoach(text) {
  text = String(text || '').replace(/\r\n?/g, '\n').trim();
  if (!text) return null;
  const f = findJson(text);
  let p;
  if (f) { p = normPlan(f.j); p.md = text.replace(f.raw, '').trim(); }
  else p = { format: 'text', woche: mondayOf(today()), id: mondayOf(today()), titel: '', tage: [], md: text };
  if (p.md && p.md.length > 30000) p.md = p.md.slice(0, 30000) + '\n\n…';
  p.at = Date.now();
  return p;
}

/* ───────── Markdown (einfach) ───────── */
function inl(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|[^*])\*([^*\s][^*]*?)\*/g, '$1<i>$2</i>').replace(/`([^`]+)`/g, '<code>$1</code>'); }
function mdLite(md) {
  const L = String(md || '').split('\n'); let h = '', list = null, i = 0;
  const close = () => { if (list) { h += `</${list}>`; list = null; } };
  while (i < L.length) {
    const l = L[i], t = l.trim();
    if (/^```/.test(t)) { close(); let b = ''; i++; while (i < L.length && !/^```/.test(L[i].trim())) b += L[i++] + '\n'; i++; h += `<pre>${esc(b)}</pre>`; continue; }
    if (/^\|.*\|$/.test(t)) {
      close(); const rows = [];
      while (i < L.length && /^\|.*\|$/.test(L[i].trim())) { const r = L[i].trim().slice(1, -1).split('|').map(c => c.trim()); if (!r.every(c => /^:?-{2,}:?$/.test(c))) rows.push(r); i++; }
      h += `<div class="mdt"><table>${rows.map((r, k) => `<tr>${r.map(c => k ? `<td>${inl(c)}</td>` : `<th>${inl(c)}</th>`).join('')}</tr>`).join('')}</table></div>`; continue;
    }
    let m;
    if ((m = t.match(/^(#{1,4})\s+(.*)$/))) { close(); h += `<h${Math.min(4, m[1].length + 2)}>${inl(m[2])}</h${Math.min(4, m[1].length + 2)}>`; }
    else if ((m = t.match(/^[-*•]\s+(.*)$/))) { if (list !== 'ul') { close(); h += '<ul>'; list = 'ul'; } h += `<li>${inl(m[1])}</li>`; }
    else if ((m = t.match(/^\d+[.)]\s+(.*)$/))) { if (list !== 'ol') { close(); h += '<ol>'; list = 'ol'; } h += `<li>${inl(m[1])}</li>`; }
    else if (/^(-{3,}|\*{3,})$/.test(t)) { close(); h += '<hr>'; }
    else if (!t) close();
    else { close(); h += `<p>${inl(t)}</p>`; }
    i++;
  }
  close();
  return h;
}

/* ───────── Zugriff ───────── */
const plans = () => (S.plans || []).slice().sort((a, b) => b.woche.localeCompare(a.woche));
const doneKey = (w, d, i) => `${w}|${d}|${i}`;
function selPlan() {
  const ps = plans(); if (!ps.length) return null;
  const cur = mondayOf(today());
  return ps.find(p => p.woche === ui.week) || ps.find(p => p.woche === cur) || ps.find(p => p.woche < cur) || ps[ps.length - 1];
}
// Fahrten aus allen Rückblicken (für Training)
function coachRides() {
  const out = [];
  plans().forEach(p => (p.rueckblick && p.rueckblick.fahrten || []).forEach((f, i) => {
    if (out.some(o => o.d === f.datum && Math.abs((o.km || 0) - (f.km || 0)) < 0.6 && (f.km || Math.abs((o.min || 0) - (f.dauer || 0)) < 3))) return;
    out.push({ id: `c${p.woche}-${i}`, d: f.datum, io: f.ort === 'indoor' ? 'i' : 'o', t: f.titel, km: f.km || 0, min: f.dauer || null, hm: f.hm == null ? null : f.hm, w: f.watt || null, hr: f.puls || null, tss: f.tss == null ? null : f.tss, note: 'aus dem Trainingscoach', src: 'c' });
  }));
  return out;
}
function coachMarks() {
  return plans().filter(p => p.stand && (p.stand.ftp || p.stand.gewicht)).map(p => {
    const m = { d: p.stand.datum || p.woche, src: 'coach' };
    if (p.stand.ftp) m.ftp = p.stand.ftp; if (p.stand.gewicht) m.kg = p.stand.gewicht;
    return m;
  });
}

/* ───────── Ansicht „Woche“ ───────── */
function unitMeta(u) { return [u.dauer ? hm(u.dauer) + ' h' : '', u.km ? num(u.km) + ' km' : '', u.tss ? int(u.tss) + ' TSS' : '', u.ort === 'indoor' ? 'indoor' : u.ort === 'outdoor' ? 'draußen' : ''].filter(Boolean).join(' · '); }
function unitRow(p, d, u, i) {
  const k = doneKey(p.woche, d, i), done = !!(S.done || {})[k], rest = u.art === 'ruhe';
  return `<div class="un ${done ? 'done' : ''} ${rest ? 'rest' : ''} ${u.key ? 'key' : ''}">
    <button class="un-m" data-act="unit" data-w="${p.woche}" data-d="${d}" data-i="${i}"><span class="un-i">${ART[u.art][0]}</span><span class="un-t"><b>${esc(u.titel)}${u.key ? ' <em class="kb">Key</em>' : ''}</b>${unitMeta(u) ? `<small>${esc(unitMeta(u))}</small>` : ''}${u.ziel ? `<span class="un-z">${esc(u.ziel)}</span>` : ''}</span></button>
    ${rest ? '' : `<button class="ck ${done ? 'on' : ''}" data-act="done" data-k="${esc(k)}" aria-label="${done ? 'Als offen markieren' : 'Als erledigt markieren'}">${done ? '✓' : ''}</button>`}
  </div>`;
}
function vWeek() {
  const ps = plans(), cur = mondayOf(today()), td = today();
  if (!ps.length) return `<div class="card pad empty"><div class="big">📋</div><b>Noch kein Wochenplan</b>
    So kommen die Pläne aus deinem Claude-Projekt „Trainingscoach“ hierher:</div>
    <div class="card pad steps3">
      <div><b>1</b><span>Anweisung kopieren und im Projekt „Trainingscoach“ unter <i>Anweisungen</i> einfügen (einmalig).</span></div>
      <div><b>2</b><span>Wie gewohnt die neuen Exports hochladen und den Wochenplan erstellen lassen.</span></div>
      <div><b>3</b><span>Die Antwort kopieren (Kopieren-Symbol unter der Antwort) und hier einfügen.</span></div>
    </div>
    <div class="stack"><button class="btn primary" data-act="paste">Plan einfügen</button><button class="btn soft" data-act="coachSetup">Anweisung für den Trainingscoach</button></div>`;
  const p = selPlan();
  let h = '';
  if (ps[0].woche < cur) h += `<button class="card pad advice warn banner" data-act="paste"><b>📥 Neuer Plan fällig</b><span>Der letzte Plan ist für die Woche ${weekLbl(ps[0].woche)}. Neue Exports in den Trainingscoach laden und die Antwort hier einfügen.</span></button>`;
  if (ps.length > 1) h += `<div class="chiprow">${ps.slice(0, 12).map(x => `<button class="chip ${x.woche === p.woche ? 'on' : ''}" data-act="week" data-v="${x.woche}">${x.woche === cur ? 'Diese Woche' : weekLbl(x.woche)}</button>`).join('')}</div>`;

  // Kopf
  const units = p.tage.flatMap(t => t.einheiten.map((u, i) => ({ u, d: t.datum, i }))).filter(x => x.u.art !== 'ruhe');
  const dn = units.filter(x => (S.done || {})[doneKey(p.woche, x.d, x.i)]).length;
  const min = units.reduce((a, x) => a + (x.u.dauer || 0), 0), tss = units.reduce((a, x) => a + (x.u.tss || 0), 0);
  h += `<div class="card pad wk-h"><small>${p.woche === cur ? 'Diese Woche · ' : ''}${weekLbl(p.woche)}</small><b>${esc(p.titel || 'Wochenplan')}</b>${p.fokus ? `<span class="fokus">🎯 ${esc(p.fokus)}</span>` : ''}
    ${p.text ? `<p class="p" style="margin-top:8px">${esc(p.text)}</p>` : ''}
    ${units.length ? `<div class="kv3" style="margin-top:12px"><div><small>Erledigt</small><b>${dn}/${units.length}</b></div><div><small>Umfang</small><b>${min ? hm(min) + ' h' : '–'}</b></div><div><small>Belastung</small><b>${tss ? int(tss) : '–'}</b><em>${tss ? 'TSS geplant' : ''}</em></div></div><div class="meter" style="margin-top:10px"><i style="width:${units.length ? dn / units.length * 100 : 0}%"></i></div>` : ''}
  </div>`;
  if (p.stand) {
    const s = p.stand;
    h += `<div class="kpis">${[['FTP', s.ftp, ' W'], ['Gewicht', s.gewicht, ' kg'], ['Fitness', s.ctl, ' CTL'], ['Form', s.form, ' TSB']].filter(x => x[1] != null).map(([n, v, u]) => `<div><small>${n}</small><b>${n === 'Gewicht' ? num(v) : (n === 'Form' && v > 0 ? '+' : '') + int(v)}</b><em>${u.trim()}</em></div>`).join('')}</div>
    <p class="note" style="margin-top:6px">Stand ${fmtD(s.datum)} laut Trainingscoach – fließt in Ziel und Plan ein.</p>`;
  }

  // Heute
  const tday = p.tage.find(t => t.datum === td);
  if (tday && tday.einheiten.length) h += `<div class="section-t">Heute · ${WDL[(new Date().getDay() + 6) % 7]}</div><div class="card today">${tday.einheiten.map((u, i) => unitRow(p, td, u, i)).join('')}${tday.notiz ? `<p class="note" style="margin:8px 12px">${esc(tday.notiz)}</p>` : ''}</div>`;

  // Woche
  if (p.tage.length) {
    h += `<div class="section-t">Woche</div><div class="card wkl">`;
    for (let i = 0; i < 7; i++) {
      const d = addD(p.woche, i), t = p.tage.find(x => x.datum === d), past = d < td;
      h += `<div class="wkd ${d === td ? 'now' : ''} ${past ? 'past' : ''}"><div class="wkd-h"><b>${WD[i]}</b><small>${fromKey(d).getDate()}.</small></div><div class="wkd-u">${t && t.einheiten.length ? t.einheiten.map((u, j) => unitRow(p, d, u, j)).join('') : '<span class="muted small" style="padding:10px 0;display:block">–</span>'}${t && t.notiz ? `<p class="small muted" style="margin:0 0 8px">${esc(t.notiz)}</p>` : ''}</div></div>`;
    }
    h += `</div>`;
  }

  // Rückblick
  const rb = p.rueckblick;
  if (rb && (rb.text || (rb.fahrten && rb.fahrten.length))) {
    const f = rb.fahrten || [], s = f.reduce((a, x) => { a.km += x.km || 0; a.min += x.dauer || 0; a.tss += x.tss || 0; return a; }, { km: 0, min: 0, tss: 0 });
    h += `<div class="section-t">Rückblick</div><div class="card pad">${rb.text ? `<p class="p">${esc(rb.text)}</p>` : ''}
      ${f.length ? `<div class="kv3" style="margin-top:${rb.text ? 10 : 0}px"><div><small>Fahrten</small><b>${f.length}</b></div><div><small>Distanz</small><b>${int(s.km)} km</b></div><div><small>Zeit</small><b>${hm(s.min)} h</b><em>${s.tss ? int(s.tss) + ' TSS' : ''}</em></div></div>
      <button class="lnkbtn" data-act="tab" data-view="train" style="margin-top:8px">In der Auswertung ansehen ›</button>` : ''}</div>`;
  }
  if (p.hinweise && p.hinweise.length) h += `<div class="section-t">Hinweise vom Coach</div><div class="card pad"><ul class="ul" style="margin-top:0">${p.hinweise.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`;
  if (p.md) h += p.tage.length ? `<details class="card pad more md-box"><summary>Ganze Antwort des Coaches</summary><div class="md">${mdLite(p.md)}</div></details>` : `<div class="card pad md">${mdLite(p.md)}</div><p class="note">Diese Antwort enthielt keinen Datenblock – deshalb nur als Text. Mit der <button class="lnkbtn" data-act="coachSetup">Anweisung für den Trainingscoach</button> kommt künftig auch die Wochenansicht.</p>`;
  h += `<p class="note" style="margin-top:14px">Eingefügt am ${new Date(p.at).toLocaleString('de-DE', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })} · <button class="lnkbtn" data-act="coachSetup">Anweisung für den Trainingscoach</button></p>`;
  return h;
}

/* ───────── Sheets ───────── */
function unitSheet(w, d, i) {
  const p = (S.plans || []).find(x => x.woche === w), t = p && p.tage.find(x => x.datum === d), u = t && t.einheiten[i];
  if (!u) return;
  const k = doneKey(w, d, i), done = !!(S.done || {})[k], wd = (fromKey(d).getDay() + 6) % 7;
  openSheet({
    title: `${WDL[wd]}, ${fromKey(d).getDate()}. ${MONTHS[fromKey(d).getMonth()]}`, body: `<div class="card pad stack">
    <div class="bike-t"><span>${ART[u.art][0]}</span><div><b>${esc(u.titel)}</b>${unitMeta(u) ? `<small>${esc(unitMeta(u))}</small>` : ''}</div></div>
    ${u.ziel ? `<div class="stp main"><b>Ziel</b><span>${esc(u.ziel)}</span></div>` : ''}
    ${(u.schritte || []).map(s => `<div class="stp"><b>${esc(s[0])}</b><span>${esc(s[1])}</span></div>`).join('')}
    ${[['Watt', u.watt], ['Puls', u.puls], ['Zone', u.zone], ['Uhrzeit', u.zeit]].filter(x => x[1]).map(([a, b]) => `<div class="stp"><b>${a}</b><span>${esc(b)}</span></div>`).join('')}
    ${u.hinweis ? `<div class="advice"><b>Hinweis vom Coach</b><span>${esc(u.hinweis)}</span></div>` : ''}
  </div>${u.art === 'ruhe' ? '' : `<button class="btn ${done ? 'plain' : 'primary'}" style="width:100%" data-act="done" data-k="${esc(k)}" data-close="1">${done ? 'Wieder als offen markieren' : '✓ Erledigt'}</button>`}`
  });
}
let pasteDraft = null;
function pasteSheet(text) {
  openSheet({
    title: 'Plan einfügen', right: '<button class="lnk r" data-act="savePlan">Sichern</button>', body: `<div class="card pad">
    <p class="small muted" style="margin-bottom:8px">Antwort aus dem Claude-Projekt „Trainingscoach“ komplett kopieren und hier einfügen.</p>
    ${navigator.clipboard && navigator.clipboard.readText ? '<button class="btn soft" style="width:100%;margin-bottom:10px" data-act="clip">📋 Aus der Zwischenablage einfügen</button>' : ''}
    <textarea id="pasteT" rows="7" placeholder="Hier einfügen …" data-inp="paste">${esc(text || '')}</textarea>
  </div><div id="pasteP"></div>`
  });
  previewPaste();
}
function previewPaste() {
  const el = $('#pasteT'), box = $('#pasteP'); if (!el || !box) return;
  const p = pasteDraft = parseCoach(el.value);
  if (!p) { box.innerHTML = ''; return; }
  if (p.format === 'text') {
    const old = $('#pasteW'); if (old && isDate(old.value)) p.woche = p.id = mondayOf(old.value);
    const exT = (S.plans || []).find(x => x.woche === p.woche);
    box.innerHTML = `<div class="card pad advice warn"><b>Kein Datenblock gefunden</b><span>Der Text wird trotzdem gespeichert und angezeigt. Für die Wochenansicht braucht der Coach die Anweisung (Einstellungen → Trainingscoach).</span></div>
      <div class="card pad"><div class="field" style="margin:0"><label>Für welche Woche?</label><input type="date" id="pasteW" value="${p.woche}" data-inp="pasteW"></div>
      <p class="small muted" id="pasteWx" style="margin-top:8px">${exT ? `⚠️ Ersetzt den vorhandenen Plan „${esc(exT.titel || 'Wochenplan')}“ (${weekLbl(p.woche)}).` : `Woche ${weekLbl(p.woche)}`}</p></div>`;
    return;
  }
  const ex = (S.plans || []).find(x => x.woche === p.woche);
  const n = p.tage.reduce((a, t) => a + t.einheiten.filter(u => u.art !== 'ruhe').length, 0), f = p.rueckblick && p.rueckblick.fahrten ? p.rueckblick.fahrten.length : 0;
  box.innerHTML = `<div class="card pad advice good"><b>✓ Plan erkannt: ${esc(p.titel || 'Wochenplan')}</b><span>Woche ${weekLbl(p.woche)} · ${n} Einheiten an ${p.tage.length} Tagen${f ? ` · ${f} Fahrten im Rückblick` : ''}${p.stand && p.stand.ftp ? ` · FTP ${int(p.stand.ftp)} W` : ''}${p.stand && p.stand.gewicht ? ` · ${num(p.stand.gewicht)} kg` : ''}</span>${ex ? '<span>Ersetzt den bisherigen Plan dieser Woche (Häkchen bleiben erhalten).</span>' : ''}</div>`;
}
function coachSetup() {
  openSheet({
    title: 'Trainingscoach verbinden', body: `<div class="card pad steps3">
    <div><b>1</b><span>In Claude das Projekt <b>„Trainingscoach“</b> öffnen → <i>Anweisungen</i> bearbeiten → den Text unten <b>ans Ende</b> einfügen. Einmalig.</span></div>
    <div><b>2</b><span>Jede Woche wie gewohnt die Exports hochladen und den Plan erstellen lassen. Am Ende der Antwort steht dann ein Datenblock.</span></div>
    <div><b>3</b><span>Antwort kopieren → hier im Tab <b>Woche</b> auf ＋ tippen → einfügen → Sichern. Mit Online-Datenbank erscheint der Plan auf allen Geräten.</span></div>
  </div>
  <button class="btn primary" style="width:100%;margin-bottom:10px" data-act="copyPrompt">Anweisung kopieren</button>
  <details class="card pad more"><summary>Anweisung ansehen</summary><pre class="prompt">${esc(COACH_PROMPT)}</pre></details>
  <p class="note">Der Coach plant weiter frei – der Block ist nur eine maschinenlesbare Zusammenfassung für diese App. FTP, Gewicht und die Fahrten aus dem Rückblick übernimmt die App automatisch in Ziel und Training.</p>`
  });
}

/* ───────── Aktionen ───────── */
const COACH_ACT = {
  week(el) { ui.week = el.dataset.v; keep(render); },
  unit(el) { unitSheet(el.dataset.w, el.dataset.d, +el.dataset.i); },
  done(el) {
    const k = el.dataset.k; S.done = S.done || {};
    if (S.done[k]) delete S.done[k]; else { S.done[k] = Date.now(); vib(); }
    save();
    if (el.dataset.close) closeSheet();
    keep(render);
  },
  paste() { pasteSheet(''); },
  clip() { navigator.clipboard.readText().then(t => { $('#pasteT').value = t; previewPaste(); }, () => toast('Kein Zugriff – bitte lange tippen und „Einfügen“')); },
  savePlan() {
    const w = $('#pasteW') && $('#pasteW').value;
    if (!pasteDraft) previewPaste();
    const p = pasteDraft; if (!p) { toast('Bitte zuerst die Antwort einfügen'); return; }
    if (p.format === 'text' && isDate(w)) p.woche = p.id = mondayOf(w);
    S.plans = (S.plans || []).filter(x => x.woche !== p.woche).concat(p);
    ui.week = p.woche; pasteDraft = null;
    save(); closeSheet(); S.ui.view = 'week'; render(); window.scrollTo(0, 0);
    toast(`Plan für ${weekLbl(p.woche)} gespeichert`);
  },
  coachSetup() { coachSetup(); },
  copyPrompt() { (navigator.clipboard ? navigator.clipboard.writeText(COACH_PROMPT) : Promise.reject()).then(() => toast('Anweisung kopiert'), () => { const d = $('.prompt'); if (d) { d.closest('details').open = true; const r = document.createRange(); r.selectNodeContents(d); const s = getSelection(); s.removeAllRanges(); s.addRange(r); } toast('Bitte markierten Text kopieren'); }); },
  delPlan(el) { const w = el.dataset.v; confirmSheet(`Plan für ${weekLbl(w)} löschen?`, 'Löschen', () => { S.plans = (S.plans || []).filter(x => x.woche !== w); Object.keys(S.done || {}).forEach(k => { if (k.startsWith(w + '|')) delete S.done[k]; }); if (ui.week === w) ui.week = null; save(); render(); }); }
};
