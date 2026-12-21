// Auswertung
let statKind = 'm', selKey = null, sessShown = 5, daysShown = 7;
const LV_SYM = { neu: '·', langsam: '!', mittel: '~', schnell: '✓' };
const cellKey = (r, c) => statKind === 'm' ? multOf(r, c) : `d:${r * c}:${r}`;
function renderStats() {
  const S = data.sessions, G = groupSessions(S), sums = practiceSums(S, Date.now());
  $('sums').innerHTML = `<div>Heute<b>${mins(sums.today)}</b></div><div>Letzte 7 Tage<b>${mins(sums.week)}</b></div>`;
  $('sessions').innerHTML = S.length ? `<table><thead><tr><th>Wann</th><th>Dauer</th><th>Aufg.</th><th>richtig</th></tr></thead><tbody>${
    G.slice(-sessShown).reverse().map(s =>
      `<tr${s[5] ? ' class="abort"' : ''}><td>${ddmm(s[0])} ${hhmm(s[0])}–${hhmm(s[1])}${s[5] ? ' <small>abgebr.</small>' : ''}</td><td>${mmss(s[2])}</td><td>${s[3]}</td><td>${s[4]}</td></tr>`
    ).join('')}</tbody></table>` : '<p class="muted">Noch keine Übungsrunden.</p>';
  $('more').hidden = sessShown >= G.length;
  for (const [id, k] of [['restore', BACKUP], ['undo', VORHER[0]]]) {
    $(id).hidden = true;
    try { $(id).hidden = !localStorage.getItem(k); } catch {}
  }

  for (const b of $('kind').children) b.setAttribute('aria-pressed', b.dataset.kind === statKind);
  const cell = (k, text) => {
    const lv = level(k, data.units[k]);
    return `<button class="lv-${lv}${k === selKey ? ' sel' : ''}" data-key="${k}" aria-label="${label(k)}: ${lv}">${text ?? LV_SYM[lv]}</button>`;
  };
  let h = '';
  if (statKind === 't') for (const k of ALL) { if (k[0] === 't') h += cell(k, parts(k).n); }
  else {
    h = `<span>${statKind === 'm' ? '·' : ':'}</span>`;
    for (let c = 1; c <= 10; c++) h += `<span>${c}</span>`;
    for (let r = 1; r <= 10; r++) {
      h += `<span>${r}</span>`;
      for (let c = 1; c <= 10; c++) h += cell(cellKey(r, c));
    }
  }
  $('grid').innerHTML = h;
  $('gridNote').textContent = { m: 'Zeile mal Spalte.', d: 'Zeile = geteilt durch, Spalte = Ergebnis.', t: 'Zahlen, deren Teiler gesucht werden.' }[statKind];
  renderDetail();

  const worst = ALL.filter(k => value(data.units[k]) != null)
    .sort((x, y) => value(data.units[y]) - tol(y) - value(data.units[x]) + tol(x)).slice(0, 10);
  $('worst').innerHTML = worst.length ? worst.map(k => {
    const u = data.units[k];
    return `<li><span>${solved(k)}</span><span>${secs(value(u))} · ${u.wrong} Fehler</span></li>`;
  }).join('') : '<li><span class="muted">Noch keine Daten.</span></li>';

  const perDay = {};
  for (const s of S) perDay[dayKey(s[0])] = (perDay[dayKey(s[0])] || 0) + s[2];
  const days = Object.keys(data.days).sort().reverse();
  $('days').innerHTML = days.length ? `<table><thead><tr><th>Tag</th><th>Aufg.</th><th>richtig</th><th>Zeit</th><th>Übung</th></tr></thead><tbody>${
    days.slice(0, daysShown).map(k => {
      const d = data.days[k], m = median(d.t), [, mo, da] = k.split('-');
      return `<tr><td>${da}.${mo}.</td><td>${d.n}</td><td>${d.n ? Math.round(100 * d.r / d.n) : 0} %</td><td>${m == null ? '–' : secs(m)}</td><td>${mins(perDay[k] || 0)}</td></tr>`;
    }).join('')}</tbody></table><p class="muted" style="font-size:13px;margin-top:6px">Zeit = Median pro Aufgabe, Übung = aktive Übungszeit.</p>` : '<p class="muted">Noch keine Übungstage.</p>';
  $('moreDays').hidden = daysShown >= days.length;
}
function openStats() { sessShown = 5; daysShown = 7; renderStats(); show('stats'); $('stats').scrollTop = 0; }
function renderDetail() {
  if (!selKey) { $('detail').innerHTML = '<span class="muted">Tippe auf ein Feld für Details.</span>'; return; }
  const k = selKey, u = data.units[k], lv = level(k, u), v = value(u);
  const when = u?.last ? new Date(u.last).toLocaleString('de-DE', { dateStyle: 'medium', timeStyle: 'short' }) : 'nie';
  $('detail').innerHTML = `<h3>${solved(k)} <span class="pill lv-${lv}">${LV_SYM[lv]} ${lv}</span></h3>
    <dl>
      <dt>Wert</dt><dd>${v == null ? '–' : secs(v)}</dd>
      <dt>Versuche</dt><dd>${u?.n ?? 0}</dd>
      <dt>Fehler</dt><dd>${u?.wrong ?? 0}</dd>
      <dt>Pausen verworfen</dt><dd>${u?.paused ?? 0}</dd>
      <dt>Letzte Zeiten</dt><dd>${u?.times.length ? u.times.map(secs).join(' · ') : '–'}</dd>
      <dt>Zuletzt geübt</dt><dd>${esc(when)}</dd>
    </dl>`;
}
