'use strict';
/* ───────── Gesundheit: Temperatur, Medikamente, Symptome ─────────
   Einträge liegen im normalen Protokoll (S.log) mit den Feldern temp (°C), tm (Messart), med (Text), sym (Liste).
   Die Einordnung sind Richtwerte – der Gesamteindruck des Kindes zählt mehr als die Zahl. */
const isHealth = x => !!(x.temp || x.med || (x.sym && x.sym.length));
const TM = [
  { k: 'rektal', n: 'Rektal', hint: 'am genauesten bei Babys', lo: 36.5, hi: 37.5, fe: 38.0, off: 0 },
  { k: 'ohr', n: 'Ohr', hint: 'Ohr-Thermometer', lo: 36.4, hi: 37.7, fe: 38.0, off: 0 },
  { k: 'stirn', n: 'Stirn', hint: 'Infrarot an der Stirn', lo: 36.0, hi: 37.5, fe: 38.0, off: 0 },
  { k: 'achsel', n: 'Achsel', hint: 'ungenauer, Werte liegen ca. 0,5 °C tiefer', lo: 36.0, hi: 37.2, fe: 37.5, off: 0.5 },
];
const tmOf = k => TM.find(m => m.k === k) || TM[0];
const SYMS = ['Husten', 'Schnupfen', 'Erbrechen', 'Durchfall', 'Verstopfung', 'Ausschlag', 'Zahnen', 'Trinkt schlecht', 'Quengelig', 'Bauchweh/Blähungen', 'Verstopfte Nase', 'Augen verklebt'];
const MEDS = ['Paracetamol', 'Ibuprofen', 'Vitamin K', 'Sab simplex', 'Nasentropfen'];
const fmtT = t => num(t) + ' °C';
const ageMo = () => { const b = S.settings.birth; return b ? (Date.now() - fromKey(b)) / DAY / 30.4375 : null; };
const tempRounded = t => Math.round(t * 10) / 10;

// Einordnung einer Messung: Stufe, Kurztext, Hinweise (altersabhängig)
function tempRate(t, tm, at) {
  const m = tmOf(tm), a = at == null ? ageMo() : at, young = a != null && a < 3, mid = a != null && a >= 3 && a < 6;
  const fe = m.fe, tip = [];
  let lvl, label;
  if (t < m.lo - 0.5) { lvl = 'low'; label = 'Zu niedrig'; }
  else if (t < m.lo) { lvl = 'cool'; label = 'Eher niedrig'; }
  else if (t <= m.hi) { lvl = 'ok'; label = 'Normal'; }
  else if (t < fe) { lvl = 'up'; label = 'Erhöht'; }
  else if (t < fe + 1) { lvl = 'fever'; label = 'Fieber'; }
  else if (t < fe + 2) { lvl = 'high'; label = 'Hohes Fieber'; }
  else { lvl = 'vhigh'; label = 'Sehr hohes Fieber'; }
  if (lvl === 'low') tip.push('Unterkühlung möglich: Baby warm anziehen/Hautkontakt, erneut messen. Bleibt der Wert tief oder wirkt es schlapp: sofort ärztlich abklären' + (young ? ' (bei Neugeborenen besonders wichtig).' : '.'));
  if (lvl === 'cool') tip.push('Warm anziehen, in 15–30 Minuten erneut messen (kalte Hände/Füße täuschen nicht, aber die Messung kann es).');
  if (lvl === 'up') tip.push('Leicht erhöht: kann durch Wärme, Anstrengung, Weinen oder dicke Kleidung kommen. Leichter anziehen und nach ca. 20–30 Minuten erneut messen.');
  if (['fever', 'high', 'vhigh'].includes(lvl)) {
    if (young) tip.push('Unter 3 Monaten gilt: Fieber ab 38,0 °C (rektal) bitte SOFORT ärztlich abklären – Kinderarzt, Bereitschaftsdienst 116 117 oder Notaufnahme.');
    else if (mid) tip.push('Zwischen 3 und 6 Monaten: bei Fieber ab 38,0 °C heute Kinderarzt informieren; ab 39 °C oder bei schlechtem Allgemeinzustand zeitnah vorstellen.');
    else tip.push('Fieber ist eine Abwehrreaktion. Wichtiger als die Zahl: Trinkt das Kind, ist es ansprechbar, macht es nasse Windeln? Bei Fieber über 3 Tage oder ab 40 °C: Kinderarzt.');
    if (a == null) tip.push('Tipp: Geburtstag in den Einstellungen eintragen – dann gibt die App altersgerechte Hinweise (unter 3 Monaten gelten strengere Grenzen).');
    tip.push('Leicht bekleiden, Zimmer nicht überheizen, häufig kleine Mengen anbieten. Medikamente nur nach Packungsbeilage/ärztlicher Rücksprache und nach Gewicht dosieren.');
  }
  if (lvl === 'high' || lvl === 'vhigh') tip.push('Bei Krampfanfall, Atemnot, Nackensteife, nicht wegdrückbarem Ausschlag, Schlappheit/Nichtreagieren: Notruf 112.');
  return { lvl, label, tip, m };
}
const rateCls = l => ({ low: 'lo', cool: 'cool', ok: 'ok', up: 'up', fever: 'fe', high: 'hi', vhigh: 'hi' }[l]);
// Auf „rektal“ vergleichbar machen (Achsel liegt ca. 0,5 °C tiefer)
const tNorm = x => x.temp + tmOf(x.tm).off;

