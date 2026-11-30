'use strict';
/* ═══ MOBILITY: Routinen · geführter Player · Tier-Listen · eigene Routinen ═══ */

const getRoutine = id => id === 'r_plan' ? planRoutine() : X.ROUTINES.find(r => r.id === id) || S.routines.find(r => r.id === id) || null;
const rtSec = r => r.items.reduce((a, [x, sec]) => a + (E[x] ? (E[x].sides ? sec * 2 + S.settings.prep + Math.min(3, S.settings.prep) : sec + S.settings.prep) : 0), 0);
const rtMin = r => Math.max(1, Math.round(rtSec(r) / 60));
const holdTxt = (x, sec) => `${sec} s${E[x] && E[x].sides ? ' je Seite' : ''}`;

VIEWS.mob = {
  title: 'Mobility',
  sub() { const w = weekStart().getTime(), st = periodStats(w, w + 7 * DAY); return `${st.mob}/${S.settings.goalM} Einheiten diese Woche · ${fmtMin(st.mobMin)}`; },
  actions: () => '<button class="hbtn" data-act="timer" aria-label="Timer">⏱</button>',
  render() {
    const m = ui.mob;
    return modeSw('mob') + `<div class="seg">${[['routines', 'Routinen'], ['lib', 'Übungen'], ['finds', 'Befunde' + (fOpen().length ? ' · ' + fOpen().length : '')], ['log', 'Verlauf']].map(([k, n]) => `<button data-act="mSub" data-v="${k}" class="${m.sub === k ? 'on' : ''}">${n}</button>`).join('')}</div>` + (m.sub === 'routines' ? mRoutines() : m.sub === 'log' ? mLog() : m.sub === 'finds' ? mFinds() : libWrap('mob', mLib));
  }
};

