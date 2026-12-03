'use strict';
/* Routinen-Kalender: Woche und Monat. Zeigt den nächsten Termin jeder Routine und – hell – die voraussichtlichen Folgetermine
   (unter der Annahme „am Fälligkeitstag erledigt“). Den nächsten Termin kann man verschieben (Antippen oder auf dem Rechner
   per Ziehen); alle Folgetermine rechnen dann ab dem neuen Datum. Berechnung: siehe projectRoutine() in haushalt.js. */

const CAL_MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const calToday = () => dayNum(dkey(new Date()));
const calMode = () => (S.ui.calM === 'month' ? 'month' : 'week');
const calAnchor = () => (ui.calD != null ? ui.calD : (ui.calD = calToday()));
const calWeekStart = n => n - wdOf(n);
const calDayLabel = n => { const d = numDate(n); return `${WD_S[wdOf(n)]}, ${d.getDate()}. ${MONTHS[d.getMonth()]}`; };
const calShort = n => { const d = numDate(n); return `${WD_S[wdOf(n)]} ${d.getDate()}.${d.getMonth() + 1}.`; };

function calData(fromN, toN) {
  const map = new Map(), today = calToday(), add = (n, o) => { if (!map.has(n)) map.set(n, []); map.get(n).push(o); };
  for (const r of whoFilter(S.routines)) for (const p of projectRoutine(r, toN)) {
    const n = p.first ? Math.max(p.n, today) : p.n;
    if (n >= fromN && n <= toN) add(n, { kind: 'r', r, first: p.first, late: !!p.late, n0: p.n });
  }
  for (const t of S.todos) if (!t.done && t.d && (!S.ui.hhWho || !t.who || t.who === S.ui.hhWho)) {
    const n0 = dayNum(t.d), n = Math.max(n0, today);
    if (n >= fromN && n <= toN) add(n, { kind: 't', t, late: n0 < today, first: true });
  }
  const nm = it => (it.r ? it.r.n : it.t.t);
  for (const list of map.values()) list.sort((a, b) => (b.late - a.late) || (a.kind === b.kind ? 0 : a.kind === 'r' ? -1 : 1) || (b.first - a.first) || nm(a).localeCompare(nm(b), 'de'));
  return map;
}
function calItemHTML(it, n) {
  if (it.kind === 't') {
    const x = it.t;
    return `<div class="rt td cal-it${it.late ? ' late' : ''}"><button class="check" data-act="todoToggle" data-id="${esc(x.id)}" aria-label="Erledigt"></button>
      <button class="rt-main" data-act="todoEdit" data-id="${esc(x.id)}"><b>${esc(x.t)}</b><small>📝 To-do${it.late ? ` · ⏰ ${esc(dueText(x.d))}` : ''}</small></button></div>`;
  }
  const r = it.r, a = AREA_BY[r.a] || AREA_BY.sonst;
  const small = `${a.e} ${freqText(r)}${r.mins ? ` · ${r.mins} Min.` : ''}${r.who ? ` · ${r.who === 'Fee' ? '👩' : '👨'}` : ''}`;
  return `<div class="rt cal-it${it.late ? ' late' : ''}${it.first ? '' : ' proj'}" data-id="${esc(r.id)}"${it.first ? ' draggable="true" data-drag="1"' : ''}>
    ${it.first ? `<button class="check" data-act="rtDone" data-id="${esc(r.id)}" aria-label="${esc(r.n)} erledigt"></button>` : '<span class="cal-proj" title="voraussichtlich">↻</span>'}
    <button class="rt-main" data-act="calOpen" data-id="${esc(r.id)}" data-n="${n}"><b>${esc(r.n)}</b><small>${small}</small></button>
    <span class="rt-due ${it.late ? 'late' : n === calToday() && it.first ? 'now' : ''}">${it.late ? dueText(numKey(it.n0)) : it.first ? (n === calToday() ? 'heute' : 'fällig') : 'voraussichtl.'}</span></div>`;
}
const calMins = list => list.reduce((s, it) => s + (it.kind === 'r' ? it.r.mins || 0 : 0), 0);
function calDayHTML(n, list, extra = '') {
  const today = calToday(), mins = calMins(list);
  return `<section class="card cal-day${n === today ? ' today' : ''}${n < today ? ' past' : ''}" data-d="${numKey(n)}">
    <div class="cal-dh"><b>${n === today ? 'Heute' : n === today + 1 ? 'Morgen' : DAYS[wdOf(n)]}</b><small>${calDayLabel(n)}</small>${list.length ? `<em>${list.length} · ${mins} Min.</em>` : ''}</div>
    ${list.length ? `<div class="cal-list">${list.map(it => calItemHTML(it, n)).join('')}</div>` : `<p class="cal-none">Nichts geplant</p>`}${extra}</section>`;
}
function homeCalHTML() {
  if (!S.routines.length) return homeStartHTML();
  const mode = calMode(), today = calToday(), a = calAnchor();
  let from, to, label;
  if (mode === 'week') {
    from = calWeekStart(a); to = from + 6;
    const d1 = numDate(from), d2 = numDate(to);
    label = `KW ${isoWeek(d1)} · ${d1.getDate()}.${d1.getMonth() !== d2.getMonth() ? ' ' + MONTHS[d1.getMonth()] : ''} – ${d2.getDate()}. ${MONTHS[d2.getMonth()]}`;
  } else {
    const d = numDate(a), first = dayNum(dkey(new Date(d.getFullYear(), d.getMonth(), 1))), last = dayNum(dkey(new Date(d.getFullYear(), d.getMonth() + 1, 0)));
    from = calWeekStart(first); to = calWeekStart(last) + 6; label = `${CAL_MONTHS[d.getMonth()]} ${d.getFullYear()}`;
  }
  const data = calData(from, to), late = whoFilter(S.routines).filter(r => dayNum(dueOf(r)) < today).length;
  let h = `<div class="cal-head"><button class="icon-btn" data-act="calNav" data-n="-1" aria-label="Zurück">‹</button>
    <div class="weeklabel"><b>${label}</b><span>${late ? `${late} überfällig · ` : ''}${(data.get(today) || []).filter(x => x.kind === 'r').length} heute</span></div>
    <button class="icon-btn" data-act="calNav" data-n="1" aria-label="Weiter">›</button></div>
    <div class="row cal-ctl"><div class="seg">${[['week', 'Woche'], ['month', 'Monat']].map(([k, l]) => `<button data-act="calView" data-v="${k}" class="${mode === k ? 'on' : ''}">${l}</button>`).join('')}</div>
      <button class="btn plain" data-act="calToday" style="flex:0 0 auto;min-height:40px">Heute</button></div>${whoChips()}`;
  if (mode === 'week') {
    for (let n = from; n <= to; n++) h += calDayHTML(n, data.get(n) || []);
  } else {
    const sel = ui.calSel != null && ui.calSel >= from && ui.calSel <= to ? ui.calSel : (today >= from && today <= to ? today : numDate(a) && dayNum(dkey(new Date(numDate(a).getFullYear(), numDate(a).getMonth(), 1))));
    const curMonth = numDate(a).getMonth();
    h += `<div class="card cal-month"><div class="cal-wd">${WD_S.map(d => `<span>${d}</span>`).join('')}</div><div class="cal-grid">`;
    for (let n = from; n <= to; n++) {
      const list = data.get(n) || [], dt = numDate(n), dots = list.slice(0, 4).map(it => `<i class="${it.late ? 'late' : it.kind === 't' ? 'todo' : it.first ? 'due' : 'proj'}"></i>`).join('');
      h += `<button class="cal-cell${n === today ? ' today' : ''}${n === sel ? ' sel' : ''}${dt.getMonth() !== curMonth ? ' other' : ''}${list.some(x => x.late) ? ' hasLate' : ''}" data-act="calDay" data-n="${n}" data-d="${numKey(n)}" aria-label="${esc(calDayLabel(n))}, ${list.length} Termine"><span>${dt.getDate()}</span><div class="cal-dots">${dots}${list.length > 4 ? `<small>+${list.length - 4}</small>` : ''}</div></button>`;
    }
    h += `</div></div><div class="cal-legend"><span><i class="late"></i>überfällig</span><span><i class="due"></i>fällig</span><span><i class="proj"></i>voraussichtlich</span><span><i class="todo"></i>To-do</span></div>`;
    h += calDayHTML(sel, data.get(sel) || []);
  }
  h += `<p class="small muted" style="text-align:center;margin:14px 0 0">Haken = erledigt (die Zählung startet ab heute neu). Antippen zum Verschieben – ${isWide() ? 'oder einen Termin auf einen anderen Tag ziehen. ' : ''}Helle Termine sind Prognosen und rutschen mit, wenn du den nächsten verschiebst.</p>`;
  return h;
}

