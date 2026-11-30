'use strict';
/* ═══ KRAFT: Vorlagen · Workout-Tracking · Tier-Listen · Verlauf · Timer ═══ */

/* ── Vollbild-Helfer (Workout, Routine-Player) ── */
function openFull(html) { const f = $('#full'); f.innerHTML = html; f.hidden = false; document.body.classList.add('locked'); }
function closeFull() { const f = $('#full'); f.hidden = true; f.innerHTML = ''; if (!sheetStack.length) document.body.classList.remove('locked'); renderDock(); }

const getTemplate = id => id === 't_plan' ? planTemplate() : X.TEMPLATES.find(t => t.id === id) || S.templates.find(t => t.id === id) || null;
const tplMin = t => t.min || Math.round(t.items.reduce((a, it) => a + it.s * ((it.sec || 40) + (it.rest || 60)), 0) / 60);
const targetTxt = it => `${it.s} × ${it.sec ? it.sec + ' s' : it.r || '–'}`;

const modeSw = v => `<div class="modesw">${[['train', '🏋️ Kraft'], ['mob', '🧘 Mobility']].map(([k, n]) => `<button data-act="tab" data-view="${k}" class="${v === k ? 'on' : ''}">${n}</button>`).join('')}</div>`;
VIEWS.train = {
  title: 'Kraft',
  sub() { const w = weekStart(), st = periodStats(w.getTime(), w.getTime() + 7 * DAY); return `${st.kraft}/${S.settings.goalK} Krafteinheiten diese Woche`; },
  actions: () => '<button class="hbtn" data-act="timer" aria-label="Timer">⏱</button>',
  render() {
    const t = ui.train;
    return modeSw('train') + `<div class="seg">${[['start', 'Start'], ['lib', 'Übungen'], ['log', 'Verlauf']].map(([k, n]) => `<button data-act="tSub" data-v="${k}" class="${t.sub === k ? 'on' : ''}">${n}</button>`).join('')}</div>` +
      (t.sub === 'start' ? tStart() : t.sub === 'lib' ? libWrap('train', tLib) : tLog());
  }
};

/* ── Start ── */
const T_GOALS = [['all', 'Alle'], ['full', '🏋️ Ganzkörper'], ['lower', '🦵 Unterkörper'], ['upper', '💪 Oberkörper & Haltung'], ['core', '🧱 Rumpf'], ['hiit', '🔁 Zirkel & HIIT']];
const T_DUR = [['all', 'Alle'], ['s', 'bis 20 min'], ['m', '20–35 min'], ['l', 'über 35 min']];
const tGoalOf = t => t.goal || (t.mode === 'circuit' ? 'hiit' : 'own');
const tOk = (t, g, d) => (g === 'all' || tGoalOf(t) === g) && (d === 'all' || (d === 's' ? tplMin(t) <= 20 : d === 'm' ? tplMin(t) > 20 && tplMin(t) <= 35 : tplMin(t) > 35));
function tStart() {
  const plan = planTemplate(), tg = ui.train.goal || 'all', td = ui.train.dur || 'all', shown = X.TEMPLATES.filter(t => tOk(t, tg, td));
  const row = t => `<button class="li" data-act="tpl" data-id="${esc(t.id)}"><span class="ic">${t.e || '📋'}</span><span class="bd"><b>${esc(t.n)}</b><small class="clip">${esc(t.sub || 'Eigene Vorlage')}</small></span><span class="rt">${tplMin(t)} min<br>${t.items.length} Üb.</span></button>`;
  return `
    ${S.active ? `<button class="btn primary" data-act="wOpen" style="margin-bottom:10px">▶ Laufendes Workout fortsetzen</button>` : ''}
    ${plan ? `<div class="section-t" style="margin-top:6px">Für dich</div><div class="card list">${row(plan)}</div>` : `<div class="card pad" style="margin-bottom:4px"><div class="row"><span style="font-size:28px">🎯</span><span style="flex:1"><b>Persönlicher Kraft-Plan</b><br><span class="small muted">Mach den Körper-Check – dann stellt die App dir ein Programm zusammen.</span></span></div><button class="btn soft sm" data-act="goCheck" style="margin-top:10px;width:100%">Zum Check</button></div>`}
    <button class="gencta" data-act="sgOpen"><span class="gx">✨</span><span class="bd"><b>Workout zusammenstellen</b><small>Länge und Bereiche wählen – die App stellt es nach Rangliste, Favoriten und Ausrüstung zusammen.</small></span><span class="go">›</span></button>
    <button class="gencta alt" data-act="circOpen"><span class="gx">⏱</span><span class="bd"><b>Zirkel &amp; Intervalle</b><small>Training nach Zeit und Runden: Zirkel, Tabata, EMOM, AMRAP – mit Pausen, Countdown und Seitenwechsel.</small></span><span class="go">›</span></button>
    <div class="section-t">Vorlagen<span class="muted">${shown.length} von ${X.TEMPLATES.length}</span></div>
    <div class="chiprow">${T_GOALS.map(([k, n]) => `<button class="chip${tg === k ? ' on' : ''}" data-act="tGoal" data-v="${k}">${n}</button>`).join('')}</div>
    <div class="chiprow" style="margin-top:8px">${T_DUR.map(([k, n]) => `<button class="chip${td === k ? ' on' : ''}" data-act="tDur" data-v="${k}">${n}</button>`).join('')}</div>
    ${shown.length ? `<div class="card list" style="margin-top:10px">${shown.map(row).join('')}</div>` : '<div class="card empty" style="margin-top:10px"><div class="big">⏱</div>Keine Vorlage mit dieser Kombination.<button class="btn soft sm" data-act="tGoal" data-v="all" style="margin:12px auto 0">Alle zeigen</button></div>'}
    <div class="section-t">Eigene Vorlagen<button data-act="tbNew">＋ Von Hand</button></div>
    ${S.templates.length ? `<div class="card list">${S.templates.map(row).join('')}</div>` : '<div class="card empty">Stell dir dein eigenes Programm zusammen – automatisch mit dem Assistenten oder von Hand aus allen Übungen.<button class="btn soft sm" data-act="sgOpen" style="margin:12px auto 0">✨ Workout zusammenstellen</button></div>'}
    <div class="stack" style="margin-top:14px">
      <button class="btn soft" data-act="wFree">＋ Freies Workout starten</button>
      <button class="btn plain" data-act="sportNew">🏃 Andere Aktivität eintragen</button>
      <button class="btn plain" data-act="timer">⏱ Timer (Pause · Intervall · Stoppuhr)</button>
    </div>`;
}
function tplSheet(id) {
  const t = getTemplate(id); if (!t) { toast('Mach zuerst den Körper-Check'); return; }
  if (t.mode === 'circuit') { circTplSheet(t); return; }
  const custom = S.templates.some(x => x.id === id), items = resolveItems(t.items), sw = items.filter(it => it.orig || it.na).length;
  openSheet({
    title: t.n, body: `<p class="p" style="margin:0 4px 12px">${esc(t.d || 'Eigene Vorlage')}</p>
      ${gearOn() ? `<div class="row" style="margin:0 2px 8px">${gearChip()}${sw ? `<span class="small muted">${plural(sw, 'Übung angepasst', 'Übungen angepasst')}</span>` : '<span class="small muted">alles machbar ✓</span>'}</div>` : ''}
      <div class="card list">${items.map((it, i) => exRow(it.x, { rt: targetTxt(it), wrap: !!(it.orig || it.na), sub: it.orig || it.na ? swapNote(it.orig || it.x, it) : t.why && t.why[it.x] ? t.why[it.x] : `Pause ${it.rest || S.settings.rest} s` })).join('')}</div>
      <div class="stack" style="margin-top:14px"><button class="btn primary" data-act="wStart" data-id="${esc(id)}">▶ Workout starten</button>
      <button class="btn soft" data-act="ccFromTpl" data-id="${esc(id)}">⏱ Als Zirkel nach Zeit machen</button>
      ${custom ? `<button class="btn plain" data-act="tbEdit" data-id="${esc(id)}">✏️ Bearbeiten</button><button class="btn danger" data-act="tplDel" data-id="${esc(id)}">Vorlage löschen</button>` : `<button class="btn plain" data-act="tbCopy" data-id="${esc(id)}">✏️ Kopieren und anpassen</button>`}</div>
      <p class="note">Vorher kurz aufwärmen: 5 Minuten Mobility („Aufwärmen vor dem Krafttraining“) reichen.</p>`
  });
}