/* ── Eingabe-Fenster ── */
let HD = null; // laufender Entwurf
function healthDraft(x) {
  const now = new Date(x ? x.s : Date.now());
  const lastTm = (S.log.slice().sort((a, b) => b.s - a.s).find(e => e.tm) || {}).tm;
  return { id: x ? x.id : null, day: dkey(now), von: hm(now.getTime()), temp: x && x.temp ? x.temp : 0, tm: x && x.tm ? x.tm : (lastTm || 'rektal'), med: x && x.med || '', sym: x && x.sym ? [...x.sym] : [], note: x && x.note || '' };
}
function healthBody() {
  const d = HD;
  return `<form data-hform="1" id="healthForm">
    <div class="form-h" style="margin-bottom:10px"><input class="dpick" type="date" data-hin="day" value="${d.day}" aria-label="Datum"><label class="tpill"><input type="time" data-hin="von" value="${d.von}" aria-label="Uhrzeit"><button type="button" data-act="hNow">jetzt</button></label></div>
    <div class="kb-lbl" style="margin-top:4px">🌡️ Temperatur</div>
    <div class="stepper"><button type="button" data-act="tStep" data-n="-0.1" aria-label="0,1 weniger">−</button><label><input type="text" inputmode="decimal" placeholder="–" data-hin="temp" value="${d.temp ? num(d.temp) : ''}"><span>°C</span></label><button type="button" data-act="tStep" data-n="0.1" aria-label="0,1 mehr">+</button></div>
    <div class="chiprow wrap tmchips" style="margin-top:8px">${TM.map(m => `<button type="button" class="chip ${d.tm === m.k ? 'on' : ''}" data-act="tmSet" data-k="${m.k}">${m.n}</button>`).join('')}</div>
    <div id="tRate">${tRateHTML()}</div>
    <div class="kb-lbl">💊 Medikament / Gabe</div>
    <div class="chiprow wrap medchips">${MEDS.map(m => `<button type="button" class="chip" data-act="medPick" data-v="${m}">${m}</button>`).join('')}</div>
    <input type="text" class="note" data-hin="med" value="${esc(d.med)}" placeholder="z. B. Paracetamol-Zäpfchen 125 mg" style="margin-top:8px;font-size:15px;padding:11px 13px" enterkeyhint="done">
    <p class="small muted" style="margin:4px 4px 0">Dosis immer nach Packungsbeilage bzw. ärztlicher Anweisung und Gewicht. Ibuprofen erst ab ca. 6 Monaten/5 kg.</p>
    <div class="kb-lbl">🤒 Symptome</div>
    <div class="chiprow wrap symchips">${SYMS.map(s => `<button type="button" class="chip ${d.sym.includes(s) ? 'on' : ''}" data-act="symTog" data-v="${esc(s)}">${esc(s)}</button>`).join('')}</div>
    <input type="text" class="note" data-hin="note" value="${esc(d.note)}" placeholder="Notiz (optional)" style="margin-top:12px;font-size:15px;padding:11px 13px" enterkeyhint="done">
    <div class="stack" style="margin-top:14px"><button type="button" class="btn primary" data-act="healthSave">Speichern</button>${d.id ? '<button type="button" class="btn danger" data-act="healthDel">Eintrag löschen</button>' : ''}</div>
  </form>`;
}
function tRateHTML() {
  const d = HD, t = d.temp; if (!t) return '<p class="small muted" style="margin:8px 4px 0">Wert eingeben – die App ordnet ihn ein.</p>';
  const r = tempRate(t, d.tm, atTime());
  return `<div class="trate ${rateCls(r.lvl)}"><b>${fmtT(t)} · ${r.label}</b><span>${esc(r.m.n)}: normal ${num(r.m.lo)}–${num(r.m.hi)} °C, Fieber ab ${num(r.m.fe)} °C</span>${r.tip.map(x => `<p>${esc(x)}</p>`).join('')}</div>`;
}
function atTime() { const b = S.settings.birth; if (!b) return null; const [h, m] = HD.von.split(':').map(Number), d = fromKey(HD.day); d.setHours(h || 0, m || 0, 0, 0); return (d - fromKey(b)) / DAY / 30.4375; }
const rateUpdate = () => { const el = $('#tRate'); if (el) el.innerHTML = tRateHTML(); };
function openHealth(x) { HD = healthDraft(x); openSheet({ title: x ? 'Eintrag bearbeiten' : 'Gesundheit', body: healthBody(), onClose: () => { HD = null; } }); }
function healthSave() {
  const d = HD; if (!d.temp && !d.med.trim() && !d.sym.length && !d.note.trim()) { toast('Bitte Temperatur, Medikament oder Symptom eintragen'); return; }
  if (d.temp && (d.temp < 30 || d.temp > 43)) { toast('Temperatur bitte prüfen (30–43 °C)'); return; }
  const [h, m] = (d.von || hm(Date.now())).split(':').map(Number), dt = fromKey(d.day); dt.setHours(h, m, 0, 0);
  const x = { id: d.id || uid(), s: dt.getTime(), e: null, kinds: [], side: [], ml: null, poo: false, pee: false, note: d.note.trim(), run: false,
    ...(d.temp ? { temp: d.temp, tm: d.tm } : {}), ...(d.med.trim() ? { med: d.med.trim() } : {}), ...(d.sym.length ? { sym: [...d.sym] } : {}) };
  const before = remember([x.id]), i = S.log.findIndex(e => e.id === x.id);
  if (i >= 0) S.log[i] = { ...S.log[i], ...x }; else S.log.push(x);
  save(); closeSheet(); render(); undoable('Gespeichert', before);
}
function healthDel() {
  const id = HD.id, before = remember([id]);
  S.log = S.log.filter(e => e.id !== id); save(); closeSheet(); render(); undoable('Eintrag gelöscht', before);
}
// Eingaben
document.addEventListener('input', e => {
  const k = e.target.dataset.hin; if (!k || !HD) return;
  const v = e.target.value;
  if (k === 'temp') { const t = parseFloat(String(v).replace(',', '.')); HD.temp = t > 0 ? tempRounded(t) : 0; rateUpdate(); }
  else if (k === 'day') HD.day = v || HD.day;
  else if (k === 'von') { HD.von = v; rateUpdate(); }
  else HD[k] = v;
});

