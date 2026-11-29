/* Mein Cockpit – Versionsanzeige und Update-Verlauf (gemeinsam für alle Apps)
   Einbinden NACH shared/apps.js:
     <script src="../shared/appinfo.js" data-app="kaffee"></script>
   • Setzt „Name vX.Y“ als Seitentitel.
   • Fügt im Kopf einen kleinen Knopf mit der Version ein; Antippen öffnet den Update-Verlauf.
   • Die Cockpit-Übersicht nutzt denselben Dialog über CockpitInfo.open(id). */
(function () {
  var Apps = window.CockpitApps;
  if (!Apps) return;
  var script = document.currentScript;
  var appId = script && script.getAttribute('data-app');
  var isHome = !!(script && script.hasAttribute('data-home'));
  var homeHref = (script && script.getAttribute('data-home-href')) || '../';
  var overlay, sheet, lastFocus;

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function fmt(d) {
    var t = new Date(d + 'T12:00:00');
    return isNaN(t) ? d : t.toLocaleDateString('de-DE', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  function close() {
    if (!sheet) return;
    var o = overlay, s = sheet;
    overlay = sheet = null;
    o.classList.remove('show'); s.classList.remove('show');
    document.documentElement.classList.remove('ci-lock');
    document.removeEventListener('keydown', onKey, true);
    setTimeout(function () { o.remove(); s.remove(); }, 320);
    if (lastFocus && lastFocus.focus) try { lastFocus.focus(); } catch (e) {}
  }
  function onKey(e) { if (e.key === 'Escape') { e.stopPropagation(); close(); } }

  function open(id) {
    var app = Apps.get(id || appId);
    if (!app || sheet) return;
    lastFocus = document.activeElement;
    overlay = el('div', 'ci-ov');
    sheet = el('section', 'ci-sheet');
    sheet.setAttribute('role', 'dialog');
    sheet.setAttribute('aria-modal', 'true');
    sheet.setAttribute('aria-labelledby', 'ci-title');

    var head = el('div', 'ci-head');
    var ttl = el('div', 'ci-ttl');
    var h = el('b', null, Apps.label(app.id)); h.id = 'ci-title';
    ttl.appendChild(h);
    ttl.appendChild(el('small', null, 'Update-Verlauf'));
    var x = el('button', 'ci-x', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Schließen');
    head.appendChild(ttl); head.appendChild(x);

    var list = el('ol', 'ci-list');
    app.history.forEach(function (h, i) {
      var li = el('li', i === 0 ? 'cur' : '');
      var row = el('div', 'ci-row');
      row.appendChild(el('span', 'ci-v', 'v' + h.v));
      if (i === 0) row.appendChild(el('span', 'ci-now', 'aktuell'));
      row.appendChild(el('time', null, fmt(h.d)));
      li.appendChild(row);
      li.appendChild(el('p', null, h.t));
      list.appendChild(li);
    });

    sheet.appendChild(head);
    var body = el('div', 'ci-body'); body.appendChild(list); sheet.appendChild(body);
    if (!isHome) {
      var foot = el('div', 'ci-foot');
      var all = el('a', 'ci-all', 'Alle Apps'); all.href = homeHref;
      foot.appendChild(all); sheet.appendChild(foot);
    }

    document.body.appendChild(overlay); document.body.appendChild(sheet);
    document.documentElement.classList.add('ci-lock');
    overlay.addEventListener('click', close);
    x.addEventListener('click', close);
    document.addEventListener('keydown', onKey, true);
    requestAnimationFrame(function () { overlay.classList.add('show'); sheet.classList.add('show'); x.focus(); });
  }

  window.CockpitInfo = { open: open, close: close };

  function mount() {
    var app = appId && Apps.get(appId);
    if (!app) return;
    document.title = Apps.label(app.id);
    var top = document.querySelector('.top');
    if (!top || top.querySelector('.ci-ver')) return;
    var b = el('button', 'ci-ver', 'v' + Apps.version(app.id));
    b.type = 'button';
    b.setAttribute('aria-haspopup', 'dialog');
    b.setAttribute('aria-label', 'Update-Verlauf, aktuelle Version ' + Apps.version(app.id));
    b.title = 'Update-Verlauf';
    b.addEventListener('click', function () { open(app.id); });
    // vor die App-eigenen Kopf-Aktionen setzen (diese werden von der App neu gezeichnet)
    top.insertBefore(b, document.getElementById('hact') || top.querySelector('.gear-btn'));
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
