'use strict';
/* Energie: Zählerstände (Bezug, Einspeisung, Balkonkraftwerk) eintragen, auswerten und die Rentabilität verfolgen.
   Ablesung: { id, d: Datum, b: Zähler Bezug (kWh) | null, e: Zähler Einspeisung (kWh) | null, s: Solar gesamt laut App (kWh) | null, n?: Notiz }
   Jede Zahl ist optional – es reichen z. B. nur die Solakon-Gesamterzeugung am Monatsende.
   Alle Zähler laufen nur aufwärts. Zwischen zwei Ablesungen wird gleichmäßig auf die Tage verteilt (lineare Interpolation),
   so lassen sich beliebige Zeiträume (Tag/Woche/Monat) auswerten, auch wenn nicht an jedem Tag abgelesen wurde.
   Einstellungen (Strompreis, Anschaffung …) liegen in S.settings.energy und werden wie die übrigen Einstellungen synchronisiert. */

const EN_SEED = [ // bisherige Werte aus der Tabelle: [Datum, Bezug, Einspeisung, Solakon gesamt]
  ['2024-07-21', 274], ['2024-12-26', 1063],
  ['2025-07-16', 2077, 0, 0], ['2025-07-21', 2092], ['2025-08-08', 2160, 41, 83.5], ['2025-08-09', 2165, 42],
  ['2025-08-15', 2191, 57, 116], ['2025-08-18', 2195, 66, 129.8], ['2025-08-28', 2235, 80, 162.8],
  ['2025-09-07', 2268, 96, 192.7], ['2025-09-16', 2302, 109, 217.6], ['2025-11-07', 2526, 142, 304.7],
  ['2025-12-25', 2705, 156, 346], ['2026-01-31', null, null, 381.5], ['2026-02-28', null, null, 387.2],
  ['2026-03-31', null, null, 435.9], ['2026-04-21', 3363, 239, 566], ['2026-04-27', 3400, 254, 597],
  ['2026-05-04', 3416, 273, 625], ['2026-07-19', 3690, 438, 938],
];
// Grober Anteil der Jahreserzeugung je Monat (Deutschland) – für die saisonale Hochrechnung
const EN_SHARE = [.03, .05, .08, .11, .13, .14, .14, .12, .09, .06, .03, .02];
const EN_FIELDS = [['b', 'Netzbezug', 'Zähler Verbrauch (Bezug)'], ['e', 'Einspeisung', 'Zähler Einspeisung'], ['s', 'Solakon', 'Solakon gesamt (App)']];

const enCfg = () => {
  const c = isObj(S.settings.energy) ? S.settings.energy : {}, n = (k, d) => (isNum(c[k]) && c[k] >= 0 ? c[k] : d);
  return { price: n('price', 35), cost: n('cost', 0), wp: n('wp', 0), co2: n('co2', 380) };
};
const enNum = v => { const x = parseFloat(String(v ?? '').trim().replace(/\s/g, '').replace(',', '.')); return isFinite(x) && x >= 0 ? x : null; };
const enEur = (n, d = 0) => n.toLocaleString('de-DE', { style: 'currency', currency: 'EUR', minimumFractionDigits: d, maximumFractionDigits: d });
const enKwh = n => (Math.abs(n) >= 100 ? fmtInt(n) : fmtDec(n, 1));
const enPct = n => `${fmtInt(n * 100)} %`;

/* ───────── Zeit: ganze Tage als Zahl (ohne Zeitzonen-Probleme) ───────── */
const enDn = k => { const [y, m, d] = k.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); };
const enUtc = n => new Date(n * 864e5);
const enKey = n => enUtc(n).toISOString().slice(0, 10);
const enShort = n => { const d = enUtc(n); return `${d.getUTCDate()}.${d.getUTCMonth() + 1}.${String(d.getUTCFullYear()).slice(2)}`; };
const enLong = n => { const d = enUtc(n); return `${d.getUTCDate()}. ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`; };
const enMonthStart = (y, m) => Date.UTC(y, m, 1) / 864e5;
const enDim = (y, m) => new Date(Date.UTC(y, m + 1, 0)).getUTCDate();

/* ───────── Reihen & Interpolation ───────── */
function enSeries() {
  const rows = [...S.energy].sort((x, y) => x.d.localeCompare(y.d)), out = { b: [], e: [], s: [] };
  for (const r of rows) for (const f of ['b', 'e', 's']) if (isNum(r[f])) {
    const p = out[f], t = enDn(r.d);
    if (p.length && p[p.length - 1].t === t) p[p.length - 1].v = r[f]; else p.push({ t, v: r[f] });
  }
  return out;
}
function enCum(p, t) {
  if (t <= p[0].t) return p[0].v;
  if (t >= p[p.length - 1].t) return p[p.length - 1].v;
  let i = 1; while (p[i].t < t) i++;
  const a = p[i - 1], b = p[i];
  return a.v + (b.v - a.v) * (t - a.t) / (b.t - a.t);
}
// Wert eines Zählers zum Tag t. Innerhalb der Ablesungen linear; die Einspeisung in langen Lücken
// folgt dem Verlauf der Solar-Erzeugung (Einspeisung ist ein fester Anteil davon). Nach der letzten Ablesung wird
// mit dem Tempo der letzten ~3 Monate fortgeschrieben. Die Summen an den Ablesetagen bleiben immer exakt.
function enCumF(sr, f, t) {
  const p = sr[f]; if (!p.length) return 0;
  const L = p[p.length - 1];
  if (t > L.t) {
    if (p.length < 2) return L.v;
    let k = p.length - 2; while (k > 0 && L.t - p[k].t < 90) k--;
    return L.v + (L.v - p[k].v) / (L.t - p[k].t) * (t - L.t);
  }
  if (f === 'e' && t > p[0].t && sr.s.length >= 2) {
    let i = 1; while (p[i].t < t) i++;
    const a = p[i - 1], b = p[i];
    if (b.t - a.t > 20) {
      const s0 = enCum(sr.s, a.t), s1 = enCum(sr.s, b.t);
      if (s1 > s0) return a.v + (b.v - a.v) * (enCum(sr.s, t) - s0) / (s1 - s0);
    }
  }
  return enCum(p, t);
}
const EN_GAP = 45; // ab so vielen Tagen ohne Ablesung gilt es als Lücke (Werte werden geschätzt)
function enGaps(sr) {
  const out = [];
  for (const [f, name] of [['b', 'Netzbezug'], ['e', 'Einspeisung'], ['s', 'Solakon']]) {
    const p = sr[f];
    for (let i = 1; i < p.length; i++) if (p[i].t - p[i - 1].t > EN_GAP) out.push({ f, name, a: p[i - 1].t, b: p[i].t });
    if (p.length) { const end = Math.max(...['b', 'e', 's'].map(g => sr[g].length ? sr[g][sr[g].length - 1].t : 0)); if (end - p[p.length - 1].t > 14) out.push({ f, name, a: p[p.length - 1].t, b: end, tail: true }); }
  }
  return out;
}
// Zeitfenster, in dem alle drei Zähler Werte haben (nur dort lässt sich Eigenverbrauch berechnen)
function enWin(sr, a, b) {
  const ps = ['b', 'e', 's'].map(f => sr[f]).filter(p => p.length);
  if (!ps.length) return null;
  const lo = Math.max(a, Math.min(...ps.map(p => p[0].t))), hi = Math.min(b, Math.max(...ps.map(p => p[p.length - 1].t)));
  return hi > lo ? [lo, hi] : null;
}
function enMetrics(sr, lo, hi, cfg) {
  const d = f => Math.max(0, enCumF(sr, f, hi) - enCumF(sr, f, lo));
  const gen = d('s'), feedRaw = d('e'), feed = Math.min(feedRaw, gen), imp = d('b'), self = Math.max(0, gen - feed), total = imp + self, days = hi - lo;
  return { lo, hi, days, gen, feed, imp, self, total, quote: gen ? self / gen : 0, autarky: total ? self / total : 0,
    saving: self * cfg.price / 100, lost: feed * cfg.price / 100, spent: imp * cfg.price / 100, without: total * cfg.price / 100, co2: gen * cfg.co2 / 1000 };
}
// Verbrauch (Netzbezug) vor dem Balkonkraftwerk – als Vergleichswert
function enBaseline(sr) {
  const s0 = sr.s.length ? sr.s[0].t : null, b = sr.b;
  if (s0 == null || b.length < 2 || b[0].t >= s0) return null;
  const hi = Math.min(s0, b[b.length - 1].t), lo = b[0].t;
  return hi - lo >= 60 ? { perDay: (enCum(b, hi) - enCum(b, lo)) / (hi - lo), days: hi - lo } : null;
}

