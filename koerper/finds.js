'use strict';
/* ═══════════════════════════════════════════════════════════════════════════
   BEFUNDE: Schmerzen · Blockaden · Schwächen
   - direkt in der Mobility (Tab „Befunde“) und mitten in einer Routine eintragbar
   - Stelle auf der Körperkarte antippen (markiert) oder aus der Liste wählen,
     zusätzlich mit eigenen Worten beschreiben
   - Verlauf pro Befund, „besser/erledigt“, Sicherung online (S.finds)
   - Bericht für Claude: strukturierter Text, aus dem sich Hypothesen/Diagnosen
     ableiten lassen (keine ärztliche Diagnose)
   ═══════════════════════════════════════════════════════════════════════════ */
const FK = {
  pain: { n: 'Schmerz', e: '🔴', role: 'pain', col: 'var(--c-pain)', hint: 'Es tut weh – stechend, ziehend, brennend, dumpf …', lv: 'Wie stark ist der Schmerz?', z: ['kein', 'leicht', 'mittel', 'stark'] },
  block: { n: 'Blockade', e: '🟠', role: 'tight', col: 'var(--c-tight)', hint: 'Steif, eingeschränkt, „klemmt“ – die Bewegung geht nicht so weit wie sonst oder wie auf der anderen Seite.', lv: 'Wie stark eingeschränkt?', z: ['frei', 'leicht', 'deutlich', 'blockiert'] },
  weak: { n: 'Schwäche', e: '🔵', role: 'weak', col: 'var(--c-weak)', hint: 'Kraftlos, instabil, gibt nach oder ermüdet sehr schnell.', lv: 'Wie ausgeprägt ist die Schwäche?', z: ['keine', 'leicht', 'deutlich', 'sehr stark'] }
};
const FK_ORD = ['pain', 'block', 'weak'];
const SIDE_TXT = { L: 'links', R: 'rechts', B: 'beidseitig' };
const fOpen = () => (S.finds || []).filter(f => !f.res);
const fPlace = f => (f.r && info(f.r) ? nm(f.r) : f.loc || 'Stelle ohne Namen') + (f.side && f.side !== 'B' ? ' ' + SIDE_TXT[f.side] : f.side === 'B' ? ' beidseitig' : '');
const fDate = ts => fmtDate(new Date(ts));
const fAge = f => { const d = Math.max(0, Math.round((Date.now() - f.ts) / DAY)); return d === 0 ? 'seit heute' : d === 1 ? 'seit gestern' : d < 14 ? `seit ${d} Tagen` : d < 70 ? `seit ${Math.round(d / 7)} Wochen` : `seit ${Math.round(d / 30)} Monaten`; };

/* ── Karte: alle offenen Befunde markiert ── */
function findsHL(list) {
  const hl = {}, pr = { pain: 3, block: 2, weak: 1 };
  list.forEach(f => {
    if (!f.r || !info(f.r)) return;
    const o = { role: FK[f.k].role, side: f.side || 'B', o: (0.4 + 0.055 * (f.lvl || 5)).toFixed(2) }, c = hl[f.r];
    if (!c) hl[f.r] = o;
    else { if (c.side !== o.side) c.side = 'B'; if (pr[f.k] > (pr[Object.keys(FK).find(k => FK[k].role === c.role)] || 0)) { c.role = o.role; c.o = o.o; } }
  });
  return hl;
}
const fLegend = list => { const l = {}; FK_ORD.forEach(k => { if (list.some(f => f.k === k)) l[FK[k].role] = FK[k].n; }); return l; };

