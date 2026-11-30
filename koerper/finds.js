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

/* ── Genauer eingrenzen: Teilbereiche je Gelenk/Muskel, Charakter, Ausstrahlung, Auslöser ── */
const SPOTS_J = {
  hws: ['Nackenmitte', 'seitlich am Hals', 'Übergang Hals–Schulter', 'Ansatz am Hinterkopf', 'obere Halswirbelsäule', 'untere Halswirbelsäule'],
  bws: ['zwischen den Schulterblättern', 'neben der Wirbelsäule', 'Rippenansatz', 'auf Höhe der Schulterblattspitze', 'seitlich am Brustkorb', 'vorne am Brustbein'],
  lws: ['Mitte über der Wirbelsäule', 'links neben der Wirbelsäule', 'rechts neben der Wirbelsäule', 'Beckenkamm', 'oberhalb des Gesäßes', 'Übergang Brust-/Lendenwirbelsäule'],
  isg: ['Grübchen über dem Gesäß', 'seitlich am Kreuzbein', 'unterhalb des Beckenkamms', 'oben im Gesäß'],
  scap: ['oberer Rand', 'innerer Rand (zur Wirbelsäule)', 'Schulterblattspitze', 'unter dem Schulterblatt', 'Übergang zum Nacken'],
  shoulder: ['vorne', 'seitlich / außen', 'hinten', 'oben (Schulterdach)', 'tief im Gelenk', 'Oberarm-Ansatz (Deltamuskel)'],
  elbow: ['außen (Tennisarm)', 'innen (Golferarm)', 'hinten (Ellenbogenspitze)', 'Ellenbeuge', 'tief im Gelenk'],
  wrist: ['Daumenseite', 'Kleinfingerseite', 'Handrücken', 'Handinnenfläche / Karpaltunnel', 'beim Abstützen'],
  hip: ['Leiste vorne', 'seitlich (Rollhügel)', 'tief im Gesäß', 'innen (Adduktoren-Ansatz)', 'tief im Gelenk', 'Beckenschaufel vorne'],
  knee: ['Kniescheibe vorne', 'unterhalb der Kniescheibe (Sehne)', 'oberhalb der Kniescheibe', 'innen', 'außen', 'Kniekehle', 'tief im Gelenk'],
  ankle: ['außen (Außenband)', 'innen', 'vorne', 'Achillessehne', 'hinter dem Knöchel', 'Ferse'],
  foot: ['Ferse', 'Fußgewölbe', 'Ballen', 'Großzehe', 'Zehen', 'Fußrücken', 'Außenkante']
};
const SPOTS_M = {
  calves: ['Wadenmitte', 'Achillessehne', 'Ansatz in der Kniekehle', 'innen', 'außen'],
  hamstrings: ['Sitzbeinhöcker (Ansatz oben)', 'Muskelbauch Mitte', 'Ansatz Kniekehle innen', 'Ansatz Kniekehle außen'],
  quads: ['Leiste / oben', 'Muskelbauch Mitte', 'oberhalb der Kniescheibe', 'außen', 'innen'],
  glute_max: ['oben am Beckenkamm', 'Mitte', 'unten (Sitzbeinhöcker)', 'seitlich'],
  glute_med: ['oben am Beckenkamm', 'seitlich über der Hüfte', 'Ansatz am Rollhügel'],
  piriformis: ['nahe Kreuzbein', 'Mitte tief im Gesäß', 'nahe Rollhügel', 'zieht ins Bein'],
  trap_upper: ['Nackenansatz', 'Mitte Schulterdach', 'Schulterhöhe außen'],
  erector: ['unten (Lendenbereich)', 'Mitte (Brustbereich)', 'oben (Nackenansatz)', 'links neben der Wirbelsäule', 'rechts neben der Wirbelsäule']
};
const SPOT_GEN = ['Ansatz oben (Sehne)', 'Muskelbauch Mitte', 'Ansatz unten (Sehne)', 'innere Seite', 'äußere Seite'];
const spotsOf = id => (D.J[id] ? SPOTS_J[id] : SPOTS_M[id]) || SPOT_GEN;
const FQUAL = ['stechend', 'ziehend', 'brennend', 'dumpf / drückend', 'krampfartig', 'klopfend', 'Kribbeln', 'Taubheit', 'Steifheit', 'Schwächegefühl', 'gibt nach / instabil', 'Knacken / Schnappen'];
const FRAD = ['bleibt punktuell', 'strahlt in den Arm', 'strahlt in die Hand / Finger', 'strahlt in den Kopf', 'strahlt in den Rücken', 'strahlt ins Gesäß', 'strahlt in die Leiste', 'strahlt in den Oberschenkel', 'strahlt ins Knie', 'strahlt in den Unterschenkel', 'strahlt in den Fuß / Zehen'];
const FDEPTH = ['oberflächlich', 'tief', 'unklar'];
const FMOVE = {
  pain: ['Beugen', 'Strecken', 'Drehen', 'Seitneigen', 'Arm heben', 'Hocke / tiefes Beugen', 'Treppe steigen', 'Gehen / Laufen', 'Sitzen', 'Liegen', 'Aufstehen', 'Heben / Tragen', 'Abstützen', 'Radfahren – Sattel', 'Radfahren – Lenker', 'Husten / Pressen', 'Druck auf die Stelle'],
  block: ['Beugung', 'Streckung', 'Drehung innen', 'Drehung außen', 'Abspreizen', 'Heranführen', 'Seitneigung', 'Rotation (Rumpf)', 'Arm über Kopf', 'Hocke'],
  weak: ['Heben', 'Drücken', 'Ziehen', 'Treppe steigen', 'Aufstehen', 'Halten / Stabilisieren', 'Abstützen', 'Gehen / Laufen', 'einbeiniger Stand', 'Greifen']
};
const FMOVE_LBL = { pain: 'Was löst es aus oder verschlimmert es?', block: 'Welche Bewegung ist eingeschränkt?', weak: 'Wobei merkst du die Schwäche?' };
const FEASE = ['Ruhe', 'Wärme', 'Kälte', 'Bewegung', 'Dehnen', 'Lagewechsel', 'Massage', 'Schmerzmittel', 'nichts hilft'];
const FONSET = ['plötzlich (Verletzung)', 'plötzlich ohne Anlass', 'schleichend', 'nach dem Training', 'nach langem Sitzen', 'nach einer Radtour', 'unklar'];
const FDUR = ['Sekunden', 'Minuten', 'Stunden', 'dauerhaft'];
const FEXW = ['während der Übung', 'direkt danach', 'am nächsten Tag'];
const FEXV = ['pain', 'block', 'weak'];
const fList = (f, k) => (f[k] || []).filter(Boolean);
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
    return `<button class="li" data-act="findEdit" data-id="${esc(f.id)}"><span class="lvl" style="background:${k.col}">${f.res ? '✓' : f.lvl}</span><span class="bd"><b>${k.e} ${esc(fPlace(f))}</b><small class="clip">${esc(k.n)} · ${fAge(f)}${fList(f, 'spot').length ? ' · ' + esc(f.spot.join(', ')) : f.loc && f.r ? ' · ' + esc(f.loc) : ''}${f.ex && E[f.ex] ? ' · 🏋️ ' + esc(E[f.ex].n) : ''}${f.note ? ' · ' + esc(f.note) : ''}</small></span>${f.res ? '' : `<span class="rt">${d < 0 ? '<span style="color:var(--ok)">▼ besser</span>' : d > 0 ? '<span style="color:var(--c-pain)">▲ stärker</span>' : ''}</span>`}</button>`;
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
  const arr = k => ex ? fList(ex, k).slice() : [];
  fe = ex ? { id: ex.id, k: ex.k, r: ex.r || null, side: ex.side || 'B', lvl: ex.lvl || 5, loc: ex.loc || '', note: ex.note || '', when: (ex.when || []).slice(), h: (ex.h || []).slice(), res: ex.res || null, ts: ex.ts, spot: arr('spot'), depth: ex.depth || '', qual: arr('qual'), rad: arr('rad'), mov: arr('mov'), ease: arr('ease'), onset: ex.onset || '', dur: ex.dur || '', ex: o.from || null, exCtx: o.from ? (o.ctx || '') : '', exWhen: FEXW[0], log: (ex.log || []).slice(), exs: (ex.exs || []).slice() }
    : { id: null, k: o.k || 'pain', r: o.r || null, side: o.side || 'B', lvl: o.lvl || 5, loc: '', note: '', when: [], h: [], res: null, from: o.from || null, spot: [], depth: '', qual: [], rad: [], mov: [], ease: [], onset: '', dur: '', ex: o.from || null, exCtx: o.ctx || '', exWhen: FEXW[0], log: [], exs: [] };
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
    ${feExBox()}
    <div class="section-t" style="margin-top:0">Wo?<span class="muted">Stelle antippen</span></div>
    <div class="card mapcard"><div class="mapbar"><div class="seg sm">${[['both', 'Beide'], ['front', 'Vorne'], ['back', 'Hinten']].map(([v, n]) => `<button data-act="feView" data-v="${v}" class="${fe.view === v ? 'on' : ''}">${n}</button>`).join('')}</div>
      <div class="seg sm"><button data-act="feDeep" data-v="0" class="${fe.deep ? '' : 'on'}">Oberfläche</button><button data-act="feDeep" data-v="1" class="${fe.deep ? 'on' : ''}">Tief</button></div></div>
      ${bodySVG({ view: fe.view, hl, deep: fe.deep, tap: 'find' })}</div>
    <div class="fsel${reg ? ' on' : ''}" style="${reg ? `border-color:${k.col}` : ''}">${reg ? `<i style="background:${k.col}"></i><span><b>${k.e} ${esc(reg.n)}</b> · ${SIDE_TXT[fe.side]}<br><small>${k.n} · ${esc(reg.kind === 'm' ? 'Muskel' : 'Gelenk')}</small></span><button class="lnk" data-act="feClear">ändern</button>` : '<span class="muted">Noch keine Stelle gewählt – tippe sie oben auf der Karte an, wähle sie unten aus der Liste oder beschreibe sie mit eigenen Worten.</span>'}</div>
    <details class="card pad" style="margin:10px 0"><summary class="lnk">Lieber aus der Liste wählen ▾</summary>
      ${M_GROUPS.map(([g, ids]) => `<div class="sec" style="margin-top:10px">${g}</div><div class="chips">${ids.map(id => `<button class="chip${fe.r === id ? ' on' : ''}" data-act="feReg" data-id="${id}">${esc(nm(id))}</button>`).join('')}</div>`).join('')}
      <div class="sec" style="margin-top:10px">Gelenke</div><div class="chips">${J_ORDER.map(id => `<button class="chip${fe.r === id ? ' on' : ''}" data-act="feReg" data-id="${id}">${esc(nm(id))}</button>`).join('')}</div></details>
    <div class="field"><label>Seite</label>${chipRow('feSide', ['L', 'R', 'B'], fe.side, SIDE_TXT)}</div>
    <details class="card pad fdet"${fe.spot.length || fe.qual.length || fe.rad.length || fe.depth || reg ? ' open' : ''}><summary class="lnk">📍 Genauer eingrenzen</summary>
      <div class="field" style="margin-top:10px"><label>Wo genau${reg ? ' am ' + esc(reg.n) : ''}? (mehrere möglich)</label>${chipRow('feMulti', reg ? spotsOf(fe.r) : SPOT_GEN, fe.spot).replace(/data-act="feMulti"/g, 'data-act="feMulti" data-f="spot"')}</div>
      <div class="field"><label>Tiefe</label>${chipRow('feOne', FDEPTH, fe.depth).replace(/data-act="feOne"/g, 'data-act="feOne" data-f="depth"')}</div>
      <div class="field"><label>Wie fühlt es sich an?</label>${chipRow('feMulti', FQUAL, fe.qual).replace(/data-act="feMulti"/g, 'data-act="feMulti" data-f="qual"')}</div>
      <div class="field" style="margin-bottom:0"><label>Strahlt es aus?</label>${chipRow('feMulti', FRAD, fe.rad).replace(/data-act="feMulti"/g, 'data-act="feMulti" data-f="rad"')}</div></details>
    <div class="field"><label>Stelle in eigenen Worten</label><input type="text" data-in="feLoc" value="${esc(fe.loc)}" placeholder="z. B. außen am Knie, unterhalb der Kniescheibe" autocomplete="off"></div>
    <div class="field"><label>${k.lv}</label><div class="card pad"><div class="flv"><button data-act="feLvl" data-d="-1" aria-label="weniger">−</button><div class="range"><input type="range" min="1" max="10" step="1" value="${fe.lvl}" data-in="feLvlR" style="background:linear-gradient(90deg,var(--card2),${k.col})"><b id="feLvlV" style="color:${k.col}">${fe.lvl}</b></div><button data-act="feLvl" data-d="1" aria-label="mehr">＋</button></div><p class="small muted" id="feSev" style="margin-top:6px;text-align:center">${sev} (1 = kaum spürbar, 10 = extrem)</p></div></div>
    <details class="card pad fdet"${fe.mov.length || fe.ease.length || fe.onset || fe.dur ? ' open' : ''}><summary class="lnk">🔎 Auslöser, Bewegung &amp; Verlauf</summary>
      <div class="field" style="margin-top:10px"><label>${FMOVE_LBL[fe.k]}</label>${chipRow('feMulti', FMOVE[fe.k], fe.mov).replace(/data-act="feMulti"/g, 'data-act="feMulti" data-f="mov"')}</div>
      <div class="field"><label>Was lindert es?</label>${chipRow('feMulti', FEASE, fe.ease).replace(/data-act="feMulti"/g, 'data-act="feMulti" data-f="ease"')}</div>
      <div class="field"><label>Wie hat es angefangen?</label>${chipRow('feOne', FONSET, fe.onset).replace(/data-act="feOne"/g, 'data-act="feOne" data-f="onset"')}</div>
      <div class="field" style="margin-bottom:0"><label>Wie lange hält es an?</label>${chipRow('feOne', FDUR, fe.dur).replace(/data-act="feOne"/g, 'data-act="feOne" data-f="dur"')}</div></details>
    <div class="field"><label>Wann tritt es auf? (mehrere möglich)</label>${chipRow('feWhen', D.PAIN_WHEN, fe.when)}</div>
    <div class="field"><label>Beschreibung</label><textarea id="feNote" rows="3" data-in="feNote" placeholder="z. B. seit 2 Wochen, nach langen Ausfahrten schlimmer, Treppensteigen geht nicht schmerzfrei …">${esc(fe.note)}</textarea></div>
    <div class="box red" id="feWarn" ${fe.when.includes('nachts') ? '' : 'hidden'} style="margin-bottom:12px;font-size:14px">🚩 Nächtliche Schmerzen, Kribbeln, Taubheit oder Kraftverlust sollten ärztlich abgeklärt werden – besonders, wenn sie zunehmen.</div>
    <div class="stack"><button class="btn primary" data-act="findSave">Speichern</button>
      ${fe.id ? `<button class="btn soft" data-act="findRes">${fe.res ? '↺ Wieder öffnen' : '✓ Ist wieder gut / erledigt'}</button><button class="btn danger" data-act="findDel">Befund löschen</button>` : ''}
      ${reg ? `<button class="btn plain" data-act="st" data-id="${fe.r}">ℹ️ Mehr über ${esc(reg.n)}</button>` : ''}</div>`;
}
// Verknüpfte Übung: wo trat die Beschwerde auf (inkl. Satz/Gewicht und Zeitpunkt)
function feExBox() {
  const e = fe.ex && E[fe.ex];
  if (!e) return `<button class="btn soft sm fexadd" data-act="feExPick">🏋️ Bei einer Übung aufgetreten? Übung verknüpfen</button>`;
  return `<div class="fex"><div class="row" style="justify-content:flex-start;gap:12px">${Moves.has(fe.ex) ? `<span class="thw" style="width:64px;height:50px;flex:none"><span class="th" data-mvs="${fe.ex}"></span></span>` : ''}<span style="flex:1;min-width:0"><span class="small muted">Aufgetreten bei</span><br><b>${esc(e.n)}</b></span><button class="lnk" data-act="feExPick">ändern</button><button class="lnk" data-act="feExClear" aria-label="Verknüpfung lösen">✕</button></div>
    <div class="chips" style="margin:10px 0 8px">${FEXW.map(w => `<button class="chip${fe.exWhen === w ? ' on' : ''}" data-act="feExW" data-v="${w}">${w}</button>`).join('')}</div>
    <input type="text" data-in="feExCtx" value="${esc(fe.exCtx)}" placeholder="z. B. Satz 2, 60 kg × 8, tiefste Position, linkes Bein" autocomplete="off"></div>`;
}
// Beschwerden, die mit einer Übung verknüpft sind (Übungsblatt, Workout)
const fxFor = id => (S.finds || []).filter(f => !f.res && (f.ex === id || (f.exs || []).includes(id)));
function fxBox(id) {
  const list = (S.finds || []).filter(f => f.ex === id || (f.exs || []).includes(id));
  return `<div class="card pad" style="margin-bottom:10px"><div class="sec">Beschwerden bei dieser Übung</div>
    ${list.length ? `<div class="card list" style="margin:6px 0 10px">${list.map(f => { const ev = (f.log || []).filter(l => l.ex === id).length; return `<button class="li" data-act="findEdit" data-id="${esc(f.id)}"><span class="lvl" style="background:${FK[f.k].col}">${f.res ? '✓' : f.lvl}</span><span class="bd"><b>${FK[f.k].e} ${esc(fPlace(f))}</b><small class="clip">${esc(FK[f.k].n)}${ev ? ' · ' + plural(ev, 'Meldung', 'Meldungen') + ' bei dieser Übung' : ''}</small></span></button>`; }).join('')}</div>` : '<p class="small muted" style="margin:4px 0 10px">Noch nichts gemeldet. Wenn bei der Übung etwas zwickt, klemmt oder schwach ist, trag es direkt hier ein – es wird mit der Übung verknüpft und fließt in die Auswertung ein.</p>'}
    <button class="btn soft sm" data-act="findFromEx" data-id="${id}" style="width:100%">🩹 Beschwerde bei dieser Übung melden</button></div>`;
}
function feRender() { const sh = topSheet(); if (!sh || !fe) return; const b = $('.sheet-body', sh), y = b.scrollTop, open = $$('details', b).map(d => d.open); b.innerHTML = feBody(); $$('details', b).forEach((d, i) => { if (open[i]) d.open = true; }); b.scrollTop = y; }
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
IN.feExCtx = el => { if (fe) fe.exCtx = el.value; };
IN.feNote = el => { if (fe) fe.note = el.value; };
IN.feLvlR = el => { if (!fe) return; fe.lvl = +el.value; const b = $('#feLvlV'); if (b) b.textContent = el.value; const s = $('#feSev'); if (s) s.textContent = FK[fe.k].z[fe.lvl <= 3 ? 1 : fe.lvl <= 6 ? 2 : 3] + ' (1 = kaum spürbar, 10 = extrem)'; };

/* ── Bericht für Claude ── */
function findsReport() {
  const all = (S.finds || []).slice().sort((a, b) => (a.res ? 1 : 0) - (b.res ? 1 : 0) || (b.lvl || 0) - (a.lvl || 0)), L = [];
  const d = new Date(), line = f => {
    const h = f.h || [], tr = h.length > 1 ? ` · Verlauf: ${h.slice(-6).map(x => x[1]).join(' → ')} (${h.length > 1 ? fmtDate(fromKey(h[0][0])) + ' bis ' + fmtDate(fromKey(h[h.length - 1][0])) : ''})` : '';
    const r = f.r && info(f.r), what = r ? `${r.n} (${r.kind === 'm' ? 'Muskel' : 'Gelenk'})` : '';
    const det = [['Teilbereich', fList(f, 'spot').join(', ')], ['Tiefe', f.depth], ['Charakter', fList(f, 'qual').join(', ')], ['Ausstrahlung', fList(f, 'rad').join(', ')], [FMOVE_LBL[f.k].replace('?', ''), fList(f, 'mov').join(', ')], ['lindert', fList(f, 'ease').join(', ')], ['Beginn', f.onset], ['Dauer', f.dur]].filter(x => x[1]).map(x => `${x[0]}: ${x[1]}`);
    const evs = (f.log || []).filter(l => l.ex).slice(-6).map(l => `    · ${fDate(l.ts)} bei ${E[l.ex] ? E[l.ex].n : l.ex}${l.w ? ' (' + l.w + ')' : ''}${l.ctx ? ' – ' + l.ctx : ''}: ${l.lvl}/10${l.qual ? ', ' + l.qual.join('/') : ''}${l.note ? ' – ' + l.note : ''}`);
    return `- ${FK[f.k].n}: ${[what, f.side ? SIDE_TXT[f.side] : '', f.loc ? 'Stelle: „' + f.loc + '“' : ''].filter(Boolean).join(', ')} · Stärke ${f.lvl}/10 · ${fAge(f)}${f.when && f.when.length ? ' · tritt auf: ' + f.when.join(', ') : ''}${tr}${det.length ? '\n  ' + det.join(' | ') : ''}${f.note ? '\n  Beschreibung: ' + f.note : ''}${evs.length ? '\n  Meldungen bei Übungen:\n' + evs.join('\n') : ''}${f.res ? `\n  Status: erledigt/besser seit ${fDate(f.res)}` : ''}`;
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
  // Zusammenhang Beschwerden ↔ Übungen: wo wurde etwas gemeldet, was trainierst du am häufigsten
  const byEx = {}; all.forEach(f => (f.log || []).forEach(l => { if (l.ex && E[l.ex]) { const b = byEx[l.ex] = byEx[l.ex] || { n: 0, sum: 0, places: new Set() }; b.n++; b.sum += l.lvl; b.places.add(fPlace(f)); } }));
  const linked = Object.entries(byEx).sort((a, b) => b[1].n - a[1].n);
  if (linked.length) L.push('', '## Zusammenhang mit Übungen (hier habe ich Beschwerden gemeldet)', ...linked.map(([x, b]) => `- ${E[x].n}: ${plural(b.n, 'Meldung', 'Meldungen')}, im Schnitt ${(b.sum / b.n).toFixed(1)}/10 – betrifft: ${[...b.places].join('; ')}`));
  const cnt = {}; ss.filter(x => x.k === 'kraft').forEach(x => x.ex.forEach(e => { if (E[e.x]) cnt[e.x] = (cnt[e.x] || 0) + 1; })); ss.filter(x => x.k === 'mob').forEach(x => Object.keys(mobSecs(x)).forEach(id => { if (E[id]) cnt[id] = (cnt[id] || 0) + 1; }));
  const top = Object.entries(cnt).sort((a, b) => b[1] - a[1]).slice(0, 10);
  if (top.length) L.push('- am häufigsten trainiert (4 Wochen): ' + top.map(([x, n]) => `${E[x].n} (${n}×)`).join(', '));
  const rec = ss.filter(x => x.k === 'kraft').slice(-3).map(x => `${fDate(x.s)}: ${x.ex.map(e => E[e.x] ? E[e.x].n : e.x).slice(0, 6).join(', ')}`);
  if (rec.length) L.push('- letzte Krafteinheiten: ' + rec.join(' | '));
  L.push('', '# Was ich von dir brauche',
    '1. Gibt es Muster oder Zusammenhänge zwischen den Befunden (z. B. gleiche Muskelkette, Ausgleichsbewegungen, Seitenunterschiede)?',
    '2. Mögliche Ursachen je Befund, nach Wahrscheinlichkeit geordnet, jeweils mit kurzer Begründung – berücksichtige Teilbereich, Charakter, Ausstrahlung, Auslöser und die Übungen, bei denen es aufgetreten ist.',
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
  feKind(el) { fe.k = el.dataset.v; fe.mov = []; feRender(); },
  feMulti(el) { const f = el.dataset.f, v = el.dataset.v, a = fe[f]; fe[f] = a.includes(v) ? a.filter(x => x !== v) : a.concat(v); el.classList.toggle('on'); },
  feOne(el) { const f = el.dataset.f, v = el.dataset.v; fe[f] = fe[f] === v ? '' : v; $$('button', el.parentElement).forEach(b => b.classList.toggle('on', fe[f] === b.dataset.v)); },
  feExW(el) { fe.exWhen = el.dataset.v; $$('button', el.parentElement).forEach(b => b.classList.toggle('on', b === el)); },
  feExPick() { openPicker({ title: 'Bei welcher Übung?', act: 'feExSet' }); },
  feExSet(el) { const id = el.dataset.id; if (!E[id]) return; fe.ex = id; if (!fe.r) { fe.r = E[id].m[0]; } closeSheet(); feRender(); },
  feExClear() { fe.ex = null; fe.exCtx = ''; feRender(); },
  findFromEx(el) { const id = el.dataset.id; closeAllSheets(); findOpen({ from: id, r: E[id].m[0], k: 'pain' }); },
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
    const prev = { lvl: f.lvl, note: f.note, k: f.k }, isNew = !f.k;
    Object.assign(f, { k: fe.k, r: fe.r || null, side: fe.side, lvl: fe.lvl, loc: fe.loc.trim(), note: fe.note.trim(), when: fe.when.slice(), u: now, spot: fe.spot.slice(), depth: fe.depth, qual: fe.qual.slice(), rad: fe.rad.slice(), mov: fe.mov.slice(), ease: fe.ease.slice(), onset: fe.onset, dur: fe.dur });
    // Ereignis-Protokoll: jede Meldung (v. a. bei einer Übung) mit Zeitpunkt, Stärke und Beschreibung – Grundlage für die Auswertung
    f.log = f.log || []; f.exs = f.exs || [];
    if (fe.ex && E[fe.ex]) { f.ex = fe.ex; if (!f.exs.includes(fe.ex)) f.exs.push(fe.ex); }
    if (isNew || fe.ex || prev.lvl !== fe.lvl || (prev.note || '') !== f.note) {
      const ev = { ts: now, lvl: fe.lvl, k: fe.k };
      if (fe.ex && E[fe.ex]) { ev.ex = fe.ex; ev.w = fe.exWhen; if (fe.exCtx.trim()) ev.ctx = fe.exCtx.trim(); }
      if (f.note) ev.note = f.note; if (f.qual.length) ev.qual = f.qual.slice(); if (f.spot.length) ev.spot = f.spot.slice();
      f.log.push(ev); if (f.log.length > 200) f.log.splice(0, f.log.length - 200);
    }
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
