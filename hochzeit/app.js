'use strict';

/* ───────── Helfer ───────── */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const parseNum = v => { if (v == null || v === '') return null; const n = parseFloat(String(v).replace(/\./g, '').replace(',', '.')); return isNaN(n) ? null : n; };
const numStr = v => v == null || v === '' ? '' : String(v).replace('.', ',');
const eur = n => Math.round(n).toLocaleString('de-DE') + ' €';
const canon = v => JSON.stringify(v, (k, x) => x && typeof x === 'object' && !Array.isArray(x) ? Object.keys(x).sort().reduce((o, key) => { o[key] = x[key]; return o; }, {}) : x);
// Nur echte Web-Adressen zulassen (keine javascript:-Links)
const safeUrl = u => { u = String(u || '').trim(); if (!u) return ''; if (!/^[a-z][a-z0-9+.-]*:/i.test(u)) u = 'https://' + u; return /^https?:\/\//i.test(u) ? u : ''; };
const safeImg = u => { u = String(u || '').trim(); return /^data:image\/(png|jpe?g|webp|gif);base64,/i.test(u) ? u : safeUrl(u); };
const hostOf = u => { try { return new URL(u).host.replace(/^www\./, ''); } catch (e) { return u; } };
const dFmt = ts => { const d = new Date(ts); return `${d.getDate()}.${d.getMonth() + 1}.${String(d.getFullYear()).slice(2)}`; };
const dayDiff = iso => { const t = new Date(iso + 'T00:00:00'); const n = new Date(); n.setHours(0, 0, 0, 0); return Math.round((t - n) / 864e5); };
const dLong = iso => new Date(iso + 'T12:00:00').toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

/* ───────── Konfiguration ───────── */
const TIERS = [['core', 'Fest', 'Fest eingeplant'], ['opt', 'Optional', 'Optional'], ['sta', 'Standesamt', 'Optional · nur Standesamt']];
const RSVP = [['offen', 'Offen', '?'], ['zu', 'Zugesagt', '✓'], ['ab', 'Abgesagt', '✗']];
const PTYPE = [['venue', 'Location', '🏛️'], ['stay', 'Unterkunft', '🛏️'], ['civil', 'Standesamt', '💍'], ['other', 'Sonstiges', '📌']];
const PSTAT = [['idee', 'Idee', '💡'], ['angefragt', 'Angefragt', '📨'], ['antwort', 'Angebot da', '📬'], ['besichtigung', 'Besichtigung', '👀'], ['reserviert', 'Reserviert', '🔖'], ['gebucht', 'Gebucht', '✅'], ['abgesagt', 'Absage erhalten', '✗'], ['raus', 'Aussortiert', '🚫']];
const RANK = ['gebucht', 'reserviert', 'besichtigung', 'antwort', 'angefragt', 'idee', 'abgesagt', 'raus']; // Reihenfolge bei „Sortieren: Status“
const isOut = p => p.status === 'abgesagt' || p.status === 'raus';   // Ort ist aus dem Rennen
// Hauptinfo-Schnellwahl: '-' = Nachteil (rot), '+' = Vorteil (grün)
const TAGS = [['klein', 'Zu klein', '-'], ['weit', 'Zu weit weg', '-'], ['haesslich', 'Nicht schön genug', '-'], ['teuer', 'Zu teuer', '-'], ['keinbett', 'Zu wenig Betten', '-'], ['keineantwort', 'Keine Antwort', '-'],
  ['top', 'Traumlage', '+'], ['passt', 'Passt gut', '+'], ['preis', 'Faire Preise', '+'], ['platz', 'Viel Platz', '+']];
const PPLURAL = { venue: 'Locations', stay: 'Unterkünfte', civil: 'Standesamt', other: 'Sonstiges' };
const UNITS = [['total', 'pauschal'], ['person', 'pro Person'], ['night', 'pro Nacht'], ['pn', 'pro Person/Nacht']];
const SCEN = [['core', 'Nur Fest'], ['opt', '+ Optional'], ['all', '+ Standesamt']];
const lab = (list, k, i = 1) => (list.find(x => x[0] === k) || [])[i] || '';

/* ───────── State ───────── */
const KEY = 'hochzeit.v1';
function fresh() {
  return {
    v: 1, guests: [], places: [], tasks: [], seen: [],
    settings: { theme: 'auto', fee: 'Fee', flo: 'Flo', date: '', civil: '', budget: '', scen: 'opt', oA: 'Ampfing', oB: 'Nürtingen' },
    ui: { view: 'home', gSide: 'all', gTier: 'all', q: '', pType: 'all', pSort: 'rank' },
  };
}
function migrate(s) {
  const f = fresh();
  const view = s.ui && ['home', 'guests', 'places', 'stay', 'settings'].includes(s.ui.view) ? s.ui.view : 'home';
  return { ...f, ...s, guests: s.guests || [], places: s.places || [], tasks: s.tasks || [], seen: s.seen || [],
    settings: { ...f.settings, ...s.settings }, ui: { ...f.ui, ...s.ui, view } };
}
function load() {
  try { const raw = localStorage.getItem(KEY); if (raw) return migrate(JSON.parse(raw)); } catch (e) { /* kaputt → neu */ }
  return fresh();
}
let S = load();
// Startdaten einmalig übernehmen (jeder Eintrag nur ein Mal; gelöschte kommen nicht wieder)
const SEEDS = {};
(function seedMerge() {
  let changed = false;
  for (const [arr, items] of [['guests', SEED.guests], ['places', SEED.places], ['tasks', SEED.tasks]]) {
    for (const it of items) {
      SEEDS[arr[0] + ':' + it.id] = canon(it);
      if (S.seen.includes(it.id)) continue;
      S.seen.push(it.id); changed = true;
      if (!S[arr].some(x => x.id === it.id)) S[arr].push(JSON.parse(JSON.stringify(it)));
    }
  }
  if (changed) { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* voll */ } }
})();
function save(fromServer) {
  try { localStorage.setItem(KEY, JSON.stringify(S)); }
  catch (e) { toast('Speichern fehlgeschlagen – Speicher voll? (Fotos entfernen hilft)'); }
  if (!fromServer && window.Cloud) Cloud.soon();
}
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

