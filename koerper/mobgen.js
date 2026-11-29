'use strict';
/* ═══════════════════════════════════════════════════════════════════════════
   ROUTINE-ASSISTENT
   Länge und Bereiche wählen → die App stellt die Routine nach der Tier-Rangliste
   zusammen (S vor A vor B), bevorzugt Favoriten, beachtet Ausrüstung und Ort,
   sortiert nach Ablauf (bewegen → dehnen → ausklingen) und Körperhaltung.
   Danach: Zeiten anpassen, Übungen tauschen/verschieben/entfernen, speichern.
   ═══════════════════════════════════════════════════════════════════════════ */
const GEN_MINS = [5, 10, 15, 20, 30];
const GEN_TW = { S: 5, A: 4, B: 2.5 };       // Gewicht je Stufe (C und D kommen nie vor)
const GEN_FAV = 2.5;                          // Bonus für Favoriten
const GEN_POS = ['stand', 'sit', 'quad', 'kneel', 'prone', 'side', 'supine'];
const GEN_SHORT = { m_hipflex: 'Hüftbeuger', m_hiprot: 'Hüfte & Gesäß', m_add: 'Adduktoren', m_post: 'Hintere Kette', m_ankle: 'Waden & Fuß', m_lowback: 'Unterer Rücken', m_tspine: 'BWS', m_shoulder: 'Schulter & Brust', m_neck: 'Nacken', m_wrist: 'Hand & Unterarm' };
// Wenn ein Bereich allein nicht genug Übungen für die Zeit hat, ergänzen Nachbarbereiche
const GEN_ADJ = { m_hipflex: ['m_hiprot', 'm_add'], m_hiprot: ['m_hipflex', 'm_add'], m_add: ['m_hiprot', 'm_ankle'], m_post: ['m_lowback', 'm_ankle'], m_ankle: ['m_post', 'm_add'], m_lowback: ['m_hiprot', 'm_tspine'], m_tspine: ['m_shoulder', 'm_lowback'], m_shoulder: ['m_tspine', 'm_neck'], m_neck: ['m_tspine', 'm_shoulder'], m_wrist: ['m_shoulder'] };
// Welche Kräftigungsgruppen passen zu welchem Dehnbereich („erst beweglich machen, dann ansteuern“)
const GEN_ACT = { m_hipflex: ['glutes', 'core'], m_hiprot: ['glutes', 'hipstab'], m_add: ['hipstab'], m_post: ['glutes', 'core'], m_ankle: ['calves'], m_lowback: ['core'], m_tspine: ['shoulder'], m_shoulder: ['shoulder'], m_neck: ['neck'] };
const genShort = k => GEN_SHORT[k] || (X.MGROUPS[k] || {}).n || k;
const genRng = seed => { let s = (seed * 9301 + 49297) % 233280 || 1; return () => (s = (s * 9301 + 49297) % 233280) / 233280; };
const r5 = n => Math.round(n / 5) * 5;
const favMobIds = () => Object.keys(S.favs).filter(id => E[id] && E[id].t === 'mob');
// Nahezu gleiche Bewegung (Boden-/Stuhl-/Geräte-Variante): nur eine davon automatisch auswählen
const GEN_TWINS = [['thoracic_ext', 'chair_thoracic_ext'], ['cat_cow', 'seated_cat_cow'], ['figure4', 'seated_figure4'], ['hip_flexor_stretch', 'lizard'], ['doorway_pec', 'chest_clasp'], ['supine_ham', 'seated_fold']];
const genTwin = (a, b) => GEN_TWINS.some(g => g.includes(a.id) && g.includes(b.id));
const genMobPrimary = e => Object.keys(e.tiers).find(k => X.MGROUPS[k]) || e.grp;