/* ── Anzeige: Heute-Karte, Protokollzeile ── */
function healthCardHTML() {
  const lt = S.log.filter(x => x.temp).sort((a, b) => b.s - a.s)[0];
  let sub = 'Temperatur · Medikament · Symptome';
  if (lt) { const r = tempRate(lt.temp, lt.tm, ageAtTs(lt.s)); sub = `<span class="hc-t ${rateCls(r.lvl)}">${fmtT(lt.temp)} · ${r.label}</span> <span data-ago="${lt.s}">${fmtDur(Date.now() - lt.s)}</span> her`; }
  return `<button class="card healthbar" data-act="healthAdd"><span class="hc-e">🌡️</span><span class="hc-m"><b>Gesundheit</b><small>${sub}</small></span><i>＋</i></button>`;
}
const ageAtTs = ts => { const b = S.settings.birth; return b ? (ts - fromKey(b)) / DAY / 30.4375 : null; };
function healthRow(x) {
  const bits = [];
  if (x.temp) { const r = tempRate(x.temp, x.tm, ageAtTs(x.s)); bits.push(`<span class="hr-t ${rateCls(r.lvl)}">${fmtT(x.temp)}</span><small>${esc(tmOf(x.tm).n)} · ${r.label}</small>`); }
  const lines = [x.med ? '💊 ' + esc(x.med) : '', x.sym && x.sym.length ? '🤒 ' + x.sym.map(esc).join(', ') : '', x.note ? '📝 ' + esc(x.note) : ''].filter(Boolean);
  return `<button class="lrow health" data-act="edit" data-id="${x.id}"><span class="lt">${hm(x.s)}</span><span class="lk hl"><i>${x.temp ? '🌡️' : x.med ? '💊' : '🤒'}</i><span>${bits.join(' ') || 'Gesundheit'}</span></span>${lines.length ? `<span class="lnote hn">${lines.join('<br>')}</span>` : ''}</button>`;
}

