// Baut index.html aus src/, aber nur, wenn Selbsttest und normaler Start klappen. Aufruf: node build.mjs
import { copyFileSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { testSpeicher } from './src/speicher.test.mjs';

const src = f => readFileSync(new URL(`src/${f}`, import.meta.url), 'utf8');
const neu = new URL('index.neu.html', import.meta.url);
// Ersetzung als Funktion: in einem String würden "$'" und "$&" aus dem Code als Muster gelten.
const roh = src('index.html').replace(/^[ \t]*@include (.+)$/gm, (_, f) => src(f).replace(/\n$/, ''));

// Build-Nummer für die Hilfe: Die letzte steht in der bisherigen index.html. Ist sonst alles gleich, bleibt sie samt Zeit stehen.
const MARKE = '@BUILD@', STEMPEL = /Build (\d+)<br>[\d.]+, [\d:]+/;
const alt = existsSync(new URL('index.html', import.meta.url)) ? readFileSync(new URL('index.html', import.meta.url), 'utf8') : '';
const zeit = new Date().toLocaleString('de-DE', { timeZone: 'Europe/Berlin', dateStyle: 'medium', timeStyle: 'short' });
const stempel = alt.replace(STEMPEL, MARKE) === roh ? alt.match(STEMPEL)[0] : `Build ${+(alt.match(STEMPEL)?.[1] ?? 22) + 1}<br>${zeit}`;
const html = roh.replace(MARKE, stempel);
writeFileSync(neu, html);

function open(query) {
  const r = spawnSync('chromium', ['--headless', '--enable-logging=stderr', '--dump-dom', neu + query], { encoding: 'utf8', timeout: 60000 });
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

renameSync(neu, new URL('index.html', import.meta.url));
console.log(`${result}, ${speicher} Speichertests ok, App startet, ${stempel.replace('<br>', ' vom ')}`);

// Fassung zum Hochladen: Die Web-Adresse steht nur in adresse.txt (nicht im Repo), Messenger brauchen sie im Bild-Link.
const pfad = f => new URL(f, import.meta.url);
if (existsSync(pfad('adresse.txt'))) {
  const bild = new URL('vorschau.png', readFileSync(pfad('adresse.txt'), 'utf8').trim()).href;
  const fertig = html.replace('property="og:image" content="vorschau.png"', () => `property="og:image" content="${bild}"`);
  if (fertig === html) throw new Error('og:image nicht gefunden, upload/ ist nicht aktuell.');
  mkdirSync(pfad('upload'), { recursive: true });
  writeFileSync(pfad('upload/index.html'), fertig);
  copyFileSync(pfad('vorschau.png'), pfad('upload/vorschau.png'));
  console.log('Zum Hochladen: upload/');
} else console.log('Ohne adresse.txt keine Fassung in upload/ (Link-Vorschau hätte kein Bild).');