/* ── Tab „Befunde“ in der Mobility ── */
function mFinds() {
  const all = S.finds || [], open = all.filter(f => !f.res).sort((a, b) => (b.lvl || 0) - (a.lvl || 0)), done = all.filter(f => f.res).sort((a, b) => b.res - a.res);
  const row = f => {
    const a = f.h || [], d = a.length > 1 ? a[a.length - 1][1] - a[a.length - 2][1] : 0, k = FK[f.k];
    return `<button class="li" data-act="findEdit" data-id="${esc(f.id)}"><span class="lvl" style="background:${k.col}">${f.res ? '✓' : f.lvl}</span><span class="bd"><b>${k.e} ${esc(fPlace(f))}</b><small class="clip">${esc(k.n)} · ${fAge(f)}${f.loc && f.r ? ' · ' + esc(f.loc) : ''}${f.note ? ' · ' + esc(f.note) : ''}</small></span>${f.res ? '' : `<span class="rt">${d < 0 ? '<span style="color:var(--ok)">▼ besser</span>' : d > 0 ? '<span style="color:var(--c-pain)">▲ stärker</span>' : ''}</span>`}</button>`;
  };
  const hl = findsHL(open);
  return `<button class="gencta" data-act="findNew"><span class="gx">🩹</span><span class="bd"><b>Befund eintragen</b><small>Schmerz, Blockade oder Schwäche an einer Körperstelle festhalten – mit Karte und eigener Beschreibung.</small></span><span class="go">›</span></button>
    <div class="fquick">${FK_ORD.map(k => `<button class="chip" data-act="findNew" data-k="${k}">${FK[k].e} ${FK[k].n}</button>`).join('')}</div>
    <div class="section-t">Körperkarte<span class="muted">${plural(open.length, 'offener Befund', 'offene Befunde')}</span></div>
    <div class="card mapcard">${bodySVG({ view: ui.mob.fview || 'both', hl, tap: 'find' })}${open.length ? legend(fLegend(open), '') : ''}
      <p class="small muted" style="margin:4px 8px 8px">${open.length ? 'Farbige Bereiche sind deine offenen Befunde. ' : ''}Tippe auf eine Stelle, um dort einen neuen Befund einzutragen.</p></div>
    <div class="section-t">Offen<span class="muted">${open.length}</span></div>
    ${open.length ? `<div class="card list">${open.map(row).join('')}</div>` : '<div class="card empty"><div class="big">✅</div><b>Nichts offen</b>Trag ein, was dich einschränkt – so lässt sich später erkennen, was sich bessert und was nicht.</div>'}
    <div class="card pad" style="margin-top:14px"><div class="row" style="align-items:flex-start;gap:12px"><span style="font-size:28px">🧠</span><span style="flex:1"><b>Mit Claude auswerten</b><br><span class="small muted">Aus deinen Befunden, Tests und deinem Training entsteht ein Bericht. Den kopierst du in Claude und bekommst mögliche Ursachen, Rückfragen und passende Übungen.</span></span></div>
      <div class="stack" style="margin-top:12px"><button class="btn primary" data-act="findReport"${all.length ? '' : ' disabled'}>🧠 Bericht für Claude</button></div>
      <p class="note" style="margin-top:8px">Das ist eine Einordnung, keine ärztliche Diagnose. Bei Kribbeln, Taubheit, Lähmungszeichen, nächtlichen oder zunehmenden Schmerzen bitte ärztlich abklären lassen.</p></div>
    ${done.length ? `<div class="section-t">Erledigt<span class="muted">${done.length}</span></div><div class="card list">${done.map(row).join('')}</div>` : ''}`;
}