function applyTheme() {
  const t = S.settings.theme, root = document.documentElement;
  if (t === 'auto') delete root.dataset.theme; else root.dataset.theme = t;
  const dark = t === 'dark' || (t === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  $('meta[name="theme-color"]').content = dark ? '#13150c' : '#eef4e7';
}
applyTheme();
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', applyTheme);

/* ───────── Daten & Rechnen ───────── */
const T = () => S.settings;
const guestById = id => S.guests.find(g => g.id === id);
const placeById = id => S.places.find(p => p.id === id);
const sideName = s => s === 'fee' ? T().fee : s === 'flo' ? T().flo : 'Brautpaar';
const inScen = g => T().scen === 'all' || (T().scen === 'opt' ? g.tier !== 'sta' : g.tier === 'core');
const needers = () => S.guests.filter(g => g.rsvp !== 'ab' && inScen(g));      // Personen, die im gewählten Szenario kommen
const stays = () => S.places.filter(p => p.type === 'stay' && !isOut(p));
const assigned = p => needers().filter(g => g.stay === p.id);
const free = p => (p.capacity || 0) - assigned(p).length;
function estimate(p) {
  const pr = parseNum(p.price); if (pr == null) return null;
  const persons = p.type === 'stay' ? (assigned(p).length || p.capacity || 0) : needers().length;
  const nights = p.type === 'stay' ? (p.nights || 1) : 1;
  return p.unit === 'person' ? pr * persons : p.unit === 'night' ? pr * nights : p.unit === 'pn' ? pr * persons * nights : pr;
}
const priceLine = p => {
  const pr = parseNum(p.price); if (pr == null) return '';
  const unit = p.unit && p.unit !== 'total' ? ' ' + lab(UNITS, p.unit).replace('pro ', 'p. ') : '';
  return eur(pr) + unit;
};
const kmLine = p => [p.kmA != null && p.kmA !== '' ? `${esc(T().oA)} ${numStr(p.kmA)} km` : '', p.kmB != null && p.kmB !== '' ? `${esc(T().oB)} ${numStr(p.kmB)} km` : ''].filter(Boolean).join(' · ');
const mapUrl = p => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(p.address || p.name);
const routeUrl = (p, from) => 'https://www.google.com/maps/dir/?api=1&travelmode=driving&origin=' + encodeURIComponent(from) + '&destination=' + encodeURIComponent(p.address || p.name);

/* ───────── Toast / Sheets ───────── */
let toastT;
const pending = {};
function toast(msg, action) {
  const t = $('#toast');
  t.innerHTML = `<span>${esc(msg)}</span>` + (action ? `<button data-act="toastAct">${esc(action.label)}</button>` : '');
  pending.toast = action ? action.fn : null;
  t.classList.toggle('has-act', !!action);
  t.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), action ? 5000 : 2400);
}
const sheetStack = [];
let needRender = false;
function openSheet({ title = '', right = '<button class="lnk r" data-act="closeSheet">Fertig</button>', cancel = '', render, ctx = '' }) {
  const ov = document.createElement('div'); ov.className = 'overlay';
  const sh = document.createElement('div'); sh.className = 'sheet'; sh.dataset.ctx = ctx;
  sh.innerHTML = `<div class="sheet-head">${cancel || '<span class="lnk"></span>'}<b>${esc(title)}</b>${right || '<span class="lnk"></span>'}</div><div class="sheet-body">${render()}</div>`;
  const entry = { ov, sh, render, t: Date.now() };
  let ovOk = false;
  ov.addEventListener('pointerdown', () => { const a = document.activeElement; ovOk = !(a && sh.contains(a) && /INPUT|SELECT|TEXTAREA/.test(a.tagName)); });
  ov.addEventListener('click', () => { if (ovOk && Date.now() - entry.t > 450) closeSheet(); ovOk = false; });
  $('#sheets').append(ov, sh);
  document.body.classList.add('locked');
  requestAnimationFrame(() => requestAnimationFrame(() => { ov.classList.add('show'); sh.classList.add('show'); }));
  sheetStack.push(entry);
  return sh;
}
function reSheet() { // Inhalt des obersten Sheets neu zeichnen, Scroll-Position behalten
  const e = sheetStack[sheetStack.length - 1]; if (!e) return;
  const b = $('.sheet-body', e.sh), y = b.scrollTop; b.innerHTML = e.render(); b.scrollTop = y;
}
function closeSheet() {
  if (!sheetStack.length) return;
  const a = document.activeElement; if (a && a !== document.body && a.blur) a.blur(); // „change“ noch für dieses Sheet auslösen
  const e = sheetStack.pop();
  e.ov.classList.remove('show'); e.sh.classList.remove('show');
  setTimeout(() => { e.ov.remove(); e.sh.remove(); }, 320);
  if (!sheetStack.length) document.body.classList.remove('locked');
  prune(e.sh.dataset.ctx || '');
  if (!sheetStack.length || needRender) { needRender = false; render(); }
}
// Neu angelegte, aber leer gelassene Einträge beim Schließen wieder entfernen
function prune(c) {
  const [k, id] = c.split(':');
  if (k === 'guest') { const g = guestById(id); if (g && !g.name.trim()) { S.guests = S.guests.filter(x => x !== g); save(); } }
  if (k === 'place') { const p = placeById(id); if (p && !p.name.trim() && !p.address && !p.info && !(p.links || []).length && !(p.photos || []).length) { S.places = S.places.filter(x => x !== p); save(); } }
  if (k === 'task') { const t = S.tasks.find(x => x.id === id); if (t && !t.text.trim()) { S.tasks = S.tasks.filter(x => x !== t); save(); } }
}
function closeAllSheets() { while (sheetStack.length) closeSheet(); }
function confirmSheet(text, okLabel, onOk) {
  openSheet({
    title: 'Bist du sicher?', right: '', render: () => `<p style="text-align:center;font-size:16px;margin:6px 8px 18px">${esc(text)}</p><div class="stack">
      <button class="btn primary" data-act="confirmOk">${esc(okLabel)}</button>
      <button class="btn plain" data-act="closeSheet">Abbrechen</button></div>`,
  });
  pending.confirm = onOk;
}

/* ───────── Bausteine ───────── */
const chips = (list, cur, act, extra = '') => `<div class="chiprow">${list.map(([k, l]) => `<button class="chip${cur === k ? ' on' : ''}" data-act="${act}" data-v="${k}" ${extra}>${esc(l)}</button>`).join('')}</div>`;
const seg = (f, cur, list) => `<div class="seg">${list.map(([k, l]) => `<button type="button" class="${cur === k ? 'on' : ''}" data-act="set" data-f="${f}" data-v="${k}">${esc(l)}</button>`).join('')}</div>`;
const rsvpBadge = g => `<span class="rs ${g.rsvp}">${lab(RSVP, g.rsvp, 2)} ${lab(RSVP, g.rsvp)}</span>`;
const rankBadge = p => p.rank ? `<span class="rk ${p.rank <= 3 ? 'lo' : p.rank <= 5 ? 'mid' : p.rank <= 7 ? 'ok' : 'hi'}" title="Ranking">${p.rank}<small>/10</small></span>` : '';
const tagPills = p => (p.tags || []).map(k => { const t = TAGS.find(x => x[0] === k); return t ? `<span class="tg ${t[2] === '+' ? 'pos' : 'neg'}">${esc(t[1])}</span>` : ''; }).join('');
const statBadge = p => `<span class="pst st-${p.status}">${lab(PSTAT, p.status, 2)} ${lab(PSTAT, p.status)}</span>`;
const bar = (used, cap) => {
  const pct = cap > 0 ? Math.min(100, used / cap * 100) : (used ? 100 : 0);
  return `<div class="bar ${cap > 0 && used > cap ? 'over' : cap > 0 && used === cap ? 'full' : ''}"><i style="width:${pct}%"></i></div>`;
};
const stat = (n, l, cls = '') => `<div class="stat ${cls}"><b>${n}</b><span>${esc(l)}</span></div>`;
const icoPlus = '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>';

/* ───────── Render ───────── */
const TITLES = { home: 'Hochzeit', guests: 'Gäste', places: 'Orte', stay: 'Unterkunft', settings: 'Einstellungen' };
function render() {
  const v = S.ui.view;
  $('#title').textContent = v === 'home' ? `${T().fee} & ${T().flo}` : TITLES[v];
  $('#sub').textContent = subtitle(v);
  const add = v === 'guests' ? 'addGuest' : v === 'places' ? 'addPlace' : '';
  $('#hact').innerHTML = (window.Cloud ? Cloud.badge() : '') + (add ? `<button class="hbtn" data-act="${add}" aria-label="Hinzufügen">${icoPlus}</button>` : '');
  $$('#tabbar button').forEach(b => b.classList.toggle('on', b.dataset.view === v));
  $('.gear-btn').classList.toggle('on', v === 'settings');
  $('#main').innerHTML = { home: vHome, guests: vGuests, places: vPlaces, stay: vStay, settings: vSettings }[v]();
}
function subtitle(v) {
  const n = needers().length;
  if (v === 'home') return T().date ? dLong(T().date) : 'Planung auf einen Blick';
  if (v === 'guests') return `${S.guests.filter(g => g.side !== 'paar').length} Gäste auf der Liste`;
  if (v === 'places') return `${S.places.length} Einträge · ${S.places.filter(p => p.fav).length} Favoriten`;
  if (v === 'stay') return `${n} Personen · ${lab(SCEN, T().scen)}`;
  return 'Daten & Online-Abgleich';
}