// Wie sehr ein Bereich laut Körper-Check Aufmerksamkeit braucht (0 … 1)
function areaNeed() {
  const f = profile(), need = {};
  Object.keys(X.MGROUPS).forEach(k => {
    let v = 0;
    Object.values(E).forEach(e => { if (e.t === 'mob' && e.tiers[k] && GEN_TW[e.tiers[k]]) e.m.slice(0, 2).forEach((m, i) => { if (f[m] && f[m].tight) v = Math.max(v, f[m].tight * (i ? 0.6 : 1)); }); });
    need[k] = Math.min(1, v / 2);
  });
  return need;
}
const flowCmp = (a, b) => (a.ph - b.ph) || (GEN_POS.indexOf(a.pos) - GEN_POS.indexOf(b.pos));
const itemCost = (e, sec) => e.sides ? sec * 2 + S.settings.prep + Math.min(3, S.settings.prep) : sec + S.settings.prep;
const itemsMin = items => Math.max(1, Math.round(rtSec({ items }) / 60));

// Zeiten so verteilen, dass die Summe (mit Vorlauf und beiden Seiten) möglichst genau die Zielzeit ergibt
function genFit(list, targetSec) {
  const prep = S.settings.prep, p2 = Math.min(3, prep);
  const over = list.reduce((a, e) => a + prep + (e.sides ? p2 : 0), 0);
  const body = list.reduce((a, e) => a + e.hold * (e.sides ? 2 : 1), 0) || 1;
  const f = Math.max(0.6, Math.min(1.8, (targetSec - over) / body));
  const secs = list.map(e => Math.max(15, Math.min(150, r5(e.hold * f))));
  const total = () => list.reduce((a, e, i) => a + itemCost(e, secs[i]), 0);
  for (let g = 0; g < 120; g++) {
    const t = total(); let i = -1, bv = null;
    if (t < targetSec - 7) { list.forEach((e, k) => { const v = secs[k] / e.hold; if (secs[k] < 120 && (bv == null || v < bv)) { bv = v; i = k; } }); if (i < 0) break; secs[i] += 5; }
    else if (t > targetSec + 7) { list.forEach((e, k) => { const v = secs[k] / e.hold; if (secs[k] > 20 && (bv == null || v > bv)) { bv = v; i = k; } }); if (i < 0) break; secs[i] -= 5; }
    else break;
  }
  return secs;
}

// Kräftigung, die zu den gewählten Dehnbereichen passt
function genActPick(o, rnd, n) {
  const groups = [...new Set(o.areas.reduce((a, k) => a.concat(GEN_ACT[k] || []), []))];
  if (!groups.length) return [];
  const sc = e => {
    let s = 0; groups.forEach(g => { if (e.tiers[g] && GEN_TW[e.tiers[g]]) s += GEN_TW[e.tiers[g]] * (Object.keys(e.tiers)[0] === g ? 1 : 0.6); });
    if (!s) return 0; if (o.fav !== 'off' && S.favs[e.id]) s += GEN_FAV;
    return s + (o.seed ? rnd() * 1.4 : 0);
  };
  const pool = Object.values(E).filter(e => e.t === 'akt' && canDo(e.id) && (!o.nomat || e.pos === 'stand' || e.pos === 'sit')).map(e => [e, sc(e)]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]);
  const out = [], used = new Set();
  pool.forEach(([e]) => { if (out.length < n && !used.has(e.grp)) { out.push(e); used.add(e.grp); } });
  pool.forEach(([e]) => { if (out.length < n && !out.includes(e)) out.push(e); });
  return out;
}

/* ── Zusammenstellung ──
   o: { min, areas[], fav: 'prefer'|'only'|'off', nomat, act, seed } → { items: [[id, sek]], notes[], missing[] } */
