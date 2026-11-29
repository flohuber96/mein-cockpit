'use strict';
/* ═══ AUSRÜSTUNG: Profile (Alles · Zuhause · Studio · Unterwegs · Ohne Geräte),
   Machbarkeit je Übung, gleichwertiger Ersatz in Vorlagen und Routinen ═══ */

const GP = {
  all: { n: 'Alles', e: '♾️', fixed: true, d: 'Kein Filter – alle Übungen werden angezeigt.' },
  home: { n: 'Zuhause', e: '🏠' },
  gym: { n: 'Studio', e: '🏢' },
  travel: { n: 'Unterwegs', e: '🧳' },
  none: { n: 'Ohne Geräte', e: '🙌', fixed: true, have: ['mat', 'chair'], d: 'Nur Körpergewicht – mit Matte zum Hinlegen und Stuhl, aber ohne Hanteln, Bänder oder Geräte (Wand, Türrahmen und Handtuch sind immer da).' },
  stand: { n: 'Nur stehend', e: '🧍', fixed: true, have: [], d: 'Keine Matte, kein Hinlegen, kein Stuhl: nur Übungen im Stehen – für Büro, Reise und überall, wo du dich nicht auf den Boden legen willst.' }
};
function gearState() {
  if (!S.gear || !S.gear.sets) S.gear = { p: 'all', sets: JSON.parse(JSON.stringify(X.GEAR_PRESETS)) };
  const g = S.gear;
  if (!g.v || g.v < 2) { // Version 2: Kurzhanteln leicht/schwer getrennt, Matte und Stuhl wählbar
    Object.keys(g.sets).forEach(k => { const a = g.sets[k], i = a.indexOf('db'); if (i >= 0) a.splice(i, 1, 'dbl', 'dbh'); });
    g.sets.gym = Object.keys(X.GEAR);
    ['home', 'travel'].forEach(k => { g.sets[k] = g.sets[k] || []; ['mat', 'chair'].forEach(x => { if (!g.sets[k].includes(x)) g.sets[k].push(x); }); });
    if (g.p === 'stand' || !GP[g.p]) g.p = 'all';
    g.v = 2;
  }
  return g;
}
// null = kein Filter
function gearHave() { const g = gearState(); return g.p === 'all' ? null : GP[g.p] && GP[g.p].have ? GP[g.p].have : (g.sets[g.p] || []); }
function missing(id) {
  const e = E[id], h = gearHave();
  if (!e || !e.req || !h) return [];
  return e.req.filter(grp => !grp.some(k => h.includes(k)));
}
const canDo = id => !missing(id).length;
const gearName = k => X.GEAR[k] ? X.GEAR[k].n.split(' (')[0] : k;
const missTxt = id => missing(id).map(g => g.map(gearName).join(' oder ')).join(' + ');
const gearOn = () => gearState().p !== 'all';
const doable = () => Object.keys(E).filter(canDo).length;

// Bester machbarer Ersatz: gleicher Hauptmuskel/gleiche Gruppe, gleiche Art, möglichst hohe Einstufung
function altFor(id, avoid) {
  const e = E[id]; if (!e) return null;
  const ord = 'SABCD', mob = e.t === 'mob';
  let best = null, bs = -1;
  Object.values(E).forEach(c => {
    if (c.id === id || (avoid && avoid.includes(c.id)) || !canDo(c.id) || 'CD'.includes(c.tier) || (c.t === 'mob') !== mob) return;
    let sc = 0;
    if (c.m[0] === e.m[0]) sc += 6;
    if (e.grp && c.tiers[e.grp]) sc += 4 + (4 - ord.indexOf(c.tiers[e.grp]));
    sc += c.m.filter(m => e.m.includes(m)).length * 1.5;
    if (c.t === e.t) sc += 2;
    if (c.tr === e.tr) sc += 1;
    sc += (4 - ord.indexOf(c.tier)) * 0.5;
    if (sc > bs && (c.m[0] === e.m[0] || (e.grp && c.tiers[e.grp]) || c.m.some(m => e.m.includes(m)))) { bs = sc; best = c.id; }
  });
  return best;
}
// Vorlagen ({x,…}) und Routinen ([x, s]) an die Ausrüstung anpassen
function resolveItems(items) {
  const used = items.map(it => Array.isArray(it) ? it[0] : it.x);
  return items.map(it => {
    const x = Array.isArray(it) ? it[0] : it.x;
    if (!E[x] || canDo(x)) return it;
    const a = altFor(x, used);
    if (a) used.push(a);
    if (Array.isArray(it)) return a ? Object.assign([a, it[1]], { orig: x }) : Object.assign(it.slice(), { na: 1 });
    if (!a) return Object.assign({}, it, { na: 1 });
    const n = Object.assign({}, it, { x: a, orig: x }), ea = E[a];
    if ((ea.tr === 't' || ea.tr === 'wt') && !n.sec) { n.sec = ea.hold; delete n.r; }
    if (ea.tr !== 't' && ea.tr !== 'wt' && n.sec) { delete n.sec; n.r = ea.dose.replace(/^\d+×\s*/, ''); }
    return n;
  });
}
const swapNote = (orig, it) => it.na ? `⚠️ nicht machbar – fehlt: ${missTxt(orig)}` : `↔ statt ${E[orig].n} (fehlt: ${missTxt(orig)})`;