/* ── Übersicht ── */
function vHome() {
  const s = T(), gs = S.guests.filter(g => g.side !== 'paar'), live = gs.filter(g => g.rsvp !== 'ab');
  const cnt = t => live.filter(g => g.tier === t).length;
  const days = s.date ? dayDiff(s.date) : null;
  const need = needers().length, st = stays();
  const mainCap = st.filter(p => p.role !== 'alt').reduce((a, p) => a + (p.capacity || 0), 0);
  const altCap = st.filter(p => p.role === 'alt').reduce((a, p) => a + (p.capacity || 0), 0);
  const own = needers().filter(g => g.stay === 'own').length;
  const bed = need - own, gap = bed - mainCap;
  const fixed = S.places.filter(p => ['reserviert', 'gebucht'].includes(p.status)).reduce((a, p) => a + (estimate(p) || 0), 0);
  const favs = S.places.filter(p => p.fav && !['reserviert', 'gebucht'].includes(p.status) && !isOut(p)).reduce((a, p) => a + (estimate(p) || 0), 0);
  const budget = parseNum(s.budget);
  const waiting = S.places.filter(p => p.status === 'angefragt');
  const top = S.places.filter(p => p.rank && !isOut(p)).sort((x, y) => y.rank - x.rank).slice(0, 3);
  const pst = PSTAT.map(([k, l, i]) => [k, l, i, S.places.filter(p => p.status === k).length]).filter(x => x[3]);
  const open = S.tasks.filter(t => !t.done).sort((a, b) => a.o - b.o), done = S.tasks.filter(t => t.done).sort((a, b) => a.o - b.o);

  return `
  <div class="card hero-c pad">
    <div class="hc-l">${days == null ? `<b>Datum offen</b><span>in den Einstellungen eintragen</span>` : days > 0 ? `<b>${days}</b><span>${days === 1 ? 'Tag' : 'Tage'} bis zur Hochzeit</span>` : days === 0 ? `<b>Heute!</b><span>Alles Gute 💍</span>` : `<b>${-days}</b><span>${-days === 1 ? 'Tag' : 'Tage'} verheiratet 💍</span>`}</div>
    ${s.civil ? `<div class="hc-r"><small>Standesamt</small><b>${esc(new Date(s.civil + 'T12:00:00').toLocaleDateString('de-DE', { day: 'numeric', month: 'short', year: 'numeric' }))}</b></div>` : ''}
  </div>

  <div class="section-t">Gäste <span class="muted small" style="text-transform:none;letter-spacing:0">ohne Brautpaar</span></div>
  <div class="stats">${stat(cnt('core'), 'Fest')}${stat(cnt('opt'), 'Optional')}${stat(cnt('sta'), 'nur Standesamt')}</div>
  <div class="stats" style="margin-top:8px">${stat(gs.filter(g => g.rsvp === 'zu').length, 'Zugesagt', 'ok')}${stat(gs.filter(g => g.rsvp === 'offen').length, 'Offen')}${stat(gs.filter(g => g.rsvp === 'ab').length, 'Abgesagt', 'bad')}</div>

  <div class="section-t">Unterkunft <span class="muted small" style="text-transform:none;letter-spacing:0">${esc(lab(SCEN, s.scen))}</span></div>
  <button class="card pad lnkcard" data-act="tab" data-view="stay">
    <div class="row-b"><b>${bed} Betten gebraucht</b><span class="muted small">${st.length ? `${mainCap}${altCap ? ` + ${altCap} Alt.` : ''} Betten` : 'keine Unterkunft'}</span></div>
    ${bar(Math.min(bed, mainCap + altCap), bed)}
    <p class="small ${st.length && gap > altCap ? 'bad' : 'muted'}" style="margin-top:6px">${!st.length ? 'Lege Unterkünfte unter „Orte“ an (Typ: Unterkunft).' : gap <= 0 ? `✓ Haupt-Unterkünfte reichen (${-gap} Betten frei)` : gap <= altCap ? `${gap} Betten fehlen – mit den Alternativen gedeckt` : `${gap - altCap} Betten fehlen noch, auch mit Alternativen`}</p>
  </button>

  <div class="section-t">Orte &amp; Anfragen</div>
  <div class="card pad">
    ${pst.length ? `<div class="chiprow wrap">${pst.map(([k, l, i, n]) => `<span class="pst st-${k}">${i} ${n} ${esc(l)}</span>`).join('')}</div>` : '<p class="muted small">Noch keine Orte angelegt.</p>'}
    ${top.length ? `<p class="small" style="margin-top:10px"><b>Ranking:</b> ${top.map(p => `<a href="#" data-act="editPlace" data-id="${p.id}">${esc(p.name)}</a> <span class="muted">${p.rank}/10</span>`).join(' · ')}</p>` : ''}
    ${waiting.length ? `<p class="small" style="margin-top:10px"><b>Wartet auf Antwort:</b> ${waiting.map(p => `<a href="#" data-act="editPlace" data-id="${p.id}">${esc(p.name)}</a>${p.reqDate ? ` <span class="muted">(seit ${dFmt(p.reqDate + 'T12:00:00')})</span>` : ''}`).join(', ')}</p>` : ''}
  </div>

  <div class="section-t">Kosten <span class="muted small" style="text-transform:none;letter-spacing:0">Schätzung</span></div>
  <div class="card pad">
    <div class="row-b"><span>Reserviert / gebucht</span><b>≈ ${eur(fixed)}</b></div>
    <div class="row-b" style="margin-top:4px"><span class="muted">Favoriten (noch offen)</span><span>≈ ${eur(favs)}</span></div>
    ${budget ? `<div style="margin-top:8px">${bar(fixed, budget)}<p class="small muted" style="margin-top:4px">Budget ${eur(budget)} · ${fixed <= budget ? 'noch ' + eur(budget - fixed) + ' frei' : '<span class="bad">' + eur(fixed - budget) + ' drüber</span>'}</p></div>` : '<p class="small muted" style="margin-top:6px">Budget in den Einstellungen eintragen, dann siehst du hier den Rest.</p>'}
  </div>

  <div class="section-t">Aufgaben <button class="lnk-s" data-act="addTask">+ Neu</button></div>
  <div class="card tasks">
    ${open.map(t => taskRow(t)).join('')}${done.map(t => taskRow(t)).join('')}
    ${S.tasks.length ? '' : '<p class="empty small">Keine Aufgaben.</p>'}
  </div>`;
}
const taskRow = t => `<div class="task${t.done ? ' done' : ''}"><button class="ck${t.done ? ' on' : ''}" data-act="toggleTask" data-id="${t.id}" aria-label="Erledigt"></button><span data-act="editTask" data-id="${t.id}">${esc(t.text)}</span></div>`;

