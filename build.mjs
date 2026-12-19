// Baut index.html aus src/, aber nur, wenn Selbsttest und normaler Start klappen. Aufruf: node build.mjs
import { readFileSync, renameSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const src = f => readFileSync(new URL(`src/${f}`, import.meta.url), 'utf8');
const neu = new URL('index.neu.html', import.meta.url);
// Ersetzung als Funktion: in einem String würden "$'" und "$&" aus dem Code als Muster gelten.
writeFileSync(neu, src('index.html').replace(/^@include (.+)$/gm, (_, f) => src(f).replace(/\n$/, '')));

function open(query) {
  const r = spawnSync('chromium', ['--headless', '--enable-logging=stderr', '--dump-dom', neu + query], { encoding: 'utf8', timeout: 60000 });
  if (r.error) throw r.error;
  return { dom: r.stdout, errors: r.stderr.split('\n').filter(l => l.includes('Uncaught')) };
}
function fail(msg) {
  console.error(`${msg}\nBuild abgebrochen, index.html ist unverändert (Fehlerstand: index.neu.html).`);
  process.exit(1);
}

const test = open('?test');
const result = test.dom.match(/<body><pre id="testout">([^]*?)<\/pre>/)?.[1] ?? ['Selbsttest lief nicht.', ...test.errors].join('\n');
if (!/^\d+ Tests ok$/.test(result)) fail(result);
// ?test ruft init() nie auf, daher die App zusätzlich normal starten; die Reihen-Knöpfe erzeugt erst init().
const app = open('');
if (app.errors.length || !app.dom.includes('data-row="10"')) fail(['App startet nicht.', ...app.errors].join('\n'));

renameSync(neu, new URL('index.html', import.meta.url));
console.log(`${result}, App startet`);