/* ── Workout ── */
const numVal = v => { const n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : null; };
function newSets(e, it) {
  const last = exHistory(e.id)[0], n = it.s || 3, out = [], sg = suggest(e, it.r ? '× ' + it.r : '');
  const rDef = it.r ? parseInt(it.r, 10) || null : null;
  for (let i = 0; i < n; i++) {
    const p = last ? (last.sets[i] || last.sets[last.sets.length - 1]) : null;
    out.push({ w: sg && sg.w != null ? sg.w : p && p.w != null ? p.w : null, r: p && p.r != null ? p.r : rDef, t: e.tr === 't' || e.tr === 'wt' ? (sg && sg.t) || it.sec || (p && p.t) || e.hold : null, done: false });
  }
  return out;
}
function startWorkout(t) {
  const begin = () => {
    S.active = { id: uid(), n: t ? t.n : 'Freies Workout', tpl: t ? t.id : null, s: Date.now(),
      ex: (t ? resolveItems(t.items) : []).filter(it => E[it.x] && !it.na).map(it => ({ x: it.x, tg: targetTxt(it), rest: it.rest || S.settings.rest, sets: newSets(E[it.x], it) })) };
    ui.fullMin = false; save(true); closeAllSheets(); wake(true); renderWorkout();
    if (!t) openPicker({ title: 'Übung hinzufügen', act: 'wAddEx' });
  };
  if (S.active) confirmSheet('Es läuft bereits ein Workout. Verwerfen und neu starten?', 'Neu starten', begin); else begin();
}
/* ── Eingabe von Gewicht, Wiederholungen und Sekunden: − / ＋ links und rechts, Antippen öffnet einen Schieberegler ── */
const FSTP = {
  w: { unit: 'kg', step: v => v < 20 ? 1 : 2.5, sl: 0.5, smax: 60, mstep: 10, def: 20, lbl: 'Gewicht' },
  r: { unit: 'Wdh', step: () => 1, sl: 1, smax: 30, mstep: 10, def: 10, lbl: 'Wiederholungen' },
  t: { unit: 's', step: () => 5, sl: 5, smax: 120, mstep: 30, def: 30, lbl: 'Sekunden' }
};
const stpTxt = v => v == null ? '–' : String(Math.round(v * 100) / 100).replace('.', ',');
const stpNext = (f, v, d) => {
  const c = FSTP[f]; if (v == null) return c.def;
  const n = d > 0 ? v + c.step(v) : v - c.step(v - 0.01);
  return Math.max(0, Math.round(n * 100) / 100);
};
const stpFace = (f, v) => `${stpTxt(v)}<small>${FSTP[f].unit}</small>`;
function setRow(e, x, xi, s, si) {
  const f = k => `<div class="stp" data-f="${k}"><button data-act="stpStep" data-d="-1" aria-label="weniger">−</button><button class="sv" data-act="stpSlide" aria-label="${FSTP[k].lbl} per Schieberegler einstellen">${stpFace(k, s[k])}</button><button data-act="stpStep" data-d="1" aria-label="mehr">＋</button></div>`;
  const two = e.tr === 'wr' || e.tr === 'wt', timed = e.tr === 't' || e.tr === 'wt';
  return `<div class="set${two ? '' : ' one'}${s.done ? ' done' : ''}" data-si="${si}"><span class="n">${si + 1}</span>
    ${two ? f('w') : ''}${timed ? f('t') : f('r')}
    <button class="ck" data-act="wCheck">${s.done ? '✓' : timed ? '▶' : '✓'}</button>${timed && e.sides ? `<span class="sd" data-sd="${si}">${s.done ? '' : 'je Seite: erst links, dann rechts'}</span>` : ''}</div>`;
}
// Schieberegler-Dialog zu einem Satzwert
let sl = null;
function slTxt() { const c = FSTP[sl.f]; return `${stpTxt(sl.v)}<small>${c.unit}</small>`; }
function stpSheet(xi, si, f) {
  const a = S.active; if (!a) return;
  const x = a.ex[xi], c = FSTP[f], s = x.sets[si], v = s[f] == null ? c.def : s[f];
  const max = Math.max(c.smax, Math.ceil(v * 1.6 / c.mstep) * c.mstep), last = exHistory(x.x)[0];
  sl = { xi, si, f, v, max };
  openSheet({
    title: `${E[x.x].n} · Satz ${si + 1}`, left: 'Schließen', onClose() { sl = null; renderWorkout(); },
    body: `<div class="field" style="margin-bottom:6px"><label>${c.lbl}</label></div>
      <div class="slbig"><button data-act="slStep" data-d="-1" aria-label="weniger">−</button><b id="slV">${slTxt()}</b><button data-act="slStep" data-d="1" aria-label="mehr">＋</button></div>
      <div class="slr"><input type="range" min="0" max="${max}" step="${c.sl}" value="${v}" data-in="slRange" aria-label="${c.lbl}"></div>
      <div class="slmarks"><span>0</span><span>${stpTxt(max / 2)}</span><span>${stpTxt(max)}</span></div>
      ${last ? `<p class="small muted" style="text-align:center;margin:10px 0 0">Letztes Mal: ${esc(last.sets.map(z => setTxt(E[x.x], z).replace(' kg', '')).join(' · '))}</p>` : ''}
      <button class="btn primary" data-act="closeSheet" style="margin-top:16px;width:100%">Fertig</button>`
  });
}
function slSet(v) {
  if (!sl || !S.active) return;
  const c = FSTP[sl.f]; sl.v = Math.max(0, Math.min(sl.max, Math.round(v / c.sl) * c.sl));
  S.active.ex[sl.xi].sets[sl.si][sl.f] = sl.v; save(true);
  const b = $('#slV'); if (b) b.innerHTML = slTxt();
  const r = $('.slr input'); if (r && +r.value !== sl.v) r.value = sl.v;
  const t = $(`#full .wx[data-xi="${sl.xi}"] .set[data-si="${sl.si}"] .stp[data-f="${sl.f}"] .sv`); if (t) t.innerHTML = stpFace(sl.f, sl.v);
}
function renderWorkout() {
  const a = S.active; if (!a) return;
  const old = $('#full .fbody'), y = old ? old.scrollTop : 0;
  openFull(`<div class="fhead"><button class="lnk" data-act="wMin">‹ Minimieren</button><div class="ft"><b>${esc(a.n)}</b><small data-live="wtime">${fmtClock((Date.now() - a.s) / 1000)}</small></div><button class="lnk r" data-act="wFinish">Beenden</button></div>
    <div class="fbody" style="padding-bottom:110px">
      ${a.ex.map((x, xi) => {
        const e = E[x.x], last = exHistory(x.x)[0];
        const sg = suggest(e, x.tg);
        return `<div class="card wx" data-xi="${xi}"><div class="wh"><button class="thw" data-act="ex" data-id="${x.x}" aria-label="Bewegung ansehen">${Moves.has(x.x) ? `<span class="th" data-mvs="${x.x}"></span>` : ''}${tierB(e.tier, true)}</button><button class="bd" data-act="ex" data-id="${x.x}"><b>${esc(e.n)}</b><small>${esc(x.tg || e.dose)} · Pause ${x.rest} s</small></button><button class="hbtn" data-act="wExMenu" aria-label="Optionen">⋯</button></div>
          ${fxFor(x.x).map(f => `<button class="fxhint" data-act="findEdit" data-id="${esc(f.id)}">⚠️ ${FK[f.k].n} gemeldet: ${esc(fPlace(f))} · ${f.lvl}/10 – antippen zum Ansehen</button>`).join('')}
          ${last ? `<div class="last">Letztes Mal (${fmtDay(last.ts)}): ${esc(last.sets.map(s => setTxt(e, s).replace(' kg', '')).join(' · '))}</div>` : ''}
          ${sg ? `<div class="sugg">💡 Heute: ${esc(sg.txt)}</div>` : ''}
          ${x.sets.map((s, si) => setRow(e, x, xi, s, si)).join('')}
          <div class="wf"><button data-act="wAddSet">＋ Satz</button><button data-act="wDelSet">− Satz</button></div></div>`;
      }).join('') || '<div class="empty"><div class="big">🏋️</div><b>Noch keine Übung</b>Füge deine erste Übung hinzu.</div>'}
      <div class="stack"><button class="btn soft" data-act="wPick">＋ Übung hinzufügen</button><button class="btn primary" data-act="wFinish">Workout beenden</button><button class="btn danger" data-act="wDiscard">Workout verwerfen</button></div>
    </div><div id="fdock" class="dock"></div>`);
  $('#full .fbody').scrollTop = y;
  renderDock();
}
const wCtx = el => { const c = el.closest('.wx'), r = el.closest('.set'), xi = +c.dataset.xi; return { xi, x: S.active.ex[xi], si: r ? +r.dataset.si : null, row: r, card: c }; };
let holdClock = null;
function finishSet(xi, si) {
  const a = S.active, x = a.ex[xi], s = x.sets[si];
  s.done = true;
  const nx = x.sets[si + 1];
  if (nx && !nx.done) { if (nx.w == null && s.w != null) nx.w = s.w; if (nx.r == null && s.r != null) nx.r = s.r; }
  save(true); vib(12); renderWorkout();
  const more = a.ex.some(y => y.sets.some(z => !z.done));
  if (more) { const next = nx && !nx.done ? E[x.x].n + ' · Satz ' + (si + 2) : (a.ex[xi + 1] ? 'Als Nächstes: ' + E[a.ex[xi + 1].x].n : 'Pause'); restStart(x.rest, next); }
  else { restStop(); toast('Alle Sätze geschafft 💪 Workout beenden?', { label: 'Beenden', fn: () => ACT.wFinish() }); }
}
/* ── Zweiseitige Haltübung (Seitstütz, Einbeinstand …): erst links, kurzer Wechsel, dann rechts ── */
let sideRun = null;
const SIDE_SWITCH = 5;
function sideStop() { if (holdClock) { holdClock.stop(); holdClock = null; } sideRun = null; }
function sidePaint(xi, si, side, l) {
  const row = $(`#full .wx[data-xi="${xi}"] .set[data-si="${si}"]`); if (!row) return;
  const b = $('.ck', row), d = $('.sd', row);
  if (b) b.textContent = (side === 'L' ? 'L ' : side === 'R' ? 'R ' : '↔ ') + l;
  if (d) { d.textContent = side === 'L' ? 'Linke Seite' : side === 'R' ? 'Rechte Seite' : 'Seite wechseln'; d.className = 'sd on'; }
}
function sideHold(xi, si) {
  const x = S.active.ex[xi], s = x.sets[si];
  if (sideRun && sideRun.xi === xi && sideRun.si === si) { // erneutes Tippen: weiter zur nächsten Phase
    const ph = sideRun.ph; if (holdClock) { holdClock.stop(); holdClock = null; }
    if (ph === 'R') { sideRun = null; finishSet(xi, si); } else if (ph === 'L') sidePhase(xi, si, 'W'); else sidePhase(xi, si, 'R');
    return;
  }
  sideStop(); sidePhase(xi, si, 'L');
}
function sidePhase(xi, si, ph) {
  const s = S.active.ex[xi].sets[si], e = E[S.active.ex[xi].x];
  sideRun = { xi, si, ph };
  const dur = ph === 'W' ? SIDE_SWITCH : s.t;
  say(ph === 'L' ? `${e.n}, linke Seite. ${s.t} Sekunden.` : ph === 'W' ? 'Seite wechseln.' : 'Rechte Seite.');
  if (holdClock) holdClock.stop();
  holdClock = clock(dur, l => sidePaint(xi, si, ph, l), () => {
    holdClock = null;
    if (ph === 'L') sidePhase(xi, si, 'W'); else if (ph === 'W') sidePhase(xi, si, 'R'); else { sideRun = null; finishSet(xi, si); }
  }, ph === 'W');
}
function finishWorkout() {
  const a = S.active; if (!a) return;
  const ex = a.ex.map(x => ({ x: x.x, sets: x.sets.filter(s => s.done).map(s => { const o = {}; ['w', 'r', 't'].forEach(k => { if (s[k] != null) o[k] = s[k]; }); return o; }) })).filter(x => x.sets.length);
  if (!ex.length) { ACT.wDiscard(); return; }
  const prs = [];
  ex.forEach(x => {
    const e = E[x.x], prev = exHistory(x.x).reduce((acc, h) => acc.concat(h.sets), []);
    const val = s => e.tr === 'wr' ? e1rm(s) : e.tr === 'wt' ? (s.w || 0) * 1000 + (s.t || 0) : e.tr === 't' ? (s.t || 0) : (s.r || 0);
    const pb = bestSet(e, prev), nb = bestSet(e, x.sets);
    if (pb && nb && val(nb) > val(pb)) prs.push(`${e.n}: ${setTxt(e, nb)}`);
  });
  const ses = { id: a.id, k: 'kraft', s: a.s, e: Date.now(), n: a.n, ex };
  if (a.tpl) ses.tpl = a.tpl;
  S.sessions.push(ses); S.active = null; save();
  sideStop(); restStop(); wake(false); closeFull(); render();
  const sets = ex.reduce((n, x) => n + x.sets.length, 0), vol = ex.reduce((n, x) => n + x.sets.reduce((m, s) => m + (s.w || 0) * (s.r || 0), 0), 0);
  openSheet({
    title: 'Geschafft! 💪', body: `<div class="stats k3" style="margin-bottom:12px">
      <div class="card stat"><small>Dauer</small><b>${fmtMin((ses.e - ses.s) / 6e4)}</b></div><div class="card stat"><small>Sätze</small><b>${sets}</b></div><div class="card stat"><small>Volumen</small><b>${vol ? Math.round(vol) + '<i>kg</i>' : '–'}</b></div></div>
      ${prs.length ? `<div class="box ins" style="margin-bottom:12px"><div class="sec">🏆 Neue Bestwerte</div>${ul(prs, 'var(--acc)')}</div>` : ''}
      ${rpeHTML(ses)}
      <div class="card list" style="margin-bottom:14px">${ex.map(x => exRow(x.x, { tier: false, sub: x.sets.map(s => setTxt(E[x.x], s).replace(' kg', '')).join(' · '), rt: x.sets.length + ' ×' })).join('')}</div>
      <div class="stack">${!a.tpl ? `<button class="btn soft" data-act="tplSave" data-id="${ses.id}">📋 Als Vorlage speichern</button>` : ''}
      <button class="btn plain" data-act="rt" data-id="r_post">🧘 Jetzt 9 min dehnen (Hintere Kette)</button><button class="btn primary" data-act="closeSheet">Fertig</button></div>`
  });
}