function genBuild(o) {
  const notes = [], rnd = genRng(o.seed || 0), need = areaNeed();
  const total = o.min * 60;
  let areas = o.areas.slice(), pool = Object.values(E).filter(e => e.t === 'mob' && canDo(e.id) && (!o.nomat || e.pos === 'stand' || e.pos === 'sit'));
  if (o.fav === 'only') {
    const fp = pool.filter(e => S.favs[e.id]);
    if (fp.length >= 2) pool = fp; else notes.push(fp.length ? 'Nur ein Favorit passt zu deiner Auswahl – ich habe normal zusammengestellt.' : 'Du hast noch keine Favoriten für Dehnübungen – ich habe normal zusammengestellt.');
  }
  const act = o.act ? genActPick(o, rnd, Math.max(1, Math.min(4, Math.round(o.min / 5)))) : [];
  const mobTarget = Math.max(total * 0.5, total - act.reduce((a, e) => a + itemCost(e, e.hold), 0));
  const st = { areas: areas.slice(), spent: {}, budget: {} };
  const setBudget = list => {
    const ws = list.reduce((a, k) => a + 1 + (need[k] || 0), 0) || 1;
    list.forEach(k => { st.spent[k] = st.spent[k] || 0; st.budget[k] = Math.max(60, mobTarget * (1 + (need[k] || 0)) / ws); });
  };
  setBudget(st.areas);
  const room = k => Math.max(0.12, 1 - st.spent[k] / st.budget[k]);
  const gain = e => {
    let g = 0, mr = 0;
    st.areas.forEach(k => {
      const t = e.tiers[k] && GEN_TW[e.tiers[k]]; if (!t) return;
      const prim = genMobPrimary(e) === k ? 1 : 0.6;
      g += t * prim * room(k) * (1 + (need[k] || 0) * 0.5); mr = Math.max(mr, room(k));
    });
    if (g <= 0) return 0;
    if (o.fav !== 'off' && S.favs[e.id]) g += GEN_FAV * mr;
    g /= Math.pow(itemCost(e, e.hold) / 60, 0.2);
    return g * (1 + (o.seed ? rnd() * 0.3 : 0));
  };
  const chosen = []; let used = 0;
  const fill = () => {
    for (let guard = 0; guard < 40 && used < mobTarget - 25; guard++) {
      let best = null, bs = 0;
      pool.forEach(e => {
        if (chosen.includes(e) || chosen.some(c => genTwin(c, e))) return;
        if (chosen.length && used + itemCost(e, e.hold) > mobTarget * 1.12 + 15) return;
        const g = gain(e); if (g > bs) { bs = g; best = e; }
      });
      if (!best) break;
      chosen.push(best); used += itemCost(best, best.hold);
      st.areas.forEach(k => { if (best.tiers[k]) st.spent[k] += itemCost(best, best.hold) * (genMobPrimary(best) === k ? 1 : 0.5); });
    }
  };
  fill();
  // Zu wenig Übungen für die gewünschte Zeit → Nachbarbereiche dazunehmen
  if (used < mobTarget * 0.8) {
    const extra = [...new Set(areas.reduce((a, k) => a.concat(GEN_ADJ[k] || []), []))].filter(k => !areas.includes(k));
    if (extra.length) { const before = chosen.length; st.areas = areas.concat(extra); setBudget(st.areas); extra.forEach(k => { st.budget[k] = Math.max(45, st.budget[k] * 0.6); }); fill(); if (chosen.length > before) notes.push('Für ' + o.min + ' min gibt es in deiner Auswahl nicht genug Übungen – ergänzt mit ' + extra.filter(k => chosen.some(e => e.tiers[k])).map(genShort).join(', ') + '.'); }
  }
  const missing = areas.filter(k => !chosen.some(e => e.tiers[k] && GEN_TW[e.tiers[k]]));
  if (missing.length && areas.length > 1) notes.push('In ' + o.min + ' min passt nicht alles: ' + missing.map(genShort).join(', ') + ' ' + (missing.length > 1 ? 'fehlen' : 'fehlt') + '. Mehr Zeit wählen oder Bereiche reduzieren.');
  const flow = chosen.sort(flowCmp).concat(act.sort(flowCmp));
  const secs = genFit(flow, total);
  const items = flow.map((e, i) => [e.id, secs[i]]);
  const real = rtSec({ items });
  if (items.length && real < total * 0.75) notes.push('Mehr passende Übungen gibt es für diese Auswahl nicht – die Routine dauert ca. ' + Math.round(real / 60) + ' min.');
  return { items, notes, missing };
}

