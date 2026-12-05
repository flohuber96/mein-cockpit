'use strict';
/* ═══════════════════════════════════════════════════════════════════════════
   RAD-VORBEREITUNG · Großglockner Classic 2026 – Sub 2h
   Ziel (Prognose, Rechner, Fortschritt) · Training (Auswertung aller Fahrten)
   Plan (Woche, Workouts, Zonen, Pacing) · Rad (Setup, Upgrades, Übersetzung)
   Daten: rad/data.js (Projekt-Dateien) + Fahrten/Gewicht/FTP aus dem Körper-Coach
   ═══════════════════════════════════════════════════════════════════════════ */
const R = window.RAD;

/* ───────── Helfer ───────── */
const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const pad = n => String(n).padStart(2, '0');
const dkey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fromKey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const today = () => dkey(new Date());
const DAY = 864e5;
const MONTHS = ['Jan.', 'Feb.', 'März', 'Apr.', 'Mai', 'Juni', 'Juli', 'Aug.', 'Sep.', 'Okt.', 'Nov.', 'Dez.'];
const MS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
const num = (n, dec = 1) => n == null || isNaN(n) ? '–' : (Math.round(n * Math.pow(10, dec)) / Math.pow(10, dec)).toLocaleString('de-DE', { maximumFractionDigits: dec });
const int = n => n == null || isNaN(n) ? '–' : Math.round(n).toLocaleString('de-DE');
const fmtD = k => { const d = fromKey(k); return `${d.getDate()}. ${MONTHS[d.getMonth()]} ${d.getFullYear()}`; };
const fmtDs = k => { const d = fromKey(k); return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${String(d.getFullYear()).slice(2)}`; };
const hm = min => min == null ? '–' : `${Math.floor(Math.round(min) / 60)}:${pad(Math.round(min) % 60)}`;
const hms = min => { const s = Math.round(min * 60); return `${Math.floor(s / 3600)}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`; };
const parseHm = t => { const m = String(t || '').trim().match(/^(\d+)[:.,h ]\s*(\d{1,2})(?:[:.](\d{1,2}))?$/); return m ? +m[1] * 60 + +m[2] + (m[3] ? +m[3] / 60 : 0) : null; };
const numVal = v => { const n = parseFloat(String(v).replace(',', '.')); return isNaN(n) ? null : n; };
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const vib = () => { if (navigator.vibrate) navigator.vibrate(8); };

/* ───────── Zustand ───────── */
const KEY = 'rad.v1';
let rebuilt = false;
const DEF = { theme: 'auto', bikeKg: 8.5, raceIf: 0.93, raceDate: '', resultMin: null, noCand: false };
function fresh() { return { v: 1, sid: uid(), settings: Object.assign({}, DEF), log: [], parts: {}, plans: [], done: {}, ui: { view: 'week' } }; }
function load() {
  try { const raw = localStorage.getItem(KEY); if (raw) { const j = JSON.parse(raw); if (j && typeof j === 'object') { const f = fresh(); const o = Object.assign(f, j, { settings: Object.assign(f.settings, j.settings), ui: Object.assign(f.ui, j.ui) }); if (!Array.isArray(o.plans)) o.plans = []; if (!o.done || typeof o.done !== 'object') o.done = {}; return o; } } } catch (e) { /* beschädigt */ }
  rebuilt = true; return fresh();
}
let S = load();
function save(fromServer) {
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('Speichern fehlgeschlagen'); }
  if (!fromServer && window.Cloud) Cloud.soon();
}
const ui = { range: 'all', metric: 'km', where: 'all', allRows: false, wiKg: null, wiFtp: null, week: null };

/* ───────── Körper-Coach (gleiche Domain): Fahrten, Gewicht, FTP lesen ───────── */
function koerper() {
  try { const k = JSON.parse(localStorage.getItem('koerper.v1') || 'null'); return k && typeof k === 'object' ? k : null; } catch (e) { return null; }
}
const INDOOR = /whoosh|zwift|rouvy|indoor|rolle|trainer|smart|erg/i;

/* ───────── Fahrten zusammenführen ───────── */
function sessions() {
  const out = R.sessions.map((r, i) => ({ id: 'p' + i, d: r[0], io: r[1], t: r[2], km: r[3], min: r[4] == null ? null : r[4], hm: r[5] == null ? null : r[5], w: r[6] || null, hr: r[7] || null, tss: r[8] == null ? null : r[8], note: r[9] || '', bad: r[10] === 'bad', src: 'p' }));
  coachRides().forEach(c => { if (!out.some(o => o.d === c.d && (Math.abs(o.km - c.km) < 0.6 || (!c.km && o.min && Math.abs(o.min - (c.min || 0)) < 3)))) out.push(c); });
  const k = koerper();
  if (k && Array.isArray(k.rides)) {
    k.rides.forEach(r => {
      if (!r || !r.s) return;
      const d = dkey(new Date(r.s)), km = +r.km || 0;
      if (out.some(o => o.src !== 'k' && o.d === d && (Math.abs(o.km - km) < 0.6 || (!km && o.min && Math.abs(o.min - (r.min || 0)) < 3)))) return;
      const io = r.indoor || INDOOR.test(r.n || '') || r.src === 'training' || (!km && r.min) ? 'i' : 'o';
      const ftp = curFtp(), n = r.np || r.w, h = (r.min || 0) / 60;
      const tss = r.tssDev || (ftp && n ? h * (n / ftp) * (n / ftp) * 100 : r.min ? h * 50 : null);
      out.push({ id: 'k' + r.id, d, io, t: r.n || 'Radfahrt', km, min: r.min || null, hm: r.hm || null, w: r.w || null, hr: r.hr || null, tss, note: r.note || '', src: 'k' });
    });
  }
  return out.sort((a, b) => b.d.localeCompare(a.d));
}

/* ───────── Gewicht & FTP: Plan-Startwert + eigene Einträge + Körper-Coach ───────── */
function marks() {
  const m = [{ d: R.plan.created, kg: R.plan.athlete.kg, ftp: R.plan.athlete.ftp, src: 'plan' }];
  coachMarks().forEach(c => m.push(c));
  S.log.forEach(l => m.push(Object.assign({ src: 'log' }, l)));
  const k = koerper();
  if (k && k.well) Object.keys(k.well).forEach(d => { const w = k.well[d]; if (w && w.kg && !S.log.some(l => l.d === d && l.kg)) m.push({ d, kg: +w.kg, src: 'k' }); });
  return m.sort((a, b) => a.d.localeCompare(b.d));
}
function curKg() { const m = marks().filter(x => x.kg); return m[m.length - 1].kg; }
function curFtp() {
  const m = marks().filter(x => x.ftp), last = m[m.length - 1];
  const k = koerper(), kf = k && k.settings && +k.settings.ftp;
  return kf && last.src === 'plan' ? kf : last.ftp;
}

/* ───────── Physik: Zeit am Berg aus Leistung und Masse ───────── */
const PHY = { crr: 0.004, cda: 0.35, eta: 0.975, g: 9.81, gear: 2 };
function speedAt(P, m, grade, alt) {
  const th = Math.atan(grade), rho = 1.225 * Math.exp(-alt / 8500);
  let lo = 0.1, hi = 25;
  for (let i = 0; i < 50; i++) {
    const v = (lo + hi) / 2, need = (m * PHY.g * v * (Math.sin(th) + PHY.crr * Math.cos(th)) + 0.5 * rho * PHY.cda * v * v * v) / PHY.eta;
    if (need > P) hi = v; else lo = v;
  }
  return (lo + hi) / 2;
}
const sysMass = kg => kg + (S.settings.bikeKg || 8.5) + PHY.gear;
function splits(P, kg) {
  let cum = 0;
  return R.course.segs.map(s => {
    const grade = (s.to - s.from) / (s.km * 1000), p = s.alt ? P * 0.9 : P, v = speedAt(p, sysMass(kg), grade, (s.from + s.to) / 2), min = s.km * 1000 / v / 60;
    cum += min;
    return Object.assign({}, s, { grade, p, v: v * 3.6, min, cum });
  });
}
const raceMin = (P, kg) => splits(P, kg).reduce((a, s) => a + s.min, 0);
function powerFor(min, kg) { let lo = 50, hi = 600; for (let i = 0; i < 40; i++) { const p = (lo + hi) / 2; if (raceMin(p, kg) > min) lo = p; else hi = p; } return (lo + hi) / 2; }
const raceP = ftp => ftp * (S.settings.raceIf || 0.93);
const predict = (ftp, kg) => raceMin(raceP(ftp), kg);

/* ───────── Toast, Sheets ───────── */
let toastT;
const pending = {};
function toast(msg, action) {
  const t = $('#toast');
  t.innerHTML = `<span>${esc(msg)}</span>` + (action ? `<button data-act="toastAct">${esc(action.label)}</button>` : '');
  pending.toast = action ? action.fn : null;
  t.classList.toggle('has-act', !!action); t.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), action ? 5000 : 2400);
}
const sheetStack = [];
let needRender = false;
function openSheet({ title = '', right = '', body = '' } = {}) {
  const ov = document.createElement('div'); ov.className = 'overlay';
  const sh = document.createElement('div'); sh.className = 'sheet';
  sh.innerHTML = `<div class="sheet-head"><button class="lnk" data-act="closeSheet">Schließen</button><b>${esc(title)}</b>${right || '<span class="lnk"></span>'}</div><div class="sheet-body">${body}</div>`;
  const entry = { ov, sh, t: Date.now() };
  ov.addEventListener('click', () => { if (Date.now() - entry.t > 450) closeSheet(); });
  $('#sheets').append(ov, sh);
  document.body.classList.add('locked');
  requestAnimationFrame(() => requestAnimationFrame(() => { ov.classList.add('show'); sh.classList.add('show'); }));
  sheetStack.push(entry);
  return sh;
}
function closeSheet() {
  const e = sheetStack.pop(); if (!e) return;
  e.ov.classList.remove('show'); e.sh.classList.remove('show');
  setTimeout(() => { e.ov.remove(); e.sh.remove(); }, 320);
  if (!sheetStack.length) document.body.classList.remove('locked');
  if (!sheetStack.length && needRender) { needRender = false; render(); }
}
function closeAllSheets() { while (sheetStack.length) closeSheet(); }
function confirmSheet(text, okLabel, onOk) {
  openSheet({ title: 'Bist du sicher?', body: `<p style="text-align:center;font-size:16px;margin:6px 8px 18px">${esc(text)}</p><div class="stack"><button class="btn primary" data-act="confirmOk">${esc(okLabel)}</button><button class="btn plain" data-act="closeSheet">Abbrechen</button></div>` });
  pending.confirm = onOk;
}

/* ───────── Diagramm-Bausteine (SVG) ───────── */
// Tooltips: jedes Element mit data-tip zeigt beim Zeigen/Antippen eine Erklärung
const tipAttr = html => ` data-tip="${esc(html)}"`;
function niceMax(v) { if (v <= 0) return 1; const p = Math.pow(10, Math.floor(Math.log10(v))), f = v / p; return [1, 1.2, 1.6, 2, 2.4, 3, 4, 5, 6, 8, 10].find(x => f <= x) * p; }
function yAxis(W, H, L, T, B, max, fmt, min = 0) {
  let g = '';
  for (let i = 0; i <= 4; i++) {
    const v = min + (max - min) * i / 4, y = T + (H - T - B) * (1 - i / 4);
    g += `<line x1="${L}" x2="${W - 6}" y1="${y}" y2="${y}" class="${i ? 'gl' : 'ax'}"/><text x="${L - 6}" y="${y + 4}" text-anchor="end" class="tl">${fmt(v)}</text>`;
  }
  return g;
}
// Gestapelte Balken: cats = [{label, sub, vals:[...]}], series = [{n, cls}]
function barChart(cats, series, fmt, unit) {
  const W = 520, H = 210, L = 40, T = 12, B = 30, n = cats.length;
  const max = niceMax(Math.max(1, ...cats.map(c => c.vals.reduce((a, b) => a + b, 0))));
  const bw = (W - L - 10) / n, w = Math.min(34, bw * 0.62);
  let g = yAxis(W, H, L, T, B, max, fmt);
  cats.forEach((c, i) => {
    const x = L + bw * i + (bw - w) / 2; let y0 = H - B;
    const tot = c.vals.reduce((a, b) => a + b, 0);
    const parts = c.vals.map((v, j) => v > 0 ? series[j] : null).filter(Boolean);
    c.vals.forEach((v, j) => {
      if (v <= 0) return;
      const h = (H - T - B) * v / max, top = series[j] === parts[parts.length - 1];
      const y = y0 - h, hh = Math.max(0, h - (y0 < H - B ? 2 : 0));
      g += top ? `<path class="${series[j].cls}" d="M${x},${y0 - (y0 < H - B ? 2 : 0)}V${y + 4}q0,-4 4,-4h${w - 8}q4,0 4,4V${y0 - (y0 < H - B ? 2 : 0)}z"/>` : `<rect class="${series[j].cls}" x="${x}" y="${y}" width="${w}" height="${hh}"/>`;
      y0 = y;
    });
    g += `<text x="${x + w / 2}" y="${H - B + 15}" text-anchor="middle" class="tl">${esc(c.label)}</text>`;
    if (c.sub) g += `<text x="${x + w / 2}" y="${H - B + 27}" text-anchor="middle" class="tl t3">${esc(c.sub)}</text>`;
    const tip = `<b>${esc(c.full || c.label)}</b>` + series.map((s, j) => `<small>${esc(s.n)}: ${fmt(c.vals[j], true)} ${unit}</small>`).join('') + (series.length > 1 ? `<small>Gesamt: ${fmt(tot, true)} ${unit}</small>` : '');
    g += `<rect class="hit" x="${L + bw * i}" y="${T}" width="${bw}" height="${H - T - B}"${tipAttr(tip)}/>`;
  });
  return `<svg viewBox="0 0 ${W} ${H}" role="img">${g}</svg>`;
}
// Linien über die Zeit: series = [{n, cls, pts:[[t, y, tip?]], dots, line}]
function timeChart(series, { from, to, fmt, min = 0, max, refs = [], H = 200 }) {
  const W = 520, L = 40, T = 12, B = 24;
  const all = series.flatMap(s => s.pts.map(p => p[1]));
  max = max || niceMax(Math.max(1, ...all, ...refs.map(r => r.y)) * 1.05);
  const X = t => L + (W - L - 10) * (t - from) / Math.max(1, to - from), Y = v => T + (H - T - B) * (1 - (v - min) / (max - min));
  let g = yAxis(W, H, L, T, B, max, fmt, min);
  // Monatsticks
  const d0 = new Date(from); d0.setDate(1); d0.setHours(0, 0, 0, 0);
  const span = (to - from) / DAY, step = span > 400 ? 3 : span > 200 ? 2 : 1;
  for (let d = new Date(d0), i = 0; d.getTime() <= to; d.setMonth(d.getMonth() + 1), i++) {
    if (d.getTime() < from || d.getMonth() % step) continue;
    const x = X(d.getTime());
    g += `<line x1="${x}" x2="${x}" y1="${H - B}" y2="${H - B + 4}" class="ax"/><text x="${x}" y="${H - B + 16}" text-anchor="middle" class="tl">${d.getMonth() === 0 ? "'" + String(d.getFullYear()).slice(2) : MS[d.getMonth()]}</text>`;
  }
  const labs = [];
  refs.forEach(r => { const y = Y(r.y); g += `<line x1="${L}" x2="${W - 6}" y1="${y}" y2="${y}" class="ref"/><text x="${W - 8}" y="${y - 5}" text-anchor="end" class="tl t2">${esc(r.n)}</text>`; });
  series.forEach(s => {
    const pts = s.pts.filter(p => p[0] >= from && p[0] <= to);
    if (s.line !== false && pts.length > 1) g += `<path class="ln ${s.cls}" d="${pts.map((p, i) => (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1)).join('')}"/>`;
    if (s.dots) pts.forEach(p => { g += `<circle class="dot ${s.cls}" cx="${X(p[0]).toFixed(1)}" cy="${Y(p[1]).toFixed(1)}" r="4.5"/>`; });
    if (s.label && pts.length) {
      const p = pts[pts.length - 1]; let y = Y(p[1]) - 7;
      labs.forEach(o => { if (Math.abs(o - y) < 13) y = o < y ? o + 13 : o - 13; }); labs.push(y);
      g += `<text x="${Math.min(W - 8, X(p[0]) + 6)}" y="${y}" text-anchor="${X(p[0]) > W - 60 ? 'end' : 'start'}" class="tl lab">${esc(s.label)}</text>`;
    }
    pts.forEach(p => { if (p[2]) g += `<circle class="hit" cx="${X(p[0]).toFixed(1)}" cy="${Y(p[1]).toFixed(1)}" r="11"${tipAttr(p[2])}/>`; });
  });
  return `<svg viewBox="0 0 ${W} ${H}" role="img">${g}</svg>`;
}
const legend = items => `<div class="legend">${items.map(([cls, n, shape]) => `<span><i class="lg ${cls} ${shape || ''}"></i>${esc(n)}</span>`).join('')}</div>`;

/* ───────── Render ───────── */
const TITLES = { week: 'Woche', goal: 'Ziel', train: 'Training', plan: 'Plan', bike: 'Rad', settings: 'Einstellungen' };
function render() {
  const v = S.ui.view;
  $('#title').textContent = TITLES[v];
  $('#sub').textContent = v === 'settings' ? 'Rad-Vorbereitung' : R.plan.title + ' · Sub 2h';
  document.querySelectorAll('#tabbar button').forEach(b => b.classList.toggle('on', b.dataset.view === v));
  $('.gear-btn').classList.toggle('on', v === 'settings');
  $('#hact').querySelectorAll('.hadd').forEach(b => b.remove());
  if (v === 'week' && (S.plans || []).length) $('#hact').insertAdjacentHTML('beforeend', '<button class="hbtn hadd" data-act="paste" aria-label="Neuen Plan einfügen" title="Neuen Plan einfügen"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></button>');
  $('#main').innerHTML = ({ week: vWeek, goal: vGoal, train: vTrain, plan: vPlan, bike: vBike, settings: vSettings })[v]();
  hideTip();
}

/* ═════════ ZIEL ═════════ */
function raceCandidate() {
  if (S.settings.resultMin || S.settings.noCand) return null;
  return sessions().find(s => s.km > 25 && s.km < 30 && s.hm > 1400 && s.min) || null;
}
function vGoal() {
  const st = S.settings, kg = curKg(), ftp = curFtp(), A = R.plan.athlete, goal = R.plan.goalMin;
  const pred = predict(ftp, kg), needP = powerFor(goal, kg), needFtp = needP / st.raceIf;
  const wkg = ftp / kg, wkgStart = A.ftp / A.kg, wkgGoal = A.ftpGoal / A.kgGoal;
  let h = '';

  // Kopfkarte: Datum / Ergebnis
  const rd = st.raceDate, days = rd ? Math.round((fromKey(rd) - fromKey(today())) / DAY) : null;
  h += `<div class="card hero"><div class="hero-t"><span class="mtn">⛰️</span><div><b>${esc(R.plan.title)}</b><small>Bruck → Fuscher Törl · ${num(R.course.km)} km · ${int(R.course.hm)} Hm · Ziel unter 2:00 h</small></div></div>`;
  if (st.resultMin) {
    const diff = st.resultMin - goal, ok = diff <= 0;
    h += `<div class="result ${ok ? 'good' : ''}"><small>Ergebnis${rd ? ' · ' + fmtD(rd) : ''}</small><b>${hms(st.resultMin)}</b><span>${ok ? '✓ Sub 2h geschafft' : `${hm(Math.abs(diff))} h über dem Ziel`}</span></div>`;
  } else if (rd && days >= 0) h += `<div class="count"><b>${days}</b><span>${days === 1 ? 'Tag' : 'Tage'} bis zum Rennen · ${fmtD(rd)}</span></div>`;
  else if (rd) h += `<div class="count"><span>Rennen am ${fmtD(rd)} – trag dein Ergebnis in den Einstellungen ein.</span></div>`;
  else h += `<button class="btn soft sm" data-act="tab" data-view="settings" style="margin-top:10px">Renndatum eintragen</button>`;
  h += `</div>`;

  // Fahrt erkannt, die wie die Glockner-Strecke aussieht
  const cand = raceCandidate();
  if (cand) {
    const estP = powerFor(cand.min, kg);
    h += `<div class="card pad advice warn"><b>🏔️ ${fmtD(cand.d)}: ${num(cand.km, 2)} km · ${int(cand.hm)} Hm in ${hms(cand.min)}</b>
      <span>Strecke und Höhenmeter passen zur Glockner-Auffahrt. Nach dem Modell entspricht das rund <b>${int(estP)} W</b> Durchschnitt bei ${num(kg)} kg. War das das Rennen?</span>
      <div class="row2"><button class="btn primary sm" data-act="takeCand" data-id="${cand.id}">Als Ergebnis übernehmen</button><button class="btn plain sm" data-act="noCand">Nein</button></div></div>`;
  }

  // Prognose
  const d = pred - goal;
  h += `<div class="section-t">Prognose mit heutigem Stand</div><div class="card pad">
    <div class="big-pred ${d <= 0 ? 'good' : d < 10 ? 'warn' : ''}"><b>${hm(pred)}<i> h</i></b><span>${d <= 0 ? `✓ ${hm(-d)} h unter dem Ziel` : `${hm(d)} h über dem Ziel`}</span></div>
    <div class="kv3">
      <div><small>FTP</small><b>${int(ftp)} W</b></div>
      <div><small>Gewicht</small><b>${num(kg)} kg</b></div>
      <div><small>Im Rennen</small><b>${int(raceP(ftp))} W</b><em>${int(st.raceIf * 100)} % FTP</em></div>
    </div>
    <p class="cap">Für <b>unter 2:00 h</b> brauchst du bei ${num(kg)} kg im Schnitt <b>${int(needP)} W</b> (oberhalb 2.000 m 10 % weniger) – also eine FTP von etwa <b>${int(needFtp)} W</b> (${num(needFtp / kg, 2)} W/kg).</p>
    <button class="lnkbtn" data-act="modelInfo">Wie wird gerechnet?</button>
  </div>`;

  // Fortschritt
  const bar = (n, start, now, goalV, fmt, lowerBetter) => {
    const p = clamp((now - start) / (goalV - start), 0, 1) * 100;
    return `<div class="prog"><div class="pt"><b>${n}</b><span>${fmt(now)} <i>Ziel ${fmt(goalV)}</i></span></div><div class="meter"><i style="width:${p}%"></i></div><div class="pt sm"><span>Start ${fmt(start)}</span><span>${int(p)} %</span></div></div>`;
  };
  h += `<div class="section-t">Fortschritt seit Planstart <button class="lnkbtn" data-act="addMark">＋ Messwert</button></div><div class="card pad stack">
    ${bar('Leistungsgewicht', wkgStart, wkg, wkgGoal, x => num(x, 2) + ' W/kg')}
    ${bar('FTP', A.ftp, ftp, A.ftpGoal, x => int(x) + ' W')}
    ${bar('Gewicht', A.kg, kg, A.kgGoal, x => num(x) + ' kg', true)}
  </div>`;

  // Verlauf W/kg
  const m = marks(), ptsKg = [], ptsFtp = [];
  let lastKg = null, lastFtp = null;
  m.forEach(x => {
    if (x.kg) lastKg = x.kg; if (x.ftp) lastFtp = x.ftp;
    const t = fromKey(x.d).getTime(), src = x.src === 'plan' ? 'Planstart' : x.src === 'k' ? 'aus Körper-Coach' : x.src === 'coach' ? 'laut Trainingscoach' : 'eigener Eintrag';
    if (x.kg) ptsKg.push([t, x.kg, `<b>${fmtD(x.d)}</b><small>${num(x.kg)} kg · ${src}</small>`]);
    if (x.ftp) ptsFtp.push([t, x.ftp, `<b>${fmtD(x.d)}</b><small>FTP ${int(x.ftp)} W · ${src}</small>`]);
  });
  if (m.length > 1) {
    const kgLo = Math.floor(Math.min(A.kgGoal, ...ptsKg.map(p => p[1])) - 2);
    const from = fromKey(m[0].d).getTime() - 7 * DAY, to = Math.max(Date.now(), fromKey(m[m.length - 1].d).getTime()) + 7 * DAY;
    h += `<div class="card chart"><div class="ch-t">Gewicht</div>${timeChart([{ n: 'Gewicht', cls: 's-acc', pts: ptsKg, dots: true }], { from, to, fmt: v => int(v), min: kgLo, max: kgLo + 4 * Math.ceil((Math.max(...ptsKg.map(p => p[1])) + 2 - kgLo) / 4), refs: [{ y: A.kgGoal, n: 'Ziel ' + A.kgGoal + ' kg' }], H: 170 })}
      ${ptsFtp.length > 1 ? `<div class="ch-t">FTP</div>${timeChart([{ n: 'FTP', cls: 's-acc', pts: ptsFtp, dots: true }], { from, to, fmt: v => int(v), min: 180, max: 300, refs: [{ y: A.ftpGoal, n: 'Ziel ' + A.ftpGoal + ' W' }], H: 170 })}` : ''}
    </div>`;
  } else h += `<p class="note">Trag nach jedem FTP-Test und regelmäßig dein Gewicht ein – dann siehst du hier den Verlauf. Gewichte aus dem Körper-Coach werden automatisch übernommen.</p>`;

  // Was-wäre-wenn-Rechner
  const wk = ui.wiKg || Math.round(kg), wf = ui.wiFtp || Math.round(ftp / 5) * 5;
  h += `<div class="section-t">Was-wäre-wenn</div><div class="card pad">
    <div class="wi-out" id="wiOut">${wiText(wf, wk)}</div>
    <label class="sl"><span>FTP <b id="wiFv">${wf} W</b></span><input type="range" min="190" max="300" step="5" value="${wf}" data-inp="wiF"></label>
    <label class="sl"><span>Gewicht <b id="wiKv">${wk} kg</b></span><input type="range" min="72" max="90" step="1" value="${wk}" data-inp="wiK"></label>
  </div>`;

  // Matrix FTP × Gewicht
  const fs = [200, 210, 220, 230, 240, 250, 260, 270, 280, 290], ks = [87, 85, 83, 81, 79, 77, 75];
  const near = (arr, v) => arr.reduce((a, b) => Math.abs(b - v) < Math.abs(a - v) ? b : a);
  const meF = near(fs, ftp), meK = near(ks, kg);
  h += `<div class="card pad"><div class="ch-t">Zielzeit nach FTP und Gewicht</div><div class="mx" style="--c:${fs.length}">
    <span class="mx-c"></span>${fs.map(f => `<span class="mx-h">${f}</span>`).join('')}
    ${ks.map(k => `<span class="mx-r">${k}</span>` + fs.map(f => {
      const t = predict(f, k), cls = t <= goal ? 'ok' : t <= goal + 10 ? 'near' : '', me = f === meF && k === meK, gl = f === A.ftpGoal && k === A.kgGoal;
      return `<span class="mx-v ${cls}${me ? ' me' : ''}${gl ? ' gl' : ''}"${tipAttr(`<b>${f} W · ${k} kg</b><small>${num(f / k, 2)} W/kg · Rennleistung ${int(raceP(f))} W</small><small>Prognose ${hms(t)}</small>${me ? '<small>≈ dein Stand</small>' : ''}${gl ? '<small>Ziel aus dem Masterplan</small>' : ''}`)}>${hm(t)}</span>`;
    }).join('')).join('')}
  </div>
  <div class="legend"><span><i class="lg sw-ok"></i>unter 2:00 h</span><span><i class="lg sw-near"></i>bis 2:10 h</span><span><i class="lg sw-me"></i>dein Stand</span><span><i class="lg sw-gl"></i>Plan-Ziel</span></div>
  <p class="cap">Spalten FTP in Watt, Zeilen Gewicht in kg. Rennleistung = ${int(st.raceIf * 100)} % der FTP (einstellbar).</p></div>`;

  // Szenarien aus „leistung fahrrad“
  h += `<details class="card pad more"><summary>Deine Szenarien aus „leistung fahrrad“</summary><div class="tbl">
    <div class="tr th"><span>Fahrer</span><span>Rad</span><span>Zeit</span><span>Ø Watt</span><span>W/kg</span></div>
    ${R.scenarios.map(s => { const p = powerFor(s.min, s.kg + (s.bike - (S.settings.bikeKg || 8.5))); return `<div class="tr"><span>${s.kg} kg</span><span>${s.bike} kg</span><span>${hm(s.min)} h</span><span>${int(p)} W</span><span>${num(p / s.kg, 2)}</span></div>`; }).join('')}
  </div><p class="cap">Gleiches Modell wie oben (Abschnitte mit echter Steigung, Höhe, 10 % weniger ab 2.000 m) – deshalb weichen die Watt etwas von der Tabelle ab, die mit Durchschnittssteigung rechnet.</p></details>`;
  return h;
}
function wiText(f, k) {
  const t = predict(f, k), d = t - R.plan.goalMin;
  return `<b class="${d <= 0 ? 'ok' : ''}">${hms(t)}</b><span>${num(f / k, 2)} W/kg · ${int(raceP(f))} W im Rennen · ${d <= 0 ? '✓ Sub 2h' : hm(d) + ' h zu langsam'}</span>`;
}

/* ═════════ TRAINING ═════════ */
const RANGES = [['all', 'Alles'], ['2025', '2025'], ['2026', '2026'], ['90', '90 Tage']];
function inRange(s) {
  const r = ui.range;
  if (r === 'all') return true;
  if (r === '90') return s.d >= dkey(new Date(Date.now() - 90 * DAY));
  return s.d.startsWith(r);
}
function vTrain() {
  const all = sessions(), rs = all.filter(s => !s.bad && inRange(s));
  let h = `<div class="chiprow">${RANGES.map(([k, n]) => `<button class="chip ${ui.range === k ? 'on' : ''}" data-act="range" data-v="${k}">${n}</button>`).join('')}</div>`;
  if (!rs.length) return h + `<div class="card empty"><div class="big">🚲</div><b>Keine Fahrten in diesem Zeitraum</b>Neue Fahrten im Körper-Coach (Rad) eintragen oder als FIT-Datei importieren – sie erscheinen hier automatisch.<br><br><a class="btn soft sm" href="../koerper/">Zum Körper-Coach</a></div>`;
  const sum = rs.reduce((a, s) => { a.km += s.km || 0; a.min += s.min || 0; a.hm += s.hm || 0; a.tss += s.tss || 0; a.n++; if (s.io === 'i') a.in++; return a; }, { km: 0, min: 0, hm: 0, tss: 0, n: 0, in: 0 });
  h += `<div class="kpis">
    <div><small>Fahrten</small><b>${sum.n}</b><em>${sum.in} indoor · ${sum.n - sum.in} outdoor</em></div>
    <div><small>Distanz</small><b>${int(sum.km)}</b><em>km</em></div>
    <div><small>Zeit</small><b>${hm(sum.min)}</b><em>h (wo erfasst)</em></div>
    <div><small>Höhenmeter</small><b>${int(sum.hm)}</b><em>m</em></div>
  </div>`;

  // Monate
  const months = {};
  rs.forEach(s => { const k = s.d.slice(0, 7); (months[k] = months[k] || { i: { km: 0, hm: 0, min: 0, tss: 0 }, o: { km: 0, hm: 0, min: 0, tss: 0 } }); const b = months[k][s.io]; b.km += s.km || 0; b.hm += s.hm || 0; b.min += s.min || 0; b.tss += s.tss || 0; });
  const keys = Object.keys(months).sort(), first = keys[0], last = keys[keys.length - 1], mk = [];
  for (let d = fromKey(first + '-01'); dkey(d).slice(0, 7) <= last; d.setMonth(d.getMonth() + 1)) mk.push(dkey(d).slice(0, 7));
  const M = ui.metric, conv = { km: x => x.km, hm: x => x.hm, h: x => x.min / 60, tss: x => x.tss }[M];
  const unit = { km: 'km', hm: 'Hm', h: 'h', tss: 'TSS' }[M];
  const cats = mk.map(k => { const m = months[k] || { i: { km: 0, hm: 0, min: 0, tss: 0 }, o: { km: 0, hm: 0, min: 0, tss: 0 } }, d = fromKey(k + '-01'); return { label: MS[d.getMonth()], sub: d.getMonth() === 0 || k === mk[0] ? String(d.getFullYear()) : '', full: `${MONTHS[d.getMonth()]} ${d.getFullYear()}`, vals: [conv(m.i), conv(m.o)] }; });
  const fmtM = (v, full) => M === 'h' ? num(v, full ? 1 : 0) : int(v);
  h += `<div class="section-t">Pro Monat</div><div class="card chart">
    <div class="seg chseg">${[['km', 'Distanz'], ['hm', 'Höhenmeter'], ['h', 'Zeit'], ['tss', 'Belastung']].map(([k, n]) => `<button class="${M === k ? 'on' : ''}" data-act="metric" data-v="${k}">${n}</button>`).join('')}</div>
    ${barChart(cats, [{ n: 'Indoor (MyWhoosh)', cls: 's-in' }, { n: 'Outdoor', cls: 's-out' }], fmtM, unit)}
    ${legend([['s-in', 'Indoor (MyWhoosh)'], ['s-out', 'Outdoor']])}
    ${M === 'tss' ? '<p class="cap">Outdoor-TSS beruht auf geschätzter Leistung (keine Wattmessung draußen).</p>' : M === 'h' ? '<p class="cap">Für MyWhoosh-Fahrten vor dem 17. Jan. 2026 ist keine Zeit erfasst.</p>' : ''}
    <details class="tview"><summary>Als Tabelle</summary><div class="tbl">
      <div class="tr th"><span>Monat</span><span>Indoor</span><span>Outdoor</span><span>Gesamt</span></div>
      ${cats.map(c => `<div class="tr"><span>${esc(c.full)}</span><span>${fmtM(c.vals[0], 1)}</span><span>${fmtM(c.vals[1], 1)}</span><span><b>${fmtM(c.vals[0] + c.vals[1], 1)}</b></span></div>`).join('')}
    </div></details>
  </div>`;

  // Form: Fitness (CTL) & Ermüdung (ATL) aus der täglichen Belastung
  const tssDays = {};
  all.filter(s => !s.bad && s.tss).forEach(s => { tssDays[s.d] = (tssDays[s.d] || 0) + s.tss; });
  const dks = Object.keys(tssDays).sort();
  if (dks.length > 3) {
    const start = fromKey(dks[0]), end = fromKey(dks[dks.length - 1]);
    end.setDate(end.getDate() + 14);
    let ctl = 0, atl = 0; const pc = [], pa = [];
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const k = dkey(d), t = tssDays[k] || 0;
      ctl += (t - ctl) / 42; atl += (t - atl) / 7;
      const tt = d.getTime(), tip = `<b>${fmtD(k)}</b><small>Fitness ${int(ctl)} · Ermüdung ${int(atl)} · Form ${int(ctl - atl)}</small>${t ? `<small>Belastung an diesem Tag: ${int(t)} TSS</small>` : ''}`;
      pc.push([tt, ctl, d.getDate() % 3 === 0 || t ? tip : null]); pa.push([tt, atl, null]);
    }
    let from = start.getTime(), to = end.getTime();
    if (ui.range === '2025') { from = Math.max(from, new Date(2025, 0, 1).getTime()); to = Math.min(to, new Date(2025, 11, 31).getTime()); }
    if (ui.range === '2026') from = Math.max(from, new Date(2026, 0, 1).getTime());
    if (ui.range === '90') from = Math.max(from, Date.now() - 90 * DAY);
    if (to > from) {
      const peak = pc.reduce((a, p) => p[1] > a[1] ? p : a, [0, 0]);
      h += `<div class="section-t">Fitness &amp; Ermüdung</div><div class="card chart">
        ${timeChart([{ n: 'Ermüdung', cls: 's-atl', pts: pa, label: 'Ermüdung' }, { n: 'Fitness', cls: 's-acc', pts: pc, label: 'Fitness' }], { from, to, fmt: v => int(v) })}
        ${legend([['s-acc', 'Fitness (42 Tage)'], ['s-atl', 'Ermüdung (7 Tage)', 'dash']])}
        <p class="cap">Höchste Fitness ${int(peak[1])} am ${fmtD(dkey(new Date(peak[0])))}. Berechnet aus der TSS jeder Fahrt; Fahrten ohne TSS (MyWhoosh vor 2026) fehlen.</p>
      </div>`;
    }
  }

  // Indoor-Leistung
  const ins = rs.filter(s => s.io === 'i' && s.w).sort((a, b) => a.d.localeCompare(b.d));
  if (ins.length > 2) {
    const pts = ins.map(s => [fromKey(s.d).getTime(), s.w, `<b>${fmtD(s.d)} · ${esc(s.t)}</b><small>Ø ${int(s.w)} W${s.hr ? ' · Ø ' + int(s.hr) + ' bpm' : ''} · ${hm(s.min)} h</small>`]);
    const roll = ins.map((s, i) => { const w = ins.slice(Math.max(0, i - 4), i + 1); return [fromKey(s.d).getTime(), w.reduce((a, x) => a + x.w, 0) / w.length]; });
    const from = pts[0][0] - 5 * DAY, to = pts[pts.length - 1][0] + 5 * DAY;
    const eff = ins.filter(s => s.hr).map(s => s.w / s.hr), e1 = eff.slice(0, 5), e2 = eff.slice(-5);
    const avg = a => a.reduce((x, y) => x + y, 0) / a.length;
    h += `<div class="section-t">Leistung indoor</div><div class="card chart">
      ${timeChart([{ n: 'Ø Watt', cls: 's-in', pts, dots: true, line: false }, { n: 'Schnitt', cls: 's-acc', pts: roll, label: 'Schnitt 5' }], { from, to, fmt: v => int(v), min: 100, max: 220, refs: [{ y: 210, n: 'Sweet Spot 210 W' }] })}
      ${legend([['s-in', 'Ø Watt je Fahrt', 'dot'], ['s-acc', 'gleitender Schnitt (5 Fahrten)']])}
      ${e1.length >= 3 && e2.length >= 3 ? `<p class="cap">Watt pro Herzschlag: ${num(avg(e1), 2)} → ${num(avg(e2), 2)} W/bpm (erste vs. letzte 5 Fahrten mit Puls) ${avg(e2) > avg(e1) ? '– das Herz arbeitet ökonomischer.' : ''}</p>` : ''}
    </div>`;
  }

  // Trainingsarten
  const types = {};
  rs.filter(s => s.min).forEach(s => { const t = types[s.t] = types[s.t] || { min: 0, n: 0, io: s.io }; t.min += s.min; t.n++; });
  const tl = Object.entries(types).sort((a, b) => b[1].min - a[1].min).slice(0, 10), tmax = tl.length ? tl[0][1].min : 1;
  if (tl.length) h += `<div class="section-t">Trainingsarten</div><div class="card pad hbars">${tl.map(([n, t]) => `<div class="hb"${tipAttr(`<b>${esc(n)}</b><small>${t.n} Fahrten · ${hm(t.min)} h</small>`)}><span>${esc(n)}</span><div><i style="width:${t.min / tmax * 100}%"></i></div><b>${hm(t.min)}</b></div>`).join('')}<p class="cap">Stunden je Art – Bezeichnungen aus MyWhoosh und der Auswertungstabelle.</p></div>`;

  // Fahrtenliste
  const wh = ui.where, list = all.filter(s => inRange(s) && (wh === 'all' || s.io === wh));
  const shown = ui.allRows ? list : list.slice(0, 20);
  h += `<div class="section-t">Fahrten <span class="muted small">${list.length}</span></div>
    <div class="seg" style="margin-bottom:8px">${[['all', 'Alle'], ['i', 'Indoor'], ['o', 'Outdoor']].map(([k, n]) => `<button class="${wh === k ? 'on' : ''}" data-act="where" data-v="${k}">${n}</button>`).join('')}</div>
    <div class="card rides">
      <div class="rr th"><span>Datum</span><span>km</span><span>Zeit</span><span>Hm</span><span>W</span></div>
      ${shown.map(s => `<button class="rr ${s.bad ? 'bad' : ''}" data-act="ride" data-id="${s.id}"><span class="d"><i class="io ${s.io === 'i' ? 's-in' : 's-out'}"></i>${fmtDs(s.d)}<small>${esc(s.t)}${s.src === 'k' ? ' · Körper-Coach' : s.src === 'c' ? ' · Coach' : ''}</small></span><span>${num(s.km, 1)}</span><span>${hm(s.min)}</span><span>${s.hm == null ? '–' : int(s.hm)}</span><span>${s.w ? int(s.w) : '–'}</span></button>`).join('')}
      ${list.length > shown.length ? `<button class="hmore" data-act="allRows">Alle ${list.length} anzeigen</button>` : ''}
    </div>
    <p class="note">Neue Fahrten im <a href="../koerper/">Körper-Coach → Rad</a> eintragen oder als FIT-Datei importieren – sie erscheinen hier automatisch.</p>`;
  return h;
}
function rideSheet(id) {
  const s = sessions().find(x => x.id === id); if (!s) return;
  const row = (k, v) => v == null || v === '' ? '' : `<div class="setting"><span class="lbl">${k}</span><b>${v}</b></div>`;
  openSheet({
    title: fmtD(s.d), body: `<div class="card">
    ${row('Art', esc(s.t))}${row('Ort', s.io === 'i' ? 'Indoor (MyWhoosh)' : 'Outdoor')}${row('Distanz', num(s.km, 2) + ' km')}${row('Zeit', s.min ? hms(s.min) + ' h' : null)}
    ${row('Ø Tempo', s.min && s.km ? num(s.km / s.min * 60) + ' km/h' : null)}${row('Höhenmeter', s.hm != null ? int(s.hm) + ' m' : null)}
    ${row('VAM', s.hm && s.min ? int(s.hm / s.min * 60) + ' Hm/h' : null)}${row('Ø Leistung', s.w ? int(s.w) + ' W · ' + num(s.w / curKg(), 2) + ' W/kg' : null)}
    ${row('Ø Puls', s.hr ? int(s.hr) + ' bpm' : null)}${row('Belastung', s.tss ? int(s.tss) + ' TSS' + (s.io === 'o' && s.src === 'p' ? ' (geschätzt)' : '') : null)}
    ${row('Quelle', s.src === 'k' ? 'Körper-Coach' : s.src === 'c' ? 'Trainingscoach (Rückblick)' : 'Projekt-Daten (Drive)')}
  </div>${s.note ? `<p class="note">${esc(s.note)}</p>` : ''}`
  });
}

/* ═════════ PLAN ═════════ */
const ZONES = [['Z1 Erholung', 0, .55], ['Z2 Grundlage', .56, .75], ['Z3 Tempo', .76, .87], ['Sweet Spot', .88, .94], ['Z4 Schwelle', .95, 1.05], ['Z5 VO2max', 1.06, 1.2], ['Z6 anaerob', 1.21, 1.5]];
function vPlan() {
  const ftp = curFtp(), kg = curKg(), sc = ftp / R.plan.athlete.ftp, wd = (new Date().getDay() + 6) % 7;
  let h = `<div class="section-t">Wochenplan</div><div class="card week">${R.week.map((d, i) => `<${d.w ? `button data-act="wo" data-v="${d.w}"` : 'div'} class="wd ${d.k} ${i === wd ? 'now' : ''}">
    <span class="dn">${d.d}</span><span class="dt">${d.pm ? `<b>${esc(d.pm)}</b>` : ''}${d.am ? `<small>${d.pm ? 'Vormittag: ' : ''}${esc(d.am)}</small>` : ''}<em>${esc(d.f)}</em></span>${d.w ? '<span class="chev">›</span>' : ''}</${d.w ? 'button' : 'div'}>`).join('')}</div>
    <p class="note">Hybrid-Modell aus dem Masterplan: Muskelaufbau (Kraft unter 30 Min. vormittags) plus radspezifische Kraft- und Ausdauerreize.</p>`;

  h += `<div class="section-t">Key Sessions <span class="muted small">bei FTP ${int(ftp)} W</span></div>`;
  for (const [k, w] of Object.entries(R.workouts)) h += woCard(k, w, sc);

  h += `<div class="section-t">Trainingszonen</div><div class="card zones">${ZONES.map(([n, a, b], i) => `<div class="zr"><i style="opacity:${0.25 + i * 0.12}"></i><span>${n}</span><b>${b < 1.5 ? `${a ? int(a * ftp) : 0}–${int(b * ftp)}` : 'ab ' + int(a * ftp)} W</b><em>${b < 1.5 ? `${a ? int(a * 100) : 0}–${int(b * 100)} %` : '> 120 %'}</em></div>`).join('')}</div>
    <p class="note">Aus deiner aktuellen FTP (${int(ftp)} W). Neue FTP nach jedem Test eintragen – die Watt-Ziele passen sich überall an.</p>`;

  // Pacing
  const P = raceP(ftp), sp = splits(P, kg);
  h += `<div class="section-t">Rennplan &amp; Pacing</div><div class="card chart">${profile(sp)}
    <div class="tbl pace"><div class="tr th"><span>Abschnitt</span><span>Ø %</span><span>Watt</span><span>km/h</span><span>Ankunft</span></div>
    ${sp.map(s => `<div class="tr"><span>${esc(s.n)}<small>${num(s.km, 1)} km · ${int(s.to - s.from)} Hm</small></span><span>${num(s.grade * 100)}</span><span>${int(s.p)}</span><span>${num(s.v)}</span><span><b>${hm(s.cum)}</b></span></div>`).join('')}</div>
    <div class="stack" style="margin-top:10px">${sp.map(s => `<div class="advice"><b>${esc(s.n)}</b><span>${esc(s.tip)}</span></div>`).join('')}</div>
    <p class="cap">Mit Rennleistung ${int(P)} W (${int(S.settings.raceIf * 100)} % FTP) bei ${num(kg)} kg. Im ersten Abschnitt hilft Windschatten – die Rechnung ist dort eher vorsichtig.</p>
  </div>`;

  // Kraft
  h += `<div class="section-t">Kraft-Zirkel</div><div class="card pad stack">
    <p class="small muted">${esc(R.circuitRule)}</p>
    ${R.circuits.map(c => `<div><b>${esc(c.n)}</b><ul class="ul">${c.ex.map(e => `<li>${esc(e)}</li>`).join('')}</ul></div>`).join('')}
    <div><b>Cool-down</b><ul class="ul">${R.cooldown.map(e => `<li>${esc(e)}</li>`).join('')}</ul></div>
    <a class="btn soft sm" href="../koerper/">Übungen im Körper-Coach</a>
  </div>`;

  // Ernährung
  h += `<div class="section-t">Ernährung</div><div class="card pad">
    <div class="kv3"><div><small>Eiweiß</small><b>${R.food.proteinG} g</b><em>pro Tag</em></div><div><small>pro kg</small><b>${num(R.food.proteinG / kg)} g</b><em>bei ${num(kg)} kg</em></div><div><small>Gewicht</small><b>−${num(Math.max(0, kg - R.plan.athlete.kgGoal))} kg</b><em>bis ${R.plan.athlete.kgGoal} kg</em></div></div>
    <p class="cap">${esc(R.food.note)}</p>
  </div>
  <p class="note">Regelmäßige FTP-Tests zur Anpassung der Watt-Bereiche empfiehlt der Plan ausdrücklich.</p>`;
  return h;
}
function woCard(k, w, sc) {
  return `<button class="card pad wo" data-act="wo" data-v="${k}"><div class="wo-t"><b>${esc(w.n)}</b><span class="chev">›</span></div>
    <div class="steps">${w.steps.map(s => `<span class="${s[2] ? 'main' : ''}"><b>${esc(s[0])}</b>${s[2] ? `${int(s[2] * sc)}${s[3] !== s[2] ? '–' + int(s[3] * sc) : ''} W` : esc(s[1])}</span>`).join('')}</div></button>`;
}
function woSheet(k) {
  const w = R.workouts[k], ftp = curFtp(), sc = ftp / R.plan.athlete.ftp;
  const pctA = w.steps.find(s => s[2]);
  openSheet({
    title: w.n, body: `<div class="card pad stack">
    <p class="small muted">${esc(w.where)}</p>
    ${w.steps.map(s => `<div class="stp ${s[2] ? 'main' : ''}"><b>${esc(s[0])}</b><span>${s[2] ? `${int(s[2] * sc)}${s[3] !== s[2] ? '–' + int(s[3] * sc) : ''} W · ${esc(s[1].split('·')[1] || '')}` : esc(s[1])}</span></div>`).join('')}
    <p class="p">${esc(w.why)}</p></div>
    <p class="note">Im Masterplan steht ${esc(pctA[1])} bei FTP ${R.plan.athlete.ftp} W (= ${int(pctA[2] / R.plan.athlete.ftp * 100)}${pctA[3] !== pctA[2] ? '–' + int(pctA[3] / R.plan.athlete.ftp * 100) : ''} %). Hier umgerechnet auf deine aktuelle FTP von ${int(ftp)} W.</p>`
  });
}
function profile(sp) {
  const W = 520, H = 170, L = 40, T = 14, B = 24, km = R.course.km, lo = 500, hi = 2500;
  const X = k => L + (W - L - 10) * k / km, Y = a => T + (H - T - B) * (1 - (a - lo) / (hi - lo));
  let g = yAxis(W, H, L, T, B, hi, v => int(v), lo), k0 = 0, d = `M${X(0)},${Y(sp[0].from)}`;
  sp.forEach((s, i) => {
    const x0 = X(k0), x1 = X(k0 + s.km);
    g += `<path class="ar ar${i}" d="M${x0},${H - B}L${x0},${Y(s.from)}L${x1},${Y(s.to)}L${x1},${H - B}z"/>`;
    g += `<rect class="hit" x="${x0}" y="${T}" width="${x1 - x0}" height="${H - T - B}"${tipAttr(`<b>${esc(s.n)}</b><small>km ${num(k0, 1)}–${num(k0 + s.km, 1)} · Ø ${num(s.grade * 100)} %</small><small>${int(s.p)} W · ${num(s.v)} km/h · ${hm(s.min)} h</small>`)}/>`;
    d += `L${x1},${Y(s.to)}`; k0 += s.km;
  });
  g += `<path class="ln s-acc" d="${d}"/>`;
  [0, 14, 22.85, 27.3].forEach(k => { g += `<text x="${X(k)}" y="${H - B + 16}" text-anchor="middle" class="tl">${num(k, 1)}</text>`; });
  g += `<line x1="${L}" x2="${W - 6}" y1="${Y(2000)}" y2="${Y(2000)}" class="ref"/><text x="${L + 6}" y="${Y(2000) - 5}" class="tl t2">2.000 m</text>`;
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Höhenprofil">${g}</svg>`;
}

