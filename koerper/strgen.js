'use strict';
/* ═══════════════════════════════════════════════════════════════════════════
   KRAFT-ASSISTENT („Routine zusammenstellen“ wie bei der Mobility)
   Dauer und Bereiche wählen → die App stellt ein Workout nach der Tier-Rangliste
   zusammen (S vor A vor B), bevorzugt Favoriten, beachtet Ausrüstung/Matte/Stuhl,
   gewichtet Schwächen aus dem Körper-Check höher und ordnet nach Ablauf
   (aktivieren → schwere Grundübungen → Einzelgelenk → Rumpf/Halten).
   Danach: Sätze ändern, Übungen tauschen/verschieben/entfernen, speichern/starten.
   ═══════════════════════════════════════════════════════════════════════════ */
const SG_MINS = [20, 30, 45, 60, 75];
const SG_TW = { S: 5, A: 4, B: 2.5 };
const SG_FAV = 2.5;
const SG_SHORT = { glutes: 'Gesäß', post: 'Hintere Kette', quads: 'Beine vorn', hipstab: 'Hüftstabilität', calves: 'Waden & Fuß', core: 'Rumpf', back: 'Rücken & Zug', chest: 'Brust', shoulder: 'Schulter & Haltung', arms: 'Arme', neck: 'Nacken' };
const sgShort = k => SG_SHORT[k] || (X.GROUPS[k] || {}).n || k;
const sgIsTimed = id => E[id] && (E[id].tr === 't' || E[id].tr === 'wt');
const sgCost = it => it.s * ((it.sec || 40) + (it.rest || 60));
const sgMin = items => Math.max(1, Math.round(items.reduce((a, it) => a + sgCost(it), 0) / 60));

// Wie sehr ein Bereich laut Körper-Check Kräftigung braucht (0 … 1)
function sgNeed() {
  const f = profile(), need = {};
  Object.keys(X.GROUPS).forEach(k => {
    let v = 0;
    Object.values(E).forEach(e => { if (e.t !== 'mob' && e.tiers[k] && SG_TW[e.tiers[k]]) e.m.slice(0, 2).forEach((m, i) => { if (f[m] && f[m].weak) v = Math.max(v, f[m].weak * (i ? 0.6 : 1)); }); });
    need[k] = Math.min(1, v / 2);
  });
  return need;
}
function sgItem(id, s) {
  const it = tbItem(id), e = E[id];
  it.s = s || it.s;
  it.rest = e.t === 'akt' ? 30 : sgIsTimed(id) ? 45 : e.tr === 'wr' ? Math.max(60, S.settings.rest) : 60;
  return it;
}
const sgOrd = e => (e.t === 'akt' ? 0 : e.tr === 'wr' && 'SA'.includes(e.tier) ? 1 : e.tr === 'wr' ? 2 : e.tr === 'r' ? 3 : 4);

/* ── Zusammenstellung ──
   o: { min, areas[], fav: 'prefer'|'only'|'off', act, seed } → { items: [{x, s, r|sec, rest}], notes[], missing[] } */