// Begründung einer Übung in der aktuellen Auswahl (Stufe, Bereiche, Favorit, Check)
function genWhy(id) {
  const e = E[id], need = areaNeed(); if (!e) return null;
  const ks = Object.keys(e.tiers).filter(k => X.MGROUPS[k]);
  const hit = ks.filter(k => gen && gen.areas.includes(k)), show = (hit.length ? hit : ks).slice(0, 2);
  const tier = hit.length ? e.tiers[hit[0]] : e.tier;
  return { tier, areas: show.map(genShort), fav: !!S.favs[id], need: show.some(k => need[k] >= 0.5) };
}
const genSub = id => { const w = genWhy(id); if (!w) return ''; return [w.tier ? 'Stufe ' + w.tier : '', w.areas.join(', '), w.need ? 'laut Check eingeschränkt' : ''].filter(Boolean).join(' · '); };
const genHoldTxt = (id, sec) => E[id] && E[id].sides ? `${sec} s je Seite` : `${sec} s`;
const genDefaultName = () => { const ks = gen.areas.map(genShort); return `${gen.min} min · ${ks.slice(0, 3).join(', ')}${ks.length > 3 ? ' …' : ''}`; };

/* ── Oberfläche ── */
let gen = null;
function genPrefs() { return ui.gen = ui.gen || { min: 10, areas: null, fav: 'prefer', nomat: false, act: false }; }
function genOpen() {
  const p = genPrefs(), need = areaNeed();
  let areas = p.areas;
  if (!areas) { areas = Object.keys(need).filter(k => need[k] >= 0.5).sort((a, b) => need[b] - need[a]).slice(0, 3); if (!areas.length) areas = ['m_hipflex', 'm_tspine', 'm_post']; }
  gen = { step: 'setup', min: p.min, areas: areas.slice(), fav: p.fav, nomat: p.nomat, act: p.act, items: [], name: '', seed: 0, notes: [], alt: false };
  gen.sh = openSheet({ title: 'Neue Routine', left: 'Abbrechen', body: genBody(), onClose() { genRemember(); gen = null; } });
}
function genRemember() { if (gen) Object.assign(genPrefs(), { min: gen.min, areas: gen.areas.slice(), fav: gen.fav, nomat: gen.nomat, act: gen.act }); }
function genRender() { if (!gen || !gen.sh) return; const b = $('.sheet-body', gen.sh), y = b.scrollTop; $('.sheet-head b', gen.sh).textContent = gen.step === 'setup' ? 'Neue Routine' : 'Dein Vorschlag'; b.innerHTML = genBody(); b.scrollTop = y; }
const genBody = () => gen.step === 'setup' ? genSetup() : genResult();

