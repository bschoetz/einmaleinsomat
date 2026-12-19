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
    if (prev && stateSize(cur) < stateSize(prev)) return;
    if (old) localStorage.setItem(BACKUP + '.alt', old);
    localStorage.setItem(BACKUP, raw);
    localStorage.setItem(BACKUP + '.tag', today);
  } catch {} // scheitert die Sicherung (Speicher voll), bleibt der Stand selbst unberührt
}
// Vor Import, Zurückholen und Löschen: den ersetzten Stand eine Stufe lang aufheben.
function keepBefore() {
  if (!readFailed) try { localStorage.setItem(STORE + '.vorher', JSON.stringify(data)); } catch {}
}
function load() {
  let raw = null, ok = null;
  // Lesefehler ist nicht "kein Spielstand": dann wird in diesem Seitenaufruf nie gespeichert,
  // sonst würde ein leerer Stand den echten überschreiben, sobald der Speicher wieder geht.
  try {
    raw = localStorage.getItem(STORE); ok = raw && parseStored(raw);
    // Stand fehlt, Sicherung aber da: Der Speicher klemmt eher, als dass er leer ist.
    if (raw == null && localStorage.getItem(BACKUP) != null) readFailed = true;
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
