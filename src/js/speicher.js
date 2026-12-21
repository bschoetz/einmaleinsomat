// ---------- Speicher ----------
let data, readFailed = false, saveFailed = false; // saveFailed: Der letzte Speicherversuch schlug fehl, Start und Rundenende warnen
// Umfang eines Stands: damit ersetzt nie ein kleinerer Stand eine größere Sicherung.
const stateSize = d => d.sessions.length + Object.values(d.units).reduce((s, u) => s + u.n, 0);
// Einmal pro Tag den Stand sichern; die vorige Sicherung bleibt als ".alt".
function backupDaily() {
  try {
    const raw = localStorage.getItem(STORE), cur = raw && parseStored(raw), today = dayKey(Date.now());
    if (!cur || localStorage.getItem(BACKUP + '.tag') === today) return;
    const old = localStorage.getItem(BACKUP), prev = old && parseStored(old);
    // Nach Import oder Löschen ist der kleinere Stand gewollt: ab dem nächsten Tag wird er gesichert.
    const ersetzt = localStorage.getItem(BACKUP + '.ersetzt');
    if (prev && stateSize(cur) < stateSize(prev) && !(ersetzt && ersetzt < today)) return;
    if (old) localStorage.setItem(BACKUP + '.alt', old);
    localStorage.setItem(BACKUP, raw);
    localStorage.setItem(BACKUP + '.tag', today);
    localStorage.removeItem(BACKUP + '.ersetzt');
  } catch {} // scheitert die Sicherung (Speicher voll), bleibt der Stand selbst unberührt
}
// Plätze für ersetzte Stände. Die ersten beiden Namen stammen von früher (größter und kleinerer Stand) und bleiben, damit alte Stände erreichbar sind.
const VORHER = ['.vorher', '.vorher.klein', '.vorher.3', '.vorher.4', '.vorher.5'].map(k => STORE + k);
const unlesbarAufheben = raw => localStorage.setItem(`${STORE}.unlesbar.${raw.length}`, raw); // Länge statt Zeit: wiederholtes Laden stapelt keine Kopien
// Import, Zurückholen und Löschen: hebt den bisherigen Stand auf und ersetzt ihn. Gelingt das Aufheben nicht, bleibt alles, wie es war (false).
function ersetze(neu) {
  try {
    // Aus dem Speicher statt aus data: Nach einem Lesefehler ist data leer, der echte Stand aber vielleicht wieder lesbar.
    const raw = localStorage.getItem(STORE), alt = raw && parseStored(raw);
    if (raw && !alt) unlesbarAufheben(raw);
    if (alt && stateSize(alt)) {
      const da = VORHER.map(k => localStorage.getItem(k));
      // Freier Platz, sonst weicht der kleinste (unlesbare zuerst): So geht der größte nie verloren, auch nicht nach mehreren falschen Tipps.
      const groesse = da.map(r => { const v = r && parseStored(r); return v ? stateSize(v) : r ? -1 : -2; });
      if (!da.includes(raw)) localStorage.setItem(VORHER[groesse.indexOf(Math.min(...groesse))], raw);
    }
    localStorage.setItem(BACKUP + '.ersetzt', dayKey(Date.now()));
  } catch { return false; }
  readFailed = false;
  data = neu;
  save();
  return true;
}
// Für „Vorigen Stand zurückholen“: alle aufgehobenen Stände, der zuletzt geübte zuerst.
function vorigeStaende() {
  const out = [];
  for (const k of VORHER) try {
    const v = parseStored(localStorage.getItem(k)), u = v && Object.values(v.units);
    if (v) out.push({ v, wann: Math.max(0, ...v.sessions.map(s => s[1]), ...u.map(x => x.last)), n: u.reduce((s, x) => s + x.n, 0) });
  } catch {}
  return out.sort((a, b) => b.wann - a.wann);
}
function load() {
  let raw = null, ok = null;
  // Lesefehler ist nicht "kein Spielstand": dann wird in diesem Seitenaufruf nie gespeichert,
  // sonst würde ein leerer Stand den echten überschreiben, sobald der Speicher wieder geht.
  try {
    raw = localStorage.getItem(STORE); ok = raw && parseStored(raw);
    // Stand fehlt oder ist unlesbar, Sicherung aber da: nicht leer weiterüben, sondern warnen.
    if (!ok && localStorage.getItem(BACKUP) != null) readFailed = true;
  } catch { readFailed = true; }
  // Unlesbaren Stand aufheben, statt ihn zu überschreiben; gelingt das nicht, wird nicht gespeichert.
  if (raw && !ok) try { unlesbarAufheben(raw); } catch { readFailed = true; }
  backupDaily();
  return ok || empty();
}
function save() {
  if (readFailed) return;
  for (const k of Object.keys(data.days).sort().reverse().slice(DAYS_KEPT)) delete data.days[k];
  if (data.sessions.length > SESS_KEPT) data.sessions.splice(0, data.sessions.length - SESS_KEPT);
  try { localStorage.setItem(STORE, JSON.stringify(data)); saveFailed = false; }
  catch { if (!saveFailed) toast('Speichern nicht möglich (privater Modus?)'); saveFailed = true; }
}