/* ── Übungs-Auswahl (auch für eigene Routinen) ── */
let pick = null;
function pickList() {
  const q = pick.q.trim().toLowerCase(), ord = 'SABCD';
  const xs = Object.values(E).filter(e => e.tier !== 'D' && (q || canDo(e.id)) && (pick.types ? pick.types.includes(e.t) : true) && (q ? (e.n.toLowerCase().includes(q) || e.m.some(m => nm(m).toLowerCase().includes(q))) : (pick.grp === 'fav' ? S.favs[e.id] : e.tiers[pick.grp])))
    .sort((a, b) => ord.indexOf(q ? a.tier : a.tiers[pick.grp] || a.tier) - ord.indexOf(q ? b.tier : b.tiers[pick.grp] || b.tier) || a.n.localeCompare(b.n)).slice(0, 40);
  return xs.length ? `<div class="card list">${xs.map(e => exRow(e.id, { act: pick.act, tierOf: q || pick.grp === 'fav' ? null : pick.grp, rt: '＋' })).join('')}</div>` : '<div class="empty">Nichts gefunden.</div>';
}
function openPicker({ title, act, mob }) {
  const groups = mob ? X.MGROUPS : X.GROUPS;
  pick = { q: '', act, grp: Object.keys(groups)[0], types: mob ? null : ['kraft', 'akt'] };
  openSheet({
    title, onClose() { pick = null; }, body: `<div class="field"><input type="search" placeholder="🔍 Übung oder Muskel suchen" data-in="pickQ" autocomplete="off"></div>
      <div style="margin:-4px 0 10px">${gearChip()}</div>
      <div class="chiprow" id="pickGrps">${[['fav', { n: '★ Favoriten' }]].concat(Object.entries(groups)).map(([k, g]) => `<button class="chip${pick.grp === k ? ' on' : ''}" data-act="pickGrp" data-v="${k}">${g.e ? g.e + ' ' : ''}${esc(g.n)}</button>`).join('')}</div>
      <div id="pickList">${pickList()}</div>`
  });
}
IN.pickQ = el => { if (!pick) return; pick.q = el.value; $('#pickList').innerHTML = pickList(); };

