'use strict';
/* ═══════════════════════════════════════════════════════════════════════════
   ZIRKEL & INTERVALLE – Training nach Zeit und Runden statt nach Wiederholungen
   Formate:  Zirkel (Arbeit / Pause je Station, Runden, Rundenpause) · Tabata ·
             EMOM (jede Minute eine Übung) · AMRAP (so viele Runden wie möglich)
   Ablauf:   Einrichten (oder Vorlage) → geführter Player mit Countdown, Signalton,
             Ansage, Seitenwechsel bei einseitigen Übungen → Eintrag im Verlauf
   ═══════════════════════════════════════════════════════════════════════════ */
const CF = {
  circuit: { n: 'Zirkel', e: '🔁', d: 'Station für Station: Arbeitszeit, kurze Pause, nächste Station – nach jeder Runde eine längere Pause.' },
  tabata: { n: 'Tabata', e: '⚡', d: '20 s Vollgas, 10 s Pause – kurz, hart und effektiv.' },
  emom: { n: 'EMOM', e: '⏲', d: 'Every Minute On the Minute: Jede Minute eine Übung. Erst die Wiederholungen, dann Pause bis zur vollen Minute.' },
  amrap: { n: 'AMRAP', e: '🔥', d: 'As Many Rounds As Possible: So viele Runden wie möglich in einer festen Zeit – du zählst mit.' }
};
const CF_DEF = { circuit: { work: 40, rest: 20, rounds: 3, roundRest: 60 }, tabata: { work: 20, rest: 10, rounds: 4, roundRest: 30 }, emom: { min: 12 }, amrap: { min: 12 } };
const CF_LIM = { work: [10, 180, 5], rest: [0, 120, 5], rounds: [1, 10, 1], roundRest: [0, 180, 15], min: [3, 60, 1] };
const circReps = x => { const e = E[x]; if (!e) return ''; if (sgIsTimed(x)) return `${e.hold} s halten`; const r = String(tbItem(x).r); return /je Seite/.test(r) ? r : r + ' Wdh.'; };
const circRepN = x => parseInt(String(tbItem(x).r), 10) || 10;

/* ── Ablauf als Schrittliste ── */
function circSteps(c) {
  const st = [], items = (c.items || []).filter(it => E[it.x]), N = items.length;
  if (!N) return st;
  if (c.fmt === 'emom') {
    const total = Math.max(1, Math.round(c.min));
    for (let m = 0; m < total; m++) { const it = items[m % N]; st.push({ k: 'work', x: it.x, sec: 60, round: Math.floor(m / N) + 1, idx: m % N, minute: m + 1, minutes: total, emom: true }); }
    return st;
  }
  if (c.fmt === 'amrap') { st.push({ k: 'amrap', sec: Math.round(c.min) * 60 }); return st; }
  for (let r = 0; r < c.rounds; r++) {
    items.forEach((it, i) => {
      const e = E[it.x], sec = it.sec || c.work, base = { x: it.x, sec, round: r + 1, idx: i, rounds: c.rounds, n: N };
      if (e.sides) { st.push(Object.assign({ k: 'work', side: 'Links' }, base)); st.push({ k: 'rest', sec: 3, sw: true, x: it.x, round: r + 1 }); st.push(Object.assign({ k: 'work', side: 'Rechts', second: true }, base)); }
      else st.push(Object.assign({ k: 'work' }, base));
      const lastI = i === N - 1, lastR = r === c.rounds - 1;
      if (!(lastI && lastR)) { const rs = lastI ? c.roundRest : c.rest; if (rs > 0) st.push({ k: 'rest', sec: rs, big: lastI, round: r + 1 }); }
    });
  }
  return st;
}
const circSec = c => circSteps(c).reduce((a, s) => a + s.sec, 0) + 10;
const circMin = c => Math.max(1, Math.round(circSec(c) / 60));
const circCfgOf = t => Object.assign({}, t.cfg, { items: (t.items || []).map(it => ({ x: it.x })) });
const circLabel = c => c.fmt === 'emom' ? `EMOM ${c.min} min` : c.fmt === 'amrap' ? `AMRAP ${c.min} min` : `${CF[c.fmt].n} ${c.work}/${c.rest} s · ${plural(c.rounds, "Runde", "Runden")}`;