const RT_CATS = [['day', 'Kurz & Alltag'], ['sport', 'Training & Rad'], ['body', 'Körperbereiche'], ['relax', 'Entspannung & Schlaf']];
const RT_DUR = [['all', 'Alle'], ['s', 'bis 5 min'], ['m', '5–10 min'], ['l', 'über 10 min']];
const durOk = (r, k) => { const m = rtMin(r); return !k || k === 'all' || (k === 's' ? m <= 5 : k === 'm' ? m > 5 && m <= 10 : m > 10); };
function mRoutines() {
  const plan = planRoutine(), dur = ui.mob.dur || 'all';
  const row = r => `<button class="li" data-act="rt" data-id="${esc(r.id)}"><span class="ic">${r.e || '🧘'}</span><span class="bd"><b>${esc(r.n)}</b><small class="clip">${esc(r.d || plural(r.items.length, 'Übung', 'Übungen'))}</small></span><span class="rt">${rtMin(r)} min</span></button>`;
  const rode = S.rides.some(r => dkey(new Date(r.s)) === today());
  const sect = (title, list) => list.length ? `<div class="section-t">${title}<span class="muted">${list.length}</span></div><div class="card list">${list.map(row).join('')}</div>` : '';
  const cats = RT_CATS.map(([k, n]) => sect(n, X.ROUTINES.filter(r => r.cat === k && durOk(r, dur)))).join('');
  const mine = S.routines.filter(r => durOk(r, dur));
  return `
    ${plan ? `<div class="section-t" style="margin-top:6px">Für dich</div><div class="card list">${row(plan)}</div>` : `<div class="card pad" style="margin-bottom:4px"><div class="row"><span style="font-size:28px">🎯</span><span style="flex:1"><b>Persönliche Routine</b><br><span class="small muted">Nach dem Körper-Check stellt die App dir die passenden Übungen zusammen.</span></span></div><button class="btn soft sm" data-act="goCheck" style="margin-top:10px;width:100%">Zum Check</button></div>`}
    <button class="gencta" data-act="genOpen"><span class="gx">✨</span><span class="bd"><b>Routine zusammenstellen</b><small>Länge und Bereiche wählen – die App stellt sie nach Rangliste und Favoriten zusammen.</small></span><span class="go">›</span></button>
    <div class="chiprow" style="margin-top:14px">${RT_DUR.map(([k, n]) => `<button class="chip${dur === k ? ' on' : ''}" data-act="mDur" data-v="${k}">${n}</button>`).join('')}</div>
    ${rode && durOk(getRoutine('r_bike'), dur) ? `<div class="section-t" style="margin-top:6px">Heute gefahren</div><div class="card list">${row(getRoutine('r_bike'))}</div>` : ''}
    ${cats || (mine.length ? '' : '<div class="card empty"><div class="big">⏱</div>Keine Routine in dieser Länge.<button class="btn soft sm" data-act="mDur" data-v="all" style="margin:12px auto 0">Alle zeigen</button></div>')}
    <div class="section-t">Eigene Routinen<button data-act="rbNew">＋ Von Hand</button></div>
    ${mine.length ? `<div class="card list">${mine.map(row).join('')}</div>` : S.routines.length ? '<div class="card empty">Keine eigene Routine in dieser Länge.</div>' : '<div class="card empty">Stell dir deine eigene Routine zusammen – automatisch mit dem Assistenten oder von Hand aus allen Dehnübungen.<button class="btn soft sm" data-act="genOpen" style="margin:12px auto 0">✨ Routine zusammenstellen</button></div>'}`;
}
function rtSheet(id) {
  const r = getRoutine(id); if (!r) { toast('Mach zuerst den Körper-Check'); return; }
  const custom = S.routines.some(x => x.id === id), items = resolveItems(r.items), sw = items.filter(it => it.orig || it.na).length;
  openSheet({
    title: r.n, body: `<p class="p" style="margin:0 4px 12px">${esc(r.d || 'Eigene Routine')} <b style="color:var(--t1)">· ca. ${rtMin(r)} min</b></p>
      <button class="btn primary" data-act="rtStart" data-id="${esc(id)}" style="margin-bottom:12px">▶ Routine starten</button>
      ${gearOn() ? `<div class="row" style="margin:0 2px 8px">${gearChip()}${sw ? `<span class="small muted">${plural(sw, 'Übung angepasst', 'Übungen angepasst')}</span>` : '<span class="small muted">alles machbar ✓</span>'}</div>` : ''}
      <div class="card list">${items.filter(it => E[it[0]]).map(it => exRow(it[0], { rt: holdTxt(it[0], it[1]), wrap: !!(it.orig || it.na), sub: it.orig || it.na ? swapNote(it.orig || it[0], it) : r.why && r.why[it[0]] ? r.why[it[0]] : E[it[0]].m.slice(0, 3).map(nm).join(', ') })).join('')}</div>
      <div class="stack" style="margin-top:14px">${custom ? `<button class="btn plain" data-act="rbEdit" data-id="${esc(id)}">✏️ Bearbeiten</button><button class="btn danger" data-act="rbDel" data-id="${esc(id)}">Routine löschen</button>` : `<button class="btn plain" data-act="rbCopy" data-id="${esc(id)}">✏️ Kopieren und anpassen (Übungen tauschen)</button>`}</div>
      <p class="note">Der Player führt dich Übung für Übung mit Countdown und Signalton durch die Routine.</p>`
  });
}

/* ── Dehnübungen (Tier-Listen nach Zielbereich) ── */
function mLib() {
  const m = ui.mob, f = profile(), tight = Object.keys(f).filter(id => f[id].tight);
  const chips = [['you', { n: '🎯 Für dich' }], ['fav', { n: '★ Favoriten' }]].concat(Object.entries(X.MGROUPS));
  let list;
  if (m.grp === 'you') {
    const ord = 'SABCD', xs = Object.values(E).filter(e => e.t === 'mob' && 'SAB'.includes(e.tier) && e.m.some(x => tight.includes(x)) && canDo(e.id)).sort((a, b) => ord.indexOf(a.tier) - ord.indexOf(b.tier));
    list = xs.length ? `<p class="small muted" style="margin:0 4px 8px">Dehnübungen für das, was in deinen Tests eingeschränkt war: ${esc(tight.map(nm).join(', '))}.</p><div class="card list">${xs.slice(0, 14).map(e => exRow(e.id, { sub: e.m.filter(x => tight.includes(x)).map(nm).join(', ') })).join('')}</div>`
      : '<div class="card empty"><div class="big">🎯</div><b>Noch keine Daten</b>Mach die Selbsttests im Körper-Check – dann siehst du hier, was du dehnen solltest.<button class="btn soft sm" data-act="goCheck" style="margin:12px auto 0">Zum Check</button></div>';
  } else if (m.grp === 'fav') {
    const xs = Object.keys(S.favs).filter(id => E[id] && E[id].t === 'mob');
    list = xs.length ? `<div class="card list">${xs.map(id => exRow(id)).join('')}</div>` : '<div class="card empty"><div class="big">☆</div>Noch keine Favoriten. Öffne eine Übung und tippe auf „Als Favorit merken“.</div>';
  } else list = tierList(m.grp, e => e.t === 'mob');
  return `<div class="chiprow">${chips.map(([k, g]) => `<button class="chip${m.grp === k ? ' on' : ''}" data-act="mGrp" data-v="${k}">${g.e ? g.e + ' ' : ''}${esc(g.n)}</button>`).join('')}</div>
    <div class="row" style="margin:0 4px 4px">${gearChip()}<button class="lnk" data-act="rules" data-v="mob">Wie lese ich das?</button></div>${list}`;
}

