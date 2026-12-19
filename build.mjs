// Baut index.html aus src/ und führt den Selbsttest aus. Aufruf: node build.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const src = f => readFileSync(new URL(`src/${f}`, import.meta.url), 'utf8');
const out = new URL('index.html', import.meta.url);
// Ersetzung als Funktion: in einem String würden "$'" und "$&" aus dem Code als Muster gelten.
writeFileSync(out, src('index.html').replace(/^@include (.+)$/gm, (_, f) => src(f).replace(/\n$/, '')));

const dom = execFileSync('chromium', ['--headless', '--dump-dom', `${out}?test`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 60000 });
const result = dom.match(/<body><pre id="testout">([^]*?)<\/pre>/)?.[1] ?? 'Selbsttest lief nicht (Syntaxfehler?)';
console.log(result);
if (!/^\d+ Tests ok$/.test(result)) process.exit(1);