/* ── Gäste ── */
function guestMatches(g) {
  const u = S.ui;
  if (u.gSide !== 'all' && g.side !== u.gSide) return false;
  if (u.gTier !== 'all' && g.tier !== u.gTier) return false;
  if (u.q && !g.name.toLowerCase().includes(u.q.toLowerCase())) return false;
  return true;
}
function vGuests() {
  const u = S.ui;
  return `
  <input class="search" id="gq" type="search" placeholder="Gast suchen …" value="${esc(u.q)}" autocomplete="off">
  ${chips([['all', 'Alle'], ['fee', T().fee], ['flo', T().flo], ['paar', 'Brautpaar']], u.gSide, 'gSide')}
  ${chips([['all', 'Alle'], ...TIERS.map(t => [t[0], t[1]])], u.gTier, 'gTier')}
  <div id="glist">${guestList()}</div>`;
}
function guestList() {
  const u = S.ui, all = S.guests.filter(guestMatches).sort((a, b) => a.o - b.o);
  if (!all.length) return `<div class="empty"><div class="big">🙋</div><b>Keine Gäste gefunden</b>Filter ändern oder oben rechts „+“ tippen.</div>`;
  let h = '';
  for (const [tk, , tl] of TIERS) {
    const list = all.filter(g => g.tier === tk); if (!list.length) continue;
    const zu = list.filter(g => g.rsvp === 'zu').length;
    h += `<div class="section-t">${esc(tl)} <span class="muted small" style="text-transform:none;letter-spacing:0">${list.length}${zu ? ` · ${zu} zugesagt` : ''}</span></div><div class="card list">${list.map(guestRow).join('')}</div>`;
  }
  return h;
}
function guestRow(g) {
  const stay = g.stay === 'own' ? '🏠 selbst organisiert' : g.stay && placeById(g.stay) ? '🛏 ' + esc(placeById(g.stay).name) : '';
  return `<div class="grow${g.rsvp === 'ab' ? ' off' : ''}">
    <button class="gmain" data-act="editGuest" data-id="${g.id}">
      <span class="gname">${esc(g.name)}${g.child ? ' <i class="kid">Kind</i>' : ''}</span>
      <span class="gsub"><i class="side ${g.side}">${esc(sideName(g.side))}</i>${stay ? `<span>${stay}</span>` : ''}${g.note ? `<span>💬 ${esc(g.note)}</span>` : ''}</span>
    </button>
    <button class="rsb ${g.rsvp}" data-act="cycleRsvp" data-id="${g.id}" aria-label="Status: ${lab(RSVP, g.rsvp)}">${lab(RSVP, g.rsvp, 2)}<small>${lab(RSVP, g.rsvp)}</small></button>
  </div>`;
}

/* ── Orte ── */
function vPlaces() {
  const u = S.ui;
  let list = S.places.filter(p => u.pType === 'all' || p.type === u.pType);
  const num = v => { const n = parseNum(v); return n == null ? Infinity : n; };
  const srt = {
    rank: (a, b) => (b.rank || 0) - (a.rank || 0) || RANK.indexOf(a.status) - RANK.indexOf(b.status),
    status: (a, b) => RANK.indexOf(a.status) - RANK.indexOf(b.status),
    price: (a, b) => (estimate(a) ?? Infinity) - (estimate(b) ?? Infinity),
    kmA: (a, b) => num(a.kmA) - num(b.kmA), kmB: (a, b) => num(a.kmB) - num(b.kmB),
  }[u.pSort];
  list = list.sort((a, b) => (isOut(a) - isOut(b)) || (u.pSort === 'status' ? (b.fav ? 1 : 0) - (a.fav ? 1 : 0) : 0) || srt(a, b) || (a.o || 0) - (b.o || 0));
  return `
  ${chips([['all', 'Alle'], ...PTYPE.map(t => [t[0], PPLURAL[t[0]]])], u.pType, 'pType')}
  <div class="sortrow"><span class="muted small">Sortieren</span>${chips([['rank', 'Ranking'], ['status', 'Status'], ['price', 'Preis'], ['kmA', 'km ' + T().oA], ['kmB', 'km ' + T().oB]], u.pSort, 'pSort')}</div>
  ${list.length ? list.map(placeCard).join('') : `<div class="empty"><div class="big">🏛️</div><b>Noch keine Orte</b>Mit „+“ oben rechts die erste Location oder Unterkunft anlegen – oder Claude recherchieren lassen.</div>`}`;
}
function placeCard(p) {
  const photo = (p.photos || []).map(safeImg).find(Boolean), est = estimate(p), km = kmLine(p);
  const nStay = p.type === 'stay' ? assigned(p).length : 0;
  return `<article class="card place${isOut(p) ? ' off' : ''}" data-act="editPlace" data-id="${p.id}" role="button" tabindex="0">
    ${photo ? `<div class="pimg"><img src="${esc(photo)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.parentNode.remove()"></div>` : ''}
    <div class="pbody">
      <div class="prow"><span class="pico">${lab(PTYPE, p.type, 2)}</span><b>${esc(p.name || 'Ohne Namen')}</b>${rankBadge(p)}<button class="star${p.fav ? ' on' : ''}" data-act="favPlace" data-id="${p.id}" aria-label="Favorit">★</button></div>
      <div class="pmeta">${statBadge(p)}${p.type === 'stay' ? `<span class="tag">${p.role === 'alt' ? 'Alternative' : 'Haupt'}</span>` : ''}${p.address ? `<span class="muted">📍 ${esc(p.address)}</span>` : ''}</div>
      ${p.main || (p.tags || []).length ? `<div class="pmain">${p.main ? `<p>${esc(p.main)}</p>` : ''}<div class="tgs">${tagPills(p)}</div></div>` : ''}
      <div class="pfacts">
        ${p.type === 'venue' && p.capacity && p.capacity < needers().length ? `<span class="bad">⚠ nur ${p.capacity} Plätze, Gäste: ${needers().length}</span>` : ''}
        ${p.capacity ? `<span>${p.type === 'stay' ? '🛏' : '👥'} ${p.type === 'stay' ? `${nStay}/${p.capacity} Betten` : `bis ${p.capacity}`}</span>` : ''}
        ${parseNum(p.price) != null ? `<span>💶 ${esc(priceLine(p))}${est != null && p.unit && p.unit !== 'total' ? ` <em>≈ ${eur(est)}</em>` : ''}</span>` : ''}
        ${km ? `<span>🚗 ${km}</span>` : ''}
        ${(p.notes || []).length ? `<span>💬 ${p.notes.length}</span>` : ''}
      </div>
    </div></article>`;
}

/* ── Unterkunft ── */
function vStay() {
  const need = needers(), st = stays();
  const un = need.filter(g => !g.stay || (g.stay !== 'own' && !st.some(p => p.id === g.stay)));
  const own = need.filter(g => g.stay === 'own');
  const mainCap = st.filter(p => p.role !== 'alt').reduce((a, p) => a + (p.capacity || 0), 0);
  const altCap = st.filter(p => p.role === 'alt').reduce((a, p) => a + (p.capacity || 0), 0);
  const placed = need.length - un.length - own.length;
  const sorted = [...st].sort((a, b) => (a.role === 'alt') - (b.role === 'alt') || (a.o || 0) - (b.o || 0));
  const chip = g => `<button class="gchip${g.child ? ' kid' : ''}" data-act="assignGuest" data-id="${g.id}">${esc(g.name)}</button>`;
  return `
  <div class="seg wide">${SCEN.map(([k, l]) => `<button class="${T().scen === k ? 'on' : ''}" data-act="scen" data-v="${k}">${esc(l)}</button>`).join('')}</div>
  <div class="stats" style="margin-top:12px">${stat(need.length, 'Personen')}${stat(placed, 'untergebracht', 'ok')}${stat(own.length, 'selbst')}${stat(un.length, 'noch offen', un.length ? 'bad' : '')}</div>
  <div class="card pad" style="margin-top:12px">
    <div class="row-b"><span>Betten Haupt-Unterkünfte</span><b>${mainCap}</b></div>
    <div class="row-b" style="margin-top:3px"><span class="muted">dazu Alternativen</span><span>${altCap ? '+ ' + altCap : '–'}</span></div>
    <div class="row-b" style="margin-top:3px"><span class="muted">Bedarf (ohne „selbst organisiert“)</span><span>${need.length - own.length}</span></div>
  </div>
  ${sorted.length ? '' : `<div class="empty"><div class="big">🛏️</div><b>Noch keine Unterkunft</b>Unter „Orte“ mit Typ <em>Unterkunft</em> anlegen (Haupt oder Alternative) – hier siehst du dann Kapazität und Belegung.</div>`}
  ${sorted.map(p => {
    const a = assigned(p), cap = p.capacity || 0, est = estimate(p), loc = p.near && placeById(p.near);
    return `<div class="card pad stayc">
      <div class="prow"><span class="pico">🛏️</span><button class="lnkb" data-act="editPlace" data-id="${p.id}"><b>${esc(p.name)}</b></button>${rankBadge(p)}${statBadge(p)}</div>
      ${p.main || (p.tags || []).length ? `<div class="pmain">${p.main ? `<p>${esc(p.main)}</p>` : ''}<div class="tgs">${tagPills(p)}</div></div>` : ''}
      <div class="pmeta"><span class="tag">${p.role === 'alt' ? 'Alternative' : 'Haupt'}</span>${loc ? `<span class="muted">bei ${esc(loc.name)}</span>` : ''}${p.rooms ? `<span class="muted">${esc(p.rooms)} Zimmer</span>` : ''}</div>
      <div class="row-b" style="margin-top:8px"><span class="${cap && a.length > cap ? 'bad' : ''}"><b>${a.length}</b> / ${cap || '?'} Betten</span><span class="muted small">${cap ? (cap - a.length >= 0 ? (cap - a.length) + ' frei' : (a.length - cap) + ' zu viel') : 'Kapazität fehlt'}</span></div>
      ${bar(a.length, cap)}
      <div class="gchips">${a.map(chip).join('')}</div>
      <div class="pfacts" style="margin-top:8px">${parseNum(p.price) != null ? `<span>💶 ${esc(priceLine(p))}${est != null && p.unit && p.unit !== 'total' ? ` <em>≈ ${eur(est)}</em>` : ''}</span>` : ''}${kmLine(p) ? `<span>🚗 ${kmLine(p)}</span>` : ''}</div>
      <button class="btn soft sm" style="margin-top:10px" data-act="bulkAssign" data-id="${p.id}">Gäste zuordnen</button>
    </div>`;
  }).join('')}
  ${un.length ? `<div class="section-t">Noch ohne Unterkunft <span class="muted small" style="text-transform:none;letter-spacing:0">${un.length}</span></div><div class="card pad"><div class="gchips">${un.map(chip).join('')}</div></div>` : need.length ? '<p class="empty small">✓ Alle haben einen Schlafplatz.</p>' : ''}
  ${own.length ? `<div class="section-t">Selbst organisiert <span class="muted small" style="text-transform:none;letter-spacing:0">${own.length}</span></div><div class="card pad"><div class="gchips">${own.map(chip).join('')}</div></div>` : ''}`;
}