/* ── Verlauf: Umfang und welche Bereiche gedehnt wurden ── */
// Sekunden je Übung einer Mobility-Einheit (ältere Einträge: aus der Routine geschätzt)
function mobSecs(s) {
  if (s.xs) return s.xs;
  const r = s.rt ? getRoutine(s.rt) : null, o = {}; if (!r) return o;
  const tot = r.items.reduce((a, [x, sec]) => a + (E[x] ? sec * (E[x].sides ? 2 : 1) : 0), 0) || 1, f = Math.min(1, (s.sec || 0) / tot);
  r.items.forEach(([x, sec]) => { if (E[x]) o[x] = (o[x] || 0) + sec * (E[x].sides ? 2 : 1) * f; });
  return o;
}
function mobCover(a, b) {
  const g = {}, m = {}; let sec = 0, n = 0;
  S.sessions.forEach(s => {
    if (s.k !== 'mob' || s.s < a || s.s >= b) return; n++; sec += s.sec || 0;
    Object.entries(mobSecs(s)).forEach(([x, v]) => { const e = E[x]; if (!e) return;
      Object.keys(e.tiers).forEach((k, i) => { if (X.MGROUPS[k]) g[k] = (g[k] || 0) + v * (i === 0 ? 1 : 0.5); });
      e.m.forEach((id, i) => { m[id] = (m[id] || 0) + v * (i === 0 ? 1 : 0.5); }); });
  });
  return { g, m, sec, n };
}
const MOB_GOAL = 300; // ≈ 5 min je Bereich und Woche gelten als wirksame Dosis für mehr Beweglichkeit
function mLog() {
  const w = weekStart().getTime(), now = Date.now(), st = periodStats(w, w + 7 * DAY), cv = mobCover(now - 7 * DAY, now + DAY), list = acts().filter(a => a.k === 'mob');
  if (!list.length) return '<div class="card empty"><div class="big">🧘</div><b>Noch keine Mobility-Einheit</b>Starte eine Routine – hier siehst du dann, wie viel du dehnst und welche Bereiche zu kurz kommen.<button class="btn soft sm" data-act="mSub" data-v="routines" style="margin:12px auto 0">Zu den Routinen</button></div>';
  const wk = []; for (let i = 7; i >= 0; i--) { const a = w - i * 7 * DAY; wk.push({ v: Math.round(periodStats(a, a + 7 * DAY).mobMin), l: i === 0 ? 'jetzt' : i % 2 ? '' : '−' + i + ' W', now: i === 0 }); }
  const avg = wk.slice(0, 7).reduce((a, x) => a + x.v, 0) / 7;
  const f = profile(), tight = Object.keys(f).filter(id => f[id].tight), open = tight.filter(id => !(cv.m[id] >= 60));
  const rows = Object.keys(X.MGROUPS).sort((x, y) => (cv.g[y] || 0) - (cv.g[x] || 0)).map(k => { const v = cv.g[k] || 0, tg = v >= MOB_GOAL ? ['grn', 'gut'] : v > 0 ? ['amb', 'wenig'] : ['', '–'];
    return `<div class="bl" style="grid-template-columns:minmax(0,1fr) 44px 48px 52px"><span style="white-space:normal;line-height:1.25">${X.MGROUPS[k].e} ${esc(X.MGROUPS[k].n)}</span><span class="meter"><i style="width:${Math.min(100, v / MOB_GOAL * 100)}%;background:${tg[0] === 'amb' ? 'var(--c-tight)' : 'var(--acc)'}"></i></span><em>${v ? num(v / 60, 1) + ' min' : '0'}</em><span class="tag ${tg[0]}" style="justify-content:center">${tg[1]}</span></div>`; }).join('');
  const hl = {}, max = Math.max(1, ...Object.values(cv.m)); Object.entries(cv.m).forEach(([id, v]) => { hl[id] = { role: 'ant', o: (0.25 + 0.65 * v / max).toFixed(2) }; });
  return `<div class="stats k3"><div class="card stat"><small>Diese Woche</small><b>${st.mob}<i>/ ${S.settings.goalM}</i></b><span>Einheiten</span></div><div class="card stat"><small>Minuten</small><b>${Math.round(st.mobMin)}</b><span>diese Woche</span></div><div class="card stat"><small>Schnitt</small><b>${Math.round(avg)}<i>min</i></b><span>pro Woche</span></div></div>
    <div class="section-t">Umfang<span class="muted">Minuten pro Woche</span></div><div class="card pad">${barsSVG(wk, 'n')}</div>
    <div class="section-t">Gedehnte Bereiche<span class="muted">letzte 7 Tage</span></div>
    <div class="card pad">${cv.n ? rows + `<div style="max-width:230px;margin:10px auto 0">${bodySVG({ hl, mini: true })}</div>` : '<p class="small muted">In den letzten 7 Tagen keine Mobility-Einheit.</p>'}
      <p class="small muted" style="margin-top:8px">Rund 5 Minuten pro Bereich und Woche reichen, um beweglicher zu werden – verteilt auf mehrere Tage wirkt es am besten.</p></div>
    ${open.length ? `<div class="box tight" style="margin-top:10px"><div class="sec">Laut Check eingeschränkt, zuletzt kaum gedehnt</div><p style="margin:4px 0 10px">${esc(open.slice(0, 6).map(nm).join(', '))}</p><button class="btn soft sm" data-act="rt" data-id="r_plan" style="width:100%">🎯 Persönliche Routine öffnen</button></div>` : ''}
    <div class="section-t">Einheiten<span class="muted">${list.length}</span></div><div class="card list">${list.slice(0, 40).map(actRow).join('')}</div>`;
}