/* ───────── Zeitraum & Auswertung ───────── */
function enBounds(sr) {
  const all = [sr.b, sr.e, sr.s].filter(p => p.length);
  if (!all.length) return null;
  const w = enWin(sr, -1e9, 1e9), min = Math.min(...all.map(p => p[0].t));
  const sw = w && sr.s.length ? [Math.max(w[0], sr.s[0].t), w[1]] : w; // ab Inbetriebnahme des Balkonkraftwerks
  return { min, max: Math.max(...all.map(p => p[p.length - 1].t)), start: sw ? sw[0] : min, win: sw && sw[1] > sw[0] ? sw : null, full: w };
}
const EN_RANGES = [['30', '30 Tage'], ['90', '90 Tage'], ['ytd', 'Jahr'], ['365', '12 Monate'], ['all', 'Seit Solar'], ['max', 'Alles'], ['custom', 'Eigener …']];
function enRange(bd) {
  const r = S.ui.enR || 'all', anchor = bd.max, y = enUtc(anchor).getUTCFullYear();
  let a = bd.start, b = anchor;
  if (r === '30') a = anchor - 30; else if (r === '90') a = anchor - 90; else if (r === '365') a = anchor - 365;
  else if (r === 'ytd') a = enMonthStart(y, 0);
  else if (r === 'max') a = bd.min;
  else if (r === 'custom') {
    const f = S.ui.enFrom && enDn(S.ui.enFrom), t = S.ui.enTo && enDn(S.ui.enTo);
    a = f || bd.start; b = t || anchor;
  }
  if (b <= a) a = b - 1;
  return [a, b];
}
function enBuckets(sr, a, b, g) {
  const out = [];
  for (let s = a; s < b;) {
    let e;
    if (g === 'd') e = s + 1;
    else if (g === 'w') e = s + (7 - (enUtc(s).getUTCDay() + 6) % 7);
    else { const d = enUtc(s); e = enMonthStart(d.getUTCFullYear(), d.getUTCMonth() + 1); }
    e = Math.min(e, b); out.push({ a: s, b: e }); s = e;
  }
  return out;
}
function enGran(a, b) {
  const g = S.ui.enG || 'auto', len = b - a;
  let r = g === 'auto' ? (len <= 14 ? 'd' : len <= 100 ? 'w' : 'm') : g;
  if (r === 'd' && len > 120) r = 'w';
  if (r === 'w' && len > 110 * 7) r = 'm';
  return r;
}
const EN_MON = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
function enLabel(bk, g) {
  const d = enUtc(bk.a);
  if (g === 'm') return EN_MON[d.getUTCMonth()] + (d.getUTCMonth() === 0 ? ` ${String(d.getUTCFullYear()).slice(2)}` : '');
  return `${d.getUTCDate()}.${d.getUTCMonth() + 1}.`;
}
function enBucketTitle(bk, g) {
  if (g === 'd') return enLong(bk.a);
  if (g === 'm') { const d = enUtc(bk.a); return `${EN_MON[d.getUTCMonth()]} ${d.getUTCFullYear()}`; }
  return `${enShort(bk.a)} – ${enShort(bk.b - 1)}`;
}

/* Hochrechnung aufs Jahr: ab ~11 Monaten Daten gemessen, davor mit der typischen Jahreskurve des Solarertrags */
function enAnnual(sr, cfg) {
  const w = enBounds(sr)?.win; if (!w) return null;
  const days = w[1] - w[0]; if (days < 14) return null;
  if (days >= 330) {
    const lo = Math.max(w[0], w[1] - 365), m = enMetrics(sr, lo, w[1], cfg), k = 365 / (w[1] - lo);
    return { gen: m.gen * k, self: m.self * k, imp: m.imp * k, total: m.total * k, saving: m.saving * k, measured: true, days };
  }
  const m = enMetrics(sr, w[0], w[1], cfg); let frac = 0;
  for (let t = w[0]; t < w[1]; t++) { const d = enUtc(t); frac += EN_SHARE[d.getUTCMonth()] / enDim(d.getUTCFullYear(), d.getUTCMonth()); }
  if (frac <= 0) return null;
  const gen = m.gen / frac, k = 365 / days;
  return { gen, self: gen * m.quote, imp: m.imp * k, total: m.total * k, saving: gen * m.quote * cfg.price / 100, measured: false, days };
}
// Kumulierte Ersparnis (€) über die Zeit, für die Amortisationskurve
function enSavingsCurve(sr, cfg, w) {
  const g = t => enCumF(sr, 's', t) - Math.min(enCumF(sr, 'e', t), enCumF(sr, 's', t)), base = g(w[0]), pts = [];
  const at = t => Math.max(0, g(t) - base) * cfg.price / 100;
  for (let t = w[0]; t < w[1]; t += 7) pts.push([t, at(t)]);
  pts.push([w[1], at(w[1])]);
  return pts;
}