/* ── Automatische Stationen ── */
const CIRC_LOWER = ['glutes', 'post', 'quads', 'hipstab', 'calves'];
function circPick(n, o) {
  o = o || {};
  const rnd = genRng(o.seed || 0), need = sgNeed(), areas = o.areas && o.areas.length ? o.areas : Object.keys(X.GROUPS);
  const heavy = e => (e.req || []).some(g => g.every(k => ['bb', 'rack', 'machine', 'cable', 'dipbar', 'pullup'].includes(k)));
  const pool = Object.values(E).filter(e => (e.t === 'kraft' || e.t === 'akt') && canDo(e.id) && SG_TW[e.tier] && !heavy(e) && !['neck', 'arms'].includes(e.grp));
  const sc = e => {
    let s = 0; areas.forEach(k => { if (e.tiers[k] && SG_TW[e.tiers[k]]) s += SG_TW[e.tiers[k]] * (e.grp === k ? 1 : 0.6) * (1 + (need[k] || 0) * 0.5); });
    if (!s) return 0; if (o.fav !== 'off' && S.favs[e.id]) s += SG_FAV; if (e.tr !== 'wr') s += 0.8; // Körpergewicht passt besser in Zirkel
    return s * (1 + (o.seed ? rnd() * 0.35 : 0));
  };
  const ranked = pool.map(e => [e, sc(e)]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]), out = [], cnt = {}, prim = new Set();
  ranked.forEach(([e]) => { if (out.length < n && (cnt[e.grp] || 0) < 2 && !prim.has(e.m[0])) { out.push(e); cnt[e.grp] = (cnt[e.grp] || 0) + 1; prim.add(e.m[0]); } });
  ranked.forEach(([e]) => { if (out.length < n && !out.includes(e)) out.push(e); });
  // Reihenfolge: Unterkörper → Oberkörper → Rumpf im Wechsel, damit sich die Muskeln zwischendurch erholen
  const L = out.filter(e => CIRC_LOWER.includes(e.grp)), C = out.filter(e => e.grp === 'core'), U = out.filter(e => !L.includes(e) && !C.includes(e)), res = [];
  while (L.length || U.length || C.length) [L, U, C].forEach(a => { if (a.length) res.push(a.shift()); });
  return res.map(e => e.id);
}
// Komplette Konfiguration für Format und Dauer (Assistent)
function circBuild(o) {
  const fmt = o.fmt, c = Object.assign({ fmt }, CF_DEF[fmt]), min = o.min;
  let n;
  if (fmt === 'circuit') {
    n = min <= 15 ? 5 : min <= 25 ? 6 : 8;
    const round = n * (c.work + c.rest) + c.roundRest; c.rounds = Math.max(2, Math.min(6, Math.round((min * 60 + c.roundRest) / round)));
  } else if (fmt === 'tabata') { n = 4; const round = n * (c.work + c.rest) + c.roundRest; c.rounds = Math.max(2, Math.min(10, Math.round((min * 60 + c.roundRest) / round))); }
  else { n = Math.max(3, Math.min(6, Math.round(min / 3))); c.min = min; }
  c.items = circPick(n, o).map(x => ({ x }));
  return c;
}

