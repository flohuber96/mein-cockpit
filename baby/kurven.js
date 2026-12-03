'use strict';
/* ───────── Wachstumskurven wie im gelben Heft ─────────
   WHO-Standards (LMS-Methode, who.js): Gewicht, Länge, Kopfumfang, BMI je Alter (0–24 Monate) und Gewicht-für-Länge.
   Eingezeichnet: Perzentilen P3 · P10 · P25 · P50 · P75 · P90 · P97, Normbereich P3–P97 und die eigenen Messungen. */
const MET = {
  g: { name: 'Gewicht', unit: 'kg', kind: 'age', dec: 2 },
  cm: { name: 'Länge', unit: 'cm', kind: 'age', dec: 1 },
  kopf: { name: 'Kopfumfang', unit: 'cm', kind: 'age', dec: 1 },
  bmi: { name: 'BMI', unit: 'kg/m²', kind: 'age', dec: 1 },
  wfl: { name: 'Gewicht/Länge', unit: 'kg', kind: 'len', dec: 2 },
};
const PCT = [3, 10, 25, 50, 75, 90, 97], PZ = [-1.8808, -1.2816, -0.6745, 0, 0.6745, 1.2816, 1.8808];
const metOwn = () => allMeas().filter(m => !['g', 'cm', 'kopf'].includes(m.k) && S.growth.some(x => x[m.k] > 0));
const metName = k => MET[k] ? MET[k].name : (allMeas().find(m => m.k === k) || { name: k }).name;
const metUnit = k => MET[k] ? MET[k].unit : (allMeas().find(m => m.k === k) || { unit: '' }).unit;
const fx = (v, d) => num(Math.round(v * Math.pow(10, d)) / Math.pow(10, d));

function lms(sex, k, x) {
  const t = WHO[sex][k];
  const idx = k === 'wfl' ? (Math.max(45, Math.min(110, x)) - 45) / 0.5 : Math.max(0, Math.min(24, x));
  const i = Math.min(t.length - 2, Math.floor(idx)), f = idx - i;
  return [0, 1, 2].map(j => t[i][j] + (t[i + 1][j] - t[i][j]) * f);
}
const valAtZ = (sex, k, x, z) => { const [L, M, S_] = lms(sex, k, x); return L ? M * Math.pow(1 + L * S_ * z, 1 / L) : M * Math.exp(S_ * z); };
const zOf = (sex, k, x, v) => { const [L, M, S_] = lms(sex, k, x); return L ? (Math.pow(v / M, L) - 1) / (L * S_) : Math.log(v / M) / S_; };
function normCdf(z) { // Näherung (Abramowitz/Stegun)
  const t = 1 / (1 + 0.2316419 * Math.abs(z)), d = 0.3989423 * Math.exp(-z * z / 2);
  const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return z > 0 ? 1 - p : p;
}
const pctNum = z => normCdf(z) * 100;
const pctText = p => p < 1 ? '< 1' : p > 99 ? '> 99' : String(Math.round(p));
const ageStr = mo => { if (mo < 0.05) return 'Geburt'; const d = Math.round(mo * 30.4375); if (d < 14) return d + ' Tage'; if (mo < 3) return Math.round(d / 7) + ' Wochen'; const m = Math.floor(mo), w = Math.round((mo - m) * 4.345); return m + ' Mon.' + (w ? ' ' + w + ' Wo.' : ''); };
const pStatus = p => p < 3 ? ['low', 'unter dem Normbereich'] : p > 97 ? ['high', 'über dem Normbereich'] : ['ok', 'im Normbereich'];

function metPoints(k) {
  const b = S.settings.birth, b0 = b ? fromKey(b).getTime() : null, out = [];
  for (const x of S.growth) {
    let v;
    if (k === 'bmi') { if (!(x.g > 0 && x.cm > 0)) continue; v = x.g / 1000 / Math.pow(x.cm / 100, 2); }
    else if (k === 'wfl') { if (!(x.g > 0 && x.cm > 0)) continue; v = x.g / 1000; }
    else if (k === 'g') { if (!(x.g > 0)) continue; v = x.g / 1000; }
    else { if (!(x[k] > 0)) continue; v = x[k]; }
    const t = fromKey(x.d).getTime();
    out.push({ id: x.id, d: x.d, t, mo: b0 != null ? (t - b0) / DAY / 30.4375 : null, v, len: x.cm });
  }
  return out.sort((a, b) => a.t - b.t);
}
const niceStep = span => span > 40 ? 10 : span > 18 ? 5 : span > 8 ? 2 : span > 4 ? 1 : span > 2 ? .5 : span > 1 ? .2 : .1;

