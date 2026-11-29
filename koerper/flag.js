'use strict';
/* ═══════════════════════════════════════════════════════════════════════════
   FAVORITEN & FEHLERHAFTE ANIMATIONEN
   - ☆/★ in jeder Übungszeile, im Übungsblatt und im Player (favT)
   - Animation als fehlerhaft markieren: Gründe + Hinweis, wird gespeichert und
     online abgeglichen (S.badmv), Übersicht in den Einstellungen
   ═══════════════════════════════════════════════════════════════════════════ */
const MV_WHY = [
  ['pose', 'Körperhaltung wirkt falsch'],
  ['move', 'Bewegung unrealistisch oder ruckelt'],
  ['prop', 'Körper schwebt oder steckt in einem Gegenstand'],
  ['side', 'Falsche Seite oder Richtung'],
  ['view', 'Ansicht schwer zu verstehen'],
  ['text', 'Passt nicht zur Beschreibung']
];
const mvWhy = k => (MV_WHY.find(x => x[0] === k) || [0, k])[1];
const badIds = () => Object.keys(S.badmv || {}).filter(id => E[id]);
let mvf = null; // Meldung in Bearbeitung: { id, r: [Gründe], n: Hinweis }

/* ── Favoriten ── */
function favToggle(id) {
  if (!E[id]) return false;
  if (S.favs[id]) delete S.favs[id]; else S.favs[id] = 1;
  save(); vib(8);
  const on = !!S.favs[id];
  $$(`[data-act="favT"][data-id="${id}"]`).forEach(n => {
    if (n.classList.contains('favbtn')) n.textContent = on ? '★ Favorit entfernen' : '☆ Als Favorit merken';
    else if (n.classList.contains('favchip')) { n.classList.toggle('on', on); n.firstElementChild.textContent = on ? '★' : '☆'; }
    else { n.textContent = on ? '★' : '☆'; n.classList.toggle('on', on); n.setAttribute('aria-label', on ? 'Favorit entfernen' : 'Als Favorit merken'); }
  });
  return on;
}
// Favoriten-Zeile des Players (Stern + Hinweis auf fehlerhafte Animation)
const plTools = id => `<div class="pltools"><button class="chip favchip${S.favs[id] ? ' on' : ''}" data-act="favT" data-id="${id}"><span class="fv-i">${S.favs[id] ? '★' : '☆'}</span> Favorit</button>${mvFlagRow(id)}</div>`;

/* ── Animation melden ── */
function mvFlagRow(id) {
  const b = S.badmv && S.badmv[id];
  return `<div class="mvflag${b ? ' on' : ''}" data-mvflag="${id}">${b
    ? `<span>⚠️ Als fehlerhaft markiert</span><button class="lnk" data-act="mvFlag" data-id="${id}">Ändern</button>`
    : `<button class="lnk" data-act="mvFlag" data-id="${id}">⚠️ Animation fehlerhaft? Markieren</button>`}</div>`;
}
function mvFlagBody() {
  const e = E[mvf.id], had = !!S.badmv[mvf.id];
  return `<div class="row" style="justify-content:flex-start;gap:12px;margin:2px 2px 12px"><span class="thw" style="width:76px;height:60px"><span class="th" data-mvs="${mvf.id}"></span></span><span><b>${esc(e.n)}</b><br><span class="small muted">Was stimmt nicht? Mehrere Punkte sind möglich.</span></span></div>
    <div class="card list" style="margin-bottom:12px">${MV_WHY.map(([k, t]) => { const on = mvf.r.includes(k); return `<button class="li" data-act="mvWhy" data-v="${k}"><span class="bd"><b style="white-space:normal">${t}</b></span><span class="chk${on ? ' on' : ''}">${on ? '✓' : ''}</span></button>`; }).join('')}</div>
    <div class="field"><label>Hinweis (optional)</label><input type="text" data-in="mvNote" value="${esc(mvf.n)}" placeholder="z. B. Fuß steht in der Luft"></div>
    <div class="stack"><button class="btn primary" data-act="mvSave">${had ? 'Markierung aktualisieren' : 'Als fehlerhaft markieren'}</button>${had ? '<button class="btn danger" data-act="mvClear">Markierung entfernen</button>' : ''}</div>
    <p class="note">Die Markierung wird gespeichert und online abgeglichen, damit die Animation gezielt korrigiert werden kann. Alle Meldungen findest du in den Einstellungen.</p>`;
}
function mvFlagSheet(id) {
  if (!E[id]) return;
  const b = S.badmv[id];
  mvf = { id, r: b && b.r ? b.r.slice() : [], n: b && b.n ? b.n : '' };
  openSheet({ title: 'Animation melden', left: 'Abbrechen', body: mvFlagBody(), onClose() { mvf = null; } });
}
IN.mvNote = el => { if (mvf) mvf.n = el.value; };
// Markierungen in der offenen Ansicht aktualisieren (Zeile im Übungsblatt/Player, Warnzeichen in Listen)
function mvRefresh(id) {
  $$(`[data-mvflag="${id}"]`).forEach(n => { n.outerHTML = mvFlagRow(id); });
  const m = $('#main'); if (m && !sheetStack.length) keepScroll(render);
  else $$(`.li-ex[data-id="${id}"] .bd b`).forEach(b => { b.querySelectorAll('.bad').forEach(x => x.remove()); if (S.badmv[id]) b.insertAdjacentHTML('beforeend', badMark(id)); });
}