/* ── Player ── */
let cp = null;
const cpWork = () => cp.steps.filter(s => s.k === 'work' && !s.second);
function startCircuit(cfg, o) {
  o = o || {};
  const res = resolveItems((cfg.items || []).map(it => ({ x: it.x }))).filter(it => E[it.x] && !it.na).map(it => ({ x: it.x }));
  const c = Object.assign({}, cfg, { items: res }), steps = circSteps(c);
  if (!steps.length) { toast('Keine machbare Übung – prüfe die Ausrüstung'); return; }
  const first = steps.find(s => s.x);
  steps.unshift({ k: 'prep', sec: 10, x: first ? first.x : res[0].x });
  cp = { cfg: c, name: o.name || circLabel(c), tpl: o.tpl || null, steps, i: 0, c: null, t0: Date.now(), done: {}, amr: 0 };
  closeAllSheets(); wake(true); cpStep(0);
}
function cpNextWork(i) { for (let j = i + 1; j < cp.steps.length; j++) if (cp.steps[j].k === 'work') return cp.steps[j]; return null; }
function cpStep(i) {
  if (cp.c) cp.c.stop();
  if (i >= cp.steps.length) { cpFinish(); return; }
  cp.i = Math.max(0, i);
  const st = cp.steps[cp.i], nx = st.k === 'rest' || st.k === 'prep' ? (st.k === 'prep' ? st : cpNextWork(cp.i)) : null;
  if (st.k === 'prep') say(`Gleich geht’s los. ${E[st.x].n}.`);
  else if (st.k === 'work') say(`${E[st.x].n}${st.side ? ', ' + st.side.toLowerCase() + 'e Seite' : ''}. ${st.emom ? 'Minute ' + st.minute : st.sec + ' Sekunden'}.`);
  else if (st.k === 'rest') say(st.sw ? 'Seite wechseln.' : (st.big ? 'Rundenpause. ' : 'Pause. ') + (nx ? 'Als Nächstes: ' + E[nx.x].n : ''));
  else say('Los geht’s. Zähl deine Runden.');
  renderCP();
  cp.c = clock(st.sec, plTick, () => { cpCount(st, st.sec); cpStep(cp.i + 1); }, !!st.sw);
}
function cpCount(st, sec) {
  if (st.k !== 'work' || sec < 1) return;
  (cp.done[st.x] = cp.done[st.x] || []).push({ sec: Math.round(sec), emom: !!st.emom });
}
const cpElapsed = () => cp && cp.c ? Math.max(0, cp.steps[cp.i].sec - cp.c.left()) : 0;
function renderCP() {
  const st = cp.steps[cp.i], c = cp.cfg, amr = st.k === 'amrap', prep = st.k === 'prep', rest = st.k === 'rest';
  const nxt = prep || rest ? cpNextWork(cp.i) : null, shown = amr ? null : (rest || prep ? (nxt || st) : st), e = shown && E[shown.x];
  const phase = prep ? 'Bereit machen' : amr ? 'AMRAP – so viele Runden wie möglich' : rest ? (st.sw ? 'Seite wechseln' : st.big ? 'Rundenpause' : 'Pause') : st.side ? (st.side === 'Links' ? 'Linke Seite' : 'Rechte Seite') : st.emom ? `Minute ${st.minute} von ${st.minutes}` : 'Arbeit';
  const work = cpWork(), key = s => s.round + ':' + s.idx, cur = st.k === 'work' ? work.findIndex(w => key(w) === key(st)) : nxt ? work.findIndex(w => key(w) === key(nxt)) : work.length;
  const info = amr ? `Runden: ${cp.amr}` : c.fmt === 'emom' ? `Minute ${shown && shown.minute || st.minute || 1}/${c.min}` : shown && shown.round ? `Runde ${shown.round}/${c.rounds} · Station ${shown.idx + 1}/${shown.n}` : c.fmt === 'amrap' ? 'AMRAP' : '';
  const head = `<div class="fhead"><button class="lnk" data-act="cpClose">✕ Beenden</button><div class="ft"><b>${esc(cp.name)}</b><small>${esc(info)}</small></div><button class="lnk r" data-act="plSound">${sndLbl()}</button></div>`;
  const ringHTML = ring(118, 9, 1, rest || prep ? 'var(--run)' : 'var(--acc)', `<div><b id="plT"></b><small>${prep ? 'gleich' : 'Sek.'}</small></div>`);
  const ctl = `<div class="pctl"><button data-act="cpPrev" aria-label="Zurück">⏮</button><button class="main" data-act="cpPause" id="plPauseB" aria-label="Pause">⏸</button>${amr ? '' : '<button data-act="cpAdd" aria-label="15 Sekunden länger">+15</button>'}<button data-act="cpNext" aria-label="Weiter">⏭</button></div>`;
  if (amr) {
    openFull(`${head}<div class="fbody"><div class="player">
      <div class="ps">${esc(phase)}</div>
      <div class="plrow">${ringHTML}<div class="plinfo"><b>${c.items.length} Übungen pro Runde</b><span>Eine Runde = alle Übungen einmal. Tippe auf „＋ Runde“, wenn du eine geschafft hast.</span></div></div>
      <div class="amrc"><button data-act="cpRound" data-d="-1" aria-label="eine Runde weniger">−</button><div><b id="amrN">${cp.amr}</b><small>Runden</small></div><button data-act="cpRound" data-d="1" aria-label="eine Runde mehr">＋</button></div>
      <button class="btn primary" data-act="cpRound" data-d="1" style="width:100%">＋ Runde geschafft</button>
      <div class="card list" style="width:100%;text-align:left">${c.items.map((it, i) => `<button class="li" data-act="ex" data-id="${it.x}"><span class="thw">${Moves.has(it.x) ? `<span class="th" data-mvs="${it.x}"></span>` : ''}</span><span class="bd"><b>${i + 1}. ${esc(E[it.x].n)}</b><small>${esc(E[it.x].m.slice(0, 2).map(nm).join(' · '))}</small></span><span class="rt">${esc(circReps(it.x))}</span></button>`).join('')}</div>
      ${ctl}</div></div><div id="fdock" class="dock"></div>`);
    return;
  }
  const nx2 = st.k === 'work' ? cpNextWork(cp.i) : null;
  openFull(`${head}<div class="fbody"><div class="player${prep || rest ? ' prep' : ''}">
    <div class="pprog">${work.map((w, n) => `<i class="${n < cur || (n === cur && st.k === 'work') ? 'on' : ''}"></i>`).join('')}</div>
    <div class="ps">${esc(phase)}</div>
    <div class="pn">${e ? esc(e.n) : ''}${shown && shown.side ? ` <span class="muted" style="font-size:17px">· ${shown.side.toLowerCase()}</span>` : ''}</div>
    ${rest ? `<p class="small muted" style="margin:-6px 0 4px">${nxt ? 'Als Nächstes' : 'Fast geschafft'}</p>` : ''}
    ${e && Moves.has(shown.x) ? `<div class="card mvbox big" data-mv="${shown.x}"></div>` : ''}
    ${e ? `<div class="pltools2"><button class="chip" data-act="cpFind" data-id="${shown.x}">🩹 Beschwerde melden</button><button class="chip favchip${S.favs[shown.x] ? ' on' : ''}" data-act="favT" data-id="${shown.x}"><span class="fv-i">${S.favs[shown.x] ? '★' : '☆'}</span> Favorit</button></div>` : ''}
    <div class="plrow">${ringHTML}<div class="plinfo"><b>${e ? esc(e.m.slice(0, 2).map(nm).join(' · ')) : ''}</b><span>${st.emom && e ? esc('Ziel: ' + circReps(st.x) + ' – dann Pause bis zur vollen Minute') : e ? esc(e.err || '') : ''}</span></div></div>
    ${ctl}
    <p class="small muted" style="min-height:18px">${st.k === 'work' ? (nx2 ? 'Danach: ' + esc(E[nx2.x].n) + (nx2.side ? ' · ' + nx2.side.toLowerCase() : '') : 'Letzte Übung 🎉') : ''}</p>
    ${e ? `<details class="card pad" style="width:100%;text-align:left"><summary class="lnk">So geht’s – Schritt für Schritt ▾</summary><ol class="ol" style="margin-top:8px">${e.how.map(h => `<li>${esc(h)}</li>`).join('')}</ol></details>` : ''}
  </div></div><div id="fdock" class="dock"></div>`);
}
function cpFinish(partial) {
  const p = cp; if (!p) return;
  if (p.c) { if (p.cfg.fmt === 'amrap') p.elapsed = cpElapsed(); p.c.stop(); }
  cp = null; wake(false); closeFull(); if (canSpeak()) speechSynthesis.cancel();
  const c = p.cfg, ex = [];
  let work = 0;
  if (c.fmt === 'amrap') {
    const secs = p.steps[p.steps.length - 1].sec; work = Math.round(p.elapsed != null ? p.elapsed : secs);
    if (p.amr > 0) c.items.forEach(it => { const t = sgIsTimed(it.x) ? { t: E[it.x].hold } : { r: circRepN(it.x) }; ex.push({ x: it.x, sets: Array.from({ length: p.amr }, () => Object.assign({}, t)) }); });
  } else Object.entries(p.done).forEach(([x, arr]) => { work += arr.reduce((a, d) => a + d.sec, 0); ex.push({ x, sets: arr.map(d => d.emom ? (sgIsTimed(x) ? { t: E[x].hold } : { r: circRepN(x) }) : { t: d.sec }) }); });
  if ((c.fmt !== 'amrap' && work < 30) || !ex.length) { render(); toast(c.fmt === 'amrap' ? 'Keine Runde gezählt – nichts gespeichert' : 'Zu kurz – nichts gespeichert'); return; }
  const ses = { id: uid(), k: 'kraft', s: p.t0, e: Date.now(), n: p.name, ex, circ: { fmt: c.fmt, work: c.work, rest: c.rest, rounds: c.rounds, roundRest: c.roundRest, min: c.min, items: c.items.map(it => ({ x: it.x })), amr: p.amr, sec: work } };
  if (p.tpl) ses.tpl = p.tpl;
  S.sessions.push(ses); save(); render();
  if (!partial) say('Geschafft.');
  openSheet({
    title: 'Geschafft! 🔥', body: `<div class="stats k3" style="margin-bottom:12px"><div class="card stat"><small>Dauer</small><b>${fmtMin((ses.e - ses.s) / 6e4)}</b></div><div class="card stat"><small>${c.fmt === 'amrap' ? 'Runden' : 'Arbeitszeit'}</small><b>${c.fmt === 'amrap' ? p.amr : fmtMin(work / 60)}</b></div><div class="card stat"><small>Übungen</small><b>${ex.length}</b></div></div>
      ${rpeHTML(ses)}
      <div class="card list" style="margin-bottom:14px">${ex.map(x => exRow(x.x, { tier: false, sub: x.sets.length + ' × ' + (c.fmt === 'amrap' || c.fmt === 'emom' ? circReps(x.x) : (x.sets[0].t || 0) + ' s'), rt: '' })).join('')}</div>
      <div class="stack">${!p.tpl ? `<button class="btn soft" data-act="tplSave" data-id="${ses.id}">📋 Als Vorlage speichern</button>` : ''}<button class="btn primary" data-act="closeSheet">Fertig</button></div>`
  });
}