// Diagramm mit Normkurven
function normChart(sex, k, pts, sel, range) {
  const M = MET[k], isLen = M.kind === 'len';
  const W = 350, H = 330, ml = 38, mr = 30, mt = 16, mb = 36, w = W - ml - mr, h = H - mt - mb;
  let x0, x1;
  if (isLen) {
    const ls = pts.map(p => p.len); x0 = Math.max(45, Math.floor((Math.min(...ls, 60) - 6) / 5) * 5); x1 = Math.min(110, Math.ceil((Math.max(...ls, 60) + 6) / 5) * 5); if (x1 - x0 < 20) x1 = Math.min(110, x0 + 20);
  } else {
    const mx = Math.max(ageMonths() || 0, ...pts.map(p => p.mo)); x0 = 0; x1 = range || (mx <= 5.5 ? 6 : mx <= 11.5 ? 12 : 24);
  }
  const xs = [], stp = isLen ? .5 : (x1 <= 6 ? .1 : x1 <= 12 ? .25 : .5);
  for (let x = x0; x <= x1 + 1e-9; x += stp) xs.push(x);
  const cur = PCT.map((_, j) => xs.map(x => valAtZ(sex, k, x, PZ[j])));
  const all = [...cur[0], ...cur[6], ...pts.map(p => p.v)], lo0 = Math.min(...all), hi0 = Math.max(...all), st = niceStep(hi0 - lo0);
  const lo = Math.floor(lo0 / st) * st, hi = Math.ceil(hi0 / st) * st;
  const X = x => ml + (x - x0) / (x1 - x0) * w, Y = v => mt + (1 - (v - lo) / (hi - lo)) * h;
  const ln = a => a.map((v, i) => `${i ? 'L' : 'M'}${X(xs[i]).toFixed(1)} ${Y(v).toFixed(1)}`).join('');
  const bd = (a, b) => ln(a) + [...b].reverse().map((v, i) => `L${X(xs[xs.length - 1 - i]).toFixed(1)} ${Y(v).toFixed(1)}`).join('') + 'Z';
  let g = '';
  const dec = st < 1 ? 1 : 0;
  for (let v = lo; v <= hi + 1e-9; v += st) g += `<line class="gl" x1="${ml}" x2="${W - mr}" y1="${Y(v)}" y2="${Y(v)}"/><text class="ax" x="${ml - 5}" y="${Y(v) + 4}" text-anchor="end">${fx(v, dec)}</text>`;
  const xt = isLen ? 5 : x1 <= 6 ? 1 : x1 <= 12 ? 1 : 2;
  for (let x = x0; x <= x1 + 1e-9; x += xt) g += `<line class="gl v" x1="${X(x)}" x2="${X(x)}" y1="${mt}" y2="${H - mb}"/><text class="ax" x="${X(x)}" y="${H - mb + 15}" text-anchor="middle">${x}</text>`;
  const labs = PCT.map((p, j) => `<text class="plb ${p === 50 ? 'm' : ''}" x="${W - mr + 4}" y="${Y(cur[j][cur[j].length - 1]) + 3}">${p}</text>`).join('');
  const lines = PCT.map((p, j) => `<path class="pc ${p === 50 ? 'c50' : p === 3 || p === 97 ? 'c3' : 'cm'}" d="${ln(cur[j])}"/>`).join('');
  const sp = sel != null && pts[sel] ? pts[sel] : null;
  const px = p => isLen ? p.len : p.mo;
  const cross = sp ? `<line class="xh" x1="${X(px(sp))}" x2="${X(px(sp))}" y1="${Y(sp.v)}" y2="${H - mb}"/><line class="xh" x1="${ml}" x2="${X(px(sp))}" y1="${Y(sp.v)}" y2="${Y(sp.v)}"/>` : '';
  const path = pts.length > 1 ? `<path class="ul" d="${pts.map((p, i) => `${i ? 'L' : 'M'}${X(px(p)).toFixed(1)} ${Y(p.v).toFixed(1)}`).join('')}"/>` : '';
  const dots = pts.map((p, i) => `<circle class="up ${i === sel ? 'sel' : ''}" cx="${X(px(p)).toFixed(1)}" cy="${Y(p.v).toFixed(1)}" r="${i === sel ? 6.5 : 4.5}"/>${pts.length <= 7 || i === sel ? `<text class="vl" x="${X(px(p)).toFixed(1)}" y="${(Y(p.v) - 10).toFixed(1)}" text-anchor="middle">${fx(p.v, M.dec)}</text>` : ''}<circle class="hit" data-act="curvePt" data-i="${i}" cx="${X(px(p)).toFixed(1)}" cy="${Y(p.v).toFixed(1)}" r="14"/>`).join('');
  return `<svg class="curve big" viewBox="0 0 ${W} ${H}" role="img" aria-label="Wachstumskurve ${M.name} mit Perzentilen">
    ${g}<path class="b3" d="${bd(cur[0], cur[6])}"/><path class="b10" d="${bd(cur[1], cur[5])}"/><path class="b25" d="${bd(cur[2], cur[4])}"/>
    ${lines}${labs}${cross}${path}${dots}
    <text class="ax" x="${ml}" y="10">${M.name} in ${M.unit}</text><text class="ax" x="${W - mr}" y="${H - 3}" text-anchor="end">${isLen ? 'Länge in cm' : 'Alter in Monaten'}</text>
  </svg>`;
}