/* ── Einstellungen ── */
function vSettings() {
  const s = T();
  const row = (lbl, f, type = 'text', ph = '') => `<label class="setting"><span class="lbl">${lbl}</span><input data-sf="${f}" type="${type}" value="${esc(s[f])}" placeholder="${esc(ph)}" ${type === 'text' ? 'autocomplete="off"' : ''}></label>`;
  return `
  <div class="section-t">Brautpaar &amp; Termine</div>
  <div class="card">
    ${row('Name 1 (Fee-Seite)', 'fee')}${row('Name 2 (Flo-Seite)', 'flo')}
    ${row('Hochzeit', 'date', 'date')}${row('Standesamt', 'civil', 'date')}
    <label class="setting"><span class="lbl">Budget (€)</span><input data-sf="budget" inputmode="decimal" value="${esc(s.budget)}" placeholder="z. B. 25000"></label>
  </div>
  <div class="section-t">Anreise-Orte (Autokilometer)</div>
  <div class="card">${row('Startort A', 'oA')}${row('Startort B', 'oB')}</div>
  <p class="small muted" style="margin:6px 8px">Bei jedem Ort kannst du die Kilometer von beiden Startorten eintragen – per Routenknopf siehst du sie direkt in Google Maps.</p>
  <div class="section-t">Darstellung</div>
  <div class="card"><div class="setting"><span class="lbl">Design</span>${seg('theme', s.theme, [['auto', 'Auto'], ['light', 'Hell'], ['dark', 'Dunkel']])}</div></div>
  ${window.Cloud ? Cloud.section() : ''}
  <div class="section-t">Daten</div>
  <div class="card menu">
    <button data-act="exportData"><span class="ico">📤</span>Daten sichern (Datei)</button>
    <button data-act="copyGuests"><span class="ico">📋</span>Gästeliste kopieren</button>
    <button class="red" data-act="resetAll"><span class="ico">🗑️</span>Alles zurücksetzen</button>
  </div>
  <p class="small muted" style="margin:10px 8px">Alles wird auf diesem Gerät gespeichert und – wenn du dich oben unter „Online-Datenbank“ anmeldest – auf allen Geräten abgeglichen (z. B. mit ${esc(s.fee)} gemeinsam).</p>`;
}

/* ───────── Sheets: Gast ───────── */
function guestSheet(id) {
  const isNew = !id; let g = id && guestById(id);
  if (isNew) { g = { id: uid(), name: '', side: S.ui.gSide === 'fee' || S.ui.gSide === 'flo' ? S.ui.gSide : 'fee', tier: S.ui.gTier !== 'all' ? S.ui.gTier : 'core', child: false, rsvp: 'offen', stay: '', note: '', o: Date.now() }; S.guests.push(g); save(); }
  const sh = openSheet({
    title: 'Gast', ctx: 'guest:' + g.id, cancel: '<span class="lnk"></span>',
    render: () => {
      const h = guestById(g.id) || g;
      return `<div class="form">
      <label class="fld"><span>Name</span><input data-f="name" value="${esc(h.name)}" placeholder="Name" autocomplete="off" ${isNew && !h.name ? 'autofocus' : ''}></label>
      <div class="fld"><span>Seite</span>${seg('side', h.side, [['fee', T().fee], ['flo', T().flo], ['paar', 'Brautpaar']])}</div>
      <div class="fld"><span>Kategorie</span>${seg('tier', h.tier, TIERS.map(t => [t[0], t[1]]))}</div>
      <div class="fld"><span>Einladung</span>${seg('rsvp', h.rsvp, RSVP.map(r => [r[0], r[1]]))}</div>
      <label class="chk"><input type="checkbox" data-f="child" data-t="b" ${h.child ? 'checked' : ''}><span>Kind</span></label>
      <div class="fld"><span>Übernachtung</span><select data-f="stay">${stayOptions(h)}</select></div>
      <label class="fld"><span>Notiz</span><textarea data-f="note" rows="2" placeholder="z. B. vegetarisch, Allergie, Kinderbett, …">${esc(h.note)}</textarea></label>
      <button class="btn danger" data-act="delGuest" data-id="${h.id}">Gast löschen</button></div>`;
    },
  });
  if (isNew) setTimeout(() => { const i = $('input[data-f="name"]', sh); if (i) i.focus(); }, 380);
}
function stayOptions(g) {
  const o = [['', 'Noch nicht zugeordnet'], ['own', '🏠 Selbst organisiert / zuhause']];
  for (const p of stays()) o.push([p.id, `${p.role === 'alt' ? '↔ ' : ''}${p.name} (${p.capacity ? Math.max(0, free(p)) + ' frei' : 'Kapazität offen'})`]);
  return o.map(([k, l]) => `<option value="${esc(k)}" ${g.stay === k ? 'selected' : ''}>${esc(l)}</option>`).join('');
}
function assignGuestSheet(id) {
  const g = guestById(id); if (!g) return;
  openSheet({
    title: g.name, ctx: 'assign', right: '', cancel: '<button class="lnk" data-act="closeSheet">Zurück</button>',
    render: () => `<div class="stack">
      ${stays().map(p => `<button class="btn plain sp" data-act="assignTo" data-g="${g.id}" data-s="${p.id}"><span>${p.role === 'alt' ? '↔ ' : ''}${esc(p.name)}</span><span class="muted small">${p.capacity ? (free(p) > 0 ? free(p) + ' frei' : 'voll') : '?'}</span></button>`).join('')}
      <button class="btn plain" data-act="assignTo" data-g="${g.id}" data-s="own">🏠 Selbst organisiert</button>
      <button class="btn plain" data-act="assignTo" data-g="${g.id}" data-s="">Nicht zugeordnet</button>
      <button class="btn soft" data-act="editGuest" data-id="${g.id}">Gast bearbeiten</button></div>`,
  });
}
function bulkAssignSheet(pid) {
  const p = placeById(pid); if (!p) return;
  openSheet({
    title: p.name, ctx: 'bulk:' + pid,
    render: () => {
      const a = assigned(p), cap = p.capacity || 0;
      const row = g => { const on = g.stay === p.id, other = g.stay && !on ? (g.stay === 'own' ? 'selbst' : (placeById(g.stay) || {}).name) : '';
        return `<button class="pick${on ? ' on' : ''}" data-act="toggleAssign" data-g="${g.id}" data-s="${p.id}"><span class="ck${on ? ' on' : ''}"></span><span class="pn">${esc(g.name)}<i class="side ${g.side}">${esc(sideName(g.side))}</i></span>${other ? `<span class="muted small">${esc(other)}</span>` : ''}</button>`; };
      const L = needers().sort((a, b) => a.o - b.o), unas = L.filter(g => !g.stay), rest = L.filter(g => g.stay);
      return `<p class="small ${cap && a.length > cap ? 'bad' : 'muted'}" style="margin:0 4px 8px"><b>${a.length}</b> / ${cap || '?'} Betten belegt</p>
        ${unas.length ? `<div class="section-t" style="margin-top:6px">Noch ohne Unterkunft</div><div class="card list">${unas.map(row).join('')}</div>` : ''}
        ${rest.length ? `<div class="section-t">Schon zugeordnet</div><div class="card list">${rest.map(row).join('')}</div>` : ''}`;
    },
  });
}

