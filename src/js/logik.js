// ---------- Reine Logik ----------
const MIN_LEN = 10, STORE = 'einmaleinsomat', BACKUP = STORE + '.sicherung', VERSION = 1, DAYS_KEPT = 60, SESS_KEPT = 10000;
const ALL = [];
for (let a = 1; a <= 10; a++) for (let b = a; b <= 10; b++) ALL.push(`m:${a}:${b}`);
for (let t = 1; t <= 10; t++) for (let q = 1; q <= 10; q++) ALL.push(`d:${t * q}:${t}`);
// Teiler-Modus: jede Zahl des Einmaleins außer der 1 (dort gäbe es nichts anzukreuzen), dazu die Primzahlen bis 100.
const PRIM = [11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97];
for (const n of [...new Set([...ALL.filter(k => k[0] === 'm').map(k => k.split(':')[1] * k.split(':')[2]), ...PRIM])].sort((x, y) => x - y))
  if (n > 1) ALL.push(`t:${n}`);
const VALID = new Set(ALL);

const PRIM_PAUSE = 10; // höchstens eine Primzahl über 10 in so vielen Aufgaben hintereinander, sonst frustriert es
const isPrim = key => key[0] === 't' && PRIM.includes(+key.slice(2));

function parts(key) {
  const [k, x, y] = key.split(':'), a = +x, b = +y;
  if (k === 't') {
    const want = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter(r => a % r === 0);
    return { kind: 't', n: a, want, rows: want.filter(r => a / r <= 10) };
  }
  return k === 'm'
    ? { kind: 'm', a, b, answer: a * b, rows: [a, b] }
    : { kind: 'd', p: a, t: b, answer: a / b, rows: [b, a / b] };
}
function label(key, swap) {
  const u = parts(key);
  if (u.kind === 't') return `Teiler von ${u.n}`;
  return u.kind === 'm' ? (swap ? `${u.b} · ${u.a}` : `${u.a} · ${u.b}`) : `${u.p} : ${u.t}`;
}
const solved = key => parts(key).kind === 't' ? `${label(key)}: ${parts(key).want.join(', ')}` : `${label(key)} = ${parts(key).answer}`;
// Zeitzuschlag fürs Tippen: zweite Ziffer bzw. pro anzukreuzendem Teiler eine Sekunde.
function tol(key) {
  if (isPrim(key)) return 5000; // nichts zu tippen, aber alle Zahlen durchzuprüfen (so viel wie bei der 24)
  const u = parts(key);
  return u.kind === 't' ? 1000 * (u.want.length - 1) : u.answer >= 10 ? 500 : 0;
}
const sameSet = (want, sel) => want.length === sel.size && want.every(n => sel.has(n));
function median(arr) {
  if (!arr.length) return null;
  const s = [...arr].sort((x, y) => x - y), m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}
const value = rec => rec ? median(rec.times) : null;
// Stufe nach der Zeit; danach wählt pick() aus. Schnell nur ohne Fehler (15 s) unter den letzten 5 Zeiten:
// Sonst blieb eine Aufgabe mit zwei Fehlern im Fenster flott (Nachrechnung vom 21.12.2026).
function tempo(key, rec) {
  const v = value(rec);
  if (v == null) return 'neu';
  const add = tol(key);
  return v > 5000 + add ? 'langsam' : v >= 3000 + add || rec.times.includes(15000) ? 'mittel' : 'schnell';
}
// Angezeigte Stufe: eine einzelne schnelle Zeit kann Glück sein, darum zählt sie erst als mittel.
function level(key, rec) {
  const l = tempo(key, rec);
  return l === 'schnell' && rec.times.length < 2 ? 'mittel' : l;
}
const multOf = (x, y) => `m:${Math.min(x, y)}:${Math.max(x, y)}`;