/* ───────── Termin öffnen / verschieben ───────── */
function calPreview(r, key) {
  const t = { ...r, snooze: key }, k = dayNum(key), pr = projectRoutine(t, k + 70).slice(1, 4);
  return pr.length ? `Danach: ${pr.map(p => calShort(p.n)).join(' · ')} …` : 'Danach: kein weiterer Termin in den nächsten Wochen';
}
function openCalItem(id, n) {
  const r = S.routines.find(x => x.id === id); if (!r) return;
  const due = dueOf(r), dn = dayNum(due), today = calToday(), isNext = n == null || Math.max(dn, today) === +n;
  const sel = dn < today ? dkey(new Date()) : due;
  const days = Array.from({ length: 7 }, (_, i) => today + i);
  const sh = openSheet({
    title: r.n, cls: 'wide', left: '<button class="lnk" data-act="closeSheet">Schließen</button>', right: '<button class="lnk r" data-act="calEdit">Bearbeiten</button>',
    body: `<div class="rt-status ${dn < today ? 'late' : ''}"><b>Nächstes Mal: ${esc(dueText(due))}</b><span>${esc(calDayLabel(dn))} · ${esc(freqText(r))}${r.last ? ` · zuletzt ${esc(fmtDay(fromKey(r.last)))}` : ''}</span></div>
      ${isNext ? '' : `<p class="small muted" style="margin:0 4px 10px">Dieser Termin ist eine Prognose. Verschiebst du den nächsten Termin, rutscht er mit.</p>`}
      <div class="row" style="margin-bottom:14px"><button class="btn primary" data-act="calDone">✓ Heute erledigt</button></div>
      <div class="field"><label>Nächsten Termin verschieben auf</label>
        <div class="chips wrapchips" id="cm-d">${days.map((d, i) => `<button type="button" class="chip${numKey(d) === sel ? ' on' : ''}" data-act="calPick" data-d="${numKey(d)}">${i === 0 ? 'Heute' : i === 1 ? 'Morgen' : WD_S[wdOf(d)] + ' ' + numDate(d).getDate() + '.'}</button>`).join('')}<button type="button" class="chip" data-act="calPick" data-d="${numKey(today + 14)}">+2 Wochen</button></div>
        <input id="cm-date" type="date" value="${esc(sel)}" min="${dkey(new Date())}" style="margin-top:8px" aria-label="Datum wählen">
        <p class="help" id="cm-prev">${esc(calPreview(r, sel))}</p></div>
      <button class="btn soft" style="width:100%" data-act="calMove">Verschieben</button>
      ${r.snooze ? '<button class="btn plain" style="width:100%;margin-top:8px" data-act="calReset">Verschiebung aufheben</button>' : ''}`,
  });
  sh.dataset.id = id;
}
function calPickSync(sh, key) {
  $$('#cm-d .chip', sh).forEach(b => b.classList.toggle('on', b.dataset.d === key));
  const r = S.routines.find(x => x.id === sh.dataset.id), p = $('#cm-prev', sh);
  if (r && p && /^\d{4}-\d{2}-\d{2}$/.test(key)) p.textContent = calPreview(r, key < dkey(new Date()) ? dkey(new Date()) : key);
}
Object.assign(ACT, {
  calOpen(el) { openCalItem(el.dataset.id, el.dataset.n); },
  calPick(el) { const sh = topSheet(); $('#cm-date', sh).value = el.dataset.d; calPickSync(sh, el.dataset.d); },
  calMove() {
    const sh = topSheet(), key = $('#cm-date', sh).value;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) { toast('Bitte ein Datum wählen'); return; }
    if (moveRoutine(sh.dataset.id, key)) { closeSheet(true); render(); }
  },
  calReset() {
    const sh = topSheet(), r = S.routines.find(x => x.id === sh.dataset.id); if (!r) return;
    delete r.snooze; save(); closeSheet(true); render(); toast('Verschiebung aufgehoben');
  },
  calDone() { doneRoutine(topSheet().dataset.id, true); },
  calEdit() { const id = topSheet().dataset.id; closeSheet(true); setTimeout(() => openRoutine(id), 250); },
  calNav(el) {
    const n = +el.dataset.n, a = calAnchor();
    if (calMode() === 'week') ui.calD = a + 7 * n;
    else { const d = numDate(a); ui.calD = dayNum(dkey(new Date(d.getFullYear(), d.getMonth() + n, 1))); }
    ui.calSel = null; render(); window.scrollTo(0, 0);
  },
  calToday() { ui.calD = calToday(); ui.calSel = calToday(); render(); },
  calView(el) { S.ui.calM = el.dataset.v; ui.calSel = null; saveUI(); render(); },
  calDay(el) { ui.calSel = +el.dataset.n; const y = window.scrollY; render(); window.scrollTo(0, y); },
});
document.addEventListener('change', e => {
  if (e.target.id === 'cm-date') { const sh = e.target.closest('.sheet'); if (sh) calPickSync(sh, e.target.value); }
});