/* ───────── Sheets: Ort ───────── */
function placeSheet(id) {
  const isNew = !id; let p = id && placeById(id);
  if (isNew) {
    p = { id: uid(), type: S.ui.pType !== 'all' ? S.ui.pType : 'venue', name: '', status: 'idee', rank: '', main: '', tags: [], fav: false, role: 'main', near: '', address: '', kmA: '', kmB: '', price: '', unit: 'total', nights: 2, capacity: '', rooms: '', contact: '', reqDate: '', info: '', links: [], photos: [], notes: [], o: Date.now() };
    S.places.push(p); save();
  }
  const sh = openSheet({ title: PTYPE.find(t => t[0] === p.type)[1], ctx: 'place:' + p.id, cancel: '<span class="lnk"></span>', render: () => placeForm(placeById(p.id) || p) });
  if (isNew) setTimeout(() => { const i = $('input[data-f="name"]', sh); if (i) i.focus(); }, 380);
}
function placeForm(p) {
  const stay = p.type === 'stay', est = estimate(p);
  const venues = S.places.filter(x => x.type === 'venue' && x.id !== p.id);
  const links = (p.links || []).map(l => ({ ...l, u: safeUrl(l.url) })).filter(l => l.u);
  const quick = [
    ...links.map(l => `<a class="qbtn" href="${esc(l.u)}" target="_blank" rel="noopener">↗ ${esc(l.label || hostOf(l.u))}</a>`),
    `<a class="qbtn" href="${esc(mapUrl(p))}" target="_blank" rel="noopener">🗺️ Karte</a>`,
    `<a class="qbtn" href="${esc(routeUrl(p, T().oA))}" target="_blank" rel="noopener">🚗 ab ${esc(T().oA)}</a>`,
    `<a class="qbtn" href="${esc(routeUrl(p, T().oB))}" target="_blank" rel="noopener">🚗 ab ${esc(T().oB)}</a>`,
  ].join('');
  const photos = (p.photos || []).map((u, i) => safeImg(u) ? `<div class="ph"><img src="${esc(safeImg(u))}" alt="" referrerpolicy="no-referrer" data-act="openPhoto" data-i="${i}" onerror="this.parentNode.classList.add('bad')"><button data-act="delPhoto" data-i="${i}" aria-label="Foto entfernen">✕</button></div>` : '').join('');
  return `<div class="form">
    ${p.name ? `<div class="qrow">${quick}</div>` : ''}
    <label class="fld"><span>Name</span><input data-f="name" value="${esc(p.name)}" placeholder="z. B. Schloss Beispiel" autocomplete="off"></label>
    <div class="fld"><span>Art</span>${seg('type', p.type, PTYPE.map(t => [t[0], t[1]]))}</div>
    <div class="fld"><span>Ranking (1 = schwach, 10 = Traum)</span><div class="rkrow">${Array.from({ length: 10 }, (_, i) => `<button type="button" class="${p.rank === i + 1 ? 'on' : ''}" data-act="rank" data-v="${i + 1}">${i + 1}</button>`).join('')}</div></div>
    <label class="fld"><span>Hauptinfo (Fazit in einem Satz)</span><input data-f="main" value="${esc(p.main)}" placeholder="z. B. schön, aber zu klein für 56 Personen" autocomplete="off"></label>
    <div class="tgs sel">${TAGS.map(([k, l, s]) => `<button type="button" class="tg ${s === '+' ? 'pos' : 'neg'}${(p.tags || []).includes(k) ? ' on' : ''}" data-act="tag" data-v="${k}">${esc(l)}</button>`).join('')}</div>
    <div class="fld"><span>Anfragestatus</span><div class="statgrid">${PSTAT.map(([k, l, i]) => `<button type="button" class="pst st-${k}${p.status === k ? ' on' : ''}" data-act="set" data-f="status" data-v="${k}">${i} ${esc(l)}</button>`).join('')}</div></div>
    <label class="fld"><span>Angefragt am</span><input type="date" data-f="reqDate" value="${esc(p.reqDate)}"></label>
    <label class="chk"><input type="checkbox" data-f="fav" data-t="b" ${p.fav ? 'checked' : ''}><span>⭐ Favorit</span></label>
    ${stay ? `<div class="fld"><span>Rolle</span>${seg('role', p.role || 'main', [['main', 'Haupt-Unterkunft'], ['alt', 'Alternative']])}</div>
    <div class="fld"><span>Gehört zu Location</span><select data-f="near"><option value="">–</option>${venues.map(v => `<option value="${esc(v.id)}" ${p.near === v.id ? 'selected' : ''}>${esc(v.name || 'Ohne Namen')}</option>`).join('')}</select></div>` : ''}
    <label class="fld"><span>Adresse / Ort</span><input data-f="address" value="${esc(p.address)}" placeholder="Straße, PLZ Ort" autocomplete="off"></label>
    <div class="two">
      <label class="fld"><span>km ab ${esc(T().oA)}</span><input data-f="kmA" data-t="n" inputmode="decimal" value="${esc(numStr(p.kmA))}" placeholder="Auto"></label>
      <label class="fld"><span>km ab ${esc(T().oB)}</span><input data-f="kmB" data-t="n" inputmode="decimal" value="${esc(numStr(p.kmB))}" placeholder="Auto"></label>
    </div>
    <div class="two">
      <label class="fld"><span>Preis (€)</span><input data-f="price" inputmode="decimal" value="${esc(numStr(p.price))}" placeholder="z. B. 4500"></label>
      <div class="fld"><span>Preis gilt</span><select data-f="unit" data-rr="1">${UNITS.map(([k, l]) => `<option value="${k}" ${(p.unit || 'total') === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
    </div>
    ${stay ? `<div class="two"><label class="fld"><span>Nächte</span><input data-f="nights" data-t="n" inputmode="numeric" value="${esc(numStr(p.nights))}" placeholder="2"></label>
      <label class="fld"><span>Zimmer / Einheiten</span><input data-f="rooms" data-t="n" inputmode="numeric" value="${esc(numStr(p.rooms))}" placeholder="–"></label></div>` : ''}
    <label class="fld"><span>${stay ? 'Kapazität (Betten / Personen)' : 'Kapazität (Personen)'}</span><input data-f="capacity" data-t="n" inputmode="numeric" value="${esc(numStr(p.capacity))}" placeholder="z. B. ${stay ? 40 : 80}"></label>
    ${est != null && p.unit && p.unit !== 'total' ? `<p class="small muted" style="margin:-4px 2px 0">Geschätzt gesamt: <b>≈ ${eur(est)}</b> (${stay ? (assigned(p).length ? assigned(p).length + ' zugeordnete Gäste' : 'bei voller Belegung') : needers().length + ' Personen'}${p.unit.includes('n') && stay ? ', ' + (p.nights || 1) + ' Nächte' : ''})</p>` : ''}
    <label class="fld"><span>Ansprechpartner / Kontakt</span><input data-f="contact" value="${esc(p.contact)}" placeholder="Name, Telefon, E-Mail" autocomplete="off"></label>
    <label class="fld"><span>Infos zum Ort</span><textarea data-f="info" rows="4" placeholder="Beschreibung, Ausstattung, Bedingungen, Zeiten, Besonderheiten …">${esc(p.info)}</textarea></label>

    <div class="fld"><span>Links</span>
      ${(p.links || []).map((l, i) => `<div class="lrow l2"><input data-li="${i}" data-k="label" value="${esc(l.label)}" placeholder="Bezeichnung" autocomplete="off"><input data-li="${i}" data-k="url" value="${esc(l.url)}" placeholder="https://…" inputmode="url" autocomplete="off"><button data-act="delLink" data-i="${i}" aria-label="Link entfernen">✕</button></div>`).join('')}
      <button class="btn plain sm" data-act="addLink">+ Link hinzufügen</button></div>

    <div class="fld"><span>Fotos</span>
      ${photos ? `<div class="phs">${photos}</div>` : ''}
      <div class="lrow"><input id="photoUrl" placeholder="Bild-Link einfügen" inputmode="url" autocomplete="off"><button class="addb" data-act="addPhotoUrl">+</button></div>
      <button class="btn plain sm" data-act="pickPhoto">📷 Foto vom Gerät</button></div>

    <div class="fld"><span>Kommentare</span>
      ${(p.notes || []).map(n => `<div class="note"><div>${esc(n.text).replace(/\n/g, '<br>')}</div><small>${dFmt(n.ts)} <button data-act="delNote" data-id="${esc(n.id)}">löschen</button></small></div>`).join('')}
      <div class="lrow"><textarea id="newNote" rows="2" placeholder="Kommentar schreiben …"></textarea><button class="addb" data-act="addNote">+</button></div></div>

    <button class="btn danger" data-act="delPlace" data-id="${p.id}">Eintrag löschen</button></div>`;
}
function openPhoto(i) {
  const p = ctxObj(), u = p && safeImg((p.photos || [])[i]); if (!u) return;
  const o = document.createElement('div'); o.className = 'lightbox'; o.innerHTML = `<img src="${esc(u)}" alt="" referrerpolicy="no-referrer">`;
  o.addEventListener('click', () => o.remove()); document.body.append(o);
}
function resizeImg(file) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      const m = 800, k = Math.min(1, m / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      res(c.toDataURL('image/jpeg', .72));
    };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('Bild nicht lesbar')); };
    img.src = url;
  });
}

/* ───────── Eingaben in Sheets (automatisch speichern) ───────── */
function ctxObj() {
  const sh = sheetStack.length ? sheetStack[sheetStack.length - 1].sh : null; if (!sh) return null;
  const [k, id] = (sh.dataset.ctx || '').split(':');
  return k === 'guest' ? guestById(id) : k === 'place' ? placeById(id) : k === 'task' ? S.tasks.find(t => t.id === id) : null;
}
function onField(e) {
  const el = e.target;
  if (el.dataset.sf) { // Einstellungen
    const f = el.dataset.sf; T()[f] = el.value; if (f === 'budget') T()[f] = el.value.trim(); save();
    if (e.type === 'change') { $('#sub').textContent = subtitle('settings'); if (f === 'fee' || f === 'flo') render(); }
    return;
  }
  if (el.dataset.li != null) { const p = ctxObj(); if (!p) return; p.links[+el.dataset.li][el.dataset.k] = el.value; save(); return; }
  const f = el.dataset.f; if (!f) return;
  const o = ctxObj(); if (!o) return;
  if (el.type === 'checkbox') o[f] = el.checked;
  else if (el.dataset.t === 'n') o[f] = parseNum(el.value) ?? '';
  else o[f] = el.value;
  save(); needRender = true;
  if (e.type === 'change' && el.dataset.rr) reSheet();
}
document.addEventListener('input', e => { if (e.target.matches('[data-f],[data-li],[data-sf]')) onField(e); });
document.addEventListener('change', e => { if (e.target.matches('[data-f],[data-li],[data-sf]')) onField(e); });
document.addEventListener('input', e => { if (e.target.id === 'gq') { S.ui.q = e.target.value; $('#glist').innerHTML = guestList(); } });
$('#photoFile').addEventListener('change', async e => {
  const f = e.target.files[0], p = ctxObj(); e.target.value = '';
  if (!f || !p) return;
  try { (p.photos = p.photos || []).push(await resizeImg(f)); save(); needRender = true; reSheet(); } catch (err) { toast(err.message); }
});

/* ───────── Aktionen ───────── */
const A = {
  tab(el) { closeAllSheets(); S.ui.view = el.dataset.view; save(true); render(); window.scrollTo(0, 0); },
  closeSheet() { closeSheet(); },
  confirmOk() { const fn = pending.confirm; pending.confirm = null; closeSheet(); if (fn) fn(); },
  toastAct() { const fn = pending.toast; pending.toast = null; $('#toast').classList.remove('show'); if (fn) fn(); },
  set(el) { // Auswahl-Knöpfe in Sheets & Einstellungen
    const f = el.dataset.f, v = el.dataset.v;
    if (f === 'theme') { T().theme = v; applyTheme(); save(); render(); return; }
    const o = ctxObj(); if (!o) return;
    o[f] = v; save(); needRender = true;
    if (f === 'status' && v === 'angefragt' && !o.reqDate) o.reqDate = new Date().toISOString().slice(0, 10);
    if (f === 'type' || f === 'role' || f === 'tier' || f === 'side' || f === 'rsvp' || f === 'status') reSheet();
  },
  /* Gäste */
  addGuest() { guestSheet(); },
  editGuest(el) { const t = sheetStack[sheetStack.length - 1]; if (t && t.sh.dataset.ctx === 'assign') closeSheet(); guestSheet(el.dataset.id); },
  cycleRsvp(el) { const g = guestById(el.dataset.id); g.rsvp = RSVP[(RSVP.findIndex(r => r[0] === g.rsvp) + 1) % 3][0]; save(); render(); },
  gSide(el) { S.ui.gSide = el.dataset.v; save(true); render(); },
  gTier(el) { S.ui.gTier = el.dataset.v; save(true); render(); },
  delGuest(el) {
    const g = guestById(el.dataset.id);
    confirmSheet(`„${g.name || 'Gast'}“ von der Liste löschen?`, 'Löschen', () => { S.guests = S.guests.filter(x => x.id !== g.id); closeAllSheets(); save(); render(); toast('Gast gelöscht', { label: 'Rückgängig', fn: () => { S.guests.push(g); save(); render(); } }); });
  },
  /* Orte */
  addPlace() { placeSheet(); },
  editPlace(el, e) { if (e) e.preventDefault(); placeSheet(el.dataset.id); },
  favPlace(el, e) { e.stopPropagation(); const p = placeById(el.dataset.id); p.fav = !p.fav; save(); render(); },
  pType(el) { S.ui.pType = el.dataset.v; save(true); render(); },
  pSort(el) { S.ui.pSort = el.dataset.v; save(true); render(); },
  delPlace(el) {
    const p = placeById(el.dataset.id), gs = S.guests.filter(g => g.stay === p.id);
    confirmSheet(`„${p.name || 'Eintrag'}“ löschen?${gs.length ? ` ${gs.length} zugeordnete Gäste werden wieder offen.` : ''}`, 'Löschen', () => {
      S.places = S.places.filter(x => x.id !== p.id); gs.forEach(g => { g.stay = ''; }); S.places.forEach(x => { if (x.near === p.id) x.near = ''; });
      closeAllSheets(); save(); render();
    });
  },
  rank(el) { const p = ctxObj(), n = +el.dataset.v; p.rank = p.rank === n ? '' : n; save(); needRender = true; reSheet(); },
  tag(el) { const p = ctxObj(), t = p.tags = p.tags || [], i = t.indexOf(el.dataset.v); if (i >= 0) t.splice(i, 1); else t.push(el.dataset.v); save(); needRender = true; reSheet(); },
  addLink() { const p = ctxObj(); (p.links = p.links || []).push({ label: '', url: '' }); save(); reSheet(); setTimeout(() => { const i = $$('.sheet.show [data-li]').slice(-2)[0]; if (i) i.focus(); }, 30); },
  delLink(el) { const p = ctxObj(); p.links.splice(+el.dataset.i, 1); save(); needRender = true; reSheet(); },
  addPhotoUrl() { const i = $('#photoUrl'), u = safeImg(i.value); if (!u) { toast('Bitte einen gültigen Bild-Link einfügen'); return; } const p = ctxObj(); (p.photos = p.photos || []).push(u); save(); needRender = true; reSheet(); },
  pickPhoto() { $('#photoFile').click(); },
  delPhoto(el) { const p = ctxObj(); p.photos.splice(+el.dataset.i, 1); save(); needRender = true; reSheet(); },
  openPhoto(el) { openPhoto(+el.dataset.i); },
  addNote() { const t = $('#newNote'), v = t.value.trim(); if (!v) return; const p = ctxObj(); (p.notes = p.notes || []).push({ id: uid(), ts: Date.now(), text: v }); save(); needRender = true; reSheet(); },
  delNote(el) { const p = ctxObj(); p.notes = p.notes.filter(n => n.id !== el.dataset.id); save(); needRender = true; reSheet(); },
  /* Unterkunft */
  scen(el) { T().scen = el.dataset.v; save(); render(); },
  assignGuest(el) { assignGuestSheet(el.dataset.id); },
  assignTo(el) { guestById(el.dataset.g).stay = el.dataset.s; save(); closeSheet(); render(); },
  bulkAssign(el) { bulkAssignSheet(el.dataset.id); },
  toggleAssign(el) { const g = guestById(el.dataset.g); g.stay = g.stay === el.dataset.s ? '' : el.dataset.s; save(); needRender = true; reSheet(); },
  /* Aufgaben */
  toggleTask(el) { const t = S.tasks.find(x => x.id === el.dataset.id); t.done = !t.done; save(); render(); },
  addTask() { const t = { id: uid(), text: '', done: false, o: Date.now() }; S.tasks.push(t); save(); taskSheet(t.id, true); },
  editTask(el) { taskSheet(el.dataset.id); },
  delTask(el) { S.tasks = S.tasks.filter(t => t.id !== el.dataset.id); closeAllSheets(); save(); render(); },
  /* Daten */
  exportData() {
    const blob = new Blob([JSON.stringify({ guests: S.guests, places: S.places, tasks: S.tasks, settings: S.settings }, null, 1)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `hochzeit-${new Date().toISOString().slice(0, 10)}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  },
  copyGuests() {
    const txt = TIERS.map(([k, , l]) => l + ':\n' + S.guests.filter(g => g.tier === k && g.side !== 'paar').sort((a, b) => a.o - b.o).map(g => `${g.name} (${sideName(g.side)}, ${lab(RSVP, g.rsvp)})`).join('\n')).join('\n\n');
    (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => toast('Gästeliste kopiert'), () => toast('Kopieren nicht möglich'));
  },
  resetAll() {
    confirmSheet(window.Cloud && Cloud.isOn() ? 'Alle Gäste, Orte und Aufgaben löschen – auch online und auf allen verbundenen Geräten?' : 'Alle Daten auf diesem Gerät löschen und mit der Startliste neu beginnen?', 'Alles löschen', () => {
      if (window.Cloud) Cloud.allowBulkDelete();
      S = fresh(); localStorage.removeItem(KEY); location.reload();
    });
  },
};
function taskSheet(id, isNew) {
  openSheet({ title: 'Aufgabe', ctx: 'task:' + id, render: () => { const t = S.tasks.find(x => x.id === id) || {}; return `<div class="form">
    <label class="fld"><span>Aufgabe</span><input data-f="text" value="${esc(t.text)}" placeholder="Was ist zu tun?" autocomplete="off"></label>
    <button class="btn danger" data-act="delTask" data-id="${id}">Aufgabe löschen</button></div>`; } });
  needRender = true;
  if (isNew) setTimeout(() => { const i = $('.sheet.show input[data-f="text"]'); if (i) i.focus(); }, 380);
}