/* ── Statistik: Temperaturverlauf ── */
const TRANGES = [[1, '24 Std.'], [3, '3 Tage'], [7, '7 Tage'], [30, '30 Tage']];
function tempChart(pts, meds, t0, t1) {
  const W = 340, H = 260, ml = 34, mr = 20, mt = 18, mb = 34, w = W - ml - mr, h = H - mt - mb;
  const vals = pts.map(tNorm), lo = Math.min(36, Math.floor((Math.min(...vals, 36.4) - 0.2) * 2) / 2), hi = Math.max(39.5, Math.ceil((Math.max(...vals, 38) + 0.2) * 2) / 2);
  const X = t => ml + (t - t0) / (t1 - t0) * w, Y = v => mt + (1 - (v - lo) / (hi - lo)) * h;
  const band = (a, b, c) => `<rect class="${c}" x="${ml}" y="${Y(Math.min(b, hi))}" width="${w}" height="${Math.max(0, Y(Math.max(a, lo)) - Y(Math.min(b, hi)))}"/>`;
  let g = band(lo, 36.5, 'tb low') + band(36.5, 37.5, 'tb ok') + band(37.5, 38, 'tb up') + band(38, 39, 'tb fe') + band(39, hi, 'tb hi');
  for (let v = Math.ceil(lo); v <= hi; v += 1) g += `<line class="gl" x1="${ml}" x2="${W - mr}" y1="${Y(v)}" y2="${Y(v)}"/><text class="ax" x="${ml - 5}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`;
  g += `<line class="tfe" x1="${ml}" x2="${W - mr}" y1="${Y(38)}" y2="${Y(38)}"/><text class="ax fe" x="${W - mr - 2}" y="${Y(38) - 3}" text-anchor="end">Fieber ab 38,0</text>`;
  const span = t1 - t0, days = span / DAY, step = days <= 1.1 ? 4 * HOUR : days <= 3.1 ? 12 * HOUR : days <= 7.1 ? DAY : 5 * DAY;
  const first = Math.ceil(t0 / step) * step;
  for (let t = first; t <= t1; t += step) { const d = new Date(t); g += `<line class="gl v" x1="${X(t)}" x2="${X(t)}" y1="${mt}" y2="${H - mb}"/><text class="ax" x="${X(t)}" y="${H - mb + 14}" text-anchor="middle">${days <= 3.1 ? `${pad(d.getHours())}:00` : `${d.getDate()}.${d.getMonth() + 1}.`}</text>${days <= 3.1 && d.getHours() === 0 ? `<text class="ax" x="${X(t)}" y="${H - mb + 26}" text-anchor="middle">${d.getDate()}.${d.getMonth() + 1}.</text>` : ''}`; }
  const mk = meds.filter(m => m.s >= t0 && m.s <= t1).map(m => `<line class="mdl" x1="${X(m.s)}" x2="${X(m.s)}" y1="${mt}" y2="${H - mb}"/><text x="${X(m.s)}" y="${mt - 3}" text-anchor="middle" font-size="12">💊</text>`).join('');
  const lab = pts.length <= 14;
  const dots = pts.map(p => { const v = tNorm(p), r = tempRate(p.temp, p.tm, ageAtTs(p.s)); return `<circle class="tp ${rateCls(r.lvl)}" cx="${X(p.s).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="5"/>${lab ? `<text class="tl" x="${X(p.s).toFixed(1)}" y="${(Y(v) - 9).toFixed(1)}" text-anchor="middle">${num(p.temp)}</text>` : ''}`; }).join('');
  const path = pts.length > 1 ? `<path class="tpl" d="${pts.map((p, i) => `${i ? 'L' : 'M'}${X(p.s).toFixed(1)} ${Y(tNorm(p)).toFixed(1)}`).join('')}"/>` : '';
  return `<svg class="curve temp" viewBox="0 0 ${W} ${H}" role="img" aria-label="Temperaturverlauf">${g}${mk}${path}${dots}<text class="ax" x="${ml}" y="10">Temperatur in °C</text></svg>`;
}
function healthStatsHTML() {
  const rng = S.ui.tempRange || 3, now = Date.now(), t0 = now - rng * DAY;
  const all = S.log.filter(x => x.temp).sort((a, b) => a.s - b.s), pts = all.filter(x => x.s >= t0);
  const meds = S.log.filter(x => x.med).sort((a, b) => a.s - b.s);
  let h = `<div class="section-t">Gesundheit & Temperatur<span><button data-act="healthAdd">+ Eintrag</button></span></div>`;
  if (!all.length && !meds.length && !S.log.some(x => x.sym && x.sym.length)) return h + `<div class="card empty"><div class="big">🌡️</div><b>Noch keine Gesundheitseinträge</b>Temperatur, Medikamente und Symptome eintragen – bei Fieber sieht man hier den Verlauf mit Einordnung.<br><button class="btn soft" style="margin-top:10px" data-act="healthAdd">Temperatur eintragen</button></div>`;
  h += `<div class="card" style="padding:12px 12px 14px"><div class="seg" style="margin-bottom:8px">${TRANGES.map(([n, l]) => `<button data-act="tempRange" data-n="${n}" class="${n === rng ? 'on' : ''}">${l}</button>`).join('')}</div>`;
  if (pts.length) {
    const mx = pts.reduce((a, b) => tNorm(b) > tNorm(a) ? b : a), last = pts[pts.length - 1], rl = tempRate(last.temp, last.tm, ageAtTs(last.s)), rm = tempRate(mx.temp, mx.tm, ageAtTs(mx.s));
    h += tempChart(pts, meds, t0, now);
    h += `<div class="curve-leg"><span><i class="tl4 ok"></i>normal</span><span><i class="tl4 up"></i>erhöht</span><span><i class="tl4 fe"></i>Fieber</span><span><i class="tl4 hi"></i>hohes Fieber</span><span>💊 Medikament</span></div>
      <div class="curve-res ${rl.lvl === 'ok' ? 'ok' : 'chk'}"><b>Zuletzt: ${fmtT(last.temp)} (${esc(tmOf(last.tm).n)}) · ${rl.label}</b><span>${fmtDate(new Date(last.s))}, ${hm(last.s)} Uhr · Höchstwert im Zeitraum ${fmtT(mx.temp)} (${rm.label})</span>${rl.tip.slice(0, 2).map(x => `<span style="margin-top:4px">${esc(x)}</span>`).join('')}</div>
      ${pts.some(p => p.tm === 'achsel') ? '<p class="small muted" style="margin:8px 4px 0">Achsel-Werte sind im Diagramm um 0,5 °C auf rektal umgerechnet.</p>' : ''}`;
  } else h += `<p class="small muted" style="margin:10px 4px">Keine Temperatur in diesem Zeitraum.</p>`;
  const list = S.log.filter(isHealth).sort((a, b) => b.s - a.s).slice(0, 12);
  h += `<div class="hlist">${list.map(x => {
    const r = x.temp ? tempRate(x.temp, x.tm, ageAtTs(x.s)) : null, d = new Date(x.s);
    return `<button class="hrow" data-act="edit" data-id="${x.id}"><span class="hd">${d.getDate()}.${d.getMonth() + 1}. ${hm(x.s)}</span><span class="hv">${r ? `<b class="${rateCls(r.lvl)}">${fmtT(x.temp)}</b> <small>${esc(tmOf(x.tm).n)}</small>` : ''}${x.med ? ` 💊 ${esc(x.med)}` : ''}${x.sym && x.sym.length ? ` 🤒 ${x.sym.map(esc).join(', ')}` : ''}</span></button>`;
  }).join('')}</div></div>`;
  return h;
}