/* ═════════ RAD ═════════ */
const PART_ST = [['', 'offen'], ['buy', 'bestellt'], ['done', 'montiert']];
function vBike() {
  const b = R.bike, kg = curKg(), ftp = curFtp();
  const svc = fromKey(b.service + '-01'), mon = Math.round((Date.now() - svc) / (30.44 * DAY));
  let h = `<div class="card pad"><div class="bike-t"><span>🚲</span><div><b>${esc(b.n)}</b><small>Leichte Basis für alpine Kletterfahrten</small></div></div></div>
  <div class="card">${b.specs.map(([k, v]) => `<div class="setting"><span class="lbl">${esc(k)}</span><span class="val">${esc(v)}</span></div>`).join('')}</div>`;
  h += `<div class="card pad advice ${mon > 18 ? 'warn' : 'good'}"><b>🔧 Letzter großer Service vor ${mon} Monaten</b><span>${mon > 18 ? 'Vor dem Rennen einplanen: Züge, Bremsbeläge, Lager und Kette prüfen – am besten zusammen mit dem Umbau auf 11-32.' : 'Service ist aktuell.'}</span></div>`;

  // Upgrades
  const done = b.parts.filter(p => S.parts[p.id] === 'done').length;
  h += `<div class="section-t">Upgrade auf 11-32 <span class="muted small">${done}/${b.parts.length} montiert</span></div><div class="card parts">
    ${b.parts.map(p => { const st = S.parts[p.id] || ''; return `<div class="part"><div><b>${esc(p.n)}</b><small>${esc(p.m)}</small><button class="pn" data-act="copy" data-v="${esc(p.pn)}">${esc(p.pn)} ⧉</button></div><button class="pst ${st}" data-act="part" data-id="${p.id}">${PART_ST.find(x => x[0] === st)[1]}</button></div>`; }).join('')}
  </div><p class="note">Tippe auf den Status, um ihn weiterzuschalten. Artikelnummer antippen zum Kopieren.</p>`;

  // Übersetzung
  const C = 2.105, cad = (kmh, cog) => kmh / 3.6 / (C * 34 / cog) * 60;
  const steep = splits(raceP(ftp), kg)[1], steepGoal = splits(powerFor(R.plan.goalMin, kg), kg)[1];
  const vs = [steep.v, steepGoal.v];
  h += `<div class="section-t">Übersetzung am Berg</div><div class="card chart">${gearChart(cad, vs)}
    ${legend([['s-acc', '34 × 32 (geplant)'], ['s-t3', '34 × 28 (jetzt)', 'dash']])}
    <div class="kv3" style="margin-top:8px">
      <div><small>Heute</small><b>${num(steep.v)} km/h</b><em>${int(cad(steep.v, 28))} → ${int(cad(steep.v, 32))} UpM</em></div>
      <div><small>Für Sub 2h</small><b>${num(steepGoal.v)} km/h</b><em>${int(cad(steepGoal.v, 28))} → ${int(cad(steepGoal.v, 32))} UpM</em></div>
      <div><small>Kleinster</small><b>${num(34 / 32, 2)}</b><em>statt ${num(34 / 28, 2)} (−${int((1 - 28 / 32) * 100)} %)</em></div>
    </div>
    <p class="cap">Trittfrequenz im kleinsten Gang bei der Geschwindigkeit nach der Mautstelle (Ø ${num(steep.grade * 100)} %). Mit 32 Zähnen bleibst du näher an 70–90 UpM und sparst die K3-Kraft für die steilsten Rampen.</p>
  </div>`;
  return h;
}
function gearChart(cad, vs) {
  const W = 520, H = 190, L = 40, T = 12, B = 26, x0 = 6, x1 = 16, y0 = 40, y1 = 120;
  const X = v => L + (W - L - 10) * (v - x0) / (x1 - x0), Y = c => T + (H - T - B) * (1 - (c - y0) / (y1 - y0));
  let g = yAxis(W, H, L, T, B, y1, v => int(v), y0);
  const a = Math.min(...vs), b = Math.max(...vs);
  g += `<rect class="band" x="${X(a)}" y="${T}" width="${Math.max(2, X(b) - X(a))}" height="${H - T - B}"/><text x="${(X(a) + X(b)) / 2}" y="${T + 12}" text-anchor="middle" class="tl t2">Renntempo</text>`;
  for (let v = x0; v <= x1; v += 2) g += `<text x="${X(v)}" y="${H - B + 16}" text-anchor="middle" class="tl">${v}</text>`;
  g += `<text x="${W - 8}" y="${H - B - 6}" text-anchor="end" class="tl t3">km/h</text>`;
  [[28, 's-t3 dash'], [32, 's-acc']].forEach(([c, cls]) => {
    const xe = Math.min(x1, x0 + (x1 - x0) * (y1 - cad(x0, c)) / (cad(x1, c) - cad(x0, c)));
    g += `<path class="ln ${cls}" d="M${X(x0)},${Y(cad(x0, c))}L${X(xe)},${Y(cad(xe, c))}"/>`;
  });
  for (let v = x0; v <= x1; v += 0.5) g += `<rect class="hit" x="${X(v - 0.25)}" y="${T}" width="${X(x0 + 0.5) - X(x0)}" height="${H - T - B}"${tipAttr(`<b>${num(v)} km/h</b><small>34 × 28: ${int(cad(v, 28))} UpM</small><small>34 × 32: ${int(cad(v, 32))} UpM</small>`)}/>`;
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Trittfrequenz nach Geschwindigkeit">${g}</svg>`;
}