/* ───────── Diagramme (SVG, ohne Bibliothek) ───────── */
function enNice(max, n = 4) {
  if (!(max > 0)) return { top: 1, step: 0.25 };
  const raw = max / n, p = 10 ** Math.floor(Math.log10(raw)), f = raw / p, step = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p;
  return { top: Math.ceil(max / step - 1e-9) * step, step };
}
const EN_W = 360, EN_H = 210, EN_L = 36, EN_R = 8, EN_T = 10, EN_B = 26;
function enAxisY(top, step, fmt) {
  const ih = EN_H - EN_T - EN_B; let s = '';
  for (let v = 0; v <= top + 1e-9; v += step) {
    const y = EN_T + ih - (v / top) * ih;
    s += `<line class="gl" x1="${EN_L}" x2="${EN_W - EN_R}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}"/><text class="yt" x="${EN_L - 5}" y="${(y + 3).toFixed(1)}" text-anchor="end">${fmt(v)}</text>`;
  }
  return s;
}
function enBarChart(items, parts, fmt) {
  // items: [{ label, vals: [..], part: bool }]  parts: [{ cls }]
  const iw = EN_W - EN_L - EN_R, ih = EN_H - EN_T - EN_B, n = items.length;
  const max = Math.max(0, ...items.map(it => it.vals.reduce((a, b) => a + b, 0))), { top, step } = enNice(max);
  const slot = iw / n, bw = Math.min(30, slot * 0.74), sel = ui.enSel;
  let s = enAxisY(top, step, v => (step < 1 ? fmtDec(v, 1) : fmtInt(v)));
  const every = Math.max(1, Math.ceil(n / 6)), pts = [];
  items.forEach((it, i) => {
    const x = EN_L + slot * i + (slot - bw) / 2; let y = EN_T + ih;
    const cls = 'bar' + (it.part ? ' part' : '') + (it.est ? ' est' : '') + (sel != null && sel !== i ? ' dim' : '');
    it.vals.forEach((v, k) => {
      const h = (v / top) * ih; if (h <= 0) return; y -= h;
      s += `<rect class="${cls} ${parts[k].cls}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(0.5, h).toFixed(1)}" rx="${Math.min(3, bw / 4).toFixed(1)}"/>`;
    });
    if (i % every === 0 || i === n - 1 && (n - 1) % every > every / 2) s += `<text class="xt" x="${(x + bw / 2).toFixed(1)}" y="${EN_H - 8}" text-anchor="middle">${esc(it.label)}</text>`;
    if (n >= 3 && it.vals.length) { const tot = it.vals.reduce((a, b) => a + b, 0); pts.push([x + bw / 2, EN_T + ih - tot / top * ih, it.has]); }
    s += `<rect class="hit" data-act="enBar" data-i="${i}" x="${(EN_L + slot * i).toFixed(1)}" y="${EN_T}" width="${slot.toFixed(1)}" height="${ih + EN_B}"/>`;
  });
  const ok = pts.filter(p => p[2]);
  if (ok.length > 1) s += `<path class="trl" d="${ok.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('')}"/>` + ok.map(p => `<circle class="trd" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="2"/>`).join('');
  return `<svg viewBox="0 0 ${EN_W} ${EN_H}" role="img" aria-label="Balkendiagramm">${s}</svg>`;
}
function enCumChart(R) {
  const sr = R.sr, a = R.a, b = R.b, step = Math.max(1, Math.ceil((b - a) / 100)), ts = [];
  for (let t = a; t < b; t += step) ts.push(t); ts.push(b);
  const v = (f, t) => Math.max(0, enCumF(sr, f, t) - enCumF(sr, f, a));
  const gen = t => v('s', t), feed = t => Math.min(v('e', t), gen(t)), imp = t => v('b', t);
  const lines = [['c-self', 'Erzeugung', gen], ['c-feed', 'Eingespeist', feed], ['c-grid', 'Netzbezug', imp], ['c-use', 'Gesamtverbrauch', t => imp(t) + gen(t) - feed(t)]];
  const max = Math.max(1, ...lines.map(l => l[2](b))), { top, step: ys } = enNice(max * 1.02);
  const iw = EN_W - EN_L - EN_R, ih = EN_H - EN_T - EN_B, X = t => EN_L + (t - a) / Math.max(1, b - a) * iw, Y = x => EN_T + ih - x / top * ih;
  let s = enAxisY(top, ys, x => fmtInt(x));
  for (const g of enGaps(sr)) { const x0 = Math.max(a, g.a), x1 = Math.min(b, g.b); if (x1 > x0) s += `<rect class="gapband" x="${X(x0).toFixed(1)}" y="${EN_T}" width="${(X(x1) - X(x0)).toFixed(1)}" height="${ih}"/>`; }
  const n = 5; for (let k = 0; k < n; k++) { const t = a + (b - a) * k / (n - 1); s += `<text class="xt" x="${X(t).toFixed(1)}" y="${EN_H - 8}" text-anchor="${k === 0 ? 'start' : k === n - 1 ? 'end' : 'middle'}">${enShort(Math.round(t))}</text>`; }
  for (const [cls, , fn] of lines) {
    s += `<path class="cl ${cls}" d="${ts.map((t, i) => `${i ? 'L' : 'M'}${X(t).toFixed(1)},${Y(fn(t)).toFixed(1)}`).join('')}"/>`;
  }
  for (const [f, cls] of [['b', 'c-grid'], ['s', 'c-self'], ['e', 'c-feed']]) for (const p of sr[f]) if (p.t >= a && p.t <= b) {
    const fn = lines.find(l => l[0] === cls)[2]; s += `<circle class="rd ${cls}" cx="${X(p.t).toFixed(1)}" cy="${Y(fn(p.t)).toFixed(1)}" r="2.3"/>`;
  }
  return `<svg viewBox="0 0 ${EN_W} ${EN_H}" role="img" aria-label="Verlauf">${s}</svg>`;
}
function enLineChart(curve, proj, cost, payT) {
  const iw = EN_W - EN_L - EN_R, ih = EN_H - EN_T - EN_B;
  const t0 = curve[0][0], t1 = proj.length ? proj[proj.length - 1][0] : curve[curve.length - 1][0];
  const max = Math.max(cost || 0, ...curve.map(p => p[1]), ...proj.map(p => p[1])), { top, step } = enNice(max * 1.02);
  const X = t => EN_L + ((t - t0) / Math.max(1, t1 - t0)) * iw, Y = v => EN_T + ih - (v / top) * ih;
  const path = pts => pts.map((p, i) => `${i ? 'L' : 'M'}${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`).join('');
  let s = enAxisY(top, step, v => fmtInt(v));
  const years = Math.max(1, Math.round((t1 - t0) / 365));
  for (let k = 0; k <= years; k++) { const t = t0 + k * 365; if (t > t1) break; s += `<text class="xt" x="${X(t).toFixed(1)}" y="${EN_H - 8}" text-anchor="${k === 0 ? 'start' : 'middle'}">${k === 0 ? enShort(t) : 'Jahr ' + k}</text>`; }
  if (cost) s += `<line class="cost" x1="${EN_L}" x2="${EN_W - EN_R}" y1="${Y(cost).toFixed(1)}" y2="${Y(cost).toFixed(1)}"/><text class="costt" x="${EN_L + 3}" y="${(Y(cost) - 4).toFixed(1)}">Anschaffung ${enEur(cost)}</text>`;
  if (proj.length) s += `<path class="proj" d="${path([curve[curve.length - 1], ...proj])}"/>`;
  s += `<path class="ln" d="${path(curve)}"/>`;
  if (payT != null && payT >= t0 && payT <= t1) s += `<circle class="pay" cx="${X(payT).toFixed(1)}" cy="${Y(cost).toFixed(1)}" r="4.5"/>`;
  return `<svg viewBox="0 0 ${EN_W} ${EN_H}" role="img" aria-label="Amortisation">${s}</svg>`;
}

