// ---------- Oberfläche ----------
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const secs = ms => (ms / 1000).toFixed(1).replace('.', ',') + ' s';
const mins = ms => `${Math.round(ms / 60000)} min`;
const mmss = ms => { const s = Math.round(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const hhmm = ms => new Date(ms).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
const ddmm = ms => new Date(ms).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' });
function show(id) {
  for (const s of document.querySelectorAll('.screen')) s.hidden = s.id !== id;
  if (id === 'start') { // der zweite Tipp eines Doppeltipps auf ✕, ← oder Fertig träfe sonst hier einen Knopf
    $(id).style.pointerEvents = 'none';
    setTimeout(() => { $(id).style.pointerEvents = ''; }, 400);
  }
  // Genau ein Verlaufseintrag, solange nicht der Start zu sehen ist: Die Zurück-Geste führt dann dorthin statt aus der App.
  if (id !== 'start' && history.state !== 'offen') history.pushState('offen', '');
  else if (id === 'start' && history.state === 'offen') history.back();
}
function toast(msg) {
  const t = $('toast'); t.textContent = msg; t.hidden = false;
  setTimeout(() => { t.hidden = true; }, 4000);
}

function renderStart() {
  $('warn').hidden = !readFailed;
  $('saveWarn').hidden = !saveFailed;
  $('go').disabled = $('export').disabled = $('wipe').disabled = readFailed; // der Export wäre leer und sähe aus wie eine Sicherung
  $('toBild').innerHTML = startText(data.units).replace(/^\d+ Aufgaben?/, '<b>$&</b>');
  for (const b of $('mode').children) b.setAttribute('aria-pressed', b.dataset.mode === data.settings.mode);
  for (const b of $('len').children) b.setAttribute('aria-pressed', +b.dataset.len === data.settings.len);
  zeigeTonKnopf();
  for (const b of $('rows').children) b.setAttribute('aria-pressed', data.settings.rows.includes(+b.dataset.row));
}
