// ---------- Speicher ----------
let data, warned = false, readFailed = false;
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
// Import, Zurückholen und Löschen: ersetzt den Stand bewusst und hebt den bisherigen eine Stufe lang auf.
// Ein leerer Stand verdrängt den aufgehobenen nicht, sonst wäre er nach zweimal Löschen weg.
function ersetze(neu) {
  try {
    if (!readFailed && stateSize(data)) localStorage.setItem(STORE + '.vorher', JSON.stringify(data));
    localStorage.setItem(BACKUP + '.ersetzt', dayKey(Date.now()));
  } catch {}
  readFailed = false;
  data = neu;
  save();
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
  // Länge im Namen statt Zeit: wiederholtes Laden stapelt keine Kopien.
  if (raw && !ok) try { localStorage.setItem(`${STORE}.unlesbar.${raw.length}`, raw); } catch { readFailed = true; }
  backupDaily();
  return ok || empty();
}
function save() {
  if (readFailed) return;
  for (const k of Object.keys(data.days).sort().reverse().slice(DAYS_KEPT)) delete data.days[k];
  if (data.sessions.length > SESS_KEPT) data.sessions.splice(0, data.sessions.length - SESS_KEPT);
  try { localStorage.setItem(STORE, JSON.stringify(data)); }
  catch { if (!warned) { warned = true; toast('Speichern nicht möglich (privater Modus?)'); } }
}