/* ───────── Ansicht ───────── */
let enCache = null; // Ergebnis der letzten Auswertung (für Tippen auf einen Balken)
function enReport() {
  const sr = enSeries(), cfg = enCfg(), bd = enBounds(sr);
  if (!bd) return null;
  const [a, b] = enRange(bd), g = enGran(a, b), gaps = enGaps(sr);
  const bks = enBuckets(sr, a, b, g).map(bk => {
    const w = enWin(sr, bk.a, bk.b);
    return { ...bk, est: gaps.filter(x => Math.min(x.b, bk.b) > Math.max(x.a, bk.a)).map(x => x.name).filter((n, i, ar) => ar.indexOf(n) === i), w, m: w ? enMetrics(sr, w[0], w[1], cfg) : null, cov: w ? (w[1] - w[0]) / (bk.b - bk.a) : 0 };
  });
  const rw = enWin(sr, a, b), m = rw ? enMetrics(sr, rw[0], rw[1], cfg) : null;
  const all = bd.win ? enMetrics(sr, bd.win[0], bd.win[1], cfg) : null;
  return { sr, cfg, bd, a, b, g, gaps, bks, rw, m, all, annual: enAnnual(sr, cfg), base: enBaseline(sr) };
}
function enModeItems(R) {
  const avg = !!S.ui.enAvg, mode = S.ui.enM || 'gen', items = [];
  for (const bk of R.bks) {
    const m = bk.m, div = avg ? Math.max(1, bk.w ? bk.w[1] - bk.w[0] : 1) : 1;
    const v = f => (m ? m[f] / div : 0);
    items.push({ bk, label: enLabel(bk, R.g), part: bk.cov > 0 && bk.cov < 0.98, est: bk.est.length > 0, has: !!m,
      vals: mode === 'gen' ? [v('self'), v('feed')] : mode === 'use' ? [v('self'), v('imp')] : [v('saving')] });
  }
  return items;
}
function enReadout(R, items) {
  const mode = S.ui.enM || 'gen', avg = !!S.ui.enAvg, i = ui.enSel, unit = avg ? 'kWh/Tag' : 'kWh';
  let m, title, days, partial = false, est = [];
  if (i != null && items[i]) { const it = items[i]; m = it.bk.m; title = enBucketTitle(it.bk, R.g); days = it.bk.w ? it.bk.w[1] - it.bk.w[0] : 0; partial = it.part; est = it.bk.est; }
  else { m = R.m; title = `${enShort(R.a)} – ${enShort(R.b)}`; days = m ? m.days : 0; }
  if (!m) return `<b>${esc(title)}</b><span>Keine Daten in diesem Zeitraum</span>`;
  const f = x => enKwh(avg ? x / Math.max(1, days) : x);
  const txt = mode === 'gen' ? `☀️ ${f(m.gen)} ${unit} erzeugt · davon ${f(m.self)} selbst genutzt (${enPct(m.quote)}), ${f(m.feed)} eingespeist`
    : mode === 'use' ? `🏠 ${f(m.total)} ${unit} verbraucht · ${f(m.self)} aus Solar (${enPct(m.autarky)}), ${f(m.imp)} aus dem Netz`
    : mode === 'cum' ? `📈 ${f(m.gen)} kWh erzeugt, ${f(m.feed)} eingespeist, ${f(m.imp)} aus dem Netz, ${f(m.total)} verbraucht`
    : `💶 ${enEur(avg ? m.saving / Math.max(1, days) : m.saving, 2)}${avg ? '/Tag' : ''} gespart · ${f(m.self)} kWh Solarstrom selbst genutzt`;
  return `<b>${esc(title)}</b><span>${txt}</span>${partial ? '<small>Zeitraum nur teilweise durch Ablesungen abgedeckt</small>' : ''}${est.length ? `<small>≈ geschätzt: Lücke bei ${esc(est.join(', '))} (Summen stimmen mit den Ablesungen)</small>` : ''}`;
}
function enChartHTML(R) {
  const mode = S.ui.enM || 'gen', items = enModeItems(R), avg = !!S.ui.enAvg;
  if (mode === 'cum') return `<div class="en-readout" id="enReadout">${enReadout(R, items)}</div><div class="en-svg">${enCumChart(R)}</div>
    <div class="en-legend"><span><i class="c-self"></i>Erzeugung</span><span><i class="c-feed"></i>Eingespeist</span><span><i class="c-grid"></i>Netzbezug</span><span><i class="c-use"></i>Gesamtverbrauch</span><span><i class="c-gap"></i>Lücke (geschätzt)</span><span class="muted">kWh seit Beginn</span></div>`;
  if (!R.m && !items.some(x => x.has)) return `<div class="empty small" style="padding:26px 10px">Für diesen Zeitraum fehlen Ablesungen. Für Erzeugung und Eigenverbrauch braucht es Werte von allen drei Zählern.</div>`;
  const parts = mode === 'gen' ? [{ cls: 'c-self' }, { cls: 'c-feed' }] : mode === 'use' ? [{ cls: 'c-self' }, { cls: 'c-grid' }] : [{ cls: 'c-sav' }];
  const legend = mode === 'gen' ? [['c-self', 'selbst genutzt'], ['c-feed', 'eingespeist (unvergütet)']] : mode === 'use' ? [['c-self', 'aus Solar'], ['c-grid', 'aus dem Netz']] : [['c-sav', 'Ersparnis']];
  return `<div class="en-readout" id="enReadout">${enReadout(R, items)}</div>
    <div class="en-svg" id="enSvg">${enBarChart(items, parts, null)}</div>
    <div class="en-legend">${legend.map(([c, l]) => `<span><i class="${c}"></i>${l}</span>`).join('')}${items.some(x => x.est) ? '<span><i class="c-gap"></i>geschätzt (Lücke)</span>' : ''}<span class="muted">${avg ? (mode === 'eur' ? '€ pro Tag' : 'kWh pro Tag') : mode === 'eur' ? 'Euro' : 'kWh'}</span></div>`;
}
const enTile = (e, label, val, sub, bar) => `<div class="card entile"><span class="et-l">${e} ${label}</span><b>${val}</b><small>${sub}</small>${bar != null ? `<div class="et-bar"><i style="width:${Math.min(100, bar * 100).toFixed(0)}%"></i></div>` : ''}</div>`;

