// Einmaleins-Bild: am Rundenende mit Runde, vom Start aus ohne (bildRunde = null).
const WORT = { neu: 'noch nicht dran', langsam: 'angefangen', mittel: 'fast flott', schnell: 'flott' };
let bildKind = 'm', bildRunde = null;
function showBild(runde) {
  bildRunde = runde;
  const inRunde = kind => runde ? Object.keys(runde.before).filter(k => k[0] === kind).length : 0;
  const arten = ['m', 'd', 't'];
  bildKind = runde ? arten.reduce((x, y) => inRunde(y) > inRunde(x) ? y : x)
    : { div: 'd', teiler: 't' }[data.settings.mode] || 'm';
  for (const b of $('bildArt').children) {
    const kind = b.dataset.art;
    b.hidden = !(kind === bildKind || inRunde(kind) || felder(kind).some(k => value(data.units[k]) != null));
  }
  $('bildArt').hidden = [...$('bildArt').children].filter(b => !b.hidden).length < 2;
  $('score').textContent = runde ? `${runde.right} von ${runde.len} richtig` : 'Mein Einmaleins';
  const [satz, zusatz] = runde ? fazit(runde.bilanz, runde.len, data.units) : ['', 'leer: noch nicht dran · halb: fast flott · ✓ flott'];
  $('endMsg').textContent = satz;
  $('endMore').textContent = zusatz;
  $('endWarn').hidden = !saveFailed;
  $('again').hidden = !runde;
  renderBild();
  show('end');
  $('end').scrollTop = 0;
}
function renderBild() {
  const b = bildRunde && bildRunde.bilanz;
  for (const x of $('bildArt').children) x.setAttribute('aria-pressed', x.dataset.art === bildKind);
  $('bild').innerHTML = felder(bildKind).map(k => {
    const lv = level(k, data.units[k]), heute = !!bildRunde && k in bildRunde.before;
    const up = heute && (b.flott.includes(k) || b.hoch.includes(k));
    return `<button class="s${RANG[lv]}${heute ? ' heute' : ''}${up ? ' up' : ''}" data-key="${k}" aria-label="${label(k)}: ${WORT[lv]}${heute ? ', gerade geübt' : ''}">${lv === 'schnell' ? '✓' : ''}</button>`;
  }).join('');
  $('bildInfo').textContent = 'Tipp auf ein Feld.';

  const i = 'mdt'.indexOf(bildKind), n = flottAlle(data.units)[i], alle = felder(bildKind).length;
  const woche = new Date();
  woche.setDate(woche.getDate() - 7);
  const alt = damals(data.days, dayKey(Date.now()), dayKey(woche));
  let text = !n ? 'Dein Bild fängt gerade an.' : n === alle ? `Alle ${n} Felder sind flott!` : n === 1 ? '1 Feld ist flott.' : `${n} Felder sind flott.`;
  if (alt && alt.f[i] && alt.f[i] < n) {
    const [, mo, da] = alt.tag.split('-');
    text += ` Am ${da}.${mo}. ${alt.f[i] === 1 ? 'war' : 'waren'} es ${alt.f[i]}.`;
  }
  $('bildSum').textContent = text;
}
function tippBild(b) {
  // Nur Klassen umsetzen statt neu zeichnen: sonst liefe die Animation erneut und der Tastaturfokus ginge verloren.
  for (const x of $('bild').children) x.classList.toggle('sel', x === b);
  const k = b.dataset.key, rec = data.units[k], v = bildRunde && bildRunde.before[k];
  let text = `${solved(k)} · ${WORT[level(k, rec)]}`;
  // Nur Verbesserungen: langsamere Zeiten sind oft bloß der Fehlerzuschlag von 15 s.
  if (v && v.v != null && value(rec) < v.v) text += ` · vorher ${secs(v.v)}, jetzt ${secs(value(rec))}`;
  $('bildInfo').textContent = text;
}