function genSetup() {
  const g = gen, need = areaNeed(), fm = favMobIds().length, hasNeed = Object.values(need).some(v => v >= 0.5);
  const seg = (act, cur, opts) => `<div class="seg" style="margin-bottom:0">${opts.map(([k, n]) => `<button data-act="${act}" data-v="${k}" class="${String(cur) === String(k) ? 'on' : ''}">${n}</button>`).join('')}</div>`;
  return `<p class="p" style="margin:0 4px 4px">Sag der App, wie viel Zeit du hast und was dran sein soll. Sie wählt die wirksamsten Übungen aus, bevorzugt deine Favoriten – und du kannst alles danach ändern.</p>
    <div class="section-t">Wie lang?<span class="muted">inkl. Vorlauf &amp; beider Seiten</span></div>
    <div class="card pad"><div class="chips">${GEN_MINS.map(m => `<button class="chip${g.min === m ? ' on' : ''}" data-act="genMin" data-v="${m}">${m} min</button>`).join('')}</div>
      <div class="stepper" style="grid-template-columns:52px 1fr 52px;margin-top:10px"><button data-act="genMinStep" data-d="-1" aria-label="eine Minute weniger">−</button><b>${g.min}<small>min</small></b><button data-act="genMinStep" data-d="1" aria-label="eine Minute mehr">＋</button></div></div>
    <div class="section-t">Was soll rein?<span class="muted">${plural(g.areas.length, 'Bereich', 'Bereiche')}</span></div>
    <div class="chips" style="margin-bottom:8px">${Object.entries(X.MGROUPS).map(([k, v]) => `<button class="chip${g.areas.includes(k) ? ' on' : ''}" data-act="genArea" data-v="${k}">${v.e} ${esc(genShort(k))}${need[k] >= 0.5 ? ' <i class="nd" title="laut Körper-Check eingeschränkt"></i>' : ''}</button>`).join('')}</div>
    <div class="row" style="justify-content:flex-start;gap:14px;margin:0 4px 4px">${hasNeed ? '<button class="lnk" data-act="genAreaNeed">🎯 Meine Schwachstellen</button>' : ''}<button class="lnk" data-act="genAreaAll">Alle</button><button class="lnk" data-act="genAreaNone">Keine</button></div>
    ${hasNeed ? '<p class="small muted" style="margin:0 4px">Der Punkt <i class="nd" style="display:inline-block"></i> markiert Bereiche, die in deinem Körper-Check eingeschränkt waren – sie bekommen mehr Zeit.</p>' : ''}
    <div class="section-t">Favoriten</div>
    ${seg('genFav', g.fav, [['prefer', '★ Bevorzugen'], ['only', 'Nur Favoriten'], ['off', 'Egal']])}
    <p class="small muted" style="margin:6px 4px 0">${fm ? `Du hast ${plural(fm, 'Favorit', 'Favoriten')} bei den Dehnübungen. Sie rücken in der Rangliste nach oben.` : 'Noch keine Favoriten. Tippe in einer Übungsliste auf ☆ – dann bevorzugt die App sie hier.'}</p>
    <div class="section-t">Wo?</div>
    ${seg('genMat', g.nomat ? 1 : 0, [[0, '🧘 Mit Matte'], [1, '🧍 Ohne Hinlegen']])}
    <p class="small muted" style="margin:6px 4px 0">${g.nomat ? 'Nur Übungen im Stehen oder Sitzen – für Büro, Reise und unterwegs.' : 'Alle Übungen, auch am Boden.'}</p>
    <div class="section-t">Zum Schluss</div>
    <div class="card"><div class="setting"><span><span class="lbl">⚡ Aktivierung dazu</span><br><span class="sub">1–4 kräftigende Übungen, die zu deinen Bereichen passen</span></span><div class="seg sm"><button data-act="genAct" data-v="1" class="${g.act ? 'on' : ''}">An</button><button data-act="genAct" data-v="0" class="${g.act ? '' : 'on'}">Aus</button></div></div></div>
    <div class="row" style="margin:14px 2px 4px">${gearChip()}<span class="small muted">Ausrüstung wird beachtet</span></div>
    <button class="btn primary" data-act="genGo" style="margin-top:14px;width:100%"${g.areas.length ? '' : ' disabled'}>${g.areas.length ? '✨ Vorschlag erstellen' : 'Wähle mindestens einen Bereich'}</button>
    <p class="note">Die Auswahl folgt der Tier-Rangliste: S-Übungen zuerst, dann A, dann B. Übungen mit geringem Nutzen (C, D) werden nie vorgeschlagen.</p>`;
}

