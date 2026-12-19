// Rundenzustand
let Q = null;
function startRound() {
  backupDaily(); // auch bei tagelang offenem Tab
  if (readFailed) return alert('Der Spielstand konnte nicht gelesen werden. Bitte den Browser ganz schließen und neu öffnen.');
  Q = { len: data.settings.len, i: 0, queue: [], recent: [], results: [], before: {}, cur: null, start: Date.now(), hidden: [], sess: null };
  $('dots').innerHTML = '<i></i>'.repeat(Q.len);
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
    entry: '', phase: 'wait', start: 0, hidden: document.visibilityState === 'hidden', firstTry: null,
  };
  const quiz = $('quiz'), teiler = u.kind === 't';
  quiz.classList.remove('fix');
  quiz.classList.toggle('teiler', teiler);
  $('pad').hidden = teiler;
  $('tpad').hidden = !teiler;
  if (teiler) {
    setQ(String(u.n));
    $('hint').textContent = `Welche Zahlen teilen die ${u.n}? Tipp alle an.`;
    renderT();
  } else {
    setQ(`${c.text} =`);
    $('hint').textContent = '';
    renderEntry();
  }
  requestAnimationFrame(() => { if (Q && Q.cur === c) { c.start = performance.now(); c.phase = 'ask'; } });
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
function setQ(html) {
  const q = $('q'), len = html.replace(/<[^>]+>/g, '').length;
  q.innerHTML = html;
  // Lange Zeilen wie "100 : 10 = 10" müssen auch auf 320 px passen.
  q.style.fontSize = `min(${Math.min(20, 160 / len).toFixed(1)}vw, 12dvh, 96px)`;
}
function renderEntry() { $('entry').textContent = Q.cur.entry || '\u00a0'; }

function key(k, ts) {
  const c = Q?.cur;
  if (!c || c.want || c.phase === 'wait' || c.phase === 'flash') return;
  if (k === 'back') { c.entry = c.entry.slice(0, -1); return renderEntry(); }
  const r = press(c.entry, k, c.len);
  c.entry = r.entry;
  renderEntry();
  if (r.done) judge(c, +c.entry === c.answer, ts);
}
function tkey(k, ts) {
  const c = Q?.cur;
  if (!c || !c.want || c.phase === 'wait' || c.phase === 'flash') return;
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
      const pause = ok && isPause(ms, c.hidden, data.units[c.key], tol(c.key));
      record(data, c.key, { ms, correct: ok, pause }, Date.now());
      if (pause) schedule(Q, c.key, 'pause');
    }
    if (!ok) schedule(Q, c.key, 'wrong');
    if (ok) return complete(c);
    save();
    c.phase = 'fix';
    $('quiz').classList.add('fix');
    if (c.want) {
      $('hint').textContent = 'Grün umrandet ist richtig. Stell es so ein und tipp Fertig.';
      return renderT();
    }
    c.entry = '';
    setQ(`<b>${c.text} = ${c.answer}</b>`);
    $('hint').textContent = `Tipp die ${c.answer} einmal ab.`;
    return renderEntry();
  }
  if (ok) return complete(c);
  if (c.want) { $('hint').textContent = 'Noch nicht ganz: grün umrandete antippen, rote wieder weg.'; return renderT(); }
  c.entry = '';
  renderEntry();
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
  Q.sess.splice(0, 6, Q.start, now, activeMs(Q.start, now, Q.hidden), Q.i, Q.results.filter(r => r.ok).length, 0);
  save();
  // Während des Blitzes werden Eingaben ignoriert, damit nichts in die nächste Aufgabe rutscht.
  setTimeout(() => {
    $('quiz').classList.remove('ok');
    if (Q && Q.cur === c) ask();
  }, 250);
}
function finish() {
  const right = Q.results.filter(r => r.ok).length;
  const faster = [], nowFast = [];
  for (const [k, b] of Object.entries(Q.before)) {
    const rec = data.units[k], v = value(rec);
    if (b.v != null && v != null && v < b.v) faster.push([k, b.v, v]);
    if (b.lvl !== 'schnell' && level(k, rec) === 'schnell') nowFast.push(k);
  }
  faster.sort((x, y) => (y[1] - y[2]) - (x[1] - x[2]));
  $('score').textContent = `${right} von ${Q.len} richtig`;
  let h = '';
  if (faster.length) h += `<h3>Schneller geworden</h3><ul class="list">${faster.map(([k, a, b]) =>
    `<li><span>${unitText(k)}</span><span>${secs(a)} → ${secs(b)}</span></li>`).join('')}</ul>`;
  if (nowFast.length) h += `<h3 style="margin-top:14px">Jetzt richtig flott</h3><ul class="list">${nowFast.map(k =>
    `<li><span>${solved(k)}</span><span>schnell ✓</span></li>`).join('')}</ul>`;
  $('endBody').innerHTML = h || '<p class="muted">Schön geübt! Beim nächsten Mal geht es noch flotter.</p>';
  Q = null;
  show('end');
}
function quit() {
  if (Q?.sess) { Q.sess[5] = 1; save(); }
  Q = null;
  renderStart();
  show('start');
}
