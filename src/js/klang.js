// Töne bei richtig und falsch: Marimba, im Browser erzeugt (Vorlage: entwurf/sounds/, Paar 3).
// Reine Zierde wie das Schnabeltier: Ein Fehler hier darf die Runde nie anhalten.
let klangCtx = null;
// Nur aus einem Klick heraus aufrufen (Los!, Nochmal, Schalter): Vorher lässt der Browser keinen Ton zu.
function klangWecken() {
  try {
    if (data.settings.stumm) return;
    klangCtx ??= new AudioContext();
    if (klangCtx.state !== 'running') klangCtx.resume();
  } catch (e) { console.error(e); }
}
function marimba(t, f, laut) { // Grundton plus kurzer, heller Anschlag bei der vierfachen Frequenz
  for (const [mal, dauer, l] of [[1, 0.28, laut], [4, 0.05, laut * 0.3]]) {
    const osc = klangCtx.createOscillator(), g = klangCtx.createGain();
    osc.frequency.value = f * mal;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(l, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.005 + dauer);
    osc.connect(g).connect(klangCtx.destination);
    osc.start(t); osc.stop(t + dauer + 0.06);
  }
}
function spieleKlang(richtig) {
  try {
    if (data.settings.stumm || !klangCtx) return;
    if (klangCtx.state !== 'running') klangCtx.resume(); // nach dem Hintergrund oft angehalten
    const t = klangCtx.currentTime + 0.01;
    if (richtig) [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => marimba(t + i * 0.06, f, 0.19)); // C E G C nach oben
    else [329.63, 261.63].forEach((f, i) => marimba(t + i * 0.14, f, 0.225)); // E, C nach unten
  } catch (e) { console.error(e); }
}
function zeigeTonKnopf() {
  $('ton').setAttribute('aria-pressed', !data.settings.stumm);
  $('ton').querySelector('use').setAttribute('href', data.settings.stumm ? '#i-stumm' : '#i-ton');
}