function genItemRow(it, i, n) {
  const [x, sec] = it, e = E[x]; if (!e) return '';
  return `<div class="gitem"><div class="gtop"><span class="gnum">${i + 1}</span>
      <button class="gth" data-act="ex" data-id="${x}" aria-label="Übung ansehen"><span class="thw"><span class="th" data-mvs="${x}"></span></span></button>
      <button class="gname" data-act="ex" data-id="${x}"><b>${esc(e.n)}${badMark(x)}</b><small>${esc(genSub(x))}</small></button>${favStar(x)}</div>
    <div class="gbar"><div class="gsec"><button data-act="genSec" data-i="${i}" data-d="-5" aria-label="5 Sekunden weniger">−</button><b>${sec}<small>${e.sides ? 's je Seite' : 's'}</small></b><button data-act="genSec" data-i="${i}" data-d="5" aria-label="5 Sekunden mehr">＋</button></div>
      <button class="gbtn" data-act="genSwap" data-i="${i}" aria-label="Übung tauschen">↔<span class="gl"> Tauschen</span></button>
      <button class="gico" data-act="genMv" data-i="${i}" data-d="-1" aria-label="nach oben"${i ? '' : ' disabled'}>↑</button><button class="gico" data-act="genMv" data-i="${i}" data-d="1" aria-label="nach unten"${i < n - 1 ? '' : ' disabled'}>↓</button><button class="gico" data-act="genRm" data-i="${i}" aria-label="entfernen">✕</button></div></div>`;
}
function genResult() {
  const g = gen, mins = itemsMin(g.items), off = Math.abs(mins - g.min) > Math.max(1, g.min * 0.15);
  const gearTxt = gearOn() ? ` Ausrüstung: ${esc(GP[gearState().p].n)}.` : '';
  return `<div class="card pad gsum"><div class="row" style="align-items:flex-start"><div><b style="font-size:17px">${plural(g.items.length, 'Übung', 'Übungen')} · ca. ${mins} min</b><br><span class="small muted">Ziel ${g.min} min${off ? ' – jetzt ' + (mins > g.min ? 'länger' : 'kürzer') : ''} · ${esc(g.areas.map(genShort).join(', '))}</span></div>
      <button class="btn soft sm" data-act="genAgain" style="flex:none">↻ Neu mischen</button></div>
      ${g.notes.length ? `<div class="box warn" style="margin-top:10px">${g.notes.map(n => `<div>${esc(n)}</div>`).join('')}</div>` : ''}</div>
    <div class="section-t">Ablauf<span class="muted">tippen zum Ansehen</span></div>
    ${g.items.length ? g.items.map((it, i) => genItemRow(it, i, g.items.length)).join('') : '<div class="card empty"><div class="big">🤷</div><b>Keine passende Übung</b>Mit dieser Auswahl und deiner Ausrüstung gibt es nichts zu zeigen. Ändere Bereiche, Ort oder Ausrüstung.</div>'}
    <button class="btn soft" data-act="genAdd" style="margin-top:10px;width:100%">＋ Übung hinzufügen</button>
    <details class="card pad" style="margin-top:14px"><summary class="lnk">Warum diese Auswahl? ▾</summary><ul class="ul" style="margin-top:8px;--dot:var(--acc)">
      <li><b>Rangliste:</b> Pro Bereich kommen zuerst S-Übungen, dann A, dann B. Das Stufen-Zeichen zeigt die Einstufung.</li>
      <li><b>Favoriten ★</b> bekommen einen Bonus und rücken nach oben, solange sie zum Bereich passen.</li>
      <li><b>Zeit:</b> Übungen, die mehrere Bereiche gleichzeitig treffen, sind in kurzer Zeit im Vorteil. Die Zeiten sind so verteilt, dass Vorlauf und beide Seiten genau in deine Wunschlänge passen.</li>
      <li><b>Reihenfolge:</b> erst bewegen, dann dehnen, zum Schluss ausklingen – und nach Körperhaltung sortiert, damit du dich möglichst selten umpositionieren musst.</li>
      <li><b>Machbar:</b> Es werden nur Übungen gewählt, die du mit deiner Ausrüstung machen kannst.${gearTxt}</li></ul></details>
    <div class="field" style="margin-top:14px"><label>Name der Routine</label><input type="text" data-in="genName" value="${esc(g.name)}" placeholder="${esc(genDefaultName())}"></div>
    <div class="stack"><button class="btn primary" data-act="genSave" data-v="0"${g.items.length ? '' : ' disabled'}>Routine speichern</button><button class="btn soft" data-act="genSave" data-v="1"${g.items.length ? '' : ' disabled'}>Speichern &amp; starten</button><button class="btn plain" data-act="genBack">‹ Einstellungen ändern</button></div>`;
}
IN.genName = el => { if (gen) gen.name = el.value; };