function buildPool(units, s) {
  const on = r => s.rows.includes(r);
  return ALL.filter(key => {
    const u = parts(key);
    if (u.kind === 't') return s.mode === 'teiler' && (isPrim(key) || u.rows.some(on)); // Primzahlen über 10 gehören zu keiner Reihe
    if (s.mode === 'teiler') return false;
    if (u.kind === 'm') return s.mode !== 'div' && (on(u.a) || on(u.b));
    if (s.mode === 'mal' || !(on(u.t) || on(u.answer))) return false;
    if (s.mode === 'div') return true;
    const l = level(multOf(u.t, u.answer), units[multOf(u.t, u.answer)]);
    return l === 'mittel' || l === 'schnell';
  });
}

// wiederholt: Wiedervorlage nach einer Pause. Ist es wieder so langsam, war es keine Pause, sondern die Aufgabe ist verlernt.
// Bei neuen Aufgaben wird nur die erste lange Zeit verworfen: Wer immer so lange rechnet, käme sonst nie voran.
function isPause(ms, wasHidden, rec, extra = 0, wiederholt = false) {
  const v = value(rec);
  return wasHidden || !wiederholt && (v != null ? ms > 10000 && ms > 3 * v : !rec?.paused && ms > 60000 + extra);
}

// ~35 % Fokus (die 3 langsamsten), ~25 % neu (zufällig aus allen gewählten Reihen), ~20 % übrige langsam/mittel, ~20 % schnell.
// Leere Töpfe: Fokus → neu → mittel → schnell. Neue kamen früher der Reihe nach (2, 5, 10, 1 …) und nur über die
// Fokus-Plätze; so kamen viele Runden lang nur leichte Aufgaben (echte Nutzung, 21.12.2026).
function pick(units, pool, recent, rnd, now) {
  const free = pool.filter(k => !recent.includes(k));
  const cand = new Set(free.length ? free : pool);
  // tempo statt level: sonst kämen die einmal schnell gelösten Aufgaben in der nächsten Runde gehäuft wieder.
  // Sind über 66 % der Felder einer Rechenart flott, gilt dort doch level: Sonst gingen die letzten gelben zwischen den schnellen unter.
  const flott = flottAlle(units), fast = ['m', 'd', 't'].filter((kind, i) => flott[i] > 0.66 * felder(kind).length);
  // Schnell, aber ein Fehler im Fenster: in "mittel" wäre sie allein, wenn sonst alles flott ist, und käme jede dritte Aufgabe.
  const fehlerFlott = k => units[k]?.times.includes(15000) && value(units[k]) < 3000 + tol(k);
  const lv = k => { const l = (fast.includes(k[0]) ? level : tempo)(k, units[k]); return l === 'mittel' && fehlerFlott(k) ? 'schnell' : l; };
  const slow = pool.filter(k => lv(k) === 'langsam' || lv(k) === 'mittel')
    .sort((x, y) => value(units[y]) - tol(y) - value(units[x]) + tol(x)); // ohne Zuschlag wie „Hier hapert's“, sonst stünden Zahlen mit vielen Teilern immer vorn
  const fresh = pool.filter(k => lv(k) === 'neu');
  // Nur "langsam" belegt Fokus-Plätze: dauerhaft mittlere Aufgaben würden sonst den Fokus für immer belegen.
  const focus = slow.filter(k => lv(k) === 'langsam').slice(0, 3);
  const pots = {
    fokus: focus.filter(k => cand.has(k)),
    mittel: slow.filter(k => !focus.includes(k) && cand.has(k)),
    schnell: pool.filter(k => lv(k) === 'schnell' && cand.has(k)),
    neu: fresh.filter(k => cand.has(k)),
  };
  const r = rnd();
  const first = r < 0.35 ? 'fokus' : r < 0.6 ? 'neu' : r < 0.8 ? 'mittel' : 'schnell';
  const name = [first, 'fokus', 'neu', 'mittel', 'schnell'].find(n => pots[n].length);
  const pot = pots[name];
  if (name !== 'schnell') return pot[Math.floor(rnd() * pot.length)];
  // Lange nicht geübte kommen eher dran, solche mit erst einer Zeit oder einem Fehler im Fenster viermal so oft:
  // Ihnen fehlen noch Zeiten bis flott.
  const w = pot.map(k => (units[k].times.length < 2 || fehlerFlott(k) ? 4 : 1) * (1 + Math.max(0, now - (units[k].last || 0)) / 864e5));
  let x = rnd() * w.reduce((s, v) => s + v, 0);
  for (let i = 0; i < pot.length; i++) if ((x -= w[i]) < 0) return pot[i];
  return pot[pot.length - 1];
}