function enTilesHTML(R) {
  const m = R.m, c = R.cfg;
  if (!m) {
    const bp = R.bd.win ? '' : ' Für Eigenverbrauch und Ersparnis braucht es Werte aller drei Zähler (Bezug, Einspeisung, Solakon).';
    return `<div class="hint"><span style="font-size:22px">ℹ️</span><div><b>Keine Auswertung für diesen Zeitraum</b>Der gewählte Zeitraum liegt außerhalb der Ablesungen.${bp}</div></div>`;
  }
  const perDay = x => `Ø ${enKwh(x / m.days)} kWh/Tag`;
  const kwp = c.wp ? `<br>${fmtInt(m.gen / (c.wp / 1000))} kWh je kWp` : '';
  return `<div class="en-tiles">
    ${enTile('☀️', 'Erzeugung', `${enKwh(m.gen)} kWh`, perDay(m.gen) + kwp)}
    ${enTile('🏠', 'Selbst genutzt', `${enKwh(m.self)} kWh`, `Eigenverbrauch ${enPct(m.quote)} der Erzeugung`, m.quote)}
    ${enTile('↗️', 'Eingespeist', `${enKwh(m.feed)} kWh`, `ohne Vergütung · „verschenkt“ ≈ ${enEur(m.lost)}`)}
    ${enTile('🔌', 'Netzbezug', `${enKwh(m.imp)} kWh`, `${perDay(m.imp)} · ${enEur(m.spent)}`)}
    ${enTile('📊', 'Gesamtverbrauch', `${enKwh(m.total)} kWh`, perDay(m.total))}
    ${enTile('🔋', 'Autarkie', enPct(m.autarky), 'des Verbrauchs aus eigener Sonne', m.autarky)}
    ${enTile('💶', 'Ersparnis', enEur(m.saving, m.saving < 100 ? 2 : 0), `bei ${fmtDec(c.price, 1)} ct/kWh · ${enEur(m.saving / m.days, 2)}/Tag`)}
    ${enTile('🌱', 'CO₂ vermieden', `${fmtInt(m.co2)} kg`, `${fmtInt(c.co2)} g je kWh Netzstrom`)}
  </div>`;
}
function enRoiHTML(R) {
  const c = R.cfg, all = R.all, an = R.annual;
  if (!all || !R.bd.win) return `<div class="card enroi"><b>💰 Rentabilität</b><p class="small muted">Sobald Bezug, Einspeisung und Solakon an mindestens zwei Tagen eingetragen sind, erscheint hier die Amortisation.</p></div>`;
  const w = R.bd.win, curve = enSavingsCurve(R.sr, c, w), saved = curve[curve.length - 1][1];
  let h = `<div class="card enroi"><div class="en-roihead"><b>💰 Rentabilität</b><button class="tlink" data-act="enCfg">${c.cost ? 'Anpassen' : 'Anschaffung eintragen'}</button></div>`;
  if (!c.cost) {
    h += `<p class="small muted" style="margin:6px 0 10px">Trag die Anschaffungskosten ein, dann zeigt die App, wann sich das Balkonkraftwerk bezahlt gemacht hat.</p>
      <div class="en-kv"><span>Bisher gespart</span><b>${enEur(saved, 2)}</b></div>${an ? `<div class="en-kv"><span>Ersparnis pro Jahr${an.measured ? '' : ' (geschätzt)'}</span><b>${enEur(an.saving)}</b></div>` : ''}</div>`;
    return h;
  }
  const done = Math.min(1, saved / c.cost), remain = Math.max(0, c.cost - saved), perYear = an ? an.saving : 0;
  let payT = null, projPts = [], line = '';
  if (saved >= c.cost) { const hit = curve.find(p => p[1] >= c.cost); payT = hit ? hit[0] : w[1]; line = `Amortisiert seit ca. ${enLong(payT)} 🎉`; }
  else if (perYear > 0) {
    const days = Math.round(remain / perYear * 365); payT = w[1] + days;
    const end = w[1] + Math.min(days + 120, 365 * 15), perDay = perYear / 365;
    for (let t = w[1] + 30; t < end; t += 30) projPts.push([t, saved + perDay * (t - w[1])]);
    projPts.push([Math.min(end, w[1] + days), c.cost]);
    const yrs = days / 365;
    line = `Amortisation voraussichtlich ${enLong(payT)} <small>(in ${yrs < 1.5 ? `${fmtInt(days / 30.4)} Monaten` : `${fmtDec(yrs, 1)} Jahren`}${an && !an.measured ? ', vorläufig' : ''})</small>`;
  } else line = 'Noch keine Ersparnis – Amortisation nicht berechenbar';
  const totalYrs = payT != null ? (payT - w[0]) / 365 : null;
  h += `<div class="en-prog"><i style="width:${(done * 100).toFixed(1)}%"></i></div>
    <div class="en-progl"><span>${enEur(saved, 0)} gespart</span><span>${fmtInt(done * 100)} % von ${enEur(c.cost)}</span></div>
    <p class="en-pay">${line}</p>
    <div class="en-svg" id="enRoiSvg">${enLineChart(curve, projPts, c.cost, payT)}</div>
    <div class="en-legend"><span><i class="c-sav"></i>bisherige Ersparnis</span><span><i class="c-proj"></i>Prognose</span></div>
    <div class="en-kvs">
      <div class="en-kv"><span>Noch offen</span><b>${enEur(remain)}</b></div>
      ${an ? `<div class="en-kv"><span>Ersparnis pro Jahr${an.measured ? '' : ' (geschätzt)'}</span><b>${enEur(an.saving)}</b></div>
      <div class="en-kv"><span>Rendite pro Jahr</span><b>${fmtDec(an.saving / c.cost * 100, 1)} %</b></div>
      <div class="en-kv"><span>Ertrag pro Jahr${an.measured ? '' : ' (geschätzt)'}</span><b>${fmtInt(an.gen)} kWh</b></div>` : ''}
      ${totalYrs != null && totalYrs > 0 ? `<div class="en-kv"><span>Amortisationszeit gesamt</span><b>${fmtDec(totalYrs, 1)} Jahre</b></div>` : ''}
      ${an && perYear > 0 ? `<div class="en-kv"><span>Bilanz nach 10 Jahren</span><b class="${perYear * 10 - c.cost >= 0 ? 'pos' : 'neg'}">${perYear * 10 - c.cost >= 0 ? '+' : '−'}${enEur(Math.abs(perYear * 10 - c.cost))}</b></div>` : ''}
    </div>
    <p class="small muted" style="margin:10px 0 0">Annahmen: Strompreis ${fmtDec(c.price, 1)} ct/kWh bleibt gleich, Anlage ohne Alterung. Nur selbst genutzter Solarstrom zählt als Ersparnis – die Einspeisung wird nicht vergütet.${an && !an.measured ? ' Die Jahreswerte sind aus den bisherigen Monaten mit der typischen Sonnenkurve hochgerechnet und werden mit jedem Monat genauer.' : ''}</p></div>`;
  return h;
}
function enInsights(R) {
  const out = [], m = R.m, an = R.annual, c = R.cfg;
  if (m && m.gen > 0) {
    if (m.quote < 0.4) out.push(['warn', `Nur ${enPct(m.quote)} des Solarstroms werden selbst genutzt – ${enKwh(m.feed)} kWh gingen unvergütet ins Netz (≈ ${enEur(m.lost)}). Tipp: Waschmaschine, Spülmaschine & Co. mittags laufen lassen oder per Zeitschaltuhr verschieben.`]);
    else if (m.quote < 0.6) out.push(['info', `${enPct(m.quote)} Eigenverbrauch – ${enKwh(m.feed)} kWh (≈ ${enEur(m.lost)}) wurden ohne Vergütung eingespeist. Mit mehr Verbrauch tagsüber (Waschen, Spülen, Laden) lässt sich das noch heben.`]);
    else out.push(['good', `Sehr guter Eigenverbrauch: ${enPct(m.quote)} deines Solarstroms nutzt du selbst.`]);
    out.push(['info', `Der Solarstrom deckt ${enPct(m.autarky)} deines Stromverbrauchs. Ohne Anlage hätte der Strom im Zeitraum ${enEur(m.without)} gekostet, jetzt ${enEur(m.spent)}.`]);
  }
  if (R.base && R.all) {
    const now = R.all.imp / R.all.days, tot = R.all.total / R.all.days, d = (1 - now / R.base.perDay) * 100;
    out.push([d > 0 ? 'good' : 'info', `Netzbezug seit Start: Ø ${fmtDec(now, 1)} kWh/Tag – vorher ${fmtDec(R.base.perDay, 1)} kWh/Tag (${d >= 0 ? '−' : '+'}${fmtInt(Math.abs(d))} %). Der echte Verbrauch liegt bei Ø ${fmtDec(tot, 1)} kWh/Tag${tot > R.base.perDay * 1.05 ? ' – er ist gestiegen, weil du jetzt mehr Solarstrom direkt nutzt' : ''}.`]);
  }
  // bester Monat (über alle Daten)
  if (R.bd.win) {
    const best = enBuckets(R.sr, R.bd.win[0], R.bd.win[1], 'm').map(bk => ({ bk, w: enWin(R.sr, bk.a, bk.b) })).filter(x => x.w && x.w[1] - x.w[0] >= 20 || x.w && x.bk.b - x.bk.a === x.w[1] - x.w[0] && x.w[1] - x.w[0] >= 20)
      .map(x => ({ x, mm: enMetrics(R.sr, x.w[0], x.w[1], c) })).sort((p, q) => q.mm.gen / q.mm.days - p.mm.gen / p.mm.days)[0];
    if (best) out.push(['info', `Bester Monat: ${enBucketTitle(best.x.bk, 'm')} mit ${enKwh(best.mm.gen)} kWh (Ø ${fmtDec(best.mm.gen / best.mm.days, 1)} kWh/Tag).`]);
  }
  if (an) out.push(['info', `Hochrechnung aufs Jahr: ca. ${fmtInt(an.gen)} kWh Erzeugung, davon ${fmtInt(an.self)} kWh selbst genutzt – das sind etwa ${enEur(an.saving)} Ersparnis${an.measured ? ' (aus den letzten 12 Monaten)' : ' (saisonal geschätzt)'}.${c.wp ? ` Spezifischer Ertrag: ${fmtInt(an.gen / (c.wp / 1000))} kWh je kWp.` : ''}`]);
  if (an && an.total) out.push(['info', `Stromverbrauch pro Jahr: ca. ${fmtInt(an.total)} kWh insgesamt, davon ${fmtInt(an.imp)} kWh aus dem Netz.`]);
  const gp = R.gaps.filter(x => !x.tail);
  if (gp.length) out.push(['info', `Lücken ohne Ablesung: ${gp.map(x => `${x.name} ${enShort(x.a)} bis ${enShort(x.b)} (${x.b - x.a} Tage)`).join('; ')}. Dort sind die Werte geschätzt (Einspeisung nach dem Solar-Verlauf, sonst gleichmäßig) – die Summen stimmen mit deinen Ablesungen. Trag Zwischenstände nach, werden die Monate genauer.`]);
  const last = Math.max(...S.energy.map(x => enDn(x.d))), ago = enDn(dkey(new Date())) - last;
  if (ago >= 21) out.push(['warn', `Die letzte Ablesung ist ${ago} Tage her – für genaue Monatswerte alle 2–4 Wochen ablesen.`]);
  return out;
}
const enIcon = { good: '✅', warn: '⚠️', info: '💡' };