/* ═════════ EINSTELLUNGEN ═════════ */
function vSettings() {
  const st = S.settings, kg = curKg(), ftp = curFtp();
  return `<div class="section-t">Trainingscoach</div><div class="card menu">
    <button data-act="coachSetup"><span class="ico">🔗</span>Anweisung für das Claude-Projekt</button>
    <button data-act="paste"><span class="ico">📥</span>Neuen Plan einfügen</button>
    ${plans().map(p => `<button data-act="delPlan" data-v="${p.woche}"><span class="ico">📋</span>${esc(p.titel || 'Wochenplan')}<span class="small muted" style="margin-left:auto">${weekLbl(p.woche)} ✕</span></button>`).join('')}
  </div>
  <div class="section-t">Rennen</div><div class="card">
    <div class="setting"><span class="lbl">Renndatum</span><input type="date" value="${esc(st.raceDate)}" data-chg="raceDate" style="width:160px"></div>
    <div class="setting"><span><span class="lbl">Ergebnis</span><br><span class="sub">h:mm oder h:mm:ss</span></span><input type="text" inputmode="numeric" placeholder="1:58:30" value="${st.resultMin ? hms(st.resultMin) : ''}" data-chg="result" style="width:110px"></div>
    <div class="setting"><span><span class="lbl">Rennleistung</span><br><span class="sub">Anteil der FTP, den du ~2 h halten kannst</span></span><div class="stepper"><button data-act="if" data-v="-1">−</button><b>${int(st.raceIf * 100)} %</b><button data-act="if" data-v="1">＋</button></div></div>
  </div>
  <div class="section-t">Athlet &amp; Rad</div><div class="card">
    <div class="setting"><span><span class="lbl">Gewicht</span><br><span class="sub">aktuell ${num(kg)} kg</span></span><button class="btn soft sm" data-act="addMark">Messwert eintragen</button></div>
    <div class="setting"><span><span class="lbl">FTP</span><br><span class="sub">aktuell ${int(ftp)} W</span></span><button class="btn soft sm" data-act="addMark">FTP-Test eintragen</button></div>
    <div class="setting"><span class="lbl">Radgewicht (kg)</span><input type="text" inputmode="decimal" value="${num(st.bikeKg)}" data-chg="bikeKg"></div>
  </div>
  ${S.log.length ? `<div class="section-t">Eigene Messwerte</div><div class="card menu">${S.log.slice().sort((a, b) => b.d.localeCompare(a.d)).map(l => `<button data-act="delMark" data-id="${l.id}"><span class="ico">📏</span>${fmtD(l.d)}<span class="small muted" style="margin-left:auto">${[l.kg ? num(l.kg) + ' kg' : '', l.ftp ? int(l.ftp) + ' W' : ''].filter(Boolean).join(' · ')} ✕</span></button>`).join('')}</div>` : ''}
  <div class="section-t">Darstellung</div><div class="card"><div class="setting"><span class="lbl">Design</span><div class="seg">${[['auto', 'Auto'], ['light', 'Hell'], ['dark', 'Dunkel']].map(([k, n]) => `<button class="${st.theme === k ? 'on' : ''}" data-act="theme" data-v="${k}">${n}</button>`).join('')}</div></div></div>
  ${window.Cloud ? Cloud.section() : ''}
  <div class="section-t">Datenquellen (Google Drive · Ordner „Rad“)</div><div class="card menu">${R.sources.map(([n, d, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener"><span class="ico">📄</span><span><b>${esc(n)}</b><small>${esc(d)}</small></span></a>`).join('')}</div>
  <div class="card pad stack small muted">
    <b style="color:var(--t1)">Hinweise zu den Daten</b>
    <span>• Fahrt „80 km über Tübingen“ (81 km, 3:28 h) steht im Export auf dem 20.09.2025; Datum 19.10.2025 und 640 Hm laut Tabelle „leistung fahrrad“.</span>
    <span>• 43 km in 27 min am 20.09.2025 (94,8 km/h) ist unplausibel und zählt in keiner Summe.</span>
    <span>• Draußen gab es keine Wattmessung – Outdoor-TSS sind Schätzungen. Indoor-Watt und -Puls stammen aus MyWhoosh.</span>
    <span>• W/kg in den Originaltabellen sind mit 86 kg gerechnet.</span>
  </div>
  <div class="section-t">Daten</div><div class="card menu">
    <button data-act="export"><span class="ico">💾</span>Sicherung herunterladen (JSON)</button>
    <button data-act="wipe"><span class="ico">🗑️</span><span class="red">Eigene Einträge löschen</span></button>
  </div>
  <p class="note">Die Projekt-Daten sind fest in der App hinterlegt. Gespeichert (und mit der Online-Datenbank abgeglichen) werden deine Wochenpläne vom Trainingscoach, Häkchen, Einstellungen, Messwerte und der Upgrade-Status.</p>`;
}
function markSheet() {
  openSheet({
    title: 'Messwert eintragen', right: '<button class="lnk r" data-act="saveMark">Sichern</button>', body: `<div class="card pad">
    <div class="field"><label>Datum</label><input type="date" id="mD" value="${today()}"></div>
    <div class="field"><label>Gewicht (kg)</label><input type="text" inputmode="decimal" id="mKg" placeholder="${num(curKg())}"></div>
    <div class="field"><label>FTP (W) – nur nach einem Test</label><input type="text" inputmode="numeric" id="mFtp" placeholder="${int(curFtp())}"></div>
  </div><p class="note">Ein Feld reicht. Gewichte aus dem Körper-Coach (Tagesform) werden automatisch übernommen.</p>`
  });
}

/* ───────── Aktionen ───────── */
const ACT = {
  tab(el) { closeAllSheets(); S.ui.view = el.dataset.view; save(true); render(); window.scrollTo(0, 0); },
  range(el) { ui.range = el.dataset.v; ui.allRows = false; keep(render); },
  metric(el) { ui.metric = el.dataset.v; keep(render); },
  where(el) { ui.where = el.dataset.v; ui.allRows = false; keep(render); },
  allRows() { ui.allRows = true; keep(render); },
  ride(el) { rideSheet(el.dataset.id); },
  wo(el) { woSheet(el.dataset.v); },
  addMark() { markSheet(); },
  saveMark() {
    const d = $('#mD').value || today(), kg = numVal($('#mKg').value), ftp = numVal($('#mFtp').value);
    if (!kg && !ftp) { toast('Bitte Gewicht oder FTP eintragen'); return; }
    if (kg && (kg < 40 || kg > 160)) { toast('Gewicht prüfen'); return; }
    if (ftp && (ftp < 80 || ftp > 500)) { toast('FTP prüfen'); return; }
    const e = { id: uid(), d }; if (kg) e.kg = Math.round(kg * 10) / 10; if (ftp) e.ftp = Math.round(ftp);
    S.log.push(e); save(); closeSheet(); render(); toast('Gespeichert');
  },
  delMark(el) { confirmSheet('Diesen Messwert löschen?', 'Löschen', () => { S.log = S.log.filter(l => l.id !== el.dataset.id); save(); render(); }); },
  takeCand(el) { const s = sessions().find(x => x.id === el.dataset.id); if (!s) return; S.settings.raceDate = s.d; S.settings.resultMin = s.min; save(); render(); toast('Als Ergebnis übernommen', { label: 'Rückgängig', fn: () => { S.settings.resultMin = null; S.settings.raceDate = ''; save(); render(); } }); },
  noCand() { S.settings.noCand = true; save(); render(); },
  modelInfo() {
    openSheet({
      title: 'So rechnet die Prognose', body: `<div class="card pad stack kt">
      <p>Die Strecke ist in drei Abschnitte geteilt: <b>Bruck → Ferleiten</b> (14 km, 394 Hm), <b>Mautstelle → 2.000 m</b> (8,9 km, 849 Hm) und <b>2.000 m → Fuscher Törl</b> (4,5 km, 428 Hm).</p>
      <p>Für jeden Abschnitt wird die Geschwindigkeit gesucht, bei der deine Leistung genau Hangabtrieb, Rollwiderstand (Crr 0,004) und Luftwiderstand (CdA 0,35, Luftdichte nach Höhe) ausgleicht. Antriebsverluste 2,5 %.</p>
      <p>Masse = dein Gewicht + Rad (${num(S.settings.bikeKg)} kg) + 2 kg für Flaschen und Kleidung. Oberhalb von 2.000 m rechnet die App wie im Masterplan mit 10 % weniger Leistung.</p>
      <p><b>Rennleistung</b> = ${int(S.settings.raceIf * 100)} % deiner FTP. Für eine Belastung von rund zwei Stunden sind 90–95 % üblich – einstellbar in den Einstellungen.</p>
      <p>Windschatten im flacheren ersten Teil ist nicht eingerechnet. Die Prognose ist deshalb eher vorsichtig.</p></div>`
    });
  },
  part(el) { const id = el.dataset.id, i = PART_ST.findIndex(x => x[0] === (S.parts[id] || '')), nx = PART_ST[(i + 1) % PART_ST.length][0]; if (nx) S.parts[id] = nx; else delete S.parts[id]; vib(); save(); keep(render); },
  copy(el) { const v = el.dataset.v; (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(() => toast('Kopiert: ' + v), () => toast(v)); },
  if(el) { S.settings.raceIf = clamp(Math.round(S.settings.raceIf * 100 + +el.dataset.v) / 100, 0.8, 1.05); save(); keep(render); },
  theme(el) { S.settings.theme = el.dataset.v; applyTheme(); save(); render(); },
  export() {
    const blob = new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' }), a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = `rad-vorbereitung-${today()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  },
  wipe() { confirmSheet('Wochenpläne, Häkchen, eigene Messwerte, Upgrade-Status und Renndaten löschen? Die Projekt-Daten bleiben.', 'Löschen', () => { if (window.Cloud) Cloud.allowBulkDelete(); S.log = []; S.parts = {}; S.plans = []; S.done = {}; S.settings = Object.assign({}, DEF, { theme: S.settings.theme }); save(); render(); }); },
  closeSheet() { closeSheet(); },
  confirmOk() { const f = pending.confirm; pending.confirm = null; closeSheet(); if (f) f(); },
  toastAct() { const f = pending.toast; pending.toast = null; $('#toast').classList.remove('show'); if (f) f(); }
};
Object.assign(ACT, COACH_ACT);
const CHG = {
  raceDate(el) { S.settings.raceDate = el.value; save(); },
  result(el) { const v = el.value.trim(); if (!v) { S.settings.resultMin = null; save(); return; } const m = parseHm(v); if (!m || m < 60 || m > 300) { toast('Format z. B. 1:58:30'); return; } S.settings.resultMin = m; save(); toast('Ergebnis gespeichert'); },
  bikeKg(el) { const v = numVal(el.value); if (!v || v < 5 || v > 20) { toast('Radgewicht zwischen 5 und 20 kg'); return; } S.settings.bikeKg = v; save(); }
};
function keep(fn) { const y = window.scrollY; fn(); window.scrollTo(0, y); }
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const f = ACT[el.dataset.act]; if (f) { e.preventDefault(); f(el); }
});
document.addEventListener('change', e => { const el = e.target.closest('[data-chg]'); if (el && CHG[el.dataset.chg]) CHG[el.dataset.chg](el); });
document.addEventListener('input', e => {
  const el = e.target.closest('[data-inp]'); if (!el) return;
  if (el.dataset.inp === 'paste') { previewPaste(); return; }
  if (el.dataset.inp === 'pasteW') {
    if (isDate(el.value) && pasteDraft) {
      const w = pasteDraft.woche = pasteDraft.id = mondayOf(el.value), ex = (S.plans || []).find(x => x.woche === w);
      $('#pasteWx').textContent = ex ? `⚠️ Ersetzt den vorhandenen Plan „${ex.titel || 'Wochenplan'}“ (${weekLbl(w)}).` : `Woche ${weekLbl(w)}`;
    }
    return;
  }
  if (el.dataset.inp === 'wiF') { ui.wiFtp = +el.value; $('#wiFv').textContent = el.value + ' W'; }
  if (el.dataset.inp === 'wiK') { ui.wiKg = +el.value; $('#wiKv').textContent = el.value + ' kg'; }
  $('#wiOut').innerHTML = wiText(ui.wiFtp || Math.round(curFtp() / 5) * 5, ui.wiKg || Math.round(curKg()));
});