/* ── Tauschen ── */
function genAlts(i) {
  const cur = E[gen.items[i][0]], inList = gen.items.map(x => x[0]);
  const ks = Object.keys(cur.tiers).filter(k => X.MGROUPS[k]), want = ks.filter(k => gen.areas.includes(k));
  const areas = want.length ? want : ks;
  const sc = e => {
    let s = 0; areas.forEach(k => { if (e.tiers[k] && GEN_TW[e.tiers[k]]) s += GEN_TW[e.tiers[k]]; });
    if (!s) return 0; if (S.favs[e.id]) s += GEN_FAV; if (e.ph === cur.ph) s += 0.8; if (e.pos === cur.pos) s += 0.8;
    return s;
  };
  return Object.values(E).filter(e => e.t === cur.t && e.id !== cur.id && !inList.includes(e.id) && canDo(e.id) && (!gen.nomat || e.pos === 'stand' || e.pos === 'sit')).map(e => [e, sc(e)]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1] || a[0].n.localeCompare(b[0].n)).slice(0, 14).map(x => x[0]);
}
function genSwapSheet(i) {
  gen.swapI = i; gen.alt = true;
  const cur = E[gen.items[i][0]], alts = genAlts(i);
  openSheet({ title: 'Übung tauschen', left: 'Zurück', onClose() { if (gen) gen.alt = false; }, body: `<p class="p" style="margin:0 4px 10px">Statt <b style="color:var(--t1)">${esc(cur.n)}</b> – gleiche Bereiche, nach Rangliste und Favoriten sortiert.</p>
    ${alts.length ? `<div class="card list">${alts.map(e => exRow(e.id, { act: 'genSwapTo', sub: genSubFor(e, cur), wrap: true })).join('')}</div>` : '<div class="card empty">Keine passende Alternative gefunden.</div>'}
    <button class="btn plain" data-act="genSwapAll" style="margin-top:12px;width:100%">🔍 Alle Dehnübungen durchsuchen</button>` });
}
function genSubFor(e) { const ks = Object.keys(e.tiers).filter(k => X.MGROUPS[k]), hit = ks.filter(k => gen.areas.includes(k)); return [(hit.length ? e.tiers[hit[0]] : e.tier) ? 'Stufe ' + (hit.length ? e.tiers[hit[0]] : e.tier) : '', (hit.length ? hit : ks).slice(0, 2).map(genShort).join(', '), genHoldTxt(e.id, e.hold)].filter(Boolean).join(' · '); }
// Neue Übung an die Stelle der alten; die Dauer bleibt etwa gleich
function genReplace(i, id) {
  const old = gen.items[i], eo = E[old[0]], en = E[id], oldCost = itemCost(eo, old[1]), prep = S.settings.prep, p2 = Math.min(3, prep);
  const sec = en.sides ? (oldCost - prep - p2) / 2 : oldCost - prep;
  gen.items[i] = [id, Math.max(15, Math.min(150, r5(sec)))];
}
function genInsert(id) {
  const e = E[id]; let at = gen.items.length;
  for (let j = 0; j < gen.items.length; j++) { const o = E[gen.items[j][0]]; if (o && flowCmp(e, o) < 0) { at = j; break; } }
  gen.items.splice(at, 0, [id, e.hold]);
}
function genSwapDone() { closeSheet(); if (gen.alt) closeSheet(); gen.swapI = null; genRender(); }