document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const fn = A[el.dataset.act]; if (!fn) return;
  if (el.tagName === 'A' && el.getAttribute('href') === '#') e.preventDefault();
  fn(el, e);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.matches('input[data-f]:not([type=date]), #photoUrl')) { e.preventDefault(); if (e.target.id === 'photoUrl') A.addPhotoUrl(); else e.target.blur(); }
  if (e.key === 'Enter' && e.target.matches('.place[data-act]')) A.editPlace(e.target);
  if (e.key === 'Escape' && sheetStack.length) closeSheet();
});
render();

/* ───────── Online-Datenbank (../shared/cloud.js) ───────── */
const CLOUD_ARR = { guest: ['g:', 'guests'], place: ['p:', 'places'], task: ['t:', 'tasks'] };
const SYNC_SETTINGS = ['fee', 'flo', 'date', 'civil', 'budget', 'scen', 'oA', 'oB'];
if (window.Cloud) Cloud.init({
  app: 'hochzeit',
  kinds: ['guest', 'place', 'task', 'settings'],
  records() {
    const m = {};
    for (const [k, [p, arr]] of Object.entries(CLOUD_ARR)) for (const x of S[arr]) {
      // Unveränderte Startdaten gelten als „Standardwert“ (werden erst hochgeladen, wenn du sie änderst)
      m[p + x.id] = { kind: k, data: x, soft: SEEDS[arr[0] + ':' + x.id] === canon(x) };
    }
    const st = {}, def = fresh().settings;
    for (const k of SYNC_SETTINGS) st[k] = S.settings[k];
    m.settings = { kind: 'settings', data: st, soft: SYNC_SETTINGS.every(k => st[k] === def[k]) };
    return m;
  },
  apply(r) {
    if (CLOUD_ARR[r.kind]) {
      const rid = r.id.slice(2), arr = S[CLOUD_ARR[r.kind][1]], i = arr.findIndex(x => x.id === rid);
      if (r.deleted) { if (i >= 0) arr.splice(i, 1); if (!S.seen.includes(rid)) S.seen.push(rid); }
      else if (r.data && typeof r.data === 'object') { if (i >= 0) arr[i] = r.data; else arr.push(r.data); if (!S.seen.includes(rid)) S.seen.push(rid); }
    } else if (r.kind === 'settings' && r.data && !r.deleted) {
      for (const k of SYNC_SETTINGS) if (k in r.data) S.settings[k] = r.data[k];
    }
  },
  persist() { save(true); },
  refresh() { if (sheetStack.length) { needRender = true; return; } const y = window.scrollY; render(); window.scrollTo(0, y); },
  toast, confirm: confirmSheet, badgeHost: '#hact',
  openSettings() { closeAllSheets(); S.ui.view = 'settings'; save(true); render(); setTimeout(() => $('#cloudBox')?.scrollIntoView({ behavior: 'smooth' }), 50); },
});

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