/* ── Tier-Listen ── */
function tLib() {
  const t = ui.train, f = profile();
  const weak = Object.keys(f).filter(id => f[id].weak);
  const chips = [['you', { n: '🎯 Für dich' }], ['fav', { n: '★ Favoriten' }]].concat(Object.entries(X.GROUPS));
  let list;
  if (t.grp === 'you') {
    const ord = 'SABCD', xs = Object.values(E).filter(e => e.t !== 'mob' && 'SAB'.includes(e.tier) && e.m.some(m => weak.includes(m)) && canDo(e.id)).sort((a, b) => ord.indexOf(a.tier) - ord.indexOf(b.tier));
    list = xs.length ? `<p class="small muted" style="margin:0 4px 8px">Übungen für das, was in deinen Tests schwach war: ${esc(weak.map(nm).join(', '))}.</p><div class="card list">${xs.slice(0, 14).map(e => exRow(e.id, { sub: e.m.filter(m => weak.includes(m)).map(nm).join(', ') })).join('')}</div>`
      : '<div class="card empty"><div class="big">🎯</div><b>Noch keine Daten</b>Mach die Selbsttests im Körper-Check – dann erscheinen hier die Übungen, die dir am meisten bringen.<button class="btn soft sm" data-act="goCheck" style="margin:12px auto 0">Zum Check</button></div>';
  } else if (t.grp === 'fav') {
    const xs = Object.keys(S.favs).filter(id => E[id] && E[id].t !== 'mob');
    list = xs.length ? `<div class="card list">${xs.map(id => exRow(id)).join('')}</div>` : '<div class="card empty"><div class="big">☆</div>Noch keine Favoriten. Öffne eine Übung und tippe auf „Als Favorit merken“.</div>';
  } else list = tierList(t.grp, e => e.t !== 'mob');
  return `<div class="chiprow">${chips.map(([k, g]) => `<button class="chip${t.grp === k ? ' on' : ''}" data-act="tGrp" data-v="${k}">${g.e ? g.e + ' ' : ''}${esc(g.n)}</button>`).join('')}</div>
    <div class="row" style="margin:0 4px 4px">${gearChip()}<button class="lnk" data-act="rules" data-v="kraft">Wie lese ich das?</button></div>
    ${list}`;
}
// Suche über alle Übungen (Name, Muskel, Bereich, Gerät)
function libSearch(q, mob) {
  q = q.trim().toLowerCase(); const ord = 'SABCD', G = mob ? X.MGROUPS : X.GROUPS;
  const xs = Object.values(E).filter(e => (mob ? e.t === 'mob' : e.t !== 'mob') && (e.n.toLowerCase().includes(q) || e.m.some(m => nm(m).toLowerCase().includes(q)) || (e.eq || '').toLowerCase().includes(q) || Object.keys(e.tiers).some(k => G[k] && G[k].n.toLowerCase().includes(q))))
    .sort((a, b) => (canDo(a.id) ? 0 : 1) - (canDo(b.id) ? 0 : 1) || ord.indexOf(a.tier) - ord.indexOf(b.tier) || a.n.localeCompare(b.n));
  return xs.length ? `<p class="small muted" style="margin:0 4px 8px">${plural(xs.length, 'Treffer', 'Treffer')}</p><div class="card list">${xs.slice(0, 50).map(e => exRow(e.id, { sub: e.m.slice(0, 3).map(nm).join(', ') })).join('')}</div>` : '<div class="card empty"><div class="big">🔍</div>Nichts gefunden. Versuch es mit einem Muskel (z. B. „Gesäß“) oder einem Gerät (z. B. „Band“).</div>';
}
function libWrap(k, inner) {
  const q = ui[k].q || '';
  return `<div class="field" style="margin-bottom:10px"><input type="search" data-in="libQ" data-k="${k}" value="${esc(q)}" placeholder="🔍 Übung, Muskel oder Gerät suchen" autocomplete="off"></div><div id="libList">${q.trim() ? libSearch(q, k === 'mob') : inner()}</div>`;
}
IN.libQ = el => { const k = el.dataset.k; ui[k].q = el.value; const box = $('#libList'); if (box) box.innerHTML = el.value.trim() ? libSearch(el.value, k === 'mob') : (k === 'mob' ? mLib() : tLib()); };

/* ── Anstrengung einer Einheit ── */
const RPE = [['😌', 'leicht', 'Da geht mehr – nächstes Mal Gewicht oder Wiederholungen steigern.'], ['🙂', 'mittel', 'Solide. Für Fortschritt darf es beim nächsten Mal etwas fordernder sein.'], ['😤', 'fordernd', 'Genau richtig: fordernd, aber sauber – so entsteht Fortschritt.'], ['🥵', 'hart', 'Starker Reiz. Achte auf guten Schlaf und plane morgen eher locker.'], ['😵', 'maximal', 'Am Limit. Nächstes Mal nicht steigern und morgen locker bleiben – ständig am Limit bremst den Fortschritt.']];
function rpeHTML(s) {
  return `<div class="card pad" style="margin-bottom:12px" id="rpeBox"><div class="sec">Wie anstrengend war es?</div><div class="rpe">${RPE.map((r, i) => `<button data-act="sesRpe" data-id="${esc(s.id)}" data-v="${i + 1}" class="${s.rpe === i + 1 ? 'on' : ''}"><span>${r[0]}</span><small>${r[1]}</small></button>`).join('')}</div>${s.rpe ? `<p class="small muted" style="margin-top:8px">${RPE[s.rpe - 1][2]}</p>` : ''}</div>`;
}