/* ── Player ── */
let pl = null;
function startPlayer(r) {
  const steps = [];
  resolveItems(r.items).forEach(it => { const x = it[0], sec = it[1]; if (!E[x] || it.na) return; if (E[x].sides) { steps.push({ x, sec, side: 'Links' }); steps.push({ x, sec, side: 'Rechts', second: true }); } else steps.push({ x, sec }); });
  if (!steps.length) return;
  pl = { r, steps, i: 0, ph: 'prep', c: null, t0: Date.now(), done: 0, seen: {}, xs: {} };
  closeAllSheets(); wake(true); plStep(0);
}
function plStep(i) {
  if (pl.c) pl.c.stop();
  if (i >= pl.steps.length) { plFinish(); return; }
  pl.i = Math.max(0, i);
  const st = pl.steps[pl.i], prep = st.second ? Math.min(3, S.settings.prep) : S.settings.prep;
  pl.ph = prep > 0 ? 'prep' : 'hold';
  say(st.second ? 'Seite wechseln. Rechte Seite.' : `${E[st.x].n}${st.side ? ', linke Seite' : ''}. ${st.sec} Sekunden.`);
  renderPlayer();
  if (prep > 0) pl.c = clock(prep, plTick, plHold); else plHold();
}
// Zeit anhalten, wenn ein Dialog über dem Player aufgeht
function plHalt() {
  if (pl && pl.c && pl.c.paused == null) { pl.c.pause(); const b = $('#plPauseB'); if (b) b.textContent = '▶'; }
}
// Aktuelle Übung gegen eine andere tauschen (beide Seiten); die bisher gehaltene Zeit zählt
function plSwapTo(id) {
  if (!pl) return;
  const st = pl.steps[pl.i], old = E[st.x], g0 = st.second ? pl.i - 1 : pl.i, e = E[id];
  if (pl.ph === 'hold') plCount(plPart());
  const sec = !!e.sides === !!old.sides ? st.sec : e.hold;
  const ns = e.sides ? [{ x: id, sec, side: 'Links' }, { x: id, sec, side: 'Rechts', second: true }] : [{ x: id, sec }];
  pl.steps.splice(g0, old.sides ? 2 : 1, ...ns);
  toast('Getauscht: ' + e.n); plStep(g0);
}
function plHold() {
  const st = pl.steps[pl.i];
  pl.ph = 'hold'; pl.seen[st.x] = 1; pl.holdStart = Date.now();
  renderPlayer();
  pl.c = clock(st.sec, plTick, () => { plCount(st.sec); plStep(pl.i + 1); });
}
function plCount(sec) { const st = pl.steps[pl.i]; pl.done += sec; pl.xs[st.x] = (pl.xs[st.x] || 0) + sec; }
const plPart = () => Math.min(pl.steps[pl.i].sec, Math.round((Date.now() - pl.holdStart) / 1000));
const sndLbl = () => !S.settings.sound ? '🔕 Stumm' : S.settings.voice && canSpeak() ? '🗣 Ansage' : '🔔 Ton';
function plTick(l, c) {
  const t = $('#plT'); if (!t) return;
  t.textContent = l;
  setRing($('#full'), c ? l / c.total : 0);
}
function renderPlayer() {
  const st = pl.steps[pl.i], e = E[st.x], nx = pl.steps[pl.i + 1], prep = pl.ph === 'prep';
  openFull(`<div class="fhead"><button class="lnk" data-act="plClose">✕ Beenden</button><div class="ft"><b>${esc(pl.r.n)}</b><small>${pl.i + 1} von ${pl.steps.length}</small></div><button class="lnk r" data-act="plSound">${sndLbl()}</button></div>
    <div class="fbody"><div class="player${prep ? ' prep' : ''}">
      <div class="pprog">${pl.steps.map((s, n) => `<i class="${n < pl.i || (n === pl.i && !prep) ? 'on' : ''}"></i>`).join('')}</div>
      <div class="ps">${prep ? (st.second ? 'Seite wechseln' : 'Bereit machen') : st.side ? (st.side === 'Links' ? 'Linke' : 'Rechte') + ' Seite' : 'Halten / bewegen'}</div>
      <div class="pn">${esc(e.n)}${st.side ? ` <span class="muted" style="font-size:17px">· ${st.side.toLowerCase()}</span>` : ''}</div>
      ${Moves.has(st.x) ? `<div class="card mvbox big" data-mv="${st.x}"></div>` : ''}
      ${plTools(st.x)}
      <div class="pltools2"><button class="chip" data-act="plSwap">↔ Übung tauschen</button><button class="chip" data-act="plFind">🩹 Schmerz / Blockade melden</button></div>
      <div class="plrow">${ring(118, 9, 1, prep ? 'var(--run)' : 'var(--acc)', `<div><b id="plT"></b><small>${prep ? 'gleich' : 'Sek.'}</small></div>`)}
        <div class="plinfo"><b>${esc(e.m.slice(0, 2).map(nm).join(' · '))}</b><span>${esc(e.err || '')}</span></div></div>
      <div class="pctl"><button data-act="plPrev" aria-label="Zurück">⏮</button><button class="main" data-act="plPause" id="plPauseB" aria-label="Pause">⏸</button><button data-act="plAdd" aria-label="15 Sekunden länger">+15</button><button data-act="plNext" aria-label="Weiter">⏭</button></div>
      <p class="small muted" style="min-height:18px">${nx ? 'Danach: ' + esc(E[nx.x].n) + (nx.side ? ' · ' + nx.side.toLowerCase() : '') : 'Letzte Übung 🎉'}</p>
      <details class="card pad" style="width:100%;text-align:left"><summary class="lnk">So geht’s – Schritt für Schritt ▾</summary><ol class="ol" style="margin-top:8px">${e.how.map(h => `<li>${esc(h)}</li>`).join('')}</ol></details>
    </div></div>`);
}
function plFinish(partial) {
  const p = pl; if (!p) return;
  if (p.c) p.c.stop();
  pl = null; wake(false); closeFull();
  const cnt = Object.keys(p.seen).length;
  if (p.done >= 20) {
    S.sessions.push({ id: uid(), k: 'mob', s: p.t0, e: Date.now(), n: p.r.n, rt: p.r.id || null, sec: p.done, cnt, xs: p.xs });
    save(); if (!partial) say('Geschafft.');
  }
  render();
  if (p.done < 20) return;
  const w = weekStart().getTime(), st = periodStats(w, w + 7 * DAY);
  openSheet({
    title: partial ? 'Gespeichert' : 'Geschafft! 🧘', body: `<div class="stats k3" style="margin-bottom:14px"><div class="card stat"><small>Dauer</small><b>${fmtMin(Math.max(1, p.done / 60))}</b></div><div class="card stat"><small>Übungen</small><b>${cnt}</b></div><div class="card stat"><small>Diese Woche</small><b>${st.mob}<i>/ ${S.settings.goalM}</i></b></div></div>
      <p class="p" style="text-align:center;margin-bottom:14px">Beweglichkeit kommt durch Regelmäßigkeit – ein paar Minuten an den meisten Tagen bringen mehr als eine lange Einheit pro Woche.</p>
      <button class="btn primary" data-act="closeSheet">Fertig</button>`
  });
}