/* ── Befund eintragen / bearbeiten ── */
let fe = null;
function findOpen(o) {
  o = o || {};
  const ex = o.id ? (S.finds || []).find(f => f.id === o.id) : null;
  fe = ex ? { id: ex.id, k: ex.k, r: ex.r || null, side: ex.side || 'B', lvl: ex.lvl || 5, loc: ex.loc || '', note: ex.note || '', when: (ex.when || []).slice(), h: (ex.h || []).slice(), res: ex.res || null, ts: ex.ts }
    : { id: null, k: o.k || 'pain', r: o.r || null, side: o.side || 'B', lvl: o.lvl || 5, loc: '', note: '', when: [], h: [], res: null, from: o.from || null };
  fe.view = o.r && E[o.from] ? (E[o.from].pos === 'prone' ? 'back' : 'both') : 'both'; fe.deep = !!(fe.r && D.M[fe.r] && D.M[fe.r].deep);
  openSheet({ title: ex ? 'Befund ansehen' : 'Neuer Befund', left: 'Abbrechen', right: '<button class="lnk r" data-act="findSave">Speichern</button>', onClose() { fe = null; }, body: feBody() });
}
function feSpark(f) {
  const a = f.h || []; if (a.length < 2) return '';
  const W = 280, H = 56, t0 = fromKey(a[0][0]).getTime(), t1 = fromKey(a[a.length - 1][0]).getTime(), x = k => 8 + (t1 > t0 ? (fromKey(k).getTime() - t0) / (t1 - t0) : 1) * (W - 16), y = v => 6 + (1 - v / 10) * (H - 14), col = FK[f.k].col, d = a[a.length - 1][1] - a[0][1];
  return `<div class="card pad" style="margin-bottom:12px"><div class="sec">Verlauf seit ${fmtDate(fromKey(a[0][0]))}</div><svg viewBox="0 0 ${W} ${H}" class="spark" style="height:56px"><polyline style="stroke:${col}" points="${a.map(p => x(p[0]).toFixed(1) + ',' + y(p[1]).toFixed(1)).join(' ')}"/>${a.map((p, i) => `<circle style="fill:${col}" cx="${x(p[0]).toFixed(1)}" cy="${y(p[1]).toFixed(1)}" r="${i === a.length - 1 ? 4 : 2.5}"/>`).join('')}</svg>
    <p class="small" style="color:${d < 0 ? 'var(--ok)' : d > 0 ? 'var(--c-pain)' : 'var(--t2)'}">${d < 0 ? `Besser geworden: ${a[0][1]} → ${a[a.length - 1][1]}` : d > 0 ? `Stärker geworden: ${a[0][1]} → ${a[a.length - 1][1]}` : 'Unverändert.'}</p></div>`;
}
function feBody() {
  const k = FK[fe.k], reg = fe.r && info(fe.r), hl = reg ? { [fe.r]: { role: k.role, side: fe.side, o: 0.9 } } : {};
  const chipRow = (act, list, cur, lbl) => `<div class="chips">${list.map(v => `<button class="chip${(Array.isArray(cur) ? cur.includes(v) : cur === v) ? ' on' : ''}" data-act="${act}" data-v="${esc(v)}">${esc(lbl ? lbl[v] : v)}</button>`).join('')}</div>`;
  const sev = FK[fe.k].z[fe.lvl === 0 ? 0 : fe.lvl <= 3 ? 1 : fe.lvl <= 6 ? 2 : 3];
  return `${feSpark(fe)}
    <div class="seg">${FK_ORD.map(x => `<button data-act="feKind" data-v="${x}" class="${fe.k === x ? 'on' : ''}">${FK[x].e} ${FK[x].n}</button>`).join('')}</div>
    <p class="small muted" style="margin:-4px 4px 12px">${k.hint}</p>
    <div class="section-t" style="margin-top:0">Wo?<span class="muted">Stelle antippen</span></div>
    <div class="card mapcard"><div class="mapbar"><div class="seg sm">${[['both', 'Beide'], ['front', 'Vorne'], ['back', 'Hinten']].map(([v, n]) => `<button data-act="feView" data-v="${v}" class="${fe.view === v ? 'on' : ''}">${n}</button>`).join('')}</div>
      <div class="seg sm"><button data-act="feDeep" data-v="0" class="${fe.deep ? '' : 'on'}">Oberfläche</button><button data-act="feDeep" data-v="1" class="${fe.deep ? 'on' : ''}">Tief</button></div></div>
      ${bodySVG({ view: fe.view, hl, deep: fe.deep, tap: 'find' })}</div>
    <div class="fsel${reg ? ' on' : ''}" style="${reg ? `border-color:${k.col}` : ''}">${reg ? `<i style="background:${k.col}"></i><span><b>${k.e} ${esc(reg.n)}</b> · ${SIDE_TXT[fe.side]}<br><small>${k.n} · ${esc(reg.kind === 'm' ? 'Muskel' : 'Gelenk')}</small></span><button class="lnk" data-act="feClear">ändern</button>` : '<span class="muted">Noch keine Stelle gewählt – tippe sie oben auf der Karte an, wähle sie unten aus der Liste oder beschreibe sie mit eigenen Worten.</span>'}</div>
    <details class="card pad" style="margin:10px 0"><summary class="lnk">Lieber aus der Liste wählen ▾</summary>
      ${M_GROUPS.map(([g, ids]) => `<div class="sec" style="margin-top:10px">${g}</div><div class="chips">${ids.map(id => `<button class="chip${fe.r === id ? ' on' : ''}" data-act="feReg" data-id="${id}">${esc(nm(id))}</button>`).join('')}</div>`).join('')}
      <div class="sec" style="margin-top:10px">Gelenke</div><div class="chips">${J_ORDER.map(id => `<button class="chip${fe.r === id ? ' on' : ''}" data-act="feReg" data-id="${id}">${esc(nm(id))}</button>`).join('')}</div></details>
    <div class="field"><label>Seite</label>${chipRow('feSide', ['L', 'R', 'B'], fe.side, SIDE_TXT)}</div>
    <div class="field"><label>Stelle in eigenen Worten</label><input type="text" data-in="feLoc" value="${esc(fe.loc)}" placeholder="z. B. außen am Knie, unterhalb der Kniescheibe" autocomplete="off"></div>
    <div class="field"><label>${k.lv}</label><div class="card pad"><div class="flv"><button data-act="feLvl" data-d="-1" aria-label="weniger">−</button><div class="range"><input type="range" min="1" max="10" step="1" value="${fe.lvl}" data-in="feLvlR" style="background:linear-gradient(90deg,var(--card2),${k.col})"><b id="feLvlV" style="color:${k.col}">${fe.lvl}</b></div><button data-act="feLvl" data-d="1" aria-label="mehr">＋</button></div><p class="small muted" id="feSev" style="margin-top:6px;text-align:center">${sev} (1 = kaum spürbar, 10 = extrem)</p></div></div>
    <div class="field"><label>Wann tritt es auf? (mehrere möglich)</label>${chipRow('feWhen', D.PAIN_WHEN, fe.when)}</div>
    <div class="field"><label>Beschreibung</label><textarea id="feNote" rows="3" data-in="feNote" placeholder="z. B. seit 2 Wochen, nach langen Ausfahrten schlimmer, Treppensteigen geht nicht schmerzfrei …">${esc(fe.note)}</textarea></div>
    <div class="box red" id="feWarn" ${fe.when.includes('nachts') ? '' : 'hidden'} style="margin-bottom:12px;font-size:14px">🚩 Nächtliche Schmerzen, Kribbeln, Taubheit oder Kraftverlust sollten ärztlich abgeklärt werden – besonders, wenn sie zunehmen.</div>
    <div class="stack"><button class="btn primary" data-act="findSave">Speichern</button>
      ${fe.id ? `<button class="btn soft" data-act="findRes">${fe.res ? '↺ Wieder öffnen' : '✓ Ist wieder gut / erledigt'}</button><button class="btn danger" data-act="findDel">Befund löschen</button>` : ''}
      ${reg ? `<button class="btn plain" data-act="st" data-id="${fe.r}">ℹ️ Mehr über ${esc(reg.n)}</button>` : ''}</div>`;
}
function feRender() { const sh = topSheet(); if (!sh || !fe) return; const b = $('.sheet-body', sh), y = b.scrollTop, open = $('details', b) && $('details', b).open; b.innerHTML = feBody(); if (open) $('details', b).open = true; b.scrollTop = y; }
function feSetReg(id, side) {
  if (!info(id)) return;
  fe.r = id; if (side && side !== 'C') fe.side = side; else if (side === 'C') fe.side = 'B';
  if (D.M[id] && D.M[id].deep) fe.deep = true;
  feRender(); vib(8);
}
MAPTAP.find = (id, side) => {
  if (fe) { feSetReg(id, side); return; }
  findOpen({ r: id, side: side === 'C' ? 'B' : side, k: 'pain' });
};
IN.feLoc = el => { if (fe) fe.loc = el.value; };
IN.feNote = el => { if (fe) fe.note = el.value; };
IN.feLvlR = el => { if (!fe) return; fe.lvl = +el.value; const b = $('#feLvlV'); if (b) b.textContent = el.value; const s = $('#feSev'); if (s) s.textContent = FK[fe.k].z[fe.lvl <= 3 ? 1 : fe.lvl <= 6 ? 2 : 3] + ' (1 = kaum spürbar, 10 = extrem)'; };