/* ── Eigene Vorlage bauen ── */
let tb = null;
const tbTimed = x => E[x] && (E[x].tr === 't' || E[x].tr === 'wt');
function tbItem(x) {
  const e = E[x]; if (tbTimed(x)) return { x, s: 3, sec: e.hold || 30, rest: 45 };
  const m = String(e.dose || '').match(/^(\d+)×\s*(\d+(?:–\d+)?(?: je Seite)?)/);
  return { x, s: m ? +m[1] : 3, r: m ? m[2] : '8–12', rest: S.settings.rest };
}
function tbBody() {
  const ms = (i, f, v, l) => `<div class="ms"><button data-act="tbStep" data-i="${i}" data-f="${f}" data-d="-1" aria-label="weniger">−</button><span><b>${v}</b><small>${l}</small></span><button data-act="tbStep" data-i="${i}" data-f="${f}" data-d="1" aria-label="mehr">＋</button></div>`;
  return `<div class="field"><label>Name</label><input type="text" data-in="tbName" value="${esc(tb.n)}" placeholder="z. B. Mein Ganzkörper-Plan"></div>
    <div class="section-t" style="margin-top:6px">Übungen<span class="muted">ca. ${tplMin({ items: tb.items })} min</span></div>
    ${tb.items.length ? `<div class="stack s6">${tb.items.map((it, i) => `<div class="card pad tbi"><div class="row" style="gap:4px"><b class="clip" style="flex:1;min-width:0">${esc(E[it.x].n)}</b>
      <button class="lnk" data-act="tbSwap" data-i="${i}" aria-label="Übung tauschen">↔</button><button class="lnk" data-act="tbMv" data-i="${i}" data-d="-1" aria-label="nach oben"${i ? '' : ' disabled'}>↑</button><button class="lnk" data-act="tbMv" data-i="${i}" data-d="1" aria-label="nach unten"${i < tb.items.length - 1 ? '' : ' disabled'}>↓</button><button class="lnk" data-act="tbRm" data-i="${i}" aria-label="Entfernen">✕</button></div>
      <div class="tbg">${ms(i, 's', it.s, it.s === 1 ? 'Satz' : 'Sätze')}${it.sec ? ms(i, 'sec', it.sec, 'Sek.') : ms(i, 'r', (String(it.r).match(/\d+(?:[–-]\d+)?/) || ['10'])[0], /je Seite/.test(it.r) ? 'je Seite' : 'Wdh.')}${ms(i, 'rest', it.rest || S.settings.rest, 's Pause')}</div></div>`).join('')}</div>` : '<div class="card empty">Noch keine Übung.</div>'}
    <div class="stack" style="margin-top:12px"><button class="btn soft" data-act="tbPick">＋ Übung hinzufügen</button><button class="btn primary" data-act="tbSave">Vorlage speichern</button></div>`;
}
function tbOpen(t, copy) {
  tb = t ? { id: copy ? null : t.id, n: copy ? t.n + ' (angepasst)' : t.n, items: (copy ? resolveItems(t.items).filter(it => E[it.x] && !it.na) : t.items.filter(it => E[it.x])).map(it => { const o = { x: it.x, s: it.s || 3, rest: it.rest || S.settings.rest }; if (it.sec) o.sec = it.sec; else o.r = String(it.r || '10'); return o; }) } : { id: null, n: '', items: [] };
  openSheet({ title: t && !copy ? 'Vorlage bearbeiten' : 'Neue Vorlage', left: 'Abbrechen', body: tbBody(), onClose() { if (!pick) tb = null; } });
}
IN.tbName = el => { if (tb) tb.n = el.value; };
function rulesSheet(k) {
  openSheet({
    title: 'Tier-Ranking', body: `<p class="p" style="margin:0 4px 12px">Jede Übung ist für ihren Zielbereich eingestuft – nach <b style="color:var(--t1)">Wirkung</b>, <b style="color:var(--t1)">Sicherheit</b>, <b style="color:var(--t1)">Steigerbarkeit</b> und Nutzen als Ausgleich zum Radfahren. Die Einstufung ist eine Orientierung, kein Gesetz: Die beste Übung ist die, die du regelmäßig und schmerzfrei machst.</p>
      <div class="card list" style="margin-bottom:14px">${Object.entries(X.TIERS).map(([t, v]) => `<div class="li">${tierB(t)}<span class="bd"><b>${v.t}</b><small>${v.d}</small></span></div>`).join('')}</div>
      <div class="card pad"><div class="sec">${k === 'mob' ? 'Grundregeln Dehnen & Mobility' : 'Grundregeln Krafttraining'}</div>${ul(X.RULES[k], 'var(--acc)')}</div>`
  });
}

/* ── Verlauf ── */
function tLog() {
  const w = weekStart().getTime(), st = periodStats(w, w + 7 * DAY), list = acts().filter(a => a.k !== 'ride');
  const best = {};
  S.sessions.forEach(s => { if (s.k === 'kraft') s.ex.forEach(x => { const e = E[x.x]; if (!e || e.tr !== 'wr') return; const b = bestSet(e, x.sets); if (b && b.w && (!best[x.x] || e1rm(b) > e1rm(best[x.x]))) best[x.x] = b; }); });
  const bl = Object.entries(best).sort((a, b) => e1rm(b[1]) - e1rm(a[1])).slice(0, 8);
  return `<div class="stats k3"><div class="card stat"><small>Kraft</small><b>${st.kraft}<i>/ ${S.settings.goalK}</i></b><span>diese Woche</span></div><div class="card stat"><small>Mobility</small><b>${st.mob}<i>/ ${S.settings.goalM}</i></b><span>${fmtMin(st.mobMin)}</span></div><div class="card stat"><small>Serie</small><b>${streak()}<i>Tage</i></b><span>in Folge aktiv</span></div></div>
    ${(() => { const now = Date.now(), bal = muscleBal(now - 7 * DAY, now + DAY); if (!S.sessions.some(s => s.k === 'kraft')) return '';
      const wk = []; for (let i = 7; i >= 0; i--) { const a = w - i * 7 * DAY; wk.push({ v: muscleBal(a, a + 7 * DAY).tot, l: i === 0 ? 'jetzt' : i % 2 ? '' : '−' + i + ' W', now: i === 0 }); }
      return `<div class="section-t">Muskel-Bilanz<span class="muted">letzte 7 Tage · Sätze</span></div>
      <div class="card pad"><div class="row" style="align-items:flex-start;gap:10px"><div style="flex:1;min-width:0">${bal.tot ? balRows(bal) : '<p class="small muted">In den letzten 7 Tagen kein Krafttraining.</p>'}</div></div>
        ${bal.tot ? `<div style="max-width:230px;margin:10px auto 0">${balMap(bal)}</div><p class="small muted" style="margin-top:6px">${bal.none.length ? `Diese Woche noch nicht trainiert: <b style="color:var(--t1)">${esc(bal.none.map(k => X.GROUPS[k].n).join(', '))}</b>.` : 'Alle wichtigen Bereiche haben einen Reiz bekommen.'} Als Ausgleich zum Radfahren reichen meist 4–12 Sätze pro Bereich und Woche.</p>` : ''}</div>
      <div class="section-t">Umfang<span class="muted">Sätze pro Woche</span></div><div class="card pad">${barsSVG(wk, 'n')}</div>`; })()}
    ${bl.length ? `<div class="section-t">Bestwerte</div><div class="card list">${bl.map(([id, b]) => exRow(id, { tier: false, sub: `geschätztes Maximum ${Math.round(e1rm(b))} kg`, rt: `${num(b.w)} × ${b.r}` })).join('')}</div>` : ''}
    <div class="section-t">Einheiten<span class="muted">${list.length}</span></div>
    ${list.length ? `<div class="card list">${list.slice(0, 60).map(actRow).join('')}</div>` : '<div class="card empty"><div class="big">📒</div><b>Noch nichts eingetragen</b>Starte ein Workout oder eine Mobility-Routine – hier siehst du dann deinen Fortschritt.</div>'}`;
}
// Muskel-Bilanz: harte Sätze je Gruppe (Hauptgruppe zählt voll, Nebengruppen halb)
const BAL_T = { glutes: [4, 12], post: [4, 12], quads: [3, 12], hipstab: [3, 10], calves: [2, 10], core: [6, 16], back: [4, 14], chest: [3, 12], shoulder: [4, 14], arms: [0, 10], neck: [0, 8] };
function muscleBal(a, b) {
  const g = {}, m = {}; let tot = 0;
  S.sessions.forEach(s => {
    if (s.k !== 'kraft' || s.s < a || s.s >= b) return;
    s.ex.forEach(x => { const e = E[x.x]; if (!e) return; const n = x.sets.length; tot += n;
      Object.keys(e.tiers).forEach((k, i) => { if (X.GROUPS[k]) g[k] = (g[k] || 0) + n * (i === 0 ? 1 : 0.5); });
      e.m.forEach((id, i) => { m[id] = (m[id] || 0) + n * (i === 0 ? 1 : 0.5); }); });
  });
  return { g, m, tot, none: Object.keys(BAL_T).filter(k => BAL_T[k][0] > 0 && !g[k]) };
}
function balRows(bal) {
  return Object.keys(BAL_T).sort((x, y) => (bal.g[y] || 0) - (bal.g[x] || 0)).map(k => {
    const v = bal.g[k] || 0, [lo, hi] = BAL_T[k], st = v > hi ? ['', 'viel'] : v >= lo && v > 0 ? ['grn', 'gut'] : lo > 0 ? ['amb', v ? 'wenig' : 'fehlt'] : ['', '–'];
    return `<div class="bl" style="grid-template-columns:minmax(0,1fr) 70px 34px 52px"><span>${X.GROUPS[k].e} ${esc(X.GROUPS[k].n)}</span><span class="meter"><i style="width:${Math.min(100, v / hi * 100)}%;background:${st[0] === 'amb' ? 'var(--c-tight)' : 'var(--acc)'}"></i></span><em>${num(v, 0)}</em><span class="tag ${st[0]}" style="justify-content:center">${st[1]}</span></div>`;
  }).join('');
}
function balMap(bal) {
  const hl = {}, max = Math.max(1, ...Object.values(bal.m));
  Object.entries(bal.m).forEach(([id, v]) => { hl[id] = { role: 'syn', o: (0.25 + 0.65 * v / max).toFixed(2) }; });
  return bodySVG({ hl, mini: true });
}
function sessionSheet(id) {
  const s = S.sessions.find(x => x.id === id); if (!s) return;
  const d = new Date(s.s);
  let body = `<p class="p" style="margin:0 4px 12px">${DAYS[d.getDay()]}, ${fmtDate(d)} · ${pad(d.getHours())}:${pad(d.getMinutes())} Uhr</p>`;
  if (s.k === 'kraft') body += `<div class="card list">${s.ex.map(x => E[x.x] ? exRow(x.x, { tier: false, sub: x.sets.map(z => setTxt(E[x.x], z).replace(' kg', '')).join(' · '), rt: x.sets.length + ' ×' }) : '').join('')}</div>
    <div style="margin-top:12px">${rpeHTML(s)}</div>
    <div class="stack"><button class="btn soft" data-act="wRepeat" data-id="${esc(id)}">↻ Nochmal so trainieren</button>`;
  else body += `<div class="card pad"><div class="row"><span class="muted">Dauer</span><b>${fmtMin(s.k === 'mob' ? (s.sec || 0) / 60 : s.min || 0)}</b></div>${s.cnt ? `<div class="row" style="margin-top:6px"><span class="muted">Übungen</span><b>${s.cnt}</b></div>` : ''}${s.note ? `<p class="p" style="margin-top:8px">${esc(s.note)}</p>` : ''}</div><div class="stack" style="margin-top:14px">`;
  openSheet({ title: s.n || 'Einheit', body: body + `<button class="btn danger" data-act="sesDel" data-id="${esc(id)}">Eintrag löschen</button></div>` });
}
const SPORTS = ['Laufen', 'Schwimmen', 'Wandern', 'Yoga', 'Klettern', 'Ballsport', 'Ski', 'Sonstiges'];
let sport = null;
function sportSheet() {
  sport = { n: SPORTS[0] };
  openSheet({
    title: 'Aktivität eintragen', left: 'Abbrechen', right: '<button class="lnk r" data-act="sportSave">Speichern</button>', onClose() { sport = null; },
    body: `<div class="field"><label>Was?</label><div class="chips">${SPORTS.map(n => `<button class="chip${n === sport.n ? ' on' : ''}" data-act="sportPick" data-v="${n}">${n}</button>`).join('')}</div></div>
      <div class="field"><label>Dauer (Minuten)</label><input inputmode="numeric" id="spMin" placeholder="z. B. 45"></div>
      <div class="field"><label>Datum</label><input type="date" id="spDate" value="${today()}" max="${today()}"></div>
      <div class="field"><label>Notiz</label><input type="text" id="spNote" placeholder="optional"></div>
      <button class="btn primary" data-act="sportSave">Speichern</button>`
  });
}