/* ── Eigene Routine bauen ── */
let rb = null;
function rbBody() {
  return `<div class="field"><label>Name</label><input type="text" data-in="rbName" value="${esc(rb.n)}" placeholder="z. B. Meine Abendroutine"></div>
    <div class="section-t" style="margin-top:6px">Übungen<span class="muted">ca. ${rtMin(rb)} min</span></div>
    ${rb.items.length ? `<div class="card list">${rb.items.map(([x, sec], i) => `<div class="li"><span class="bd"><b>${esc(E[x].n)}</b><small>${E[x].sides ? 'je Seite' : 'gesamt'}</small></span>
      <div class="stepper" style="grid-template-columns:36px 58px 36px;min-height:40px"><button data-act="rbSec" data-i="${i}" data-d="-15">−</button><b style="font-size:15px">${sec}<small>s</small></b><button data-act="rbSec" data-i="${i}" data-d="15">＋</button></div>
      <button class="lnk" data-act="rbSwap" data-i="${i}" aria-label="Übung tauschen">↔</button><button class="lnk" data-act="rbRm" data-i="${i}" aria-label="Entfernen">✕</button></div>`).join('')}</div>` : '<div class="card empty">Noch keine Übung.</div>'}
    <div class="stack" style="margin-top:12px"><button class="btn soft" data-act="rbPick">＋ Übung hinzufügen</button><button class="btn primary" data-act="rbSave">Routine speichern</button></div>`;
}
function rbOpen(r) {
  rb = r ? { id: r.id, n: r.n, e: r.e, d: r.d, gen: r.gen, items: r.items.map(i => i.slice()) } : { id: null, n: '', items: [] };
  openSheet({ title: r && r.id ? 'Routine bearbeiten' : 'Neue Routine', left: 'Abbrechen', body: rbBody(), onClose() { if (!pick) rb = null; } });
}
IN.rbName = el => { if (rb) rb.n = el.value; };