function sgBuild(o) {
  const notes = [], rnd = genRng(o.seed || 0), need = sgNeed(), total = o.min * 60;
  const areas = o.areas.slice();
  let pool = Object.values(E).filter(e => e.t === 'kraft' && canDo(e.id) && SG_TW[e.tier]);
  if (o.fav === 'only') {
    const fp = pool.filter(e => S.favs[e.id]);
    if (fp.length >= 3) pool = fp; else notes.push(fp.length ? 'Nur wenige Favoriten passen zu deiner Auswahl – ich habe normal zusammengestellt.' : 'Du hast noch keine Favoriten bei den Kraftübungen – ich habe normal zusammengestellt.');
  }
  // Aktivierung: kurze, leichte Übungen für die gewählten Bereiche
  const act = [];
  if (o.act) {
    const n = o.min >= 45 ? 2 : 1, sc = e => { let s = 0; areas.forEach(k => { if (e.tiers[k] && SG_TW[e.tiers[k]]) s += SG_TW[e.tiers[k]] * (e.grp === k ? 1 : 0.6); }); if (!s) return 0; if (o.fav !== 'off' && S.favs[e.id]) s += SG_FAV; return s + (o.seed ? rnd() * 1.2 : 0); };
    const ap = Object.values(E).filter(e => e.t === 'akt' && canDo(e.id) && SG_TW[e.tier]).map(e => [e, sc(e)]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]), used = new Set();
    ap.forEach(([e]) => { if (act.length < n && !used.has(e.grp)) { act.push(e); used.add(e.grp); } });
  }
  const actItems = act.map(e => sgItem(e.id, 2));
  const target = Math.max(total * 0.55, total - actItems.reduce((a, it) => a + sgCost(it), 0));
  const st = { spent: {}, budget: {} }, ws = areas.reduce((a, k) => a + 1 + (need[k] || 0), 0) || 1;
  areas.forEach(k => { st.spent[k] = 0; st.budget[k] = Math.max(420, target * (1 + (need[k] || 0)) / ws); });
  const room = k => Math.max(0.12, 1 - st.spent[k] / st.budget[k]);
  const chosen = [], prim = new Set();
  const gain = e => {
    let g = 0, mr = 0;
    areas.forEach(k => { const t = e.tiers[k] && SG_TW[e.tiers[k]]; if (!t) return; g += t * (e.grp === k ? 1 : 0.6) * room(k) * (1 + (need[k] || 0) * 0.5); mr = Math.max(mr, room(k)); });
    if (g <= 0) return 0;
    if (o.fav !== 'off' && S.favs[e.id]) g += SG_FAV * mr;
    if (prim.has(e.m[0])) g *= 0.55; // gleicher Hauptmuskel schon dabei → Abwechslung
    return g * (1 + (o.seed ? rnd() * 0.3 : 0));
  };
  let used = 0;
  for (let guard = 0; guard < 14 && used < target * 0.93; guard++) {
    let best = null, bs = 0;
    pool.forEach(e => {
      if (chosen.some(c => c.e === e)) return;
      const it = sgItem(e.id), c = sgCost(it);
      if (chosen.length && used + c > target * 1.12 + 60) return;
      const g = gain(e); if (g > bs) { bs = g; best = { e, it, c }; }
    });
    if (!best) break;
    chosen.push(best); used += best.c; prim.add(best.e.m[0]);
    areas.forEach(k => { if (best.e.tiers[k]) st.spent[k] += best.c * (best.e.grp === k ? 1 : 0.5); });
  }
  const missing = areas.filter(k => !chosen.some(c => c.e.tiers[k] && SG_TW[c.e.tiers[k]]));
  if (missing.length) notes.push(missing.length === areas.length ? 'Mit deiner Ausrüstung gibt es für diese Auswahl keine passende Kraftübung. Ändere die Bereiche oder die Ausrüstung.' : 'Dafür fand ich keine Übung (Zeit oder Ausrüstung): ' + missing.map(sgShort).join(', ') + '.');
  // Sätze an die Zielzeit anpassen: große Grundübungen bekommen mehr, wenn Zeit übrig ist
  const items = chosen.sort((a, b) => sgOrd(a.e) - sgOrd(b.e) || 'SAB'.indexOf(a.e.tier) - 'SAB'.indexOf(b.e.tier)).map(c => c.it);
  const all = () => actItems.concat(items), sum = () => all().reduce((a, it) => a + sgCost(it), 0);
  for (let g = 0; g < 20 && sum() < total * 0.9; g++) {
    const c = items.filter(it => it.s < 4 && E[it.x].tr !== 't').sort((a, b) => a.s - b.s || 'SAB'.indexOf(E[a.x].tier) - 'SAB'.indexOf(E[b.x].tier))[0];
    if (!c) break; c.s++;
  }
  for (let g = 0; g < 20 && sum() > total * 1.12; g++) {
    const c = items.filter(it => it.s > 2).sort((a, b) => b.s - a.s || 'SAB'.indexOf(E[b.x].tier) - 'SAB'.indexOf(E[a.x].tier))[0];
    if (!c) break; c.s--;
  }
  const out = actItems.concat(items), real = sum();
  if (out.length && real < total * 0.75) notes.push('Mehr passende Übungen gibt es für diese Auswahl nicht – das Workout dauert ca. ' + Math.round(real / 60) + ' min.');
  return { items: out, notes, missing };
}

