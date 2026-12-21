// Baut index.html aus src/, aber nur, wenn Selbsttest und normaler Start klappen. Aufruf: node build.mjs
// node build.mjs vorschau rendert stattdessen vorschau.png aus src/vorschau.html.
import { copyFileSync, existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { testSpeicher } from './src/speicher.test.mjs';

const pfad = f => new URL(f, import.meta.url);
const src = f => readFileSync(pfad(`src/${f}`), 'utf8');
const neu = pfad('index.neu.html');
// Ersetzung als Funktion: in einem String würden "$'" und "$&" aus dem Code als Muster gelten.
const fuelle = f => src(f).replace(/^[ \t]*@include (.+)$/gm, (_, f) => src(f).replace(/\n$/, ''));
if (process.argv[2] === 'vorschau') { // nur vorschau.png neu rendern
  writeFileSync(neu, fuelle('vorschau.html'));
  const r = spawnSync('chromium', ['--headless', '--hide-scrollbars', '--force-device-scale-factor=1', '--window-size=1200,630', `--screenshot=${fileURLToPath(pfad('vorschau.png'))}`, neu.href], { encoding: 'utf8', timeout: 60000 });
  rmSync(neu);
  if (r.status !== 0) throw r.error ?? new Error(r.stderr);
  console.log('vorschau.png neu gerendert, bitte ansehen');
  process.exit();
}
const roh = fuelle('index.html');

// Build-Nummer für die Hilfe: Die letzte steht in der bisherigen index.html. Ist sonst alles gleich, bleibt sie samt Zeit stehen.
const MARKE = '@BUILD@', STEMPEL = /Build (\d+)<br>[\d.]+, [\d:]+/;
const alt = existsSync(pfad('index.html')) ? readFileSync(pfad('index.html'), 'utf8') : '';
const zeit = new Date().toLocaleString('de-DE', { timeZone: 'Europe/Berlin', dateStyle: 'medium', timeStyle: 'short' });
const stempel = alt.replace(STEMPEL, MARKE) === roh ? alt.match(STEMPEL)[0] : `Build ${+(alt.match(STEMPEL)?.[1] ?? 22) + 1}<br>${zeit}`;
const html = roh.replace(MARKE, stempel);
writeFileSync(neu, html);

function open(query, ...mehr) {
  const r = spawnSync('chromium', ['--headless', '--mute-audio', '--enable-logging=stderr', '--dump-dom', ...mehr, neu + query], { encoding: 'utf8', timeout: 60000 });
  if (r.error) throw r.error;
  return { dom: r.stdout, errors: r.stderr.split('\n').filter(l => l.includes('Uncaught')) };
}
function fail(msg) {
  console.error(`${msg}\nBuild abgebrochen, index.html ist unverändert (Fehlerstand: index.neu.html).`);
  process.exit(1);
}

if (html.includes('@include')) fail('Nicht ersetzte @include-Zeile.');
if (roh.split(MARKE).length !== 2 || html.match(STEMPEL)?.[0] !== stempel) fail('Build-Nummer fehlt oder steht nicht genau einmal in src/.');
let speicher;
try { speicher = testSpeicher(src('js/logik.js') + src('js/speicher.js')); } catch (e) { fail(`Speichertest: ${e.message}`); }

const test = open('?test');
const result = test.dom.match(/<body><pre id="testout">([^]*?)<\/pre>/)?.[1] ?? ['Selbsttest lief nicht.', ...test.errors].join('\n');
if (!/^\d+ Tests ok$/.test(result)) fail(result);
// ?test ruft init() nie auf, daher die App zusätzlich normal starten; die Reihen-Knöpfe erzeugt erst init().
const app = open('');
if (app.errors.length || !app.dom.includes('data-row="10"')) fail(['App startet nicht.', ...app.errors].join('\n'));

// Zurück-Geste: muss aus Hilfe und Runde zum Start führen, sonst verlässt sie die App.
writeFileSync(neu, html.replace('</body>', () => `<script>(async () => {
  const zurueck = async knopf => {
    $(knopf).click();
    if (history.state === 'offen') history.back(); // ohne Eintrag verließe der Test die Seite und hinge
    await new Promise(r => setTimeout(r, 300));
    return !$('start').hidden && !Q && history.state === null;
  };
  document.body.dataset.zurueck = [await zurueck('toHelp'), await zurueck('go')];
})()</script></body>`));
const geste = open('', '--virtual-time-budget=3000').dom.match(/data-zurueck="(.*?)"/)?.[1];
writeFileSync(neu, html);
if (geste !== 'true,true') fail(`Zurück-Geste führt nicht zum Start (Hilfe, Runde): ${geste}`);

renameSync(neu, pfad('index.html'));
console.log(`${result}, ${speicher} Speichertests ok, App startet, Zurück-Geste ok, ${stempel.replace('<br>', ' vom ')}`);

// Fassung zum Hochladen: Die Web-Adresse steht nur in adresse.txt (nicht im Repo), Messenger brauchen sie im Bild-Link.
if (existsSync(pfad('adresse.txt'))) {
  const bild = new URL('vorschau.png', readFileSync(pfad('adresse.txt'), 'utf8').trim()).href;
  const fertig = html.replace('property="og:image" content="vorschau.png"', () => `property="og:image" content="${bild}"`);
  if (fertig === html) throw new Error('og:image nicht gefunden, upload/ ist nicht aktuell.');
  mkdirSync(pfad('upload'), { recursive: true });
  writeFileSync(pfad('upload/index.html'), fertig);
  copyFileSync(pfad('vorschau.png'), pfad('upload/vorschau.png'));
  console.log('Zum Hochladen: upload/');
} else console.log('Ohne adresse.txt keine Fassung in upload/ (Link-Vorschau hätte kein Bild).');