/* ───────── Tooltip ───────── */
const tipEl = () => $('#tip');
let tipT;
function showTip(el, x, y) {
  const t = tipEl(); t.innerHTML = el.dataset.tip; t.hidden = false;
  const r = t.getBoundingClientRect(), W = window.innerWidth;
  t.style.left = clamp(x - r.width / 2, 8, W - r.width - 8) + 'px';
  t.style.top = (y - r.height - 14 < 8 ? y + 18 : y - r.height - 14) + 'px';
  document.querySelectorAll('.hit.on').forEach(h => h.classList.remove('on')); el.classList.add('on');
}
function hideTip() { const t = tipEl(); if (t) t.hidden = true; document.querySelectorAll('.hit.on').forEach(h => h.classList.remove('on')); }
document.addEventListener('pointermove', e => {
  if (e.pointerType === 'touch') return;
  const el = e.target.closest && e.target.closest('[data-tip]');
  if (el) showTip(el, e.clientX, e.clientY); else hideTip();
});
document.addEventListener('pointerdown', e => {
  if (e.pointerType !== 'touch') return;
  const el = e.target.closest && e.target.closest('[data-tip]');
  clearTimeout(tipT);
  if (el) { showTip(el, e.clientX, e.clientY); tipT = setTimeout(hideTip, 2600); } else hideTip();
});
window.addEventListener('scroll', () => { if (!tipEl().hidden) hideTip(); }, { passive: true });