/* ── Einrichten ── */
let cc = null;
function circOpen(o) {
  o = o || {};
  const c = o.cfg || (o.tpl ? circCfgOf(o.tpl) : null), fmt = c ? c.fmt : o.fmt || 'circuit';
  cc = Object.assign({ fmt }, CF_DEF[fmt], c || {}, { items: (c ? c.items : o.items || []).map(it => ({ x: it.x })), name: o.tpl && !o.copy ? o.tpl.n : o.name || '', tpl: o.tpl && !o.copy ? o.tpl.id : null, areas: (ui.cgen && ui.cgen.areas) || ['quads', 'glutes', 'back', 'core', 'chest', 'shoulder'], seed: 0 });
  if (!cc.items.length) circFill();
  cc.sh = openSheet({ title: 'Zirkel & Intervalle', left: 'Abbrechen', body: ccBody(), onClose() { ui.cgen = { areas: cc.areas.slice() }; cc = null; } });
}
function circFill() { const n = cc.fmt === 'tabata' ? 4 : cc.fmt === 'circuit' ? 6 : 5; cc.items = circPick(n, { areas: cc.areas, seed: cc.seed }).map(x => ({ x })); }
const ccCfg = () => ({ fmt: cc.fmt, work: cc.work, rest: cc.rest, rounds: cc.rounds, roundRest: cc.roundRest, min: cc.min, items: cc.items });
function ccRender() { if (!cc || !cc.sh) return; const b = $('.sheet-body', cc.sh), y = b.scrollTop; b.innerHTML = ccBody(); b.scrollTop = y; }
const ccDefName = () => circLabel(ccCfg());
function ccBody() {
  const c = cc, st = (k, lbl, v, unit) => `<div class="field"><label>${lbl}</label><div class="stepper"><button data-act="ccStep" data-k="${k}" data-d="-1" aria-label="weniger">−</button><b>${v}<small>${unit}</small></b><button data-act="ccStep" data-k="${k}" data-d="1" aria-label="mehr">＋</button></div></div>`;
  const timed = c.fmt === 'circuit' || c.fmt === 'tabata', mins = circMin(ccCfg()), n = c.items.length;
  return `<div class="chips" style="margin-bottom:6px">${Object.entries(CF).map(([k, v]) => `<button class="chip${c.fmt === k ? ' on' : ''}" data-act="ccFmt" data-v="${k}">${v.e} ${v.n}</button>`).join('')}</div>
    <p class="small muted" style="margin:0 4px 12px">${esc(CF[c.fmt].d)}</p>
    <div class="card pad gsum" style="margin-bottom:12px"><div class="row"><div><b style="font-size:17px">ca. ${mins} min</b><br><span class="small muted">${timed ? `${plural(n, 'Station', 'Stationen')} × ${plural(c.rounds, 'Runde', 'Runden')}` : c.fmt === 'emom' ? `${c.min} Minuten · ${plural(n, 'Übung', 'Übungen')} im Wechsel` : `${c.min} Minuten · ${plural(n, 'Übung', 'Übungen')} pro Runde`}</span></div></div></div>
    ${timed ? `${st('work', 'Arbeitszeit je Station', c.work, 's')}${st('rest', 'Pause zwischen den Stationen', c.rest, 's')}${st('rounds', 'Runden', c.rounds, '×')}${st('roundRest', 'Pause zwischen den Runden', c.roundRest, 's')}` : st('min', 'Dauer', c.min, 'min')}
    <div class="section-t">${c.fmt === 'amrap' ? 'Übungen pro Runde' : c.fmt === 'emom' ? 'Übungen (Minute für Minute im Wechsel)' : 'Stationen'}<span class="muted">${n}</span></div>
    ${n ? c.items.map((it, i) => { const e = E[it.x]; return `<div class="gitem"><div class="gtop"><span class="gnum">${i + 1}</span><button class="gth" data-act="ex" data-id="${it.x}" aria-label="Übung ansehen"><span class="thw"><span class="th" data-mvs="${it.x}"></span></span></button><button class="gname" data-act="ex" data-id="${it.x}"><b>${esc(e.n)}${badMark(it.x)}</b><small>${esc(c.fmt === 'emom' || c.fmt === 'amrap' ? circReps(it.x) : (e.sides ? 'je Seite ' + c.work + ' s' : c.work + ' s'))}${e.sides && timed ? ' · links, dann rechts' : ''}</small></button>${favStar(it.x)}</div>
      <div class="gbar"><button class="gbtn" data-act="ccSwap" data-i="${i}" aria-label="Übung tauschen">↔<span class="gl"> Tauschen</span></button><button class="gico" data-act="ccMv" data-i="${i}" data-d="-1" aria-label="nach oben"${i ? '' : ' disabled'}>↑</button><button class="gico" data-act="ccMv" data-i="${i}" data-d="1" aria-label="nach unten"${i < n - 1 ? '' : ' disabled'}>↓</button><button class="gico" data-act="ccRm" data-i="${i}" aria-label="entfernen">✕</button></div></div>`; }).join('') : '<div class="card empty">Noch keine Übung.</div>'}
    <div class="stack" style="margin-top:8px"><button class="btn soft" data-act="ccAdd">＋ Übung hinzufügen</button></div>
    <details class="card pad" style="margin-top:12px"><summary class="lnk">✨ Stationen automatisch vorschlagen ▾</summary>
      <p class="small muted" style="margin:8px 0">Welche Bereiche sollen dran sein? Die App wählt nach Rangliste, Favoriten und Ausrüstung und wechselt Unterkörper, Oberkörper und Rumpf ab.</p>
      <div class="chips" style="margin-bottom:10px">${Object.entries(X.GROUPS).map(([k, v]) => `<button class="chip${c.areas.includes(k) ? ' on' : ''}" data-act="ccArea" data-v="${k}">${v.e} ${esc(sgShort(k))}</button>`).join('')}</div>
      <div class="row" style="gap:10px"><button class="btn soft sm" data-act="ccAuto" style="flex:1">✨ Vorschlagen</button>${gearChip()}</div></details>
    <div class="field" style="margin-top:14px"><label>Name</label><input type="text" data-in="ccName" value="${esc(c.name)}" placeholder="${esc(ccDefName())}"></div>
    <div class="stack"><button class="btn primary" data-act="ccGo"${n ? '' : ' disabled'}>▶ Starten</button><button class="btn soft" data-act="ccSave" data-v="0"${n ? '' : ' disabled'}>${c.tpl ? 'Vorlage aktualisieren' : 'Als Vorlage speichern'}</button></div>`;
}
IN.ccName = el => { if (cc) cc.name = el.value; };
function ccTemplate() {
  const c = ccCfg(), t = { id: cc.tpl || 'c_' + uid(), n: (cc.name || '').trim() || ccDefName(), e: CF[c.fmt].e, mode: 'circuit', sub: `${CF[c.fmt].n} · ${circMin(c)} min`, d: CF[c.fmt].d, min: circMin(c), items: c.items.map(it => ({ x: it.x })), cfg: { fmt: c.fmt, work: c.work, rest: c.rest, rounds: c.rounds, roundRest: c.roundRest, min: c.min } };
  return t;
}

