// Rundenzustand
let Q = null;
const PRELL_MS = 300; // der zweite Tipp eines Doppeltipps auf "Los!" trifft sonst eine Taste und zählt als Antwort
const prellt = (c, ts) => Q.i === 0 && c.phase === 'ask' && ts - c.start < PRELL_MS;
function startRound() {
  klangWecken(); // läuft im Klick auf Los! oder Nochmal; erst danach darf ein Ton kommen
  backupDaily(); // auch bei tagelang offenem Tab
  if (readFailed) return alert('Der Spielstand konnte nicht gelesen werden. Bitte den Browser ganz schließen und neu öffnen.');
  Q = { len: data.settings.len, i: 0, queue: [], recent: [], results: [], before: {}, cur: null, start: Date.now(), hidden: [], sess: null };
  $('dots').innerHTML = '<i></i>'.repeat(Q.len);
  $('dots').style.setProperty('--spalten', Q.len < 30 ? Q.len : Math.ceil(Q.len / 2)); // lange Runden in zwei Zeilen
  show('quiz');
  ask();
}
function ask() {
  if (Q.i >= Q.len) return finish();
  const t = nextTask(Q, data.units, buildPool(data.units, data.settings), Math.random, Date.now());
  const u = parts(t.key), rec = data.units[t.key];
  Q.before[t.key] ??= { v: value(rec), lvl: level(t.key, rec) };
  const c = Q.cur = {
    ...t, answer: u.answer, len: String(u.answer).length, text: label(t.key, Math.random() < 0.5),
    want: u.want, sel: new Set([1]),
    entry: '', phase: 'wait', start: 0, hidden: false, firstTry: null,
  };
  $('dots').setAttribute('aria-label', `Aufgabe ${Q.i + 1} von ${Q.len}, bisher ${Q.results.filter(r => r.ok).length} richtig`);
  const quiz = $('quiz'), teiler = u.kind === 't';
  quiz.classList.remove('fix');
  quiz.classList.toggle('teiler', teiler);
  $('pad').hidden = teiler;
  $('tpad').hidden = !teiler;
  if (teiler) {
    $('q').textContent = u.n;
    $('hint').textContent = `Welche Zahlen teilen die ${u.n}? Tipp alle an.`;
    renderT();
  } else {
    $('q').textContent = `${c.text} =`;
    $('hint').textContent = '';
    renderEntry();
  }
  requestAnimationFrame(() => {
    if (!Q || Q.cur !== c) return;
    c.start = performance.now();
    c.phase = 'ask';
    c.hidden = document.visibilityState === 'hidden'; // was vor dem Messbeginn verborgen war, zählt nicht
  });
}
function renderT() {
  const c = Q.cur, fix = c.phase === 'fix';
  for (const b of $('tpad').children) {
    const n = +b.dataset.t;
    if (!n) continue;
    b.setAttribute('aria-pressed', c.sel.has(n));
    b.classList.toggle('want', fix && c.want.includes(n));
    b.classList.toggle('bad', fix && c.sel.has(n) && !c.want.includes(n));
  }
}
function renderEntry() {
  $('entry').textContent = Q.cur.entry || '\u00a0';
  $('entry').classList.remove('falsch');
}
// Die falsche Eingabe bleibt rot stehen, bis die nächste Taste kommt: So sieht das Kind, ob es vertippt oder verrechnet war.
function falscheEingabe(c, satz) {
  c.entry = '';
  $('entry').classList.add('falsch');
  $('hint').innerHTML = `<b>${c.text} = ${c.answer}</b>${satz}`;
}

function key(k, ts) {
  const c = Q?.cur;
  if (!c || c.want || c.phase === 'wait' || c.phase === 'flash' || prellt(c, ts)) return;
  if (k === 'back') { c.entry = c.entry.slice(0, -1); return renderEntry(); }
  const r = press(c.entry, k, c.len);
  c.entry = r.entry;
  renderEntry();
  if (r.done) judge(c, +c.entry === c.answer, ts);
}
function tkey(k, ts) {
  const c = Q?.cur;
  if (!c || !c.want || c.phase === 'wait' || c.phase === 'flash' || prellt(c, ts)) return;
  if (k === 'ok') return judge(c, sameSet(c.want, c.sel), ts);
  const n = +k;
  if (n === 1) return; // die 1 teilt immer und bleibt angekreuzt
  if (!c.sel.delete(n)) c.sel.add(n);
  renderT();
}
// Wertung für beide Eingabearten; in der Korrekturphase wird nicht mehr gemessen.
function judge(c, ok, ts) {
  if (c.phase === 'ask') {
    const ms = (ts >= c.start ? ts : performance.now()) - c.start;
    c.firstTry = ok;
    if (c.scored) {
      const pause = ok && isPause(ms, c.hidden, data.units[c.key], tol(c.key), c.nachPause);
      record(data, c.key, { ms, correct: ok, pause }, Date.now());
      if (pause) schedule(Q, c.key, 'pause');
    }
    if (!ok) schedule(Q, c.key, 'wrong');
    if (ok) return complete(c);
    save();
    spieleKlang(false);
    c.phase = 'fix';
    $('quiz').classList.add('fix');
    zeigeTier('traurig'); // bis die richtige Lösung eingegeben ist
    if (c.want) {
      $('hint').textContent = isPrim(c.key)
        ? `Die ${parts(c.key).n} ist eine Primzahl: nur durch 1 und sich selbst teilbar. Tipp die roten weg, dann Fertig.`
        : 'Grün umrandet ist richtig. Stell es so ein und tipp Fertig.';
      return renderT();
    }
    return falscheEingabe(c, `Tipp die ${c.answer} einmal ab.`);
  }
  if (ok) return complete(c);
  spieleKlang(false);
  if (c.want && isPrim(c.key)) return; // die Erklärung zur Primzahl bleibt stehen
  if (c.want) { $('hint').textContent = 'Noch nicht ganz: grün umrandete antippen, rote wieder weg.'; return renderT(); }
  falscheEingabe(c, `Noch nicht. Tipp die ${c.answer}.`);
}
function complete(c) {
  c.phase = 'flash';
  $('quiz').classList.add('ok');
  Q.results.push({ key: c.key, ok: c.firstTry });
  $('dots').children[Q.i].className = c.firstTry ? 'done' : 'miss';
  Q.recent = [c.key, ...Q.recent].slice(0, 2);
  Q.i++;
  // Nach jeder Aufgabe fortschreiben, damit Neuladen mitten in der Runde nichts verliert.
  const now = Date.now();
  if (!Q.sess) data.sessions.push(Q.sess = []);
  Q.sess.splice(0, 6, Q.start, now, activeMs(Q.start, now, Q.hidden), Q.i, Q.results.filter(r => r.ok).length, +(Q.i < Q.len)); // bis zur letzten Aufgabe gilt sie als abgebrochen
  save();
  zeigeTier(c.firstTry ? 'freude' : 'mut');
  if (c.firstTry) spieleKlang(true); // wie der Jubel nur auf Anhieb, nicht nach dem Abtippen
  // Während des Blitzes werden Eingaben ignoriert, damit nichts in die nächste Aufgabe rutscht.
  setTimeout(() => {
    $('quiz').classList.remove('ok');
    if (Q && Q.cur === c) ask();
  }, 500);
}
function finish() {
  const runde = { before: Q.before, bilanz: bilanz(Q.before, data.units), len: Q.len, right: Q.results.filter(r => r.ok).length };
  Q = null;
  showBild(runde);
}
function quit() {
  Q = null;
  zeigeTier('ruhe');
  renderStart();
  show('start');
}