/* ── Timer: Pause · Intervall · Stoppuhr ── */
const tm = { mode: 'rest', work: 30, pause: 15, rounds: 8, lrSec: 45, lrSw: 5, iv: null, sw: { acc: 0, t0: null }, tick: null };
function timerBody() {
  const st = (k, lbl, v, unit, step) => `<div class="field"><label>${lbl}</label><div class="stepper"><button data-act="tmStep" data-k="${k}" data-d="-${step}">−</button><b>${v}<small>${unit}</small></b><button data-act="tmStep" data-k="${k}" data-d="${step}">＋</button></div></div>`;
  let h = `<div class="seg">${[['rest', 'Pause'], ['iv', 'Intervall'], ['lr', 'Seiten'], ['sw', 'Stoppuhr']].map(([k, n]) => `<button data-act="tmMode" data-v="${k}" class="${tm.mode === k ? 'on' : ''}">${n}</button>`).join('')}</div>`;
  if (tm.mode === 'rest') h += `${st('rest', 'Satzpause', S.settings.rest, 's', 15)}
    <div class="chips" style="margin-bottom:14px">${[30, 45, 60, 90, 120, 180].map(s => `<button class="chip${S.settings.rest === s ? ' on' : ''}" data-act="tmRest" data-v="${s}">${s < 60 ? s + ' s' : s / 60 + ' min'}</button>`).join('')}</div>
    <button class="btn primary" data-act="tmRestGo">▶ Pause starten</button>
    <p class="note">Der Countdown läuft unten weiter, auch wenn du dieses Fenster schließt. Die Dauer gilt als Standard für neue Workouts.</p>`;
  else if (tm.mode === 'lr') h += tm.iv ? ivRun() : `<p class="p" style="margin:0 4px 12px">Für alles, was du auf beiden Seiten machst – Dehnungen, Seitstütz, Einbeinstand: erst links, kurzer Wechsel, dann rechts.</p>${st('lrSec', 'Dauer je Seite', tm.lrSec, 's', 5)}${st('lrSw', 'Zeit zum Wechseln', tm.lrSw, 's', 1)}
      <div class="chips" style="margin-bottom:14px">${[20, 30, 45, 60, 90].map(v => `<button class="chip${tm.lrSec === v ? ' on' : ''}" data-act="lrPreset" data-v="${v}">${v} s</button>`).join('')}</div>
      <button class="btn primary" data-act="lrStart">▶ Start · ${fmtMin((tm.lrSec * 2 + tm.lrSw + 5) / 60)}</button>`;
  else if (tm.mode === 'iv') h += tm.iv ? ivRun() : `${st('work', 'Belastung', tm.work, 's', 5)}${st('pause', 'Erholung', tm.pause, 's', 5)}${st('rounds', 'Runden', tm.rounds, '×', 1)}
      <div class="chips" style="margin-bottom:14px">${[['Tabata 20/10 × 8', 20, 10, 8], ['30/30 × 10', 30, 30, 10], ['40/20 × 6', 40, 20, 6], ['Jede Minute × 10', 60, 0, 10]].map(([n, w, p, r]) => `<button class="chip" data-act="ivPreset" data-w="${w}" data-p="${p}" data-r="${r}">${n}</button>`).join('')}</div>
      <button class="btn primary" data-act="ivStart">▶ Start · ${fmtMin(tm.rounds * (tm.work + tm.pause) / 60)}</button>`;
  else h += `<div class="timer-big" id="swT">${fmtSw()}</div><div class="btns" style="margin-top:14px"><button class="btn primary" data-act="swToggle">${tm.sw.t0 ? 'Stopp' : 'Start'}</button><button class="btn plain" data-act="swReset">Zurücksetzen</button></div>`;
  return h;
}
const ivRun = () => `<div class="timer-ph ${tm.iv.ph}" id="ivPh"></div><div class="timer-big" id="ivT">0:00</div><p class="p" style="text-align:center;margin-bottom:14px" id="ivR"></p>
      <div class="btns"><button class="btn plain" data-act="ivPause" id="ivPauseB">Pause</button><button class="btn danger" data-act="ivStop">Stopp</button></div>`;
const swMs = () => tm.sw.acc + (tm.sw.t0 ? Date.now() - tm.sw.t0 : 0);
const fmtSw = () => { const ms = swMs(); return fmtClock(Math.floor(ms / 1000)) + ',' + Math.floor((ms % 1000) / 100); };
function ivPaint(l) {
  const iv = tm.iv; if (!iv || !$('#ivT')) return;
  $('#ivT').textContent = fmtClock(l != null ? l : iv.c ? iv.c.left() : 0);
  const ph = $('#ivPh'); ph.className = 'timer-ph ' + (iv.ph === 'work' ? 'work' : 'rest');
  ph.textContent = iv.ph === 'prep' ? 'Bereit machen' : iv.lr ? (iv.ph === 'work' ? (iv.round === 1 ? 'Linke Seite' : 'Rechte Seite') : 'Seite wechseln') : iv.ph === 'work' ? 'Belastung' : 'Erholung';
  $('#ivR').textContent = iv.lr ? `Seite ${iv.round} von 2` : `Runde ${iv.round} von ${iv.n}`;
}
function ivNext() {
  const iv = tm.iv; if (!iv) return;
  if (iv.ph === 'prep' || iv.ph === 'rest') { if (iv.ph === 'rest') iv.round++; iv.ph = 'work'; iv.c = clock(iv.w, ivPaint, ivNext); }
  else if (iv.round >= iv.n) { tm.iv = null; wake(false); toast(iv.lr ? 'Beide Seiten geschafft 💪' : 'Intervalle geschafft 🔥'); if (topSheet()) sheetBody(timerBody()); return; }
  else if (iv.p > 0) { iv.ph = 'rest'; iv.c = clock(iv.p, ivPaint, ivNext); }
  else { iv.round++; iv.c = clock(iv.w, ivPaint, ivNext); }
}
function timerStopAll() { if (tm.iv) { tm.iv.c.stop(); tm.iv = null; } clearInterval(tm.tick); tm.tick = null; if (!S.active && !rest) wake(false); }
function timerSheet() {
  openSheet({ title: 'Timer', body: timerBody(), onClose: timerStopAll });
  tm.tick = setInterval(() => { const n = $('#swT'); if (n && tm.sw.t0) n.textContent = fmtSw(); }, 100);
}