/* ── Bericht für Claude ── */
function findsReport() {
  const all = (S.finds || []).slice().sort((a, b) => (a.res ? 1 : 0) - (b.res ? 1 : 0) || (b.lvl || 0) - (a.lvl || 0)), L = [];
  const d = new Date(), line = f => {
    const h = f.h || [], tr = h.length > 1 ? ` · Verlauf: ${h.slice(-6).map(x => x[1]).join(' → ')} (${h.length > 1 ? fmtDate(fromKey(h[0][0])) + ' bis ' + fmtDate(fromKey(h[h.length - 1][0])) : ''})` : '';
    const r = f.r && info(f.r), what = r ? `${r.n} (${r.kind === 'm' ? 'Muskel' : 'Gelenk'})` : '';
    return `- ${FK[f.k].n}: ${[what, f.side ? SIDE_TXT[f.side] : '', f.loc ? 'Stelle: „' + f.loc + '“' : ''].filter(Boolean).join(', ')} · Stärke ${f.lvl}/10 · ${fAge(f)}${f.when && f.when.length ? ' · tritt auf: ' + f.when.join(', ') : ''}${tr}${f.note ? '\n  Beschreibung: ' + f.note : ''}${f.res ? `\n  Status: erledigt/besser seit ${fDate(f.res)}` : ''}`;
  };
  L.push('Ich bin Freizeitsportler (Radfahren, Krafttraining, Mobility) und führe in einer Trainings-App ein Protokoll über Schmerzen, Blockaden und Schwächen. Bitte werte es aus wie ein erfahrener Sportphysiotherapeut: ordne ein, was dahinterstecken kann, und sag mir, was ich tun oder prüfen sollte. Das ist keine ärztliche Untersuchung – nenne Hypothesen mit Wahrscheinlichkeit, keine Gewissheiten.', '');
  L.push(`# Meine Befunde (Stand ${d.getDate()}.${d.getMonth() + 1}.${d.getFullYear()})`);
  const open = all.filter(f => !f.res), res = all.filter(f => f.res);
  L.push(open.length ? '## Aktuell offen' : '## Aktuell offen\n(keine)', ...open.map(line));
  if (res.length) L.push('', '## Zuletzt erledigt / besser', ...res.slice(0, 8).map(line));
  const pains = activePains();
  if (pains.length) L.push('', '## Beschwerden aus meinem Körper-Check', ...pains.map(([id, p]) => `- ${nm(id)} (${SIDE_TXT[p.side] || 'beidseitig'}): ${p.type || 'Schmerz'}, ${p.lvl}/10${p.when && p.when.length ? ', tritt auf: ' + p.when.join(', ') : ''}${p.note ? ' – ' + p.note : ''}`));
  const f = profile(), tight = Object.keys(f).filter(i => f[i].tight), weak = Object.keys(f).filter(i => f[i].weak);
  if (tight.length || weak.length) {
    L.push('', '## Selbsttests (Körper-Check)');
    if (tight.length) L.push('- eingeschränkt / verkürzt: ' + tight.map(nm).join(', '));
    if (weak.length) L.push('- schwach / gehemmt: ' + weak.map(nm).join(', '));
    const bad = Object.entries(S.tests).map(([tid, oi]) => { const t = D.T[tid], o = t && t.opts[oi]; return o && o.s ? `${t.n}: ${o.l}` : null; }).filter(Boolean);
    if (bad.length) L.push('- auffällige Tests: ' + bad.join('; '));
  }
  const from = Date.now() - 28 * DAY, ss = S.sessions.filter(x => x.s >= from), rd = S.rides.filter(r => r.s >= from);
  L.push('', '## Training der letzten 4 Wochen', `- Krafttraining: ${ss.filter(x => x.k === 'kraft').length} Einheiten · Mobility: ${ss.filter(x => x.k === 'mob').length} Einheiten (${fmtMin(ss.filter(x => x.k === 'mob').reduce((a, x) => a + (x.sec || 0) / 60, 0))}) · Rad: ${rd.length} Fahrten, ${Math.round(rd.reduce((a, r) => a + (r.km || 0), 0))} km`);
  const rec = ss.filter(x => x.k === 'kraft').slice(-3).map(x => `${fDate(x.s)}: ${x.ex.map(e => E[e.x] ? E[e.x].n : e.x).slice(0, 6).join(', ')}`);
  if (rec.length) L.push('- letzte Krafteinheiten: ' + rec.join(' | '));
  L.push('', '# Was ich von dir brauche',
    '1. Gibt es Muster oder Zusammenhänge zwischen den Befunden (z. B. gleiche Muskelkette, Ausgleichsbewegungen, Seitenunterschiede)?',
    '2. Mögliche Ursachen je Befund, nach Wahrscheinlichkeit geordnet, jeweils mit kurzer Begründung.',
    '3. Welche Rückfragen musst du mir stellen, um besser einzugrenzen? Stell sie mir gleich.',
    '4. Einfache Tests, die ich selbst machen kann, um Hypothesen zu prüfen.',
    '5. Welche Mobility-, Aktivierungs- und Kräftigungsübungen passen, was sollte ich vorerst meiden?',
    '6. Warnzeichen, bei denen ich zum Arzt oder zur Physiotherapie gehen sollte – und ob etwas davon bei mir schon zutrifft.');
  return L.join('\n');
}
function findReportSheet() {
  const txt = findsReport();
  openSheet({
    title: 'Bericht für Claude', body: `<p class="p" style="margin:0 4px 10px">Kopiere den Bericht und füge ihn in Claude ein – dort bekommst du die Auswertung und kannst nachfragen. Die Daten verlassen die App nur, wenn du sie selbst einfügst.</p>
      <div class="stack" style="margin-bottom:10px"><button class="btn primary" data-act="findCopy">📋 Bericht kopieren</button><button class="btn soft" data-act="findClaude">↗ Kopieren und Claude öffnen</button></div>
      <textarea readonly rows="14" id="repTxt" style="font-size:13px;line-height:1.4">${esc(txt)}</textarea>`
  });
}