Object.assign(ACT, {
  mSub(el) { ui.mob.sub = el.dataset.v; render(); window.scrollTo(0, 0); },
  mGrp(el) { ui.mob.grp = el.dataset.v; keepScroll(render); },
  mDur(el) { ui.mob.dur = el.dataset.v; keepScroll(render); },
  rt(el) { rtSheet(el.dataset.id); },
  rtStart(el) { const r = getRoutine(el.dataset.id); if (r) startPlayer(r); },
  exTimer(el) { const e = E[el.dataset.id]; if (e) startPlayer({ id: null, n: e.n, items: [[e.id, e.hold]] }); },
  plSwap() {
    if (!pl) return; const st = pl.steps[pl.i];
    plHalt();
    swapSheet(st.x, id => plSwapTo(id), { avoid: pl.steps.map(z => z.x) });
  },
  plFind() {
    if (!pl) return; const st = pl.steps[pl.i];
    plHalt();
    findOpen({ r: E[st.x].m[0], side: st.side === 'Links' ? 'L' : st.side === 'Rechts' ? 'R' : 'B', k: 'block', from: st.x, ctx: `Routine „${pl.r.n}“${st.side ? ', ' + st.side.toLowerCase() + 'e Seite' : ''}, ${st.sec} s Halteposition` });
  },
  plPause() { if (!pl || !pl.c) return; const b = $('#plPauseB'); if (pl.c.paused == null) { pl.c.pause(); b.textContent = '▶'; } else { pl.c.resume(); b.textContent = '⏸'; } },
  plAdd() { if (pl && pl.c) pl.c.add(15); },
  plNext() { if (!pl) return; if (pl.ph === 'hold') plCount(plPart()); plStep(pl.i + 1); },
  plPrev() { if (pl) plStep(pl.ph === 'prep' && pl.i > 0 ? pl.i - 1 : pl.i); },
  plSound() {
    const s = S.settings; // Ton → Ansage → Stumm
    if (!s.sound) { s.sound = true; s.voice = false; } else if (!s.voice && canSpeak()) s.voice = true; else { s.sound = false; s.voice = false; if (canSpeak()) speechSynthesis.cancel(); }
    save(); const b = $('[data-act="plSound"]'); if (b) b.textContent = sndLbl();
    if (s.voice) say('Ansage ist an.'); else if (s.sound) beep(880, 0.1);
  },
  plClose() {
    if (!pl) return;
    if (pl.ph === 'hold') plCount(plPart());
    pl.c.pause(); if (canSpeak()) speechSynthesis.cancel();
    if (pl.done >= 60) plFinish(true); else { const p = pl; p.done = 0; plFinish(true); }
  },
  rbNew() { rbOpen(null); },
  rbEdit(el) { const r = S.routines.find(x => x.id === el.dataset.id); closeAllSheets(); if (r) rbOpen(r); },
  rbDel(el) { confirmSheet('Diese Routine löschen?', 'Löschen', () => { S.routines = S.routines.filter(r => r.id !== el.dataset.id); save(); closeAllSheets(); render(); }); },
  rbPick() { openPicker({ title: 'Übung hinzufügen', act: 'rbAdd', mob: true }); },
  rbAdd(el) { const e = E[el.dataset.id]; if (!rb || !e) return; rb.items.push([e.id, e.hold]); closeSheet(); sheetBody(rbBody()); toast(e.n + ' hinzugefügt'); },
  rbSec(el) { const it = rb.items[+el.dataset.i]; it[1] = Math.max(15, Math.min(300, it[1] + +el.dataset.d)); sheetBody(rbBody()); },
  rbSwap(el) {
    const i = +el.dataset.i, old = rb.items[i], os = E[old[0]];
    swapSheet(old[0], id => { const n = E[id], keep = os && n.sides === os.sides ? old[1] : n.hold; rb.items[i] = [id, keep]; sheetBody(rbBody()); toast('Getauscht: ' + n.n); }, { avoid: rb.items.map(y => y[0]) });
  },
  rbCopy(el) { const r = getRoutine(el.dataset.id); closeAllSheets(); if (r) { const c = { id: null, n: r.n + ' (angepasst)', e: '⭐', items: resolveItems(r.items).filter(it => E[it[0]] && !it.na).map(it => [it[0], it[1]]) }; rbOpen(c); } },
  rbRm(el) { rb.items.splice(+el.dataset.i, 1); sheetBody(rbBody()); },
  rbSave() {
    if (!rb.items.length) { toast('Füge mindestens eine Übung hinzu'); return; }
    const r = { id: rb.id || 'c_' + uid(), n: rb.n.trim() || 'Meine Routine', e: rb.e || '⭐', items: rb.items }; if (rb.d) r.d = rb.d; if (rb.gen) r.gen = rb.gen;
    const i = S.routines.findIndex(x => x.id === r.id);
    if (i >= 0) S.routines[i] = r; else S.routines.push(r);
    save(); closeAllSheets(); render(); toast('Routine gespeichert');
  }
});