Object.assign(ACT, {
  tSub(el) { ui.train.sub = el.dataset.v; render(); window.scrollTo(0, 0); },
  tGoal(el) { ui.train.goal = el.dataset.v; if (el.dataset.v === 'all') ui.train.dur = 'all'; keepScroll(render); },
  tDur(el) { ui.train.dur = el.dataset.v; keepScroll(render); },
  tGrp(el) { ui.train.grp = el.dataset.v; keepScroll(render); },
  rules(el) { rulesSheet(el.dataset.v); },
  goCheck() { go('body', { sub: 'check' }); },
  tpl(el) { tplSheet(el.dataset.id); },
  tplDel(el) { confirmSheet('Diese Vorlage löschen?', 'Löschen', () => { S.templates = S.templates.filter(t => t.id !== el.dataset.id); save(); closeAllSheets(); render(); }); },
  tbNew() { tbOpen(null); },
  tbEdit(el) { const t = S.templates.find(x => x.id === el.dataset.id); closeAllSheets(); if (t) (t.mode === 'circuit' ? circOpen({ tpl: t }) : tbOpen(t)); },
  tbCopy(el) { const t = getTemplate(el.dataset.id); closeAllSheets(); if (t) tbOpen(t, true); },
  tbPick() { openPicker({ title: 'Übung hinzufügen', act: 'tbAdd' }); },
  tbAdd(el) { const e = E[el.dataset.id]; if (!tb || !e) return; tb.items.push(tbItem(e.id)); closeSheet(); sheetBody(tbBody()); toast(e.n + ' hinzugefügt'); },
  tbStep(el) {
    const it = tb.items[+el.dataset.i], f = el.dataset.f, d = +el.dataset.d;
    if (f === 's') it.s = Math.max(1, Math.min(8, it.s + d));
    else if (f === 'sec') it.sec = Math.max(5, Math.min(300, it.sec + d * 5));
    else if (f === 'rest') it.rest = Math.max(15, Math.min(300, (it.rest || S.settings.rest) + d * 15));
    else { const ns = (String(it.r).match(/\d+/g) || ['10']).map(Number); if (ns[0] + d >= 1 && ns[ns.length - 1] + d <= 50) it.r = String(it.r).replace(/\d+/g, n => +n + d); }
    sheetBody(tbBody());
  },
  tbSwap(el) {
    const i = +el.dataset.i, old = tb.items[i];
    swapSheet(old.x, id => { const n = tbItem(id); n.s = old.s; n.rest = old.rest || n.rest; tb.items[i] = n; sheetBody(tbBody()); toast('Getauscht: ' + E[id].n); }, { avoid: tb.items.map(y => y.x) });
  },
  tbMv(el) { const i = +el.dataset.i, j = i + +el.dataset.d, a = tb.items; if (j < 0 || j >= a.length) return; const t = a[i]; a[i] = a[j]; a[j] = t; sheetBody(tbBody()); },
  tbRm(el) { tb.items.splice(+el.dataset.i, 1); sheetBody(tbBody()); },
  tbSave() {
    if (!tb.items.length) { toast('Füge mindestens eine Übung hinzu'); return; }
    const t = { id: tb.id || 'c_' + uid(), n: tb.n.trim() || 'Meine Vorlage', e: '📋', items: tb.items };
    const i = S.templates.findIndex(x => x.id === t.id);
    if (i >= 0) S.templates[i] = t; else S.templates.push(t);
    save(); closeAllSheets(); render(); toast('Vorlage gespeichert');
  },
  sesRpe(el) {
    const s = S.sessions.find(x => x.id === el.dataset.id); if (!s) return;
    const v = +el.dataset.v; if (s.rpe === v) delete s.rpe; else s.rpe = v;
    save(); const box = $('#rpeBox'); if (box) box.outerHTML = rpeHTML(s);
  },
  tplSave(el) {
    const s = S.sessions.find(x => x.id === el.dataset.id); if (!s) return;
    askText('Als Vorlage speichern', 'Name der Vorlage', s.n === 'Freies Workout' ? 'Mein Workout' : s.n, name => {
      if (s.circ) { const c = s.circ, cfg = { fmt: c.fmt, work: c.work, rest: c.rest, rounds: c.rounds, roundRest: c.roundRest, min: c.min }; S.templates.push({ id: 'c_' + uid(), n: name, e: CF[c.fmt].e, mode: 'circuit', sub: `${CF[c.fmt].n} · ${circMin(Object.assign({ items: c.items }, cfg))} min`, d: CF[c.fmt].d, min: circMin(Object.assign({ items: c.items }, cfg)), items: c.items.map(it => ({ x: it.x })), cfg }); save(); toast('Vorlage gespeichert'); render(); return; }
      S.templates.push({ id: 'c_' + uid(), n: name, e: '📋', items: s.ex.map(x => { const e = E[x.x], l = x.sets[x.sets.length - 1]; return e.tr === 't' || e.tr === 'wt' ? { x: x.x, s: x.sets.length, sec: l.t || e.hold, rest: 60 } : { x: x.x, s: x.sets.length, r: String(l.r || 10), rest: S.settings.rest }; }) });
      save(); toast('Vorlage gespeichert'); render();
    });
  },
  wStart(el) { const t = getTemplate(el.dataset.id); if (t) startWorkout(t); },
  wFree() { startWorkout(null); },
  wRepeat(el) {
    const s = S.sessions.find(x => x.id === el.dataset.id); if (!s) return;
    if (s.circ) { closeAllSheets(); startCircuit(Object.assign({}, s.circ, { items: s.circ.items }), { name: s.n, tpl: s.tpl || null }); return; }
    startWorkout({ id: s.tpl || null, n: s.n, items: s.ex.filter(x => E[x.x]).map(x => ({ x: x.x, s: x.sets.length, r: String(x.sets[0].r || ''), sec: x.sets[0].t || null })) });
  },
  wOpen() { ui.fullMin = false; closeAllSheets(); renderWorkout(); },
  wMin() { ui.fullMin = true; closeFull(); render(); },
  wPick() { openPicker({ title: 'Übung hinzufügen', act: 'wAddEx' }); },
  pickGrp(el) { if (!pick) return; pick.grp = el.dataset.v; pick.q = ''; const q = $('[data-in="pickQ"]'); if (q) q.value = ''; $$('#pickGrps .chip').forEach(b => b.classList.toggle('on', b === el)); $('#pickList').innerHTML = pickList(); },
  wAddEx(el) {
    const e = E[el.dataset.id]; if (!e || !S.active) return;
    S.active.ex.push({ x: e.id, tg: e.dose, rest: e.t === 'akt' ? 45 : S.settings.rest, sets: newSets(e, { s: parseInt(e.dose, 10) || 3 }) });
    save(true); closeAllSheets(); ui.fullMin = false; renderWorkout(); toast(e.n + ' hinzugefügt');
    const b = $('#full .fbody'); if (b) b.scrollTop = b.scrollHeight;
  },
  wAddSet(el) { const { x } = wCtx(el), l = x.sets[x.sets.length - 1] || {}; x.sets.push({ w: l.w == null ? null : l.w, r: l.r == null ? null : l.r, t: l.t == null ? null : l.t, done: false }); save(true); renderWorkout(); },
  wDelSet(el) { const { x } = wCtx(el); if (x.sets.length > 1) { x.sets.pop(); save(true); renderWorkout(); } },
  stpStep(el) {
    const { x, si, row } = wCtx(el), st = el.closest('.stp'), f = st.dataset.f, s = x.sets[si];
    s[f] = stpNext(f, s[f], +el.dataset.d); save(true); vib(6);
    $('.sv', st).innerHTML = stpFace(f, s[f]);
  },
  stpSlide(el) { const { xi, si } = wCtx(el); stpSheet(xi, si, el.closest('.stp').dataset.f); },
  slStep(el) { if (sl) slSet(stpNext(sl.f, sl.v, +el.dataset.d)); },
  wCheck(el) {
    const { xi, x, si } = wCtx(el), s = x.sets[si], e = E[x.x];
    if (s.done) { s.done = false; save(true); renderWorkout(); return; }
    const timed = e.tr === 't' || e.tr === 'wt';
    if (timed && e.sides && s.t) { sideHold(xi, si); return; }
    if (timed && !holdClock && s.t) {
      el.textContent = s.t;
      holdClock = clock(s.t, l => { const b = $(`#full .wx[data-xi="${xi}"] .set[data-si="${si}"] .ck`); if (b) b.textContent = l; }, () => { holdClock = null; finishSet(xi, si); });
      return;
    }
    if (holdClock) { holdClock.stop(); holdClock = null; }
    finishSet(xi, si);
  },
  wExMenu(el) {
    const { xi, x } = wCtx(el);
    openSheet({
      title: E[x.x].n, body: `<div class="field"><label>Pause zwischen den Sätzen</label><div class="stepper"><button data-act="wRest" data-i="${xi}" data-d="-15">−</button><b id="wRestV">${x.rest}<small>s</small></b><button data-act="wRest" data-i="${xi}" data-d="15">＋</button></div></div>
        <div class="stack"><button class="btn plain" data-act="ex" data-id="${x.x}">ℹ️ Anleitung ansehen</button>
        <button class="btn soft" data-act="wSwap" data-i="${xi}">↔ Übung tauschen</button>
        <button class="btn soft" data-act="wFind" data-i="${xi}">🩹 Schmerz / Blockade bei dieser Übung</button>
        ${xi > 0 ? `<button class="btn plain" data-act="wMove" data-i="${xi}" data-d="-1">↑ Nach oben</button>` : ''}${xi < S.active.ex.length - 1 ? `<button class="btn plain" data-act="wMove" data-i="${xi}" data-d="1">↓ Nach unten</button>` : ''}
        <button class="btn danger" data-act="wDelEx" data-i="${xi}">Übung entfernen</button></div>`
    });
  },
  wFind(el) {
    const xi = +el.dataset.i, x = S.active.ex[xi], e = E[x.x]; closeSheet();
    const si = Math.max(0, x.sets.map(s => s.done).lastIndexOf(true)), s = x.sets[si] || {};
    const ctx = `Workout „${S.active.n}“, Satz ${si + 1} von ${x.sets.length}${s.w != null || s.r != null || s.t != null ? ': ' + setTxt(e, s) : ''}`;
    setTimeout(() => findOpen({ from: x.x, r: e.m[0], k: 'pain', ctx }), 330);
  },
  wSwap(el) {
    const xi = +el.dataset.i, x = S.active.ex[xi]; closeSheet();
    const go = () => swapSheet(x.x, id => {
      const a = S.active; if (!a || !a.ex[xi]) return;
      const old = a.ex[xi], it = tbItem(id); it.s = old.sets.length;
      a.ex[xi] = { x: id, tg: targetTxt(it), rest: old.rest, sets: newSets(E[id], it) };
      if (sideRun) sideStop();
      save(true); renderWorkout(); toast('Getauscht: ' + E[id].n);
    }, { avoid: S.active.ex.map(y => y.x) });
    if (x.sets.some(z => z.done)) confirmSheet('Abgehakte Sätze dieser Übung gehen beim Tausch verloren. Trotzdem tauschen?', 'Tauschen', go); else go();
  },
  wRest(el) { const x = S.active.ex[+el.dataset.i]; x.rest = Math.max(15, Math.min(300, x.rest + +el.dataset.d)); save(true); $('#wRestV').innerHTML = `${x.rest}<small>s</small>`; renderWorkout(); },
  wMove(el) { const i = +el.dataset.i, j = i + +el.dataset.d, a = S.active.ex; const t = a[i]; a[i] = a[j]; a[j] = t; save(true); closeSheet(); renderWorkout(); },
  wDelEx(el) { S.active.ex.splice(+el.dataset.i, 1); save(true); closeSheet(); renderWorkout(); },
  wFinish() {
    const a = S.active; if (!a) return;
    const open = a.ex.reduce((n, x) => n + x.sets.filter(s => !s.done).length, 0);
    if (open && a.ex.some(x => x.sets.some(s => s.done))) confirmSheet(`Noch ${plural(open, 'Satz', 'Sätze')} offen. Workout trotzdem beenden? Nur abgehakte Sätze werden gespeichert.`, 'Beenden', finishWorkout);
    else finishWorkout();
  },
  wDiscard() { confirmSheet('Workout verwerfen? Nichts wird gespeichert.', 'Verwerfen', () => { S.active = null; save(true); sideStop(); restStop(); wake(false); closeFull(); render(); }); },
  actOpen(el) { if (el.dataset.k === 'ride') rideSheet(el.dataset.id); else sessionSheet(el.dataset.id); },
  sesDel(el) { confirmSheet('Diesen Eintrag löschen?', 'Löschen', () => { S.sessions = S.sessions.filter(x => x.id !== el.dataset.id); save(); closeAllSheets(); keepScroll(render); }); },
  sportNew() { sportSheet(); },
  sportPick(el) { sport.n = el.dataset.v; $$('button', el.parentElement).forEach(b => b.classList.toggle('on', b === el)); },
  sportSave() {
    const min = numVal($('#spMin').value); if (!min || min <= 0) { toast('Bitte die Dauer eintragen'); return; }
    const dk = $('#spDate').value || today(), ts = dk === today() ? Date.now() : fromKey(dk).getTime() + 12 * 36e5;
    S.sessions.push({ id: uid(), k: 'sport', n: sport.n, s: ts, min: Math.round(min), note: $('#spNote').value.trim() });
    save(); closeSheet(); render(); toast('Aktivität gespeichert');
  },
  timer() { timerSheet(); },
  tmMode(el) { if (tm.iv) { tm.iv.c.stop(); tm.iv = null; } tm.mode = el.dataset.v; sheetBody(timerBody()); },
  tmStep(el) {
    const k = el.dataset.k, d = +el.dataset.d;
    if (k === 'rest') { S.settings.rest = Math.max(15, Math.min(600, S.settings.rest + d)); save(); }
    else tm[k] = Math.max(k === 'pause' ? 0 : k === 'rounds' || k === 'lrSw' ? 1 : 5, Math.min(k === 'rounds' ? 50 : k === 'lrSw' ? 60 : 600, tm[k] + d));
    sheetBody(timerBody());
  },
  tmRest(el) { S.settings.rest = +el.dataset.v; save(); sheetBody(timerBody()); },
  tmRestGo() { closeSheet(); restStart(S.settings.rest, 'Timer'); },
  ivPreset(el) { tm.work = +el.dataset.w; tm.pause = +el.dataset.p; tm.rounds = +el.dataset.r; sheetBody(timerBody()); },
  ivStart() { tm.iv = { ph: 'prep', round: 1, w: tm.work, p: tm.pause, n: tm.rounds }; wake(true); sheetBody(timerBody()); tm.iv.c = clock(5, ivPaint, ivNext); },
  lrStart() { tm.iv = { ph: 'prep', round: 1, w: tm.lrSec, p: tm.lrSw, n: 2, lr: 1 }; wake(true); sheetBody(timerBody()); tm.iv.c = clock(5, ivPaint, ivNext); },
  lrPreset(el) { tm.lrSec = +el.dataset.v; sheetBody(timerBody()); },
  ivPause() { const iv = tm.iv; if (!iv) return; if (iv.c.paused == null) { iv.c.pause(); $('#ivPauseB').textContent = 'Weiter'; } else { iv.c.resume(); $('#ivPauseB').textContent = 'Pause'; } },
  ivStop() { if (tm.iv) { tm.iv.c.stop(); tm.iv = null; } wake(false); sheetBody(timerBody()); },
  swToggle() { const s = tm.sw; if (s.t0) { s.acc += Date.now() - s.t0; s.t0 = null; } else s.t0 = Date.now(); sheetBody(timerBody()); },
  swReset() { tm.sw = { acc: 0, t0: null }; sheetBody(timerBody()); }
});
IN.slRange = el => slSet(parseFloat(el.value));