Object.assign(ACT, {
  findNew(el) { findOpen({ k: el.dataset.k || 'pain' }); },
  findEdit(el) { findOpen({ id: el.dataset.id }); },
  feKind(el) { fe.k = el.dataset.v; feRender(); },
  feView(el) { fe.view = el.dataset.v; feRender(); },
  feDeep(el) { fe.deep = el.dataset.v === '1'; feRender(); },
  feReg(el) { feSetReg(el.dataset.id, null); },
  feClear() { fe.r = null; feRender(); },
  feSide(el) { fe.side = el.dataset.v; feRender(); },
  feWhen(el) { const v = el.dataset.v; fe.when = fe.when.includes(v) ? fe.when.filter(x => x !== v) : fe.when.concat(v); el.classList.toggle('on'); const w = $('#feWarn'); if (w) w.hidden = !fe.when.includes('nachts'); },
  feLvl(el) { fe.lvl = Math.max(1, Math.min(10, fe.lvl + +el.dataset.d)); const r = $('input[data-in="feLvlR"]'); if (r) r.value = fe.lvl; IN.feLvlR({ value: fe.lvl }); },
  findSave() {
    if (!fe) return;
    if (!fe.r && !fe.loc.trim()) { toast('Wähle die Stelle auf der Karte oder beschreibe sie'); return; }
    S.finds = S.finds || [];
    const day = today(), now = Date.now();
    let f = fe.id ? S.finds.find(x => x.id === fe.id) : null;
    if (!f) { f = { id: uid(), ts: now, h: [] }; S.finds.push(f); }
    Object.assign(f, { k: fe.k, r: fe.r || null, side: fe.side, lvl: fe.lvl, loc: fe.loc.trim(), note: fe.note.trim(), when: fe.when.slice(), u: now });
    f.h = f.h || []; const last = f.h[f.h.length - 1];
    if (last && last[0] === day) last[1] = fe.lvl; else f.h.push([day, fe.lvl]);
    if (f.h.length > 400) f.h.splice(0, f.h.length - 400);
    delete f.res;
    save(); closeSheet(); fe = null; render(); toast('Befund gespeichert');
  },
  findRes() {
    const f = (S.finds || []).find(x => x.id === fe.id); if (!f) return;
    if (f.res) delete f.res; else f.res = Date.now();
    save(); closeSheet(); fe = null; render(); toast(f.res ? 'Als erledigt markiert' : 'Wieder geöffnet');
  },
  findDel() { const id = fe.id; confirmSheet('Diesen Befund löschen?', 'Löschen', () => { S.finds = S.finds.filter(x => x.id !== id); save(); closeAllSheets(); render(); }); },
  findReport() { findReportSheet(); },
  findCopy() { copyText(findsReport(), 'Bericht kopiert – jetzt in Claude einfügen'); },
  findClaude() { copyText(findsReport(), 'Bericht kopiert – in Claude einfügen'); try { window.open('https://claude.ai/new', '_blank', 'noopener'); } catch (e) { /* ignore */ } }
});