// Wiedervorlage hat Vorrang vor der Ziehung.
function nextTask(q, units, pool, rnd, now) {
  const i = q.queue.findIndex(e => e.at <= q.i);
  if (i >= 0) {
    const t = q.queue.splice(i, 1)[0];
    if (isPrim(t.key)) q.prim = q.i;
    return t;
  }
  const prims = pool.filter(isPrim);
  // Getrennt ziehen: im gemeinsamen Topf stünden sie bei "neu" zwischen den 55 Rechenaufgaben und kämen zu selten.
  if (prims.length && !(q.i - q.prim < PRIM_PAUSE) && rnd() < 0.15) {
    q.prim = q.i;
    pool = prims;
  } else if (prims.length) pool = pool.filter(k => !isPrim(k));
  // Wartende Wiedervorlagen mitsperren: sonst kommt eine Aufgabe regulär und gleich danach als Wiedervorlage.
  return { key: pick(units, pool, [...q.recent, ...q.queue.map(e => e.key)], rnd, now), scored: true };
}
function schedule(q, key, why) {
  const nachPause = why === 'pause';
  q.queue = q.queue.filter(e => e.key !== key);
  if (isPrim(key)) q.queue.push({ key, at: q.i + PRIM_PAUSE, scored: true, nachPause });
  else if (why === 'wrong') q.queue.push({ key, at: q.i + 3, scored: false }, { key, at: q.i + 7, scored: true });
  else q.queue.push({ key, at: q.i + 4, scored: true, nachPause });
}

