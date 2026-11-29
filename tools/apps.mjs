#!/usr/bin/env node
/* Pflege der App-Versionen (Quelle: shared/apps.js).

   node tools/apps.mjs list
       Zeigt alle Apps mit aktueller Version.

   node tools/apps.mjs release <id> <version> "Kurze Beschreibung"
       Trägt die neue Version oben im Update-Verlauf ein (Datum = heute), erhöht die
       Cache-Version im Service Worker der App und gleicht Titel und Manifest an.
       Beispiel: node tools/apps.mjs release kaffee 2.6 "Neue Sortenleiste"

   node tools/apps.mjs sync
       Schreibt „Name vX.Y“ in <title> und manifest.webmanifest jeder App und prüft,
       dass jede App Versionsanzeige und Offline-Dateien eingebunden hat. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REG = path.join(ROOT, 'shared/apps.js');
const START = '/*DATA-START*/', END = '/*DATA-END*/';

export function readApps() {
  const src = fs.readFileSync(REG, 'utf8');
  const a = src.indexOf(START), b = src.indexOf(END);
  if (a < 0 || b < 0) throw new Error('DATA-Markierungen in shared/apps.js fehlen');
  return JSON.parse(src.slice(a + START.length, b));
}

// Eine Zeile pro Verlaufseintrag – bleibt gut lesbar und diff-freundlich
function serialize(apps) {
  const one = a => {
    const { history, ...rest } = a;
    const head = JSON.stringify(rest).slice(0, -1);
    const rows = history.map(h => '    ' + JSON.stringify(h)).join(',\n');
    return '  ' + head + ',"history":[\n' + rows + '\n  ]}';
  };
  return '[\n' + apps.map(one).join(',\n') + '\n]';
}

export function writeApps(apps) {
  const src = fs.readFileSync(REG, 'utf8');
  const a = src.indexOf(START), b = src.indexOf(END);
  fs.writeFileSync(REG, src.slice(0, a + START.length) + serialize(apps) + src.slice(b));
}

const ver = a => a.history[0].v;
const labelOf = a => `${a.title || a.name} v${ver(a)}`;
const isLocal = a => !!a.path;
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const wr = (f, s) => fs.writeFileSync(path.join(ROOT, f), s);
const exists = f => fs.existsSync(path.join(ROOT, f));

function sync(apps) {
  let problems = 0;
  for (const a of apps.filter(isLocal)) {
    const dir = a.path.replace(/\/$/, '');
    // <title>
    const idx = `${dir}/index.html`;
    if (exists(idx)) {
      const html = rd(idx), next = html.replace(/<title>[^<]*<\/title>/, `<title>${labelOf(a).replace(/&/g, '&amp;')}</title>`);
      if (next !== html) wr(idx, next);
      if (!html.includes('shared/appinfo.js')) { console.warn(`! ${idx}: shared/appinfo.js nicht eingebunden`); problems++; }
    }
    // Manifest-Name (short_name bleibt ohne Version, damit das Home-Bildschirm-Symbol ruhig bleibt)
    const mf = `${dir}/manifest.webmanifest`;
    if (exists(mf)) {
      const txt = rd(mf), next = txt.replace(/("name"\s*:\s*)"[^"]*"/, (_, k) => k + JSON.stringify(labelOf(a)));
      if (next !== txt) wr(mf, next);
    }
    // Service Worker muss die Versionsdateien offline kennen
    const sw = `${dir}/sw.js`;
    if (exists(sw) && !rd(sw).includes('../shared/apps.js')) { console.warn(`! ${sw}: ../shared/apps.js fehlt in FILES`); problems++; }
  }
  return problems;
}

function bumpSw(a) {
  const f = `${a.path.replace(/\/$/, '')}/sw.js`;
  if (!exists(f)) return;
  const s = rd(f), m = s.match(/(const VERSION = '[a-z]+-v)(\d+)(')/);
  if (m) wr(f, s.replace(m[0], m[1] + (+m[2] + 1) + m[3]));
}

function main() {
  const [cmd, ...args] = process.argv.slice(2);
  const apps = readApps();
  if (cmd === 'list') {
    for (const a of apps) console.log(`${a.id.padEnd(10)} ${labelOf(a).padEnd(26)} ${a.path || a.url}`);
  } else if (cmd === 'release') {
    const [id, v, text] = args;
    const a = apps.find(x => x.id === id);
    if (!a || !/^\d+(\.\d+)*$/.test(v || '') || !text) { console.error('Aufruf: release <id> <version> "Beschreibung"   (ids: ' + apps.map(x => x.id).join(', ') + ')'); process.exit(1); }
    if (a.history.some(h => h.v === v)) { console.error(`${id} hat schon Version ${v}`); process.exit(1); }
    a.history.unshift({ v, d: new Date().toISOString().slice(0, 10), t: text });
    writeApps(apps);
    if (isLocal(a)) bumpSw(a);
    sync(apps);
    console.log(`${a.name}: jetzt ${labelOf(a)}`);
  } else if (cmd === 'sync') {
    const n = sync(apps);
    console.log(n ? `${n} Hinweis(e)` : 'alles in Ordnung');
    process.exit(n ? 1 : 0);
  } else {
    console.error(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('*/')[0].replace(/^#!.*\n\/\* ?/, ''));
    process.exit(cmd ? 1 : 0);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