function enRowsHTML(sr) {
  const rows = [...S.energy].sort((x, y) => y.d.localeCompare(x.d)), asc = [...S.energy].sort((x, y) => x.d.localeCompare(y.d));
  const lim = ui.enAll ? rows.length : 8;
  const prev = (r, f) => { let p = null; for (const x of asc) { if (x.d >= r.d) break; if (isNum(x[f])) p = x; } return p; };
  const html = rows.slice(0, lim).map(r => {
    const vals = EN_FIELDS.filter(([f]) => isNum(r[f])).map(([f, n]) => `${n} <b>${fmtDec(r[f], f === 's' ? 1 : (Number.isInteger(r[f]) ? 0 : 1))}</b>`).join(' · ');
    const dl = EN_FIELDS.map(([f, n]) => { const p = isNum(r[f]) && prev(r, f); return p ? `${f === 'b' ? '🔌' : f === 'e' ? '↗️' : '☀️'} +${fmtDec(r[f] - p[f], 1)}` : ''; }).filter(Boolean).join('  ');
    return `<button class="rt en-row" data-act="enEdit" data-id="${esc(r.id)}"><span class="rt-main" style="pointer-events:none"><b>${esc(enLong(enDn(r.d)))}</b><small>${vals}</small>${dl ? `<small class="en-d">seit letzter Ablesung: ${dl} kWh</small>` : ''}</span></button>`;
  }).join('');
  return `<div class="card rtlist en-rows">${html}</div>${rows.length > 8 ? `<button class="btn plain" style="width:100%;margin-top:8px" data-act="enAll">${ui.enAll ? 'Weniger anzeigen' : `Alle ${rows.length} Ablesungen anzeigen`}</button>` : ''}`;
}

function homeEnergyBody() {
  const seg = '';
  if (!S.energy.length) {
    return `${seg}<div class="card hhstart"><div class="big">⚡</div><b>Strom im Blick – Zähler & Balkonkraftwerk</b>
      <p>Trag regelmäßig die Zählerstände ein (Bezug, Einspeisung und die Gesamterzeugung aus der Solakon-App). Die App zeigt Erzeugung, Eigenverbrauch, Autarkie, Ersparnis und wann sich die Anlage amortisiert hat.</p>
      <button class="btn primary" data-act="enNew">＋ Erste Ablesung eintragen</button>
      <button class="btn soft" data-act="enSeed">Meine bisherigen Werte laden (${EN_SEED.length} Ablesungen)</button>
      <button class="btn plain" data-act="enCfg">Strompreis & Anschaffung einstellen</button></div>`;
  }
  const R = enReport(); enCache = R;
  const mode = S.ui.enM || 'gen', r = S.ui.enR || 'all', avg = !!S.ui.enAvg;
  let h = `${seg}<div class="row" style="margin-bottom:12px"><button class="btn primary" data-act="enNew">＋ Ablesung eintragen</button><button class="btn soft" data-act="enCfg" style="flex:0 0 auto">⚙️ Preis & Kosten</button></div>`;
  h += `<div class="chips en-ranges">${EN_RANGES.map(([k, l]) => `<button class="chip${r === k ? ' on' : ''}" data-act="enRange" data-v="${k}">${l}</button>`).join('')}</div>`;
  if (r === 'custom') h += `<div class="row en-custom"><div class="field"><label for="en-from">Von</label><input id="en-from" type="date" data-change="enRange" value="${esc(dkey(new Date(enUtc(R.a).getUTCFullYear(), enUtc(R.a).getUTCMonth(), enUtc(R.a).getUTCDate())))}"></div>
    <div class="field"><label for="en-to">Bis</label><input id="en-to" type="date" data-change="enRange" value="${esc(enKey(R.b))}"></div></div>`;
  h += `<p class="small muted en-span" id="enSpan">${esc(enLong(R.a))} bis ${esc(enLong(R.b))} · ${R.b - R.a} Tage${R.m && R.m.days < (R.b - R.a) - 1 ? ` · Daten für ${R.m.days} Tage` : ''}</p>`;
  h += enTilesHTML(R);
  h += `<div class="card en-chart"><div class="seg" style="margin-bottom:10px">${[['gen', 'Erzeugung'], ['use', 'Verbrauch'], ['eur', 'Ersparnis'], ['cum', 'Verlauf']].map(([k, l]) => `<button data-act="enMode" data-v="${k}" class="${mode === k ? 'on' : ''}">${l}</button>`).join('')}</div>
    <div class="en-ctl"${mode === 'cum' ? ' hidden' : ''}><div class="seg en-gseg">${[['auto', 'Auto'], ['d', 'Tag'], ['w', 'Woche'], ['m', 'Monat']].map(([k, l]) => `<button data-act="enGran" data-v="${k}" class="${(S.ui.enG || 'auto') === k ? 'on' : ''}">${l}</button>`).join('')}</div>
      <button class="chip${avg ? ' on' : ''}" data-act="enAvg">Ø pro Tag</button></div>
    <div id="enChart">${enChartHTML(R)}</div>
    <p class="small muted" style="margin:8px 0 0">Zwischen zwei Ablesungen wird gleichmäßig auf die Tage verteilt. Die Linie verbindet die Balken. Lücken ohne Ablesung sind schraffiert und geschätzt – die Summen passen immer zu deinen Ablesungen. Tippe auf einen Balken für Details.</p></div>`;
  h += enRoiHTML(R);
  const ins = enInsights(R);
  if (ins.length) h += `<div class="section-t">Erkenntnisse</div><div class="card en-ins">${ins.map(([k, t]) => `<div class="en-i ${k}"><span>${enIcon[k]}</span><p>${esc(t)}</p></div>`).join('')}</div>`;
  h += `<div class="section-t">Ablesungen <span class="sec-sub">${S.energy.length}</span></div>${enRowsHTML(R.sr)}`;
  return h;
}