// Einordnung eines Messpunkts (Perzentile, Vergleich, Hinweis)
function ptDetail(sex, k, pts, i) {
  const M = MET[k], p = pts[i], isLen = M.kind === 'len', xv = isLen ? p.len : p.mo;
  const z = zOf(sex, k, xv, p.v), pc = pctNum(z), [lvl, txt] = pStatus(pc), med = valAtZ(sex, k, xv, 0);
  const prev = i > 0 ? pts[i - 1] : null;
  let cmp = '';
  if (prev) {
    const pz = zOf(sex, k, isLen ? prev.len : prev.mo, prev.v), pp = pctNum(pz), dz = z - pz;
    cmp = `<li>Vorher (${fmtDate(fromKey(prev.d))}): Perzentile ${pctText(pp)} → jetzt ${pctText(pc)} ${Math.abs(dz) < .5 ? '– <b>folgt der Kurve</b>' : dz > 0 ? '– steigt etwas relativ zur Kurve' : '– fällt etwas relativ zur Kurve'}</li>`;
    if (k === 'g' && p.mo != null && prev.mo != null && p.t > prev.t) {
      const wk = (p.t - prev.t) / DAY / 7, own = (p.v - prev.v) * 1000 / wk;
      const expc = (valAtZ(sex, 'g', p.mo, 0) - valAtZ(sex, 'g', prev.mo, 0)) * 1000 / wk;
      cmp += `<li>Zunahme: <b>${Math.round(own)} g/Woche</b> (Median-Kind in diesem Zeitraum: ca. ${Math.round(expc)} g/Woche)</li>`;
    }
  }
  const first = pts[0], span = (p.t - first.t) / DAY;
  let trend = '';
  if (pts.length > 1 && span >= 28) {
    const dz = z - zOf(sex, k, isLen ? first.len : first.mo, first.v);
    trend = dz <= -1 ? `<li class="warn">Die Kurve ist seit der ersten Messung deutlich abgefallen (um mehr als eine Perzentilen-Hauptlinie). Bitte beim Kinderarzt/bei der Kinderärztin ansprechen.</li>` : dz >= 1 ? `<li class="warn">Die Kurve ist seit der ersten Messung deutlich angestiegen. Bitte beim nächsten Termin ansprechen.</li>` : `<li>Seit der ersten Messung bleibt die Kurve stabil – das ist das Wichtigste.</li>`;
  }
  const verdict = lvl === 'ok' ? 'Das ist ein <b>normaler Wert</b> für dieses Alter.' : `Der Wert liegt <b>${txt}</b> (${lvl === 'low' ? 'unter P3' : 'über P97'}). Das heißt nicht automatisch, dass etwas nicht stimmt (z. B. kleine/große Eltern, Frühgeburt) – aber bitte bei der nächsten U-Untersuchung besprechen.`;
  return `<div class="curve-res ${lvl === 'ok' ? 'ok' : 'chk'}"><b>${fmtDate(fromKey(p.d))} · ${isLen ? 'Länge ' + fx(p.len, 1) + ' cm · ' : ageStr(p.mo) + ' · '}${fx(p.v, M.dec)} ${M.unit}</b>
    <span>Perzentile <b>${pctText(pc)}</b> – ${pctText(pc)} von 100 gleichaltrigen Kindern ${k === 'g' || k === 'wfl' ? 'sind leichter' : k === 'bmi' ? 'haben einen kleineren BMI' : 'sind kleiner'}. Median (P50): ${fx(med, M.dec)} ${M.unit}.</span>
    <span style="margin-top:4px">${verdict}</span>
    ${cmp || trend ? `<ul class="cmp">${cmp}${trend}</ul>` : ''}
  </div>`;
}