/* ── Übersicht aller Meldungen (Einstellungen) ── */
function mvListText() {
  return badIds().sort((a, b) => (S.badmv[b].t || 0) - (S.badmv[a].t || 0)).map(id => {
    const b = S.badmv[id];
    return `• ${E[id].n} (${id}): ${(b.r || []).map(mvWhy).join('; ') || 'ohne Grund'}${b.n ? ' – ' + b.n : ''}`;
  }).join('\n');
}
function mvListBody() {
  const ids = badIds().sort((a, b) => (S.badmv[b].t || 0) - (S.badmv[a].t || 0));
  if (!ids.length) return '<div class="card empty"><div class="big">✅</div><b>Keine Meldungen</b>Wenn eine Animation nicht stimmt, tippe in der Übung auf „Animation fehlerhaft? Markieren“.</div>';
  return `<p class="p" style="margin:0 4px 12px">${plural(ids.length, 'Animation', 'Animationen')} markiert. Antippen öffnet die Übung.</p>
    <div class="card list" style="margin-bottom:14px">${ids.map(id => { const b = S.badmv[id]; return exRow(id, { fav: false, tier: false, wrap: true, sub: (b.r || []).map(mvWhy).join(' · ') + (b.n ? ' – ' + b.n : '') }); }).join('')}</div>
    <div class="stack"><button class="btn soft" data-act="mvCopy">📋 Liste kopieren</button><button class="btn danger" data-act="mvClearAll">Alle Markierungen entfernen</button></div>`;
}
function mvListSheet() { openSheet({ title: 'Gemeldete Animationen', body: mvListBody() }); }
function copyText(txt, msg) {
  msg = msg || 'Liste kopiert';
  const fallback = () => { const ta = document.createElement('textarea'); ta.value = txt; ta.style.cssText = 'position:fixed;top:0;opacity:0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); toast(msg); } catch (e) { toast('Kopieren nicht möglich'); } ta.remove(); };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(() => toast(msg), fallback); else fallback();
}

Object.assign(ACT, {
  favT(el, e) { const id = el.dataset.id, on = favToggle(id); toast(on ? `★ ${E[id].n} ist Favorit` : 'Favorit entfernt'); if (!on && $('#main .chip.on[data-v="fav"]')) keepScroll(render); },
  mvFlag(el) { mvFlagSheet(el.dataset.id); },
  mvWhy(el) { const k = el.dataset.v, i = mvf.r.indexOf(k); if (i >= 0) mvf.r.splice(i, 1); else mvf.r.push(k); sheetBody(mvFlagBody()); },
  mvSave() {
    if (!mvf.r.length && !mvf.n.trim()) { toast('Wähle mindestens einen Grund'); return; }
    const id = mvf.id; S.badmv[id] = { r: mvf.r.slice(), n: mvf.n.trim(), t: Date.now() };
    save(); closeSheet(); mvRefresh(id); toast('Danke – Animation markiert');
  },
  mvClear() { const id = mvf.id; delete S.badmv[id]; save(); closeSheet(); mvRefresh(id); toast('Markierung entfernt'); },
  mvList() { mvListSheet(); },
  mvCopy() { copyText(mvListText()); },
  mvClearAll() { confirmSheet('Alle Markierungen entfernen?', 'Entfernen', () => { S.badmv = {}; save(); closeAllSheets(); render(); toast('Markierungen entfernt'); }); }
});

// Tastatur: die Sterne sind <span role="button">
document.addEventListener('keydown', e => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('span[role="button"][data-act]')) { e.preventDefault(); e.target.click(); }
});
