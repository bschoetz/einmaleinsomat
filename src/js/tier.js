// Schnabeltier im Übungsbildschirm: zeigeTier('freude' | 'traurig' | 'mut' | 'ruhe').
// 'traurig' hält, bis etwas anderes gezeigt wird; 'freude' und 'mut' kehren von selbst in die Ruhe zurück.
const TIER_MS = { f1: 1000, f2: 1000, f3: 1000, mut: 1500, heim: 250 };
let tierTimer = 0, tierVariante = 0;
function zeigeTier(was) {
  try {
    if (was === 'freude') {
      tierVariante = (tierVariante + 1 + Math.floor(Math.random() * 2)) % 3; // nie zweimal dieselbe
      setzeTier(`f${tierVariante + 1}`);
    } else setzeTier(was === 'ruhe' ? 'heim' : was);
  } catch (e) { console.error(e); } // reine Zierde: ein Fehler hier darf die Runde nicht anhalten
}
function setzeTier(name) { // '' = Ruhe
  const svg = $('tier'), teile = [...svg.querySelectorAll('.st-p')];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  clearTimeout(tierTimer);
  // Aktuelle Pose festhalten: Die Keyframes haben kein 0 % und starten deshalb genau hier, ohne Sprung.
  const pose = name && !still ? teile.map(t => { const s = getComputedStyle(t); return [s.transform, s.opacity]; }) : [];
  teile.forEach((t, i) => { [t.style.transform, t.style.opacity] = pose[i] || ['', '']; });
  svg.setAttribute('class', 'st');
  svg.getBoundingClientRect(); // Neustart erzwingen, auch bei gleichem Zustand
  svg.setAttribute('class', `st ${name ? `st-akt st-${name}${name[0] === 'f' ? ' st-froh' : ''}` : 'st-ruhe'}`);
  if (TIER_MS[name]) tierTimer = setTimeout(setzeTier, TIER_MS[name] + 30, '');
}