/* ───────── Eintragen / Bearbeiten ───────── */
function enNeighbors(f, d, exceptId) { // Wert davor und danach (für Plausibilitätsprüfung)
  const rows = S.energy.filter(x => x.id !== exceptId && isNum(x[f])).sort((x, y) => x.d.localeCompare(y.d));
  let p = null, n = null;
  for (const x of rows) { if (x.d < d) p = x; else if (x.d > d && !n) n = x; }
  return { p, n };
}
function enHints(sh) {
  const d = $('#en-d', sh).value, id = sh.dataset.id;
  for (const [f] of EN_FIELDS) {
    const el = $('#en-' + f + '-h', sh); if (!el) continue;
    const v = enNum($('#en-' + f, sh).value), { p, n } = /^\d{4}-\d{2}-\d{2}$/.test(d) ? enNeighbors(f, d, id) : {};
    el.className = 'help';
    if (v == null) { el.innerHTML = p ? `Zuletzt ${esc(enShort(enDn(p.d)))}: <b>${fmtDec(p[f], 1)}</b>` : 'Noch kein Wert – optional'; continue; }
    if (p && v < p[f]) { el.className = 'help bad'; el.innerHTML = `⚠️ Niedriger als zuletzt (${fmtDec(p[f], 1)}) – Tippfehler?`; }
    else if (n && v > n[f]) { el.className = 'help bad'; el.innerHTML = `⚠️ Höher als der spätere Wert (${fmtDec(n[f], 1)} am ${esc(enShort(enDn(n.d)))})`; }
    else if (p) {
      const days = Math.max(1, enDn(d) - enDn(p.d)), dv = v - p[f];
      el.className = 'help ok'; el.innerHTML = `+${fmtDec(dv, 1)} kWh seit ${esc(enShort(enDn(p.d)))} · Ø ${fmtDec(dv / days, 1)} kWh/Tag`;
    } else el.innerHTML = 'Erster Wert';
  }
}
function openEnergy(id) {
  const r = id ? S.energy.find(x => x.id === id) : null;
  if (id && !r) return;
  const v = r || { d: dkey(new Date()) };
  const sh = openSheet({
    title: r ? 'Ablesung' : 'Neue Ablesung', guard: true,
    right: '<button class="lnk r" data-act="enSave">Sichern</button>',
    body: `<form data-form="enSave" autocomplete="off">
      <div class="field"><label for="en-d">Datum</label><input id="en-d" type="date" required value="${esc(v.d)}" max="${dkey(new Date())}"></div>
      ${EN_FIELDS.map(([f, short, long]) => `<div class="field"><label for="en-${f}">${f === 'b' ? '🔌' : f === 'e' ? '↗️' : '☀️'} ${long} <small class="muted">(kWh)</small></label>
        <input id="en-${f}" type="text" inputmode="decimal" placeholder="z. B. ${f === 's' ? '938,0' : '3690'}" value="${isNum(v[f]) ? esc(String(v[f]).replace('.', ',')) : ''}"><p class="help" id="en-${f}-h"></p></div>`).join('')}
      <p class="small muted" style="margin:-4px 4px 12px">Alle Felder sind optional – z. B. nur die Solakon-App zum Monatsende. Mit Komma oder Punkt.</p>
      <div class="field"><label for="en-n">Notiz</label><input id="en-n" value="${esc(v.n || '')}" placeholder="optional, z. B. Zähler getauscht"></div>
      <button class="btn primary" style="width:100%">Speichern</button>
      ${r ? '<button type="button" class="btn danger" style="width:100%;margin-top:6px" data-act="enDelete">Ablesung löschen</button>' : ''}
      </form>`,
  });
  sh.dataset.id = r ? r.id : '';
  enHints(sh);
  if (!r) setTimeout(() => { const i = $('#en-b', sh); if (i && !isWide()) i.focus(); }, 380);
  return sh;
}
function enSave(sh) {
  const d = $('#en-d', sh).value; if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) { toast('Bitte ein Datum wählen'); return; }
  if (d > dkey(new Date())) { toast('Das Datum liegt in der Zukunft'); return; }
  const vals = {}; let any = false, bad = null;
  for (const [f, short] of EN_FIELDS) {
    const raw = $('#en-' + f, sh).value.trim();
    if (raw === '') { vals[f] = null; continue; }
    const n = enNum(raw); if (n == null) { toast(`„${raw}“ ist keine gültige Zahl (${short})`); return; }
    vals[f] = n; any = true;
    const { p, n: nx } = enNeighbors(f, d, sh.dataset.id);
    if ((p && n < p[f]) || (nx && n > nx[f])) bad = bad || short;
  }
  if (!any) { toast('Bitte mindestens einen Zählerstand eintragen'); return; }
  const id = sh.dataset.id, note = $('#en-n', sh).value.trim();
  const commit = () => {
    let r = id && S.energy.find(x => x.id === id);
    if (!r) r = S.energy.find(x => x.d === d); // gleicher Tag → zusammenführen statt doppelt anlegen
    const merged = !!r && r.id !== id;
    if (r) { const old = r.d; r.d = d; for (const f of ['b', 'e', 's']) { if (vals[f] != null) r[f] = vals[f]; else if (!merged) r[f] = null; } if (note) r.n = note; else if (!merged) delete r.n; if (old !== d) { /* verschoben */ } }
    else { r = { id: uid(), d, ...vals }; if (note) r.n = note; S.energy.push(r); }
    for (const f of ['b', 'e', 's']) if (r[f] == null) delete r[f];
    S.energy.sort((x, y) => x.d.localeCompare(y.d));
    save(); closeAllSheets(); ui.enSel = null; render();
    toast(merged ? 'Mit der Ablesung dieses Tages zusammengeführt' : id ? 'Ablesung gespeichert' : '✓ Ablesung gespeichert');
  };
  if (bad) confirmSheet(`Der Wert bei „${bad}“ passt nicht zu den übrigen Ablesungen (Zähler laufen nur aufwärts). Trotzdem speichern?`, 'Trotzdem speichern', commit);
  else commit();
}
function openEnergyCfg() {
  const c = enCfg();
  const num = v => String(v).replace('.', ',');
  openSheet({
    title: 'Strompreis & Kosten', guard: true, right: '<button class="lnk r" data-act="enCfgSave">Sichern</button>',
    body: `<form data-form="enCfgSave" autocomplete="off">
      <div class="field"><label for="ec-p">Strompreis <small class="muted">(ct pro kWh, brutto)</small></label><input id="ec-p" type="text" inputmode="decimal" value="${num(c.price)}"><p class="help">Damit wird bewertet, was selbst genutzter Solarstrom wert ist. Dein Arbeitspreis laut Stromrechnung.</p></div>
      <div class="field"><label for="ec-c">Anschaffungskosten <small class="muted">(€, inkl. Zubehör)</small></label><input id="ec-c" type="text" inputmode="decimal" value="${c.cost ? num(c.cost) : ''}" placeholder="z. B. 899"><p class="help">Für die Amortisation. Ohne Eintrag wird sie nicht berechnet.</p></div>
      <div class="field"><label for="ec-w">Modulleistung <small class="muted">(Wp, optional)</small></label><input id="ec-w" type="text" inputmode="numeric" value="${c.wp ? num(c.wp) : ''}" placeholder="z. B. 1600"><p class="help">Für den spezifischen Ertrag (kWh je kWp).</p></div>
      <div class="field"><label for="ec-k">CO₂ des Netzstroms <small class="muted">(g pro kWh)</small></label><input id="ec-k" type="text" inputmode="numeric" value="${num(c.co2)}"><p class="help">Deutscher Strommix, etwa 380 g.</p></div>
      <button class="btn primary" style="width:100%">Speichern</button>
      ${S.energy.length ? `<div class="stack" style="margin-top:14px"><button type="button" class="btn plain" data-act="enSeed">Meine bisherigen Werte (${EN_SEED.length}) ergänzen</button></div>` : ''}
      </form>`,
  });
}
function enCfgSave() {
  const sh = topSheet(), g = id => { const raw = $(id, sh).value.trim(); return raw === '' ? 0 : enNum(raw); };
  const price = g('#ec-p'), cost = g('#ec-c'), wp = g('#ec-w'), co2 = g('#ec-k');
  if (price == null || cost == null || wp == null || co2 == null) { toast('Bitte nur Zahlen eintragen'); return; }
  if (!(price > 0 && price < 200)) { toast('Der Strompreis sollte zwischen 1 und 200 ct liegen'); return; }
  S.settings.energy = { price, cost, wp, co2 };
  save(); closeAllSheets(); render(); toast('Gespeichert');
}