/* ── Übung tauschen: Alternativen aus demselben Bereich bzw. mit ähnlicher Funktion ──
   Sortierung: gleicher Hauptmuskel › gleiche Zielgruppe (nach Rangliste) › gemeinsame Muskeln › gleiche Art/Haltung. */
function altsFor(id, o) {
  o = o || {};
  const e = E[id]; if (!e) return [];
  const ord = 'SABCD', ks = Object.keys(e.tiers), avoid = o.avoid || [];
  const out = [];
  Object.values(E).forEach(c => {
    if (c.id === id || avoid.includes(c.id) || c.tier === 'D' || (c.t === 'mob') !== (e.t === 'mob')) return;
    if (!o.all && !canDo(c.id)) return;
    let sc = 0; const why = [];
    const shared = ks.filter(k => c.tiers[k]);
    if (c.m[0] === e.m[0]) { sc += 6; why.push('gleicher Hauptmuskel'); }
    else if (c.m.slice(0, 2).includes(e.m[0]) || e.m.slice(0, 2).includes(c.m[0])) sc += 3;
    if (shared.length) { sc += 4 + (4 - ord.indexOf(c.tiers[shared[0]])) + (shared.length - 1); why.push((X.GROUPS[shared[0]] || X.MGROUPS[shared[0]] || {}).n || ''); }
    const mm = c.m.filter(m => e.m.includes(m)).length; sc += mm * 1.5;
    if (c.t === e.t) sc += 2; else if (e.t !== 'mob') sc += 0.5;
    if (c.tr === e.tr) sc += 1;
    if (e.pos && c.pos === e.pos) sc += 0.8;
    if (!!c.sides === !!e.sides) sc += 0.4;
    if (S.favs[c.id]) sc += 1.2;
    sc += (4 - ord.indexOf(c.tier || 'D')) * 0.5;
    if (!(c.m[0] === e.m[0] || shared.length || mm)) return;
    out.push({ e: c, sc, why: why.filter(Boolean) });
  });
  return out.sort((a, b) => b.sc - a.sc || a.e.n.localeCompare(b.e.n)).slice(0, o.n || 14);
}
// Tausch-Dialog: onPick(neueId) wird mit der gewählten Übung aufgerufen
let swp = null;
function swapSheet(id, onPick, o) {
  o = o || {};
  const e = E[id]; if (!e) return;
  swp = { id, onPick, mob: e.t === 'mob', avoid: o.avoid || [] };
  const alts = altsFor(id, { avoid: swp.avoid, n: 14 });
  openSheet({
    title: 'Übung tauschen', left: 'Abbrechen', onClose() { swp = null; },
    body: `<div class="row" style="justify-content:flex-start;gap:12px;margin:2px 2px 12px">${Moves.has(id) ? `<span class="thw" style="width:76px;height:60px"><span class="th" data-mvs="${id}"></span></span>` : ''}<span><b>${esc(e.n)}</b><br><span class="small muted">${esc(e.m.slice(0, 3).map(nm).join(', '))}</span></span></div>
      <p class="p" style="margin:0 4px 10px">Gleicher Bereich oder ähnliche Funktion – sortiert nach Rangliste und Favoriten.${gearOn() ? ' Es werden nur Übungen gezeigt, die mit deiner Ausrüstung gehen.' : ''}</p>
      ${alts.length ? `<div class="card list">${alts.map(a => exRow(a.e.id, { act: 'swapTo', sub: [a.e.tier ? 'Stufe ' + a.e.tier : '', a.why[0] || '', a.e.t === 'mob' ? genHoldTxt(a.e.id, a.e.hold) : a.e.dose && a.e.dose !== '–' ? a.e.dose : ''].filter(Boolean).join(' · '), wrap: true })).join('')}</div>` : '<div class="card empty">Keine passende Alternative gefunden – such unten in allen Übungen.</div>'}
      <button class="btn plain" data-act="swapAll" style="margin-top:12px;width:100%">🔍 Alle ${swp.mob ? 'Dehnübungen' : 'Übungen'} durchsuchen</button>`
  });
}