/* Ziehen auf dem Rechner: nächsten Termin auf einen anderen Tag legen */
let calDrag = null;
document.addEventListener('dragstart', e => {
  const it = e.target.closest ? e.target.closest('.cal-it[data-drag]') : null; if (!it) return;
  calDrag = it.dataset.id; e.dataTransfer.effectAllowed = 'move';
  try { e.dataTransfer.setData('text/plain', it.textContent.trim().slice(0, 40)); } catch (x) { /* nicht nötig */ }
  setTimeout(() => it.classList.add('dragging'), 0);
});
const calTarget = e => (e.target.closest ? e.target.closest('.cal-day[data-d], .cal-cell[data-d]') : null);
document.addEventListener('dragover', e => {
  if (!calDrag) return; const t = calTarget(e); if (!t) return;
  e.preventDefault(); e.dataTransfer.dropEffect = 'move';
  if (!t.classList.contains('drop')) { $$('.cal-day.drop, .cal-cell.drop').forEach(x => x.classList.remove('drop')); t.classList.add('drop'); }
});
document.addEventListener('drop', e => {
  if (!calDrag) return; const t = calTarget(e), id = calDrag; calDrag = null;
  $$('.drop, .dragging').forEach(x => x.classList.remove('drop', 'dragging'));
  if (!t) return; e.preventDefault();
  guard(() => { if (moveRoutine(id, t.dataset.d)) render(); }, 'calDrop');
});
document.addEventListener('dragend', () => { calDrag = null; $$('.cal-day.drop, .cal-cell.drop, .cal-it.dragging').forEach(x => x.classList.remove('drop', 'dragging')); });