/* ───────── Aktionen ───────── */
Object.assign(ACT, {
  enNew() { openEnergy(null); },
  enEdit(el) { openEnergy(el.dataset.id); },
  enSave() { enSave(topSheet()); },
  enCfg() { openEnergyCfg(); },
  enCfgSave() { enCfgSave(); },
  enAll() { ui.enAll = !ui.enAll; const y = window.scrollY; render(); window.scrollTo(0, y); },
  enDelete() {
    const sh = topSheet(), i = S.energy.findIndex(x => x.id === sh.dataset.id); if (i < 0) return;
    confirmSheet('Diese Ablesung löschen?', 'Löschen', () => {
      const x = S.energy[i]; S.energy.splice(i, 1); save(); closeAllSheets(); render();
      toast('Ablesung gelöscht', { label: 'Rückgängig', fn: () => { S.energy.push(x); S.energy.sort((a, b) => a.d.localeCompare(b.d)); save(); render(); } });
    });
  },
  enSeed() {
    const have = new Set(S.energy.map(x => x.d)), add = [];
    for (const [d, b, e, s] of EN_SEED) if (!have.has(d)) { const r = { id: uid(), d }; if (b != null) r.b = b; if (e != null) r.e = e; if (s != null) r.s = s; add.push(r); }
    if (!add.length) { toast('Alle Werte sind schon eingetragen'); return; }
    S.energy.push(...add); S.energy.sort((a, b) => a.d.localeCompare(b.d)); save(); closeAllSheets();
    S.ui.view = 'home'; S.ui.hh = 'energy'; saveUI(); render();
    toast(`${add.length} Ablesungen übernommen`, { label: 'Rückgängig', fn: () => { const ids = new Set(add.map(x => x.id)); S.energy = S.energy.filter(x => !ids.has(x.id)); bulkOk(); save(); render(); } });
  },
  enRange(el) {
    S.ui.enR = el.dataset.v;
    if (el.dataset.v === 'custom' && enCache) { const R = enCache; S.ui.enFrom = enKey(R.a); S.ui.enTo = enKey(R.b); }
    ui.enSel = null; saveUI(); const y = window.scrollY; render(); window.scrollTo(0, y);
  },
  enMode(el) { S.ui.enM = el.dataset.v; ui.enSel = null; saveUI(); const y = window.scrollY; render(); window.scrollTo(0, y); },
  enGran(el) { S.ui.enG = el.dataset.v; ui.enSel = null; saveUI(); const y = window.scrollY; render(); window.scrollTo(0, y); },
  enAvg() { S.ui.enAvg = !S.ui.enAvg; saveUI(); const y = window.scrollY; render(); window.scrollTo(0, y); },
  enBar(el) { const i = +el.dataset.i; ui.enSel = ui.enSel === i ? null : i; enRefreshChart(); },
});
function enRefreshChart() {
  const R = enCache, box = $('#enChart'); if (!R || !box) return;
  box.innerHTML = enChartHTML(R);
}
CHANGE.enRange = el => {
  const f = $('#en-from'), t = $('#en-to'); if (!f || !t) return;
  if (f.value) S.ui.enFrom = f.value; if (t.value) S.ui.enTo = t.value;
  if (S.ui.enFrom && S.ui.enTo && S.ui.enFrom > S.ui.enTo) { const x = S.ui.enFrom; S.ui.enFrom = S.ui.enTo; S.ui.enTo = x; }
  ui.enSel = null; saveUI(); const y = window.scrollY; render(); window.scrollTo(0, y);
};
FORMS.enSave = () => enSave(topSheet());
FORMS.enCfgSave = () => enCfgSave();
document.addEventListener('input', e => {
  if (e.target.id && /^en-(d|b|e|s)$/.test(e.target.id)) { const sh = e.target.closest('.sheet'); if (sh) enHints(sh); }
});