/* ── Oberfläche ── */
function gearChip() {
  const g = gearState(), p = GP[g.p];
  return `<button class="chip gearchip${g.p !== 'all' ? ' on' : ''}" data-act="gear">🧰 ${esc(p.n)}${g.p !== 'all' ? ` · ${doable()}/${Object.keys(E).length}` : ''} ▾</button>`;
}
function gearBody() {
  const g = gearState(), p = GP[g.p], have = gearHave();
  const grid = !p.fixed ? `<div class="sec" style="margin:14px 4px 8px">Was hast du ${g.p === 'gym' ? 'im Studio' : g.p === 'travel' ? 'unterwegs dabei' : 'zu Hause'}?</div>
    ${Object.entries(X.GEAR_CATS).map(([c, cn]) => `<div class="gearcat">${esc(cn)}</div><div class="gear">${Object.entries(X.GEAR).filter(([, v]) => v.c === c).map(([k, v]) => `<button class="gi${have.includes(k) ? ' on' : ''}" data-act="gearTog" data-k="${k}"><span>${v.e}</span><b>${esc(v.n)}</b><i>${have.includes(k) ? '✓' : ''}</i></button>`).join('')}</div>`).join('')}
    <p class="small muted" style="margin:10px 4px 0">Wand, Türrahmen, Handtuch und Besenstiel setzt die App immer voraus. Ohne <b>Matte</b> bekommst du nur Übungen im Stehen, ohne <b>Stuhl</b> keine Sitzübungen. „Kurzhanteln leicht“ reichen für Schulter, Arme und Zug; für Kniebeugen, Kreuzheben und Rudern brauchst du schwere.</p>` : `<p class="p" style="margin:14px 4px 0">${p.d}</p>`;
  const nE = Object.keys(E).length, nD = doable();
  return `<div class="seg" style="grid-auto-flow:row;grid-template-columns:repeat(3,1fr)">${Object.entries(GP).map(([k, v]) => `<button data-act="gearP" data-v="${k}" class="${g.p === k ? 'on' : ''}">${v.e} ${v.n}</button>`).join('')}</div>
    <div class="card pad"><div class="row"><span><b>${nD} von ${nE} Übungen machbar</b><br><span class="small muted">${g.p === 'all' ? 'Filter aus' : 'Listen, Plan und Empfehlungen zeigen nur Machbares. Vorlagen und Routinen tauschen fehlende Übungen automatisch gegen gleichwertige.'}</span></span></div>
      <div class="meter" style="margin-top:10px"><i style="width:${Math.round(nD / nE * 100)}%"></i></div></div>
    ${grid}
    <button class="btn primary" data-act="gearDone" style="margin-top:16px;width:100%">Fertig</button>`;
}
function gearSheet() { openSheet({ title: 'Meine Ausrüstung', body: gearBody(), onClose() { keepScroll(render); } }); }

Object.assign(ACT, {
  gear() { gearSheet(); },
  gearP(el) { const g = gearState(); g.p = el.dataset.v; g.t = 1; save(); sheetBody(gearBody()); },
  gearTog(el) {
    const g = gearState(), k = el.dataset.k, a = g.sets[g.p] = g.sets[g.p] || [];
    const i = a.indexOf(k); if (i >= 0) a.splice(i, 1); else a.push(k);
    save(); const y = $('.sheet-body', topSheet()).scrollTop; sheetBody(gearBody()); $('.sheet-body', topSheet()).scrollTop = y;
  },
  gearDone() { gearState().t = 1; save(); closeSheet(); },
  gearShowNA() { ui.gearShow = !ui.gearShow; keepScroll(render); },
  swapTo(el) { if (!swp) return; const fn = swp.onPick, id = el.dataset.id; closeSheet(); fn(id); },
  swapAll() { if (swp) openPicker({ title: 'Übung tauschen', act: 'swapPick', mob: swp.mob }); },
  swapPick(el) { if (!swp) return; const fn = swp.onPick, id = el.dataset.id; closeSheet(); closeSheet(); fn(id); }
});
