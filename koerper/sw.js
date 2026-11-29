// Offline-Cache für den Körper-Coach. Bei Änderungen VERSION erhöhen.
const VERSION = 'koerper-v11';
const FILES = ['./', 'index.html', 'app.css', 'data.js', 'moves-data.js', 'moves.js', 'core.js', 'gear.js', 'body.js', 'train.js', 'mob.js', 'flag.js', 'mobgen.js', 'fit.js', 'ride.js', 'well.js', 'plan.js', 'home.js',
  'koerper-data.js', 'import-training.js', '../shared/cloud.js', '../shared/apps.js', '../shared/appinfo.js', '../shared/ui.css', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

// Nur eigene alte Caches löschen (andere Apps liegen auf derselben Domain)
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('koerper-') && k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Erst Netz (damit Updates sofort ankommen), sonst Cache (offline).
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('index.html')))
  );
});