// Eigene Messwerte ohne WHO-Norm: einfacher Verlauf
function plainChart(k, pts) {
  const W = 350, H = 230, ml = 38, mr = 14, mt = 16, mb = 32, w = W - ml - mr, h = H - mt - mb, b = !!S.settings.birth;
  const x = p => b ? p.mo : (p.t - pts[0].t) / DAY / 30.4375;
  const xs = pts.map(x), x1 = Math.max(1, ...xs) * 1.05, x0 = Math.min(0, ...xs);
  const vs = pts.map(p => p.v), lo0 = Math.min(...vs), hi0 = Math.max(...vs), st = niceStep(Math.max(hi0 - lo0, .5));
  const lo = Math.floor((lo0 - st * .3) / st) * st, hi = Math.ceil((hi0 + st * .3) / st) * st;
  const X = v => ml + (v - x0) / (x1 - x0) * w, Y = v => mt + (1 - (v - lo) / (hi - lo)) * h;
  let g = '';
  for (let v = lo; v <= hi + 1e-9; v += st) g += `<line class="gl" x1="${ml}" x2="${W - mr}" y1="${Y(v)}" y2="${Y(v)}"/><text class="ax" x="${ml - 5}" y="${Y(v) + 4}" text-anchor="end">${fx(v, st < 1 ? 1 : 0)}</text>`;
  const xt = x1 <= 8 ? 1 : x1 <= 14 ? 2 : 3;
  for (let v = Math.ceil(x0); v <= x1; v += xt) g += `<line class="gl v" x1="${X(v)}" x2="${X(v)}" y1="${mt}" y2="${H - mb}"/><text class="ax" x="${X(v)}" y="${H - mb + 15}" text-anchor="middle">${v}</text>`;
  const path = pts.length > 1 ? `<path class="ul" d="${pts.map((p, i) => `${i ? 'L' : 'M'}${X(xs[i]).toFixed(1)} ${Y(p.v).toFixed(1)}`).join('')}"/>` : '';
  const dots = pts.map((p, i) => `<circle class="up" cx="${X(xs[i]).toFixed(1)}" cy="${Y(p.v).toFixed(1)}" r="4.5"/><text class="vl" x="${X(xs[i]).toFixed(1)}" y="${(Y(p.v) - 10).toFixed(1)}" text-anchor="middle">${fx(p.v, 1)}</text>`).join('');
  return `<svg class="curve big" viewBox="0 0 ${W} ${H}" role="img" aria-label="Verlauf ${metName(k)}">${g}${path}${dots}<text class="ax" x="${ml}" y="10">${metName(k)} in ${metUnit(k)}</text><text class="ax" x="${W - mr}" y="${H - 3}" text-anchor="end">${b ? 'Alter in Monaten' : 'Monate seit erster Messung'}</text></svg>`;
}

function curveBox() {
  const sex = S.settings.sex, k = S.ui.curve && (MET[S.ui.curve] || metOwn().some(m => m.k === S.ui.curve)) ? S.ui.curve : 'g';
  const own = !MET[k], rng = S.ui.curveRange || 0;
  let pts = metPoints(k), skipped = 0;
  if (!own) {
    const n = pts.length; pts = pts.filter(p => MET[k].kind === 'len' ? p.len >= 45 && p.len <= 110 : p.mo != null && p.mo >= -0.1 && p.mo <= 24.2);
    skipped = n - pts.length;
  }
  if (own && !pts.length) return '';
  const sel = ui.curvePt != null && ui.curvePt < pts.length ? ui.curvePt : pts.length - 1;
  let h = '';
  if (!own) {
    h += normChart(sex, k, pts, sel, MET[k].kind === 'age' ? rng : 0);
    h += `<div class="curve-leg"><span><i class="l50"></i>Median P50</span><span><i class="lb25"></i>P25–P75</span><span><i class="lb10"></i>P10–P90</span><span><i class="lb3"></i>P3–P97 = Normbereich</span><span><i class="ldot"></i>deine Messungen</span></div>`;
    if (pts.length) h += ptDetail(sex, k, pts, sel);
    else h += `<p class="small muted" style="margin:10px 4px 0">${k === 'bmi' || k === 'wfl' ? 'Für diese Kurve braucht es Gewicht <b>und</b> Größe am selben Tag.' : `Noch keine ${metName(k)}-Messung – trage unten eine Messung ein.`}</p>`;
    if (skipped) h += `<p class="small muted" style="margin:6px 4px 0">${skipped} Messung(en) liegen außerhalb des WHO-Bereichs (0–24 Monate bzw. 45–110 cm).</p>`;
    if (pts.length) {
      h += `<details class="tbl-wrap" style="margin-top:8px"><summary>Alle Messungen mit Perzentile</summary><table class="tbl"><tr><th>Datum</th><th>${MET[k].kind === 'len' ? 'Länge' : 'Alter'}</th><th>Wert</th><th>P</th></tr>${[...pts].reverse().map(p => { const z = zOf(sex, k, MET[k].kind === 'len' ? p.len : p.mo, p.v), pc = pctNum(z), [l] = pStatus(pc); return `<tr><td>${fmtDate(fromKey(p.d))}</td><td>${MET[k].kind === 'len' ? fx(p.len, 1) + ' cm' : ageStr(p.mo)}</td><td>${fx(p.v, MET[k].dec)} ${MET[k].unit}</td><td><span class="pbadge ${l}">${pctText(pc)}</span></td></tr>`; }).join('')}</table></details>`;
    }
  } else {
    h += plainChart(k, pts);
    const last = pts[pts.length - 1], prev = pts[pts.length - 2];
    h += `<div class="curve-res"><b>${metName(k)}: ${fx(last.v, 1)} ${metUnit(k)} (${fmtDate(fromKey(last.d))})</b><span>${prev ? `Veränderung seit ${fmtDate(fromKey(prev.d))}: ${last.v - prev.v >= 0 ? '+' : ''}${fx(last.v - prev.v, 1)} ${metUnit(k)}` : 'Erste Messung'}</span><span style="margin-top:4px">Für diesen Wert gibt es keine offizielle WHO-Normkurve – dargestellt ist dein eigener Verlauf. Er zeigt vor allem, wie sich dein Baby über die Zeit verändert.</span></div>`;
  }
  return h;
}