/* ── Oberfläche ── */
let sg = null;
function sgPrefs() { return ui.sgen = ui.sgen || { min: 45, areas: null, fav: 'prefer', act: true }; }
function sgOpen() {
  const p = sgPrefs(), need = sgNeed();
  let areas = p.areas;
  if (!areas) { areas = Object.keys(need).filter(k => need[k] >= 0.5).sort((a, b) => need[b] - need[a]).slice(0, 4); if (!areas.length) areas = ['glutes', 'back', 'core', 'quads']; }
  sg = { step: 'setup', type: p.type || 'classic', min: p.min, areas: areas.slice(), fav: p.fav, act: p.act, items: [], name: '', seed: 0, notes: [] };
  sg.sh = openSheet({ title: 'Neues Workout', left: 'Abbrechen', body: sgBody(), onClose() { sgRemember(); sg = null; } });
}
function sgRemember() { if (sg) Object.assign(sgPrefs(), { type: sg.type, min: sg.min, areas: sg.areas.slice(), fav: sg.fav, act: sg.act }); }
function sgRender() { if (!sg || !sg.sh) return; const b = $('.sheet-body', sg.sh), y = b.scrollTop; $('.sheet-head b', sg.sh).textContent = sg.step === 'setup' ? 'Neues Workout' : 'Dein Vorschlag'; b.innerHTML = sgBody(); b.scrollTop = y; }
const sgBody = () => sg.step === 'setup' ? sgSetup() : sgResult();
const sgDefaultName = () => { const ks = sg.areas.map(sgShort); return `${sg.min} min · ${ks.slice(0, 3).join(', ')}${ks.length > 3 ? ' …' : ''}`; };
const sgFavN = () => Object.keys(S.favs).filter(id => E[id] && E[id].t !== 'mob').length;