function dayKey(ms) {
  const d = new Date(ms), p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
function record(data, key, res, now) {
  const u = data.units[key] ??= { times: [], n: 0, wrong: 0, paused: 0, last: 0 };
  u.last = now;
  if (res.correct && res.pause) { u.paused++; return; }
  u.times = [...u.times, res.correct ? Math.min(14999, Math.round(res.ms)) : 15000].slice(-5);
  u.n++;
  if (!res.correct) u.wrong++;
  const d = data.days[dayKey(now)] ??= { n: 0, r: 0, t: [] };
  d.n++;
  // Teiler-Zeiten (mehrere Tipper) würden die Tageszeit der Rechenaufgaben verzerren.
  if (res.correct) { d.r++; if (key[0] !== 't') d.t.push(Math.round(res.ms)); }
  d.f = flottAlle(data.units); // flotte Kacheln je Art, für den Vergleich mit früher
}

function press(entry, d, len) {
  if (entry === '' && d === '0') return { entry, done: false };
  entry += d;
  return { entry, done: entry.length >= len };
}

// Sitzung kompakt als Array: [start, ende, aktive ms, Aufgaben, richtig, abgebrochen 0/1]
function activeMs(start, end, hidden) {
  let ms = end - start;
  for (const [a, b] of hidden) ms -= Math.max(0, Math.min(b ?? end, end) - Math.max(a, start));
  return Math.max(0, ms);
}
// Nur für die Anzeige: Runden mit weniger als 15 min Abstand gelten als eine Übung.
// Die Dauer bleibt die Summe der aktiven Zeiten, die Pausen dazwischen zählen nicht.
function groupSessions(sessions, gap = 15 * 60000) {
  const out = [];
  for (const s of sessions) {
    const g = out[out.length - 1];
    if (g && s[0] - g[1] < gap) { g[1] = s[1]; g[2] += s[2]; g[3] += s[3]; g[4] += s[4]; g[5] &= s[5]; }
    else out.push([...s]);
  }
  return out;
}
function practiceSums(sessions, now) {
  const today = dayKey(now), from = new Date(now);
  from.setHours(0, 0, 0, 0);
  from.setDate(from.getDate() - 6);
  let t = 0, w = 0;
  for (const s of sessions) {
    if (dayKey(s[0]) === today) t += s[2];
    if (s[0] >= from.getTime()) w += s[2];
  }
  return { today: t, week: w };
}

// ---------- Einmaleins-Bild (Fortschritt fürs Kind) ----------
const RANG = { neu: 0, langsam: 1, mittel: 2, schnell: 3 };
// Kacheln eines Bildes in Leserichtung: Mal und Geteilt 10×10, Teiler 62.
function felder(kind) {
  if (kind === 't') return ALL.filter(k => k[0] === 't');
  const out = [];
  for (let r = 1; r <= 10; r++) for (let c = 1; c <= 10; c++) out.push(kind === 'm' ? multOf(r, c) : `d:${r * c}:${r}`);
  return out;
}
const flottAlle = units => ['m', 'd', 't'].map(kind => felder(kind).filter(k => level(k, units[k]) === 'schnell').length);
// Eine Mal-Einheit wie 7 · 8 füllt zwei Kacheln (7 · 8 und 8 · 7); gezählt wird, was im Bild zu sehen ist.
const kacheln = keys => keys.reduce((n, k) => { const u = parts(k); return n + (u.kind === 'm' && u.a !== u.b ? 2 : 1); }, 0);
// Was sich in der Runde je Einheit getan hat; before = Q.before ({ key: { v, lvl } }).
function bilanz(before, units) {
  const b = { flott: [], hoch: [], schneller: [], runter: [] };
  for (const [k, v] of Object.entries(before)) {
    const now = level(k, units[k]), d = RANG[now] - RANG[v.lvl], w = value(units[k]);
    // Nur Fehler (je 15 s) heben "neu" zwar auf "langsam", gewachsen ist da aber nichts.
    if (d > 0) { if (units[k].times.some(t => t !== 15000)) b[now === 'schnell' ? 'flott' : 'hoch'].push(k); }
    else if (d < 0) b.runter.push(k);
    else if (v.v != null && w != null && w < v.v) b.schneller.push(k);
  }
  return b;
}
// Reihen, die mit einer der neu flotten Einheiten komplett geworden sind.
function neueReihen(kind, flott, units) {
  const f = felder(kind), out = [];
  for (let r = 1; r <= 10; r++) {
    const reihe = f.slice(10 * r - 10, 10 * r);
    if (reihe.some(k => flott.includes(k)) && reihe.every(k => level(k, units[k]) === 'schnell')) out.push(r);
  }
  return out;
}
// Satz zur Runde: [Hauptsatz, Zusatz]. Die erste zutreffende Regel gewinnt.
function fazit(b, len, units) {
  const voll = { m: 'Alle Mal-Aufgaben sind flott. Du kannst das Einmaleins!', d: 'Alle Geteilt-Aufgaben sind flott!', t: 'Alle Teiler-Aufgaben sind flott!' };
  const ganz = ['m', 'd', 't'].find(kind => b.flott.some(k => k[0] === kind) && felder(kind).every(k => level(k, units[k]) === 'schnell'));
  const [m] = neueReihen('m', b.flott, units), [d] = neueReihen('d', b.flott, units);
  const flott = kacheln(b.flott), hoch = kacheln(b.hoch), schneller = b.schneller.length, runter = kacheln(b.runter);
  const satz = ganz ? voll[ganz]
    : m ? `Die ${m}er-Reihe ist komplett flott!`
    : d ? `Geteilt durch ${d} ist komplett flott!`
    : flott ? (flott === 1 ? '1 neues Feld ist flott!' : `${flott} neue Felder sind flott!`)
    : hoch ? (hoch === 1 ? '1 Feld ist gewachsen.' : `${hoch} Felder sind gewachsen.`)
    : schneller ? `Bei ${schneller} ${schneller === 1 ? 'Aufgabe' : 'Aufgaben'} warst du schneller als vorher.`
    : `${len} Aufgaben geübt. Gut, dass du drangeblieben bist!`;
  return [satz, !runter ? '' : runter === 1 ? '1 Feld braucht noch mal Übung. Es kommt wieder dran.' : `${runter} Felder brauchen noch mal Übung. Sie kommen wieder dran.`];
}
// Früherer Stand: letzter Tag, der mindestens eine Woche zurückliegt, sonst der älteste vor heute.
function damals(days, heute, woche) {
  const ks = Object.keys(days).filter(k => k < heute && days[k].f).sort();
  if (!ks.length) return null;
  const alt = ks.filter(k => k <= woche);
  const tag = alt.length ? alt[alt.length - 1] : ks[0];
  return { tag, f: days[tag].f };
}
function startText(units) {
  const n = flottAlle(units).reduce((s, x) => s + x, 0);
  return !n ? 'Dein Bild ansehen ›' : n === 1 ? '1 Aufgabe schon flott ›' : `${n} Aufgaben schon flott ›`;
}

function validate(o) {
  if (!o || typeof o !== 'object' || o.v !== VERSION) return null;
  const s = o.settings && typeof o.settings === 'object' ? o.settings : {};
  const int = x => Number.isInteger(x) && x >= 0 ? x : 0;
  const pos = x => typeof x === 'number' && Number.isFinite(x) && x > 0;
  const rows = Array.isArray(s.rows) ? [...new Set(s.rows.filter(r => Number.isInteger(r) && r >= 1 && r <= 10))] : [];
  const out = {
    v: VERSION,
    settings: {
      mode: ['mal', 'div', 'beides', 'teiler'].includes(s.mode) ? s.mode : 'mal',
      rows: rows.length ? rows.sort((a, b) => a - b) : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
      len: Number.isInteger(s.len) && s.len >= MIN_LEN && s.len <= 100 ? s.len : 20,
      ...(s.stumm === true && { stumm: true }), // nur „aus“ wird gespeichert, sonst änderte schon das Laden alte Stände
    },
    units: {}, days: {},
    sessions: (Array.isArray(o.sessions) ? o.sessions : [])
      .filter(x => Array.isArray(x) && x.length === 6 && x.every(n => Number.isFinite(n) && n >= 0))
      .slice(-SESS_KEPT),
  };
  for (const [k, u] of Object.entries(o.units || {}))
    // Auch unbekannte Einheiten-Schlüssel behalten: sonst löscht eine ältere App-Version Daten einer neueren.
    if ((VALID.has(k) || /^[a-z]:\d+(:\d+)?$/.test(k)) && u && typeof u === 'object')
      out.units[k] = {
        times: (Array.isArray(u.times) ? u.times.filter(pos) : []).slice(-5),
        n: int(u.n), wrong: int(u.wrong), paused: int(u.paused), last: pos(u.last) ? u.last : 0,
      };
  for (const [k, d] of Object.entries(o.days || {}))
    if (/^\d{4}-\d\d-\d\d$/.test(k) && d && typeof d === 'object') {
      out.days[k] = { n: int(d.n), r: int(d.r), t: Array.isArray(d.t) ? d.t.filter(pos) : [] };
      // Fehlt bei älteren Ständen; dann weglassen, nicht mit 0 auffüllen (das wäre ein falscher früherer Stand).
      if (Array.isArray(d.f) && d.f.length === 3 && d.f.every(x => Number.isInteger(x) && x >= 0)) out.days[k].f = d.f;
    }
  return out;
}
const empty = () => validate({ v: VERSION });
function parseStored(raw) { try { return validate(JSON.parse(raw)); } catch { return null; } }