Object.assign(ACT, {
  genOpen() { genOpen(); },
  genMin(el) { gen.min = +el.dataset.v; genRender(); },
  genMinStep(el) { gen.min = Math.max(3, Math.min(45, gen.min + +el.dataset.d)); genRender(); },
  genArea(el) { const k = el.dataset.v, i = gen.areas.indexOf(k); if (i >= 0) gen.areas.splice(i, 1); else gen.areas.push(k); genRender(); },
  genAreaAll() { gen.areas = Object.keys(X.MGROUPS); genRender(); },
  genAreaNone() { gen.areas = []; genRender(); },
  genAreaNeed() { const n = areaNeed(); gen.areas = Object.keys(n).filter(k => n[k] >= 0.5); genRender(); },
  genFav(el) { gen.fav = el.dataset.v; genRender(); },
  genMat(el) { gen.nomat = el.dataset.v === '1'; genRender(); },
  genAct(el) { gen.act = el.dataset.v === '1'; genRender(); },
  genGo() {
    if (!gen.areas.length) return;
    const r = genBuild({ min: gen.min, areas: gen.areas, fav: gen.fav, nomat: gen.nomat, act: gen.act, seed: gen.seed });
    gen.items = r.items; gen.notes = r.notes; gen.step = 'result'; genRemember(); genRender(); gen.sh && ($('.sheet-body', gen.sh).scrollTop = 0);
  },
  genAgain() { gen.seed++; const r = genBuild({ min: gen.min, areas: gen.areas, fav: gen.fav, nomat: gen.nomat, act: gen.act, seed: gen.seed }); gen.items = r.items; gen.notes = r.notes; genRender(); toast('Neu gemischt'); },
  genBack() { gen.step = 'setup'; genRender(); gen.sh && ($('.sheet-body', gen.sh).scrollTop = 0); },
  genSec(el) { const it = gen.items[+el.dataset.i]; it[1] = Math.max(15, Math.min(180, it[1] + +el.dataset.d)); genRender(); },
  genMv(el) { const i = +el.dataset.i, j = i + +el.dataset.d; if (j < 0 || j >= gen.items.length) return; const t = gen.items[i]; gen.items[i] = gen.items[j]; gen.items[j] = t; genRender(); },
  genRm(el) { gen.items.splice(+el.dataset.i, 1); genRender(); },
  genSwap(el) { genSwapSheet(+el.dataset.i); },
  genSwapTo(el) { genReplace(gen.swapI, el.dataset.id); toast('Getauscht: ' + E[el.dataset.id].n); genSwapDone(); },
  genSwapAll() { openPicker({ title: 'Übung tauschen', act: 'genSwapPick', mob: true }); },
  genSwapPick(el) { genReplace(gen.swapI, el.dataset.id); toast('Getauscht: ' + E[el.dataset.id].n); genSwapDone(); },
  genAdd() { openPicker({ title: 'Übung hinzufügen', act: 'genAddPick', mob: true }); },
  genAddPick(el) { genInsert(el.dataset.id); closeSheet(); genRender(); toast(E[el.dataset.id].n + ' hinzugefügt'); },
  genSave(el) {
    if (!gen.items.length) return;
    const r = { id: 'c_' + uid(), n: (gen.name || '').trim() || genDefaultName(), e: '✨', d: 'Zusammengestellt · ' + gen.areas.map(genShort).slice(0, 4).join(', '), items: gen.items.map(x => x.slice()), gen: { min: gen.min, areas: gen.areas.slice() } };
    S.routines.push(r); save(); genRemember(); closeAllSheets(); ui.mob.sub = 'routines'; render(); toast('Routine gespeichert');
    if (el.dataset.v === '1') startPlayer(r);
  }
});