/* ── Vorlagen-Blatt (Zirkel) ── */
function circTplSheet(t) {
  const c = circCfgOf(t), custom = S.templates.some(x => x.id === t.id), items = resolveItems(t.items.map(it => ({ x: it.x }))), sw = items.filter(it => it.orig || it.na).length;
  openSheet({
    title: t.n, body: `<p class="p" style="margin:0 4px 12px">${esc(t.d || CF[c.fmt].d)}</p>
      <div class="tags" style="margin:0 0 10px"><span class="tag acc">${CF[c.fmt].e} ${CF[c.fmt].n}</span><span class="tag">⏱ ca. ${circMin(c)} min</span>${c.fmt === 'circuit' || c.fmt === 'tabata' ? `<span class="tag">${c.work} s Arbeit · ${c.rest} s Pause</span><span class="tag">${plural(c.rounds, 'Runde', 'Runden')}</span>` : `<span class="tag">${c.min} min</span>`}</div>
      ${gearOn() ? `<div class="row" style="margin:0 2px 8px">${gearChip()}${sw ? `<span class="small muted">${plural(sw, 'Übung angepasst', 'Übungen angepasst')}</span>` : '<span class="small muted">alles machbar ✓</span>'}</div>` : ''}
      <div class="card list">${items.map(it => exRow(it.x, { rt: circReps(it.x), wrap: !!(it.orig || it.na), sub: it.orig || it.na ? swapNote(it.orig || it.x, it) : E[it.x].m.slice(0, 3).map(nm).join(', ') })).join('')}</div>
      <div class="stack" style="margin-top:14px"><button class="btn primary" data-act="ccStartTpl" data-id="${esc(t.id)}">▶ Starten</button>
      ${custom ? `<button class="btn plain" data-act="ccEditTpl" data-id="${esc(t.id)}">✏️ Bearbeiten</button><button class="btn danger" data-act="tplDel" data-id="${esc(t.id)}">Vorlage löschen</button>` : `<button class="btn plain" data-act="ccCopyTpl" data-id="${esc(t.id)}">✏️ Kopieren und anpassen</button>`}</div>
      <p class="note">Vorher kurz aufwärmen: 5 Minuten Mobility („Aufwärmen vor dem Krafttraining“) reichen.</p>`
  });
}

