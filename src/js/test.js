// ---------- Selbsttest (?test) ----------
function runTests() {
  const fails = []; let n = 0;
  const ok = (cond, msg) => { n++; if (!cond) fails.push(msg); };
  const seeded = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  // Eine einzelne Zeit wird verdoppelt, weil "schnell" zwei braucht; der Median bleibt gleich.
  const rec = t => { const times = t.length === 1 ? [t[0], t[0]] : t; return { times, n: times.length, wrong: 0, paused: 0, last: 0 }; };
  const einmal = ms => ({ times: [ms], n: 1, wrong: 0, paused: 0, last: 0 });
  const all = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

  ok(median([3, 1, 2]) === 2 && median([1, 2, 3, 4]) === 2.5 && median([]) === null, 'Median');
  ok(ALL.length === 217, `Anzahl Einheiten 55+100+62 (ist ${ALL.length})`);
  ok(parts('t:24').want.join() === '1,2,3,4,6,8' && parts('t:7').want.join() === '1,7' && !VALID.has('t:1') && VALID.has('t:11') && !VALID.has('t:22') && parts('t:97').want.join() === '1', 'Teiler: gesuchte Zahlen');
  ok(solved('t:10') === 'Teiler von 10: 1, 2, 5, 10' && solved('m:7:8') === '7 · 8 = 56', 'Lösungstext');
  ok(buildPool({}, { mode: 'teiler', rows: all }).length === 62 && buildPool({}, { mode: 'teiler', rows: [7] }).filter(k => !isPrim(k)).join() === 't:7,t:14,t:21,t:28,t:35,t:42,t:49,t:56,t:63,t:70', 'Pool Teiler');
  ok(sameSet([1, 2, 5, 10], new Set([1, 10, 5, 2])) && !sameSet([1, 2, 5, 10], new Set([1, 2, 5])) && !sameSet([1, 7], new Set([1, 7, 3])), 'Teiler: Auswahl prüfen');
  ok(tol('t:24') === 5000 && level('t:24', rec([7900])) === 'schnell' && level('t:24', rec([10100])) === 'langsam', 'Teiler: Zeitzuschlag pro Teiler');
  ok(!isPause(64000, false, undefined, 5000) && isPause(66000, false, undefined, 5000), 'Teiler: Pausengrenze mit Zuschlag');
  const dt = { units: {}, days: {} };
  record(dt, 't:24', { ms: 6000, correct: true, pause: false }, 1e12);
  ok(dt.units['t:24'].times[0] === 6000 && dt.days[dayKey(1e12)].r === 1 && !dt.days[dayKey(1e12)].t.length, 'Teiler: zählt am Tag, aber nicht in die Tageszeit');
  ok(level('m:2:3') === 'neu', 'Stufe neu');
  ok(level('m:2:3', rec([2999])) === 'schnell', 'Stufe schnell < 3000');
  ok(level('m:2:3', rec([3000])) === 'mittel', 'Stufe mittel ab 3000');
  ok(level('m:2:3', rec([5000])) === 'mittel' && level('m:2:3', rec([5001])) === 'langsam', 'Stufe langsam > 5000');
  ok(level('m:7:8', rec([3400])) === 'schnell', 'Tippzuschlag schnell');
  ok(level('m:7:8', rec([5400])) === 'mittel' && level('m:7:8', rec([5600])) === 'langsam', 'Tippzuschlag langsam');
  ok(level('d:56:7', rec([3400])) === 'mittel', 'Geteilt einstellig ohne Zuschlag');
  ok(level('m:2:3', rec([1000, 9000, 2000])) === 'schnell', 'Stufe nach Median');
  ok(level('m:2:3', rec([1000, 15000, 1000, 1000, 1000])) === 'mittel' && level('m:2:3', rec([1000, 1000, 1000, 1000, 1000])) === 'schnell'
    && level('m:2:3', rec([1000, 15000, 15000, 15000, 1000])) === 'langsam', 'flott nur ohne Fehler unter den letzten 5');
  ok(level('m:2:3', einmal(1000)) === 'mittel' && level('m:2:3', rec([1000, 1000])) === 'schnell' && level('m:2:3', einmal(9000)) === 'langsam', 'Stufe schnell erst ab zwei Zeiten');
  ok(buildPool({ 'm:2:3': einmal(1000) }, { mode: 'beides', rows: all }).includes('d:6:2'), 'Beides: eine schnelle Zeit schaltet Geteilt frei');

  ok(buildPool({}, { mode: 'mal', rows: all }).length === 55, 'Pool Mal alle');
  ok(buildPool({}, { mode: 'mal', rows: [2] }).length === 10, 'Pool Mal Reihe 2');
  ok(buildPool({}, { mode: 'div', rows: all }).length === 100, 'Pool Geteilt alle');
  ok(buildPool({}, { mode: 'div', rows: [2] }).length === 19, 'Pool Geteilt Reihe 2');
  ok(buildPool({}, { mode: 'beides', rows: all }).length === 55, 'Beides: Geteilt gesperrt');
  const p1 = buildPool({ 'm:2:3': rec([4000]) }, { mode: 'beides', rows: all });
  ok(p1.length === 57 && p1.includes('d:6:2') && p1.includes('d:6:3'), 'Beides: mittel schaltet Geteilt frei');
  ok(buildPool({ 'm:2:3': rec([8000]) }, { mode: 'beides', rows: all }).length === 55, 'Beides: langsam bleibt gesperrt');

  ok(isPause(1000, true, rec([2000])), 'Pause (a) verborgen');
  ok(isPause(11000, false, rec([2000])), 'Pause (b) > 10 s und > 3x');
  ok(!isPause(11000, false, rec([4000])), 'keine Pause (b) unter 3x');
  ok(!isPause(9000, false, rec([2000])), 'keine Pause (b) unter 10 s');
  ok(isPause(61000, false, undefined) && !isPause(59000, false, undefined), 'Pause (c) neue Einheit > 60 s');
  ok(!isPause(12000, false, rec([2000]), 0, true) && isPause(1000, true, rec([2000]), 0, true), 'Pause: Wiederholung zählt, außer verborgen');
  ok(!isPause(61000, false, { times: [], paused: 1 }) && isPause(1000, true, { times: [], paused: 1 }), 'Pause (c) nur beim ersten Mal, verborgen immer');

  const units = {}, pool = buildPool({}, { mode: 'mal', rows: all });
  for (const k of pool) units[k] = rec([2000]);
  const focus = ['m:7:8', 'm:6:7', 'm:6:8'];
  focus.forEach((k, i) => { units[k] = rec([9000 - i * 500]); });
  for (const k of ['m:3:7', 'm:4:8', 'm:6:9', 'm:7:9', 'm:8:9']) units[k] = rec([4000]);
  let rnd = seeded(42), hits = 0, recent = [], repeat = false;
  for (let i = 0; i < 10000; i++) {
    const k = pick(units, pool, recent, rnd, 0);
    if (recent.includes(k)) repeat = true;
    if (focus.includes(k)) hits++;
    recent = [k, ...recent].slice(0, 2);
  }
  ok(!repeat, 'keine Wiederholung in den letzten 2');
  // 35 % Fokus, dazu die 25 % für Neues, weil es hier nichts Neues gibt.
  ok(hits / 10000 > 0.54 && hits / 10000 < 0.66, `Fokus-Anteil ~60 % ohne neue Aufgaben (ist ${(hits / 100).toFixed(1)} %)`);
  // t:7 liegt 3,5 s über seiner Grenze, die anderen mit längeren Zeiten höchstens 2 s.
  const tl = { 't:24': rec([10100]), 't:36': rec([11000]), 't:60': rec([12500]), 't:40': rec([12000]), 't:7': rec([9500]) }, tz = {};
  rnd = seeded(21);
  for (let i = 0; i < 2000; i++) { const k = pick(tl, Object.keys(tl), [], rnd, 0); tz[k] = (tz[k] || 0) + 1; }
  ok(Math.min(tz['t:7'], tz['t:40'], tz['t:60']) > 1.5 * Math.max(tz['t:24'], tz['t:36']), `Fokus: langsamste nach Abzug des Zuschlags (${JSON.stringify(tz)})`);
  // Alle vier Töpfe gefüllt: legt 35 % Fokus und 25 % neu fest, nicht nur ihre Summe.
  const vier = { ...units }; for (const k of pool.slice(0, 10)) delete vier[k];
  rnd = seeded(7); let fok = 0, nNeu = 0;
  for (let i = 0; i < 10000; i++) { const k = pick(vier, pool, [], rnd, 0); if (focus.includes(k)) fok++; else if (!vier[k]) nNeu++; }
  ok(fok > 3200 && fok < 3800 && nNeu > 2200 && nNeu < 2800, `Töpfe 35 % Fokus / 25 % neu (${fok / 100} / ${nNeu / 100} %)`);
  rnd = seeded(1); const neuGezogen = new Set();
  for (let i = 0; i < 300; i++) neuGezogen.add(pick({}, pool, [], rnd, 0));
  ok(neuGezogen.size > 45 && neuGezogen.has('m:7:8') && neuGezogen.has('m:9:9'), `neue Aufgaben zufällig aus allen Reihen, nicht erst die leichten (${neuGezogen.size} von 55)`);
  ok(['m:2:2', 'm:1:2'].includes(pick({}, ['m:1:2', 'm:2:2'], ['m:1:2', 'm:2:2'], seeded(3), 0)), 'zu kleiner Pool: Wiederholung erlaubt');
  const mid = { 'm:3:7': rec([4000]), 'm:4:8': rec([4000]), 'm:6:9': rec([4000]) };
  rnd = seeded(5); let fresh = 0;
  for (let i = 0; i < 1000; i++) if (!mid[pick(mid, pool, [], rnd, 0)]) fresh++;
  ok(fresh > 400, `mittlere Aufgaben sperren neue nicht aus (neu: ${fresh}/1000)`);

  const eins = { 'm:2:2': einmal(1000), 'm:1:2': einmal(1000), 'm:2:5': einmal(1000) };
  rnd = seeded(9); let wieder = 0;
  for (let i = 0; i < 1000; i++) if (eins[pick(eins, pool, [], rnd, 0)]) wieder++;
  ok(wieder > 140 && wieder < 260, `einmal schnelle Aufgaben kommen nicht gehäuft wieder (${wieder}/1000, erwartet ~200)`);
  const zwei = { 'm:2:2': einmal(1000), 'm:1:2': rec([1000, 1000]) };
  let offen = 0;
  for (let i = 0; i < 1000; i++) if (pick(zwei, Object.keys(zwei), [], rnd, 0) === 'm:2:2') offen++;
  const vertippt = { ...Object.fromEntries(pool.map(k => [k, rec([1000, 1000, 1000, 1000, 1000])])), 'm:4:6': rec([1000, 1000, 15000, 1000, 1000]) };
  rnd = seeded(13); let vt = 0;
  for (let i = 0; i < 2000; i++) if (pick(vertippt, pool, [], rnd, 0) === 'm:4:6') vt++;
  ok(level('m:4:6', vertippt['m:4:6']) === 'mittel' && vt > 80 && vt < 200, `ein Vertipper bei sonst flott: vierfach, nicht Dauerwiederholung (${vt}/2000, erwartet ~140)`);
  ok(offen > 740 && offen < 860, `schnelle mit erst einer Zeit kommen viermal so oft (${offen}/1000, erwartet ~800)`);
  // Nur 1 · 3 fehlt die zweite Zeit. 66 Felder (6 Quadrate, 30 Paare) reichen noch nicht, 68 schon.
  const anteil = flotte => {
    const u = Object.fromEntries(pool.map(k => [k, rec([4000])]));
    for (const k of flotte) u[k] = rec([1000]);
    u['m:1:3'] = einmal(1000);
    let x = 0;
    for (let i = 0; i < 1000; i++) if (pick(u, ['m:1:3', ...flotte], [], rnd, 0) === 'm:1:3') x++;
    return x;
  };
  const quad = pool.filter(k => parts(k).a === parts(k).b).slice(0, 6), paare = pool.filter(k => parts(k).a !== parts(k).b && k !== 'm:1:3');
  const bis66 = anteil([...quad, ...paare.slice(0, 30)]), ab66 = anteil([...quad, ...paare.slice(0, 31)]);
  ok(bis66 < 200 && ab66 > 700, `über 66 % flott: letzte gelbe Felder kommen oft (${bis66} bzw. ${ab66}/1000)`);

  const q = { i: 0, queue: [], recent: ['m:7:8'] };
  schedule(q, 'm:7:8', 'wrong');
  const seen = [];
  rnd = seeded(7);
  for (q.i = 1; q.i <= 7; q.i++) {
    const t = nextTask(q, units, pool, rnd, 0);
    if (t.key === 'm:7:8') seen.push([q.i, t.scored]);
    q.recent = [t.key, ...q.recent].slice(0, 2);
  }
  ok(seen.some(([i, s]) => i === 3 && !s), 'Wiedervorlage nach 2 Zwischenaufgaben, ungewertet');
  ok(seen.some(([i, s]) => i === 7 && s), 'zweite Wiedervorlage nach 6, gewertet');
  ok(!seen.some(([i]) => i < 3), 'keine Wiedervorlage vor Ablauf');
  const wq = { i: 0, queue: [{ key: 'm:2:3', at: 9, scored: true }], recent: [] }, wr = seeded(4);
  ok([...Array(50)].every(() => nextTask(wq, {}, ['m:2:3', 'm:2:4'], wr, 0).key === 'm:2:4'), 'wartende Wiedervorlage wird nicht vorher gezogen');
  const q2 = { i: 5, queue: [] };
  schedule(q2, 'm:3:4', 'pause');
  ok(q2.queue.length === 1 && q2.queue[0].at === 9 && q2.queue[0].scored && q2.queue[0].nachPause, 'Pause: einmal nach 3, gewertet, als Wiederholung vermerkt');

  ok(level('t:97', rec([7900])) === 'schnell' && level('t:97', rec([10100])) === 'langsam' && tol('t:7') === 1000
    && !isPause(64000, false, undefined, tol('t:97')), 'Primzahlen: Zuschlag fürs Durchprüfen');
  // Teiler: in 10 Aufgaben hintereinander höchstens eine Primzahl über 10, auch mit Fehlern und Pausen.
  const tPool = buildPool({}, { mode: 'teiler', rows: [2] }), tq = { i: 0, queue: [], recent: [] }, prims = [], gezeigt = new Set();
  rnd = seeded(11);
  const tu = {};
  for (; tq.i < 5000; tq.i++) {
    const { key } = nextTask(tq, tu, tPool, rnd, 0), x = rnd();
    if (isPrim(key)) { prims.push(tq.i); gezeigt.add(key); }
    tu[key] = rec([x < 0.4 ? 15000 : 2000]);
    if (x < 0.4) schedule(tq, key, x < 0.3 ? 'wrong' : 'pause');
    tq.recent = [key, ...tq.recent].slice(0, 2);
  }
  ok(prims.every((p, i) => !i || p - prims[i - 1] >= 10), 'Primzahlen: höchstens eine in 10 Aufgaben');
  ok(prims.length > 220 && gezeigt.size === 21, `Primzahlen: kommen regelmäßig und alle dran (${prims.length}, ${gezeigt.size})`);

  ok(!press('', '5', 2).done && press('5', '6', 2).done, 'Auto-Wertung bei 2 Ziffern');
  ok(press('', '6', 1).done, 'Auto-Wertung bei 1 Ziffer');
  ok(press('', '0', 2).entry === '', 'führende 0 ignoriert');
  ok(press('1', '0', 3).entry === '10' && !press('1', '0', 3).done, '100 braucht 3 Ziffern');

  const d = { v: 1, units: {}, days: {} };
  record(d, 'm:2:3', { ms: 25000, correct: true, pause: true }, 1e12);
  ok(d.units['m:2:3'].paused === 1 && d.units['m:2:3'].n === 0 && !d.units['m:2:3'].times.length, 'Pause verworfen');
  record(d, 'm:2:3', { ms: 4000, correct: false, pause: true }, 1e12);
  ok(d.units['m:2:3'].times[0] === 15000 && d.units['m:2:3'].wrong === 1, 'Fehler zählt trotz Pause');
  for (let i = 0; i < 6; i++) record(d, 'm:2:3', { ms: 1000 + i, correct: true, pause: false }, 1e12);
  ok(d.units['m:2:3'].times.length === 5 && d.units['m:2:3'].n === 7, 'times auf 5 gekürzt');
  const day = d.days[dayKey(1e12)];
  ok(day.n === 7 && day.r === 6 && day.t.length === 6, 'Tageslog');

  ok(activeMs(1000, 61000, []) === 60000, 'Dauer ohne Pause');
  ok(activeMs(1000, 61000, [[11000, 31000]]) === 40000, 'verborgene Zeit abgezogen');
  ok(activeMs(1000, 61000, [[51000]]) === 50000, 'noch verborgen bis Ende abgezogen');
  ok(activeMs(1000, 61000, [[0, 6000], [60000, 90000]]) === 54000, 'verborgene Zeit nur innerhalb der Sitzung');
  const now = new Date(2026, 11, 19, 15, 0).getTime(), at = (dd, h) => new Date(2026, 11, dd, h).getTime();
  const sums = practiceSums([[at(19, 9), 0, 300000, 20, 20, 0], [at(19, 8), 0, 60000, 3, 3, 1],
    [at(13, 0), 0, 120000, 20, 18, 0], [at(12, 23), 0, 999999, 20, 18, 0]], now);
  ok(sums.today === 360000, 'Summe heute');
  const M = 60000, grp = groupSessions([[0, 5 * M, 4 * M, 20, 18, 0], [19 * M, 22 * M, 2 * M, 9, 9, 1], [37 * M, 40 * M, 3 * M, 20, 20, 0]]);
  ok(grp.length === 2 && grp[0].join() === [0, 22 * M, 6 * M, 29, 27, 0].join(), 'Runden unter 15 min Abstand zusammengefasst, Dauer = Summe aktiv');
  ok(grp[1][0] === 37 * M && groupSessions([[0, M, M, 1, 1, 1], [2 * M, 3 * M, M, 1, 1, 1]])[0][5] === 1, 'ab 15 min getrennt; abgebrochen nur wenn alle');
  ok(sums.week === 480000, 'Summe letzte 7 Tage (ab Mitternacht vor 6 Tagen)');

  ok(parseStored('{kaputt') === null, 'kaputtes JSON');
  ok(validate(null) === null && validate({}) === null && validate({ v: 2 }) === null && validate([]) === null, 'fremde Daten');
  const v = validate({ v: 1, settings: { mode: 'xx', rows: [0, 3, 3, 11] },
    units: { 'm:2:3': { times: [1000, 'x', -5, null, 2000], n: -1 }, bogus: {}, 'm:3:2': {}, 'm:4:4': 'kaputt' },
    days: { '2026-01-01': { n: 3, r: 2, t: [1, 'a'] }, nope: {} },
    sessions: [[1, 2, 1, 20, 18, 0], [1, 2, 3], 'x', [1, 2, 'a', 4, 5, 0]] });
  ok(v && v.settings.mode === 'mal' && v.settings.rows.join() === '3', 'Einstellungen repariert');
  ok(v && Object.keys(v.units).join() === 'm:2:3,m:3:2' && v.units['m:2:3'].times.join() === '1000,2000' && v.units['m:2:3'].n === 0, 'Einheiten bereinigt');
  ok(v && Object.keys(v.days).join() === '2026-01-01' && v.days['2026-01-01'].t.length === 1, 'Tage bereinigt');
  ok(v && v.sessions.length === 1, 'Sitzungen bereinigt');
  const fut = validate({ v: 1, units: { 'x:12': { times: [900], n: 4 }, 'q:1:2:3': {}, '__proto__x': {} } });
  ok(fut.units['x:12'].n === 4 && Object.keys(fut.units).join() === 'x:12', 'Einheiten künftiger Versionen bleiben erhalten');
  ok(stateSize(empty()) === 0 && stateSize(validate({ v: 1, units: { 'm:2:3': { n: 5 }, 't:8': { n: 2 } }, sessions: [[1, 2, 3, 4, 5, 0]] })) === 8, 'Umfang eines Stands');
  ok(validate({ v: 1, settings: { rows: [] } }).settings.rows.length === 10, 'leere Reihen → alle');
  // Echter Altstand (vor Rundenlänge) muss vollständig erhalten bleiben.
  const alt = { v: 1, settings: { mode: 'beides', rows: [2, 5, 10] },
    units: { 'm:2:5': { times: [2100, 15000, 1800], n: 3, wrong: 1, paused: 2, last: 1797700000000 }, 'd:10:2': { times: [4200], n: 1, wrong: 0, paused: 0, last: 1797700001000 } },
    days: { '2026-12-19': { n: 4, r: 3, t: [2100, 1800, 4200] } },
    sessions: [[1797700000000, 1797700090000, 88000, 20, 18, 0], [1797700100000, 1797700120000, 0, 3, 3, 1]] };
  const neu = parseStored(JSON.stringify(alt));
  ok(neu && ['units', 'days', 'sessions'].every(k => JSON.stringify(neu[k]) === JSON.stringify(alt[k]))
    && neu.settings.mode === 'beides' && neu.settings.rows.join() === '2,5,10' && neu.settings.len === 20, 'Altstand bleibt beim Laden vollständig erhalten');
  ok(JSON.stringify(parseStored(JSON.stringify(neu))) === JSON.stringify(neu), 'Laden und Speichern verändert den Stand nicht');
  ok(validate({ v: 1, settings: { stumm: true } }).settings.stumm === true && !('stumm' in validate({ v: 1, settings: { stumm: 'ja' } }).settings) && !('stumm' in empty().settings), 'Töne: nur „aus“ wird gespeichert');
  const len = x => validate({ v: 1, settings: { len: x } }).settings.len;
  ok(len(10) === 10 && len(30) === 30 && len(9) === 20 && len('30') === 20 && len(undefined) === 20, 'Rundenlänge: Minimum 10, sonst Standard 20');
  ok(JSON.stringify([Date.now(), Date.now(), 1234567, 20, 20, 0]).length < 100, 'Sitzung < 100 Bytes');

  // Einmaleins-Bild
  ok(felder('m').length === 100 && felder('d').length === 100 && felder('t').length === 62
    && felder('m')[16] === 'm:2:7' && felder('m')[61] === 'm:2:7' && felder('d')[16] === 'd:14:2', 'Bild: Kacheln in Leserichtung');
  ok(flottAlle({}).join() === '0,0,0' && flottAlle({ 'm:7:8': rec([2000]), 'm:5:5': rec([2000]), 'm:2:3': rec([4000]),
    'd:56:7': rec([2000]), 't:7': rec([2500]), 'x:12': rec([100]) }).join() === '3,1,1', 'Bild: flotte Kacheln zählen');
  const vor = (lvl, v = null) => ({ lvl, v });
  const bi = bilanz({ 'm:2:3': vor('mittel', 4000), 'm:2:4': vor('neu'), 'm:2:5': vor('langsam', 9500), 'm:2:6': vor('schnell', 2000),
    'm:2:7': vor('mittel', 4000), 'm:2:8': vor('neu'), 'm:2:9': vor('neu') },
  { 'm:2:3': rec([2000]), 'm:2:4': rec([4000]), 'm:2:5': rec([9000]), 'm:2:6': rec([2500]), 'm:2:7': rec([4000, 15000, 15000]), 'm:2:8': rec([2000]) });
  ok(bi.flott.join() === 'm:2:3,m:2:8' && bi.hoch.join() === 'm:2:4' && bi.schneller.join() === 'm:2:5' && bi.runter.join() === 'm:2:7', 'Bild: Bilanz der Runde');
  const nf = bilanz({ 'm:2:3': vor('neu'), 'm:2:4': vor('neu') }, { 'm:2:3': rec([15000, 15000]), 'm:2:4': rec([17000]) });
  ok(nf.hoch.join() === 'm:2:4' && !nf.flott.length && !nf.schneller.length, 'Bild: nur falsch beantwortet ist nicht gewachsen, langsam richtig schon');
  const ez = bilanz({ 'm:2:3': vor('neu') }, { 'm:2:3': einmal(2000) });
  ok(ez.hoch.join() === 'm:2:3' && !ez.flott.length, 'Bild: eine schnelle Zeit ist gewachsen, nicht flott');
  const voll = keys => Object.fromEntries(keys.map(k => [k, rec([1000])]));
  const r5 = voll(felder('m').slice(40, 50)), g3 = voll(felder('d').slice(20, 30));
  ok(neueReihen('m', ['m:5:7'], r5).join() === '5' && !neueReihen('m', ['m:2:3'], r5).length && neueReihen('d', ['d:12:3'], g3).join() === '3', 'Bild: neu komplette Reihe');
  ok(!neueReihen('m', ['m:5:7'], { ...r5, 'm:5:8': einmal(1000) }).length, 'Bild: Reihe mit nur einer schnellen Zeit ist nicht komplett');
  const fz = (x, units = {}) => fazit({ flott: [], hoch: [], schneller: [], runter: [], ...x }, 20, units);
  ok(fz({ flott: ['m:7:8'] }, voll(felder('m')))[0].startsWith('Alle Mal-Aufgaben') && fz({ flott: ['t:7'] }, voll(felder('t')))[0] === 'Alle Teiler-Aufgaben sind flott!', 'Fazit: alles flott');
  ok(!fz({ flott: ['m:7:8'] }, { ...voll(felder('m')), 'm:5:8': einmal(1000) })[0].startsWith('Alle'), 'Fazit: nicht alles flott, solange eine zweite Zeit fehlt');
  ok(fz({ flott: ['m:5:7'] }, r5)[0] === 'Die 5er-Reihe ist komplett flott!' && fz({ flott: ['d:12:3'] }, g3)[0] === 'Geteilt durch 3 ist komplett flott!', 'Fazit: Reihe komplett');
  ok(fz({ flott: ['m:7:8'] })[0] === '2 neue Felder sind flott!' && fz({ flott: ['m:5:5'] })[0] === '1 neues Feld ist flott!', 'Fazit: neue Felder wie im Bild gezählt');
  ok(fz({ hoch: ['d:6:2'] })[0] === '1 Feld ist gewachsen.' && fz({ hoch: ['m:2:3'] })[0] === '2 Felder sind gewachsen.', 'Fazit: gewachsen');
  ok(fz({ schneller: ['m:2:3'] })[0] === 'Bei 1 Aufgabe warst du schneller als vorher.' && fz({})[0].startsWith('20 Aufgaben geübt'), 'Fazit: schneller bzw. nur geübt');
  ok(fz({})[1] === '' && fz({ runter: ['d:6:2'] })[1].startsWith('1 Feld braucht') && fz({ flott: ['m:5:5'], runter: ['m:2:3'] })[1].startsWith('2 Felder brauchen'), 'Fazit: Zusatz bei Rückschritt');
  const tage = { '2026-12-01': { f: [1, 0, 0] }, '2026-12-10': { f: [5, 0, 0] }, '2026-12-11': {}, '2026-12-17': { f: [8, 1, 0] }, '2026-12-19': { f: [9, 1, 0] } };
  ok(damals(tage, '2026-12-19', '2026-12-12').tag === '2026-12-10' && damals(tage, '2026-12-19', '2026-11-30').tag === '2026-12-01', 'Früherer Stand: eine Woche her, sonst der älteste');
  ok(damals(tage, '2026-12-19', '2026-12-10').tag === '2026-12-10', 'Früherer Stand: genau vor 7 Tagen zählt');
  ok(damals({ '2026-12-19': { f: [1, 0, 0] } }, '2026-12-19', '2026-12-12') === null && damals({}, '2026-12-19', '2026-12-12') === null, 'Früherer Stand: keiner');
  ok(startText({}) === 'Dein Bild ansehen ›' && startText({ 'm:2:3': rec([9000]) }) === startText({}) && startText({ 'm:5:5': rec([2000]) }).startsWith('1 Aufgabe ') && startText({ 'm:7:8': rec([2000]) }).startsWith('2 Aufgaben'), 'Starttext');
  const df = { units: {}, days: {} };
  record(df, 'm:7:8', { ms: 2000, correct: true, pause: false }, 1e12);
  ok(df.days[dayKey(1e12)].f.join() === '0,0,0', 'record: eine schnelle Zeit ist noch nicht flott');
  record(df, 'm:7:8', { ms: 2000, correct: true, pause: false }, 1e12);
  ok(df.days[dayKey(1e12)].f.join() === '2,0,0', 'record: flotte Kacheln am Tag vermerkt');
  for (let i = 0; i < 2; i++) record(df, 'm:7:8', { ms: 2000, correct: false, pause: false }, 1e12);
  ok(df.days[dayKey(1e12)].f.join() === '0,0,0', 'record: flotte Kacheln auch nach einem Fehler fortgeschrieben');
  const tf = f => validate({ v: 1, days: { '2026-01-01': { n: 1, r: 1, t: [5], f } } }).days['2026-01-01'];
  ok(tf([3, 1, 0]).f.join() === '3,1,0' && [[1, 2], 'x', [1, -1, 0], undefined].every(f => tf(f).n === 1 && !('f' in tf(f))), 'validate: f nur wenn gültig, der Tag bleibt');

  document.body.innerHTML = `<pre id="testout">${fails.length
    ? `${fails.length} von ${n} Tests FEHLGESCHLAGEN:\n- ${fails.map(esc).join('\n- ')}`
    : `${n} Tests ok`}</pre>`;
  console.log(document.getElementById('testout').textContent);
}