function sgSetup() {
  const g = sg, need = sgNeed(), hasNeed = Object.values(need).some(v => v >= 0.5), fm = sgFavN();
  const seg = (act, cur, opts) => `<div class="seg" style="margin-bottom:0">${opts.map(([k, n]) => `<button data-act="${act}" data-v="${k}" class="${String(cur) === String(k) ? 'on' : ''}">${n}</button>`).join('')}</div>`;
  const cnt = k => Object.values(E).filter(e => e.t === 'kraft' && e.tiers[k] && SG_TW[e.tiers[k]] && canDo(e.id)).length;
  return `<p class="p" style="margin:0 4px 4px">Sag der App, wie viel Zeit du hast und was trainiert werden soll. Sie wählt die wirksamsten Übungen aus, bevorzugt deine Favoriten – und du kannst alles danach ändern.</p>
    <div class="section-t">Trainingsart</div>
    <div class="chips">${[['classic', '🏋️ Sätze & Wdh.'], ['circuit', '🔁 Zirkel'], ['tabata', '⚡ Tabata'], ['emom', '⏲ EMOM'], ['amrap', '🔥 AMRAP']].map(([k, n]) => `<button class="chip${g.type === k ? ' on' : ''}" data-act="sgType" data-v="${k}">${n}</button>`).join('')}</div>
    <p class="small muted" style="margin:6px 4px 0">${g.type === 'classic' ? 'Klassisches Krafttraining mit Sätzen, Wiederholungen und Gewicht.' : CF[g.type].d}</p>
    <div class="section-t">Wie lang?<span class="muted">inkl. Pausen</span></div>
    <div class="card pad"><div class="chips">${SG_MINS.map(m => `<button class="chip${g.min === m ? ' on' : ''}" data-act="sgMin" data-v="${m}">${m} min</button>`).join('')}</div>
      <div class="stepper" style="grid-template-columns:52px 1fr 52px;margin-top:10px"><button data-act="sgMinStep" data-d="-5" aria-label="5 Minuten weniger">−</button><b>${g.min}<small>min</small></b><button data-act="sgMinStep" data-d="5" aria-label="5 Minuten mehr">＋</button></div></div>
    <div class="section-t">Was soll trainiert werden?<span class="muted">${plural(g.areas.length, 'Bereich', 'Bereiche')}</span></div>
    <div class="chips" style="margin-bottom:8px">${Object.entries(X.GROUPS).map(([k, v]) => `<button class="chip${g.areas.includes(k) ? ' on' : ''}${cnt(k) ? '' : ' dim'}" data-act="sgArea" data-v="${k}">${v.e} ${esc(sgShort(k))}${need[k] >= 0.5 ? ' <i class="nd" title="laut Körper-Check schwach"></i>' : ''}</button>`).join('')}</div>
    <div class="row" style="justify-content:flex-start;gap:14px;margin:0 4px 4px">${hasNeed ? '<button class="lnk" data-act="sgAreaNeed">🎯 Meine Schwachstellen</button>' : ''}<button class="lnk" data-act="sgAreaAll">Alle</button><button class="lnk" data-act="sgAreaNone">Keine</button></div>
    ${hasNeed ? '<p class="small muted" style="margin:0 4px">Der Punkt <i class="nd" style="display:inline-block"></i> markiert Bereiche, die in deinem Körper-Check schwach waren – sie bekommen mehr Übungen.</p>' : ''}
    <div class="section-t">Favoriten</div>
    ${seg('sgFav', g.fav, [['prefer', '★ Bevorzugen'], ['only', 'Nur Favoriten'], ['off', 'Egal']])}
    <p class="small muted" style="margin:6px 4px 0">${fm ? `Du hast ${plural(fm, 'Favorit', 'Favoriten')} bei den Kraft- und Aktivierungsübungen.` : 'Noch keine Favoriten. Tippe in einer Übungsliste auf ☆ – dann bevorzugt die App sie hier.'}</p>
    <div class="section-t">Zum Einstieg</div>
    <div class="card"><div class="setting"><span><span class="lbl">⚡ Aktivierung davor</span><br><span class="sub">1–2 leichte Übungen, die zu deinen Bereichen passen</span></span><div class="seg sm"><button data-act="sgAct" data-v="1" class="${g.act ? 'on' : ''}">An</button><button data-act="sgAct" data-v="0" class="${g.act ? '' : 'on'}">Aus</button></div></div></div>
    <div class="row" style="margin:14px 2px 4px">${gearChip()}<span class="small muted">Ausrüstung, Matte und Stuhl werden beachtet</span></div>
    <button class="btn primary" data-act="sgGo" style="margin-top:14px;width:100%"${g.areas.length ? '' : ' disabled'}>${g.areas.length ? '✨ Vorschlag erstellen' : 'Wähle mindestens einen Bereich'}</button>
    <p class="note">Die Auswahl folgt der Tier-Rangliste: S-Übungen zuerst, dann A, dann B. Übungen mit geringem Nutzen (C, D) werden nie vorgeschlagen.</p>`;
}
function sgSub(id) {
  const e = E[id], hit = Object.keys(e.tiers).filter(k => sg.areas.includes(k)), ks = hit.length ? hit : Object.keys(e.tiers);
  return [e.tier ? 'Stufe ' + (hit.length ? e.tiers[hit[0]] : e.tier) : '', ks.slice(0, 2).map(sgShort).join(', '), e.t === 'akt' ? 'Aktivierung' : ''].filter(Boolean).join(' · ');
}
const sgTarget = it => it.sec ? it.sec + ' s' : String(it.r || '').replace(/\s*je Seite/, '') + (/je Seite/.test(it.r || '') ? ' je Seite' : ' Wdh.');
function sgItemRow(it, i, n) {
  const e = E[it.x]; if (!e) return '';
  return `<div class="gitem"><div class="gtop"><span class="gnum">${i + 1}</span>
      <button class="gth" data-act="ex" data-id="${it.x}" aria-label="Übung ansehen"><span class="thw"><span class="th" data-mvs="${it.x}"></span></span></button>
      <button class="gname" data-act="ex" data-id="${it.x}"><b>${esc(e.n)}${badMark(it.x)}</b><small>${esc(sgSub(it.x))}</small><small class="gtg">${esc(it.s + ' × ' + sgTarget(it) + ' · Pause ' + it.rest + ' s')}</small></button>${favStar(it.x)}</div>
    <div class="gbar"><div class="gsec"><button data-act="sgSets" data-i="${i}" data-d="-1" aria-label="ein Satz weniger">−</button><b>${it.s}<small>${it.s === 1 ? 'Satz' : 'Sätze'}</small></b><button data-act="sgSets" data-i="${i}" data-d="1" aria-label="ein Satz mehr">＋</button></div>
      <button class="gbtn" data-act="sgSwap" data-i="${i}" aria-label="Übung tauschen">↔<span class="gl"> Tauschen</span></button>
      <button class="gico" data-act="sgMv" data-i="${i}" data-d="-1" aria-label="nach oben"${i ? '' : ' disabled'}>↑</button><button class="gico" data-act="sgMv" data-i="${i}" data-d="1" aria-label="nach unten"${i < n - 1 ? '' : ' disabled'}>↓</button><button class="gico" data-act="sgRm" data-i="${i}" aria-label="entfernen">✕</button></div></div>`;
}
function sgResult() {
  const g = sg, mins = sgMin(g.items), off = Math.abs(mins - g.min) > Math.max(2, g.min * 0.15), sets = g.items.reduce((a, it) => a + it.s, 0);
  return `<div class="card pad gsum"><div class="row" style="align-items:flex-start"><div><b style="font-size:17px">${plural(g.items.length, 'Übung', 'Übungen')} · ${plural(sets, 'Satz', 'Sätze')} · ca. ${mins} min</b><br><span class="small muted">Ziel ${g.min} min${off ? ' – jetzt ' + (mins > g.min ? 'länger' : 'kürzer') : ''} · ${esc(g.areas.map(sgShort).join(', '))}</span></div>
      <button class="btn soft sm" data-act="sgAgain" style="flex:none">↻ Neu mischen</button></div>
      ${g.notes.length ? `<div class="box warn" style="margin-top:10px">${g.notes.map(n => `<div>${esc(n)}</div>`).join('')}</div>` : ''}</div>
    <div class="section-t">Ablauf<span class="muted">tippen zum Ansehen</span></div>
    ${g.items.length ? g.items.map((it, i) => sgItemRow(it, i, g.items.length)).join('') : '<div class="card empty"><div class="big">🤷</div><b>Keine passende Übung</b>Mit dieser Auswahl und deiner Ausrüstung gibt es nichts zu zeigen. Ändere Bereiche oder Ausrüstung.</div>'}
    <button class="btn soft" data-act="sgAdd" style="margin-top:10px;width:100%">＋ Übung hinzufügen</button>
    <details class="card pad" style="margin-top:14px"><summary class="lnk">Warum diese Auswahl? ▾</summary><ul class="ul" style="margin-top:8px;--dot:var(--acc)">
      <li><b>Rangliste:</b> Pro Bereich kommen zuerst S-Übungen, dann A, dann B.</li>
      <li><b>Favoriten ★</b> bekommen einen Bonus, solange sie zum Bereich passen.</li>
      <li><b>Schwächen:</b> Bereiche, die im Körper-Check schwach waren, bekommen mehr Übungen.</li>
      <li><b>Abwechslung:</b> Übungen für denselben Hauptmuskel werden nur gewählt, wenn nichts anderes passt.</li>
      <li><b>Reihenfolge:</b> erst Aktivierung, dann schwere Grundübungen, dann einfachere Übungen, zum Schluss Rumpf und Halteübungen.</li>
      <li><b>Machbar:</b> Es werden nur Übungen gewählt, die du mit deiner Ausrüstung${gearOn() ? ' (' + esc(GP[gearState().p].n) + ')' : ''} machen kannst.</li></ul></details>
    <div class="field" style="margin-top:14px"><label>Name des Workouts</label><input type="text" data-in="sgName" value="${esc(g.name)}" placeholder="${esc(sgDefaultName())}"></div>
    <div class="stack"><button class="btn primary" data-act="sgSave" data-v="0"${g.items.length ? '' : ' disabled'}>Als Vorlage speichern</button><button class="btn soft" data-act="sgSave" data-v="1"${g.items.length ? '' : ' disabled'}>Speichern &amp; starten</button><button class="btn plain" data-act="sgBack">‹ Einstellungen ändern</button></div>`;
}
IN.sgName = el => { if (sg) sg.name = el.value; };
const sgOpts = () => ({ min: sg.min, areas: sg.areas, fav: sg.fav, act: sg.act, seed: sg.seed });