/* ───────── Theme, Start ───────── */
function applyTheme() { const t = S.settings.theme; if (t === 'auto') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = t; }
applyTheme();
render();
// Daten aus dem Körper-Coach können sich in einem anderen Tab ändern
window.addEventListener('storage', e => { if (e.key === 'koerper.v1' && !sheetStack.length) keep(render); });
document.addEventListener('visibilitychange', () => { if (!document.hidden && !sheetStack.length) keep(render); });

/* ───────── Online-Datenbank ───────── */
const SYNC_SET = ['bikeKg', 'raceIf', 'raceDate', 'resultMin', 'noCand'];
if (window.Cloud) Cloud.init({
  app: 'rad', rebuilt, kinds: ['settings', 'mark', 'parts', 'plan', 'done'],
  records() {
    const m = {};
    S.log.forEach(l => { m['m_' + l.id] = { kind: 'mark', data: l }; });
    const st = {}; SYNC_SET.forEach(k => { st[k] = S.settings[k]; });
    m.settings = { kind: 'settings', data: st, soft: SYNC_SET.every(k => st[k] === DEF[k]) };
    m.parts = { kind: 'parts', data: S.parts, soft: !Object.keys(S.parts).length };
    (S.plans || []).forEach(p => { m['w_' + p.woche] = { kind: 'plan', data: p }; });
    m.done = { kind: 'done', data: S.done || {}, soft: !Object.keys(S.done || {}).length };
    return m;
  },
  apply(r) {
    if (r.kind === 'mark') {
      const id = r.id.slice(2), i = S.log.findIndex(l => l.id === id);
      if (r.deleted) { if (i >= 0) S.log.splice(i, 1); } else if (r.data && typeof r.data === 'object') { if (i >= 0) S.log[i] = r.data; else S.log.push(r.data); }
    } else if (r.kind === 'settings' && r.data && !r.deleted) Object.assign(S.settings, r.data);
    else if (r.kind === 'parts' && r.data && !r.deleted) S.parts = r.data;
    else if (r.kind === 'done' && r.data && !r.deleted) S.done = r.data;
    else if (r.kind === 'plan') {
      const w = r.id.slice(2); S.plans = (S.plans || []).filter(p => p.woche !== w);
      if (!r.deleted && r.data && typeof r.data === 'object' && r.data.woche) S.plans.push(r.data);
    }
  },
  persist() { save(true); },
  refresh() { if (sheetStack.length) { needRender = true; return; } keep(render); },
  toast, confirm: confirmSheet, badgeHost: '#hact',
  openSettings() { closeAllSheets(); S.ui.view = 'settings'; save(true); render(); setTimeout(() => { const b = $('#cloudBox'); if (b) b.scrollIntoView({ behavior: 'smooth' }); }, 50); }
});

if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