Object.assign(ACT, {
  circOpen(el) { circOpen({ fmt: el && el.dataset && el.dataset.v || 'circuit' }); },
  ccFmt(el) { const f = el.dataset.v; if (f === cc.fmt) return; const n = cc.items; Object.assign(cc, CF_DEF[f], { fmt: f }); if (f === 'tabata' && n.length > 6) cc.items = n.slice(0, 6); ccRender(); },
  ccStep(el) { const k = el.dataset.k, l = CF_LIM[k]; cc[k] = Math.max(l[0], Math.min(l[1], cc[k] + +el.dataset.d * l[2])); ccRender(); },
  ccArea(el) { const k = el.dataset.v, i = cc.areas.indexOf(k); if (i >= 0) cc.areas.splice(i, 1); else cc.areas.push(k); ccRender(); const d = $('details', cc.sh); if (d) d.open = true; },
  ccAuto() { cc.seed++; circFill(); ccRender(); toast('Stationen vorgeschlagen'); },
  ccMv(el) { const i = +el.dataset.i, j = i + +el.dataset.d; if (j < 0 || j >= cc.items.length) return; const t = cc.items[i]; cc.items[i] = cc.items[j]; cc.items[j] = t; ccRender(); },
  ccRm(el) { cc.items.splice(+el.dataset.i, 1); ccRender(); },
  ccSwap(el) { const i = +el.dataset.i, old = cc.items[i]; swapSheet(old.x, id => { cc.items[i] = { x: id }; ccRender(); toast('Getauscht: ' + E[id].n); }, { avoid: cc.items.map(y => y.x) }); },
  ccAdd() { openPicker({ title: 'Übung hinzufügen', act: 'ccAddPick' }); },
  ccAddPick(el) { const id = el.dataset.id; if (!E[id]) return; cc.items.push({ x: id }); closeSheet(); ccRender(); toast(E[id].n + ' hinzugefügt'); },
  ccGo() { if (!cc.items.length) return; const cfg = ccCfg(), name = (cc.name || '').trim() || ccDefName(), tpl = cc.tpl; startCircuit(cfg, { name, tpl }); },
  ccSave() {
    if (!cc.items.length) return;
    const t = ccTemplate(), i = S.templates.findIndex(x => x.id === t.id);
    if (i >= 0) S.templates[i] = t; else S.templates.push(t);
    save(); closeAllSheets(); ui.train.sub = 'start'; go('train'); toast('Vorlage gespeichert');
  },
  ccStartTpl(el) { const t = getTemplate(el.dataset.id); if (t) startCircuit(circCfgOf(t), { name: t.n, tpl: t.id }); },
  ccEditTpl(el) { const t = S.templates.find(x => x.id === el.dataset.id); closeAllSheets(); if (t) circOpen({ tpl: t }); },
  ccCopyTpl(el) { const t = getTemplate(el.dataset.id); closeAllSheets(); if (t) circOpen({ tpl: t, copy: true, name: t.n + ' (angepasst)' }); },
  ccFromTpl(el) { const t = getTemplate(el.dataset.id); if (!t) return; const items = resolveItems(t.items).filter(it => E[it.x] && !it.na).map(it => ({ x: it.x })); closeAllSheets(); circOpen({ fmt: 'circuit', items, name: t.n + ' (Zirkel)' }); },
  cpPause() { if (!cp || !cp.c) return; const b = $('#plPauseB'); if (cp.c.paused == null) { cp.c.pause(); if (b) b.textContent = '▶'; } else { cp.c.resume(); if (b) b.textContent = '⏸'; } },
  cpAdd() { if (cp && cp.c) cp.c.add(15); },
  cpNext() { if (!cp) return; const st = cp.steps[cp.i]; if (st.k === 'amrap') { ACT.cpClose(); return; } cpCount(st, cpElapsed()); cpStep(cp.i + 1); },
  cpPrev() { if (!cp) return; const st = cp.steps[cp.i]; cpStep(cpElapsed() > 3 || cp.i === 0 ? cp.i : cp.i - 1); },
  cpRound(el) { if (!cp) return; cp.amr = Math.max(0, cp.amr + +el.dataset.d); const n = $('#amrN'); if (n) n.textContent = cp.amr; vib(10); },
  cpClose() {
    if (!cp) return; if (cp.c) cp.c.pause();
    confirmSheet('Beenden? Was du bisher geschafft hast, wird gespeichert.', 'Beenden', () => cpFinish(true));
    const sh = topSheet(); if (sh) { const x = sheetStack[sheetStack.length - 1]; const old = x.onClose; x.onClose = () => { if (old) old(); if (cp && cp.c && cp.c.paused != null) { cp.c.resume(); const b = $('#plPauseB'); if (b) b.textContent = '⏸'; } }; }
  },
  cpFind(el) { const x = el.dataset.id; if (cp && cp.c && cp.c.paused == null) { cp.c.pause(); const b = $('#plPauseB'); if (b) b.textContent = '▶'; } findOpen({ r: E[x].m[0], from: x, k: 'pain', ctx: cp ? cp.name : '' }); }
});