Object.assign(ACT, {
  sgOpen() { sgOpen(); },
  sgMin(el) { sg.min = +el.dataset.v; sgRender(); },
  sgMinStep(el) { sg.min = Math.max(10, Math.min(120, sg.min + +el.dataset.d)); sgRender(); },
  sgArea(el) { const k = el.dataset.v, i = sg.areas.indexOf(k); if (i >= 0) sg.areas.splice(i, 1); else sg.areas.push(k); sgRender(); },
  sgAreaAll() { sg.areas = Object.keys(X.GROUPS); sgRender(); },
  sgAreaNone() { sg.areas = []; sgRender(); },
  sgAreaNeed() { const n = sgNeed(); sg.areas = Object.keys(n).filter(k => n[k] >= 0.5); sgRender(); },
  sgType(el) { sg.type = el.dataset.v; sgRender(); },
  sgFav(el) { sg.fav = el.dataset.v; sgRender(); },
  sgAct(el) { sg.act = el.dataset.v === '1'; sgRender(); },
  sgGo() {
    if (!sg.areas.length) return;
    if (sg.type !== 'classic') { sgRemember(); const cfg = circBuild({ fmt: sg.type, min: sg.min, areas: sg.areas, fav: sg.fav, seed: sg.seed }); closeSheet(); circOpen({ cfg }); return; }
    const r = sgBuild(sgOpts()); sg.items = r.items; sg.notes = r.notes; sg.step = 'result'; sgRemember(); sgRender(); if (sg.sh) $('.sheet-body', sg.sh).scrollTop = 0;
  },
  sgAgain() { sg.seed++; const r = sgBuild(sgOpts()); sg.items = r.items; sg.notes = r.notes; sgRender(); toast('Neu gemischt'); },
  sgBack() { sg.step = 'setup'; sgRender(); if (sg.sh) $('.sheet-body', sg.sh).scrollTop = 0; },
  sgSets(el) { const it = sg.items[+el.dataset.i]; it.s = Math.max(1, Math.min(8, it.s + +el.dataset.d)); sgRender(); },
  sgMv(el) { const i = +el.dataset.i, j = i + +el.dataset.d; if (j < 0 || j >= sg.items.length) return; const t = sg.items[i]; sg.items[i] = sg.items[j]; sg.items[j] = t; sgRender(); },
  sgRm(el) { sg.items.splice(+el.dataset.i, 1); sgRender(); },
  sgSwap(el) {
    const i = +el.dataset.i, old = sg.items[i];
    swapSheet(old.x, id => { const n = sgItem(id, old.s); sg.items[i] = n; sgRender(); toast('Getauscht: ' + E[id].n); }, { avoid: sg.items.map(y => y.x) });
  },
  sgAdd() { openPicker({ title: 'Übung hinzufügen', act: 'sgAddPick' }); },
  sgAddPick(el) { const id = el.dataset.id; if (!E[id]) return; sg.items.push(sgItem(id)); closeSheet(); sgRender(); toast(E[id].n + ' hinzugefügt'); },
  sgSave(el) {
    if (!sg.items.length) return;
    const ks = sg.areas.map(sgShort), t = { id: 'c_' + uid(), n: (sg.name || '').trim() || sgDefaultName(), e: '✨', sub: 'Zusammengestellt · ' + ks.slice(0, 3).join(', '), d: 'Zusammengestellt · ' + ks.slice(0, 5).join(', '), items: sg.items.map(it => Object.assign({}, it)), gen: { min: sg.min, areas: sg.areas.slice() } };
    S.templates.push(t); save(); sgRemember(); closeAllSheets(); ui.train.sub = 'start'; render(); toast('Vorlage gespeichert');
    if (el.dataset.v === '1') startWorkout(t);
  }
});