function curvesHTML() {
  const sex = S.settings.sex, k = S.ui.curve && (MET[S.ui.curve] || metOwn().some(m => m.k === S.ui.curve)) ? S.ui.curve : 'g';
  let h = `<div class="section-t">Wachstumskurven (WHO)</div>`;
  if (!S.settings.birth || !sex) {
    return h + `<div class="card" style="padding:14px 16px"><p style="margin:0 0 10px;font-size:15px">Für die Kurven brauchen wir <b>Geschlecht</b> und <b>Geburtstag</b>.</p>
      <div class="seg" style="margin-bottom:10px">${[['f', 'Mädchen'], ['m', 'Junge']].map(([v, n]) => `<button data-act="sexSet" data-v="${v}" class="${sex === v ? 'on' : ''}">${n}</button>`).join('')}</div>
      <label class="setting" style="padding:0"><span class="lbl">Geburtstag</span><input type="date" data-change="birth" value="${S.settings.birth}"></label></div>`;
  }
  const tabs = [...Object.keys(MET).map(c => [c, MET[c].name]), ...metOwn().map(m => [m.k, m.name])];
  h += `<div class="card" style="padding:12px 10px 14px">
    <div class="chiprow curvetabs">${tabs.map(([c, n]) => `<button type="button" class="chip ${k === c ? 'on' : ''}" data-act="curveSet" data-k="${c}">${esc(n)}</button>`).join('')}</div>
    ${MET[k] && MET[k].kind === 'age' ? `<div class="seg rangeseg" style="margin:8px 0 6px">${[[0, 'Auto'], [6, '0–6 Mon.'], [12, '0–12 Mon.'], [24, '0–24 Mon.']].map(([n, l]) => `<button data-act="curveRange" data-n="${n}" class="${(S.ui.curveRange || 0) === n ? 'on' : ''}">${l}</button>`).join('')}</div>` : '<div style="height:8px"></div>'}
    <div id="curveBox">${curveBox()}</div>
    <p class="small muted" style="margin:10px 4px 0">So liest man die Kurve: Entscheidend ist der <b>Verlauf</b> – dein Baby sollte seiner Kurve in etwa folgen. Perzentilen sind kein Zeugnis: P50 heißt „mittendrin“, P3–P97 umfasst 94 von 100 gesunden Kindern. Gesunde Babys wechseln in den ersten Monaten oft die Linie. Grundlage: WHO-Standards 0–24 Monate (${sex === 'f' ? 'Mädchen' : 'Jungen'}); bei Frühgeborenen bitte korrigiertes Alter und Kinderarzt beachten.</p>
    <div style="margin-top:8px"><button class="btn plain" data-act="sexSet" data-v="${sex === 'f' ? 'm' : 'f'}" style="font-size:13px;padding:8px 12px">Geschlecht ändern (aktuell ${sex === 'f' ? 'Mädchen' : 'Junge'})</button></div>
  </div>`;
  return h;
}
