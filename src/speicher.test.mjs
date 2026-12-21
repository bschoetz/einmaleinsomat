// Tests für speicher.js. Laufen nur im Build in Node, nie im Browser: ?test steht live neben dem
// echten Spielstand und darf den localStorage nicht anfassen. Hier gibt es nur das Ersatzobjekt.
import assert from 'node:assert/strict';

const STORE = 'einmaleinsomat', BACKUP = STORE + '.sicherung', TAG = BACKUP + '.tag', ALT = BACKUP + '.alt', ERSETZT = BACKUP + '.ersetzt', VORHER = STORE + '.vorher';

export function testSpeicher(code) {
  let n = 0;
  const gleich = (ist, soll, msg) => { n++; assert.deepEqual(ist, soll, msg); };
  // App mit eigenem Speicher laden; lesbar/schreibbar = false: getItem bzw. setItem werfen.
  const starte = (inhalt, { lesbar = true, schreibbar = true } = {}) => {
    const app = { inhalt: { ...inhalt }, lesbar, schreibbar };
    const localStorage = {
      getItem(k) { if (!app.lesbar) throw Error('Lesefehler'); return app.inhalt[k] ?? null; },
      removeItem(k) { delete app.inhalt[k]; },
      setItem(k, v) { if (!app.schreibbar) throw Error('voll'); app.inhalt[k] = String(v); },
    };
    const teile = new Function('localStorage', 'toast', `'use strict';${code}
      data = load(); return { data, save, ersetze, vorigeStaende, empty, dayKey, gesperrt: () => readFailed, speichernKlemmt: () => saveFailed, umfang: () => stateSize(data) };`)(localStorage, () => {});
    return Object.assign(app, teile);
  };
  const stand = (anzahl, rest) => JSON.stringify({ v: 1, settings: { mode: 'beides', rows: [2, 5], len: 20 },
    units: { 'm:2:5': { times: [2100, 15000], n: anzahl, wrong: 1, paused: 2, last: 1797700000000 } },
    days: { '2026-12-18': { n: 4, r: 3, t: [2100] } }, sessions: [[1797700000000, 1797700090000, 88000, 20, 18, 0]], ...rest });

  const leer = starte({});
  leer.save();
  gleich([leer.gesperrt(), STORE in leer.inhalt], [false, true], 'erster Start: nicht gesperrt, Speichern geht');

  const raw = stand(5), normal = starte({ [STORE]: raw });
  gleich([normal.gesperrt(), normal.inhalt[STORE], JSON.stringify(normal.data)], [false, raw, raw], 'Altstand bleibt beim Laden unverändert');
  const heute = normal.dayKey(Date.now());
  gleich([normal.inhalt[BACKUP], normal.inhalt[TAG]], [raw, heute], 'erstes Laden des Tages sichert den Stand');
  normal.save();
  gleich(normal.inhalt[STORE], raw, 'Speichern ohne Änderung schreibt denselben Stand');

  const lesefehler = starte({ [STORE]: raw }, { lesbar: false });
  lesefehler.save();
  gleich([lesefehler.gesperrt(), lesefehler.inhalt], [true, { [STORE]: raw }], 'Lesefehler sperrt jedes Schreiben');

  const fehlt = { [BACKUP]: raw, [TAG]: '2026-01-01' }, weg = starte(fehlt);
  weg.save();
  gleich([weg.gesperrt(), weg.inhalt], [true, fehlt], 'fehlender Stand trotz Sicherung sperrt das Speichern');

  const gross = { [STORE]: stand(5), [BACKUP]: stand(6), [TAG]: '2026-01-01' };
  gleich(starte(gross).inhalt, gross, 'kleinerer Stand ersetzt nie eine größere Sicherung');
  gleich(starte({ ...gross, [STORE]: stand(7) }).inhalt, { [STORE]: stand(7), [BACKUP]: stand(7), [TAG]: heute, [ALT]: stand(6) }, 'größerer Stand wird gesichert, die vorige Sicherung bleibt');
  const schon = { [STORE]: stand(7), [BACKUP]: stand(6), [TAG]: heute };
  gleich(starte(schon).inhalt, schon, 'nur eine Sicherung am Tag');

  const kaputt = starte({ [STORE]: '{kaputt' });
  kaputt.save();
  gleich([kaputt.gesperrt(), kaputt.inhalt[`${STORE}.unlesbar.7`]], [false, '{kaputt'], 'unlesbarer Stand wird aufgehoben');
  const fremd = { [STORE]: stand(5, { v: 2 }) };
  gleich(starte(fremd).inhalt[`${STORE}.unlesbar.${fremd[STORE].length}`], fremd[STORE], 'Stand mit fremder Version wird aufgehoben');
  gleich(starte({ [STORE]: '{kaputt' }, { schreibbar: false }).gesperrt(), true, 'lässt sich ein unlesbarer Stand nicht aufheben, ist gesperrt');
  const defekt = { [STORE]: '{kaputt', [BACKUP]: raw, [TAG]: heute }, gesperrt = starte(defekt);
  gesperrt.save();
  gleich([gesperrt.gesperrt(), gesperrt.inhalt], [true, { ...defekt, [`${STORE}.unlesbar.7`]: '{kaputt' }], 'unlesbarer Stand trotz Sicherung sperrt das Speichern');
  gesperrt.ersetze(JSON.parse(raw));
  gleich([gesperrt.gesperrt(), gesperrt.inhalt[STORE], VORHER in gesperrt.inhalt], [false, raw, false], 'Zurückholen hebt die Sperre auf und hebt den leeren Stand nicht auf');

  // Import, Zurückholen, Löschen
  const weggeworfen = starte({ [STORE]: raw });
  weggeworfen.ersetze(weggeworfen.empty());
  const leerRaw = weggeworfen.inhalt[STORE];
  gleich([weggeworfen.inhalt[VORHER], weggeworfen.inhalt[BACKUP], JSON.parse(leerRaw).sessions], [raw, raw, []], 'Löschen hebt den bisherigen Stand auf');
  weggeworfen.ersetze(weggeworfen.empty());
  gleich(weggeworfen.inhalt[VORHER], raw, 'zweimal Löschen behält den aufgehobenen Stand');
  gleich(starte(weggeworfen.inhalt).inhalt[BACKUP], raw, 'am Tag des Löschens bleibt die Sicherung');
  const spaeter = starte({ ...weggeworfen.inhalt, [STORE]: stand(1), [TAG]: '2026-01-01', [ERSETZT]: '2026-01-01' }).inhalt;
  gleich([spaeter[BACKUP], spaeter[ALT], ERSETZT in spaeter], [stand(1), raw, false], 'ab dem Tag danach wird auch der kleinere Stand gesichert');
  gleich(starte({ ...spaeter, [STORE]: leerRaw, [TAG]: '2026-01-01' }).inhalt[BACKUP], stand(1), 'danach gilt der Größenschutz wieder');
  // Der Stand von vor dem Löschen übersteht Tage mit kleinem Stand und den falschen Knopf.
  const falsch = starte({ [STORE]: stand(3), [BACKUP]: stand(2), [TAG]: heute, [VORHER]: raw });
  falsch.ersetze(JSON.parse(stand(2)));
  gleich([falsch.inhalt[STORE], falsch.inhalt[VORHER]], [stand(2), raw], 'kleinerer Stand verdrängt den aufgehobenen nicht');
  falsch.ersetze(JSON.parse(stand(9))); falsch.ersetze(falsch.empty());
  gleich(falsch.vorigeStaende().map(s => s.n).sort(), [2, 3, 5, 9], 'jeder ersetzte Stand wird aufgehoben');
  const neuanfang = starte({ [STORE]: stand(3), [BACKUP]: stand(3), [TAG]: heute, [VORHER]: stand(9) });
  neuanfang.ersetze(neuanfang.empty());
  gleich([neuanfang.inhalt[VORHER], neuanfang.inhalt[VORHER + '.klein']], [stand(9), stand(3)], 'kleinerer Stand kommt nach .vorher.klein statt verloren zu gehen');
  // Echter Stand (300) gelöscht, etwas geübt (25), dann den falschen (900) zurückgeholt: Die 300 müssen bleiben.
  const irrtum = starte({ [STORE]: stand(25), [VORHER]: stand(900), [VORHER + '.klein']: stand(300) });
  irrtum.ersetze(JSON.parse(stand(900)));
  gleich(irrtum.vorigeStaende().map(s => s.n).sort((a, b) => a - b), [25, 300, 900], 'falschen Stand zurückgeholt: keiner geht verloren');
  irrtum.ersetze(JSON.parse(stand(300)));
  gleich(irrtum.vorigeStaende().length, 3, 'derselbe Stand wird nicht doppelt aufgehoben');
  for (const k of [40, 50, 60, 70]) irrtum.ersetze(JSON.parse(stand(k)));
  gleich(irrtum.vorigeStaende().map(s => s.n).sort((a, b) => a - b), [40, 50, 60, 300, 900], 'fünf Plätze: der kleinste weicht, die größten bleiben');
  const geuebt = (n, wann) => JSON.stringify({ ...JSON.parse(stand(n)), sessions: [[wann - 9e4, wann, 88000, 20, 18, 0]] });
  const zwei = starte({ [STORE]: raw, [VORHER]: geuebt(9, 1797700000000), [VORHER + '.klein']: geuebt(3, 1797800000000) });
  gleich(zwei.vorigeStaende().map(s => [s.n, s.wann]), [[3, 1797800000000], [9, 1797700000000]], 'Vorigen Stand zurückholen: beide angeboten, der zuletzt geübte zuerst');
  gleich(starte({ [STORE]: raw }).vorigeStaende(), [], 'ohne aufgehobenen Stand nichts anzubieten');
  const kurz = starte({ [STORE]: raw, [BACKUP]: stand(2), [TAG]: heute }, { lesbar: false });
  gleich([kurz.ersetze(JSON.parse(stand(2))), kurz.inhalt[STORE], kurz.gesperrt()], [false, raw, true], 'solange Lesen scheitert, wird nichts ersetzt');
  kurz.lesbar = true;
  gleich([kurz.ersetze(JSON.parse(stand(2))), kurz.inhalt[STORE], kurz.inhalt[VORHER]], [true, stand(2), raw], 'nach kurzem Lesefehler wird der echte Stand aufgehoben');
  const voll = starte({ [STORE]: raw, [BACKUP]: raw, [TAG]: heute });
  voll.schreibbar = false;
  gleich([voll.ersetze(voll.empty()), voll.umfang(), voll.inhalt[STORE]], [false, 6, raw], 'gelingt das Aufheben nicht, bleibt der Stand');
  const klemmt = starte({ [STORE]: raw });
  klemmt.schreibbar = false; klemmt.save();
  const waehrend = klemmt.speichernKlemmt();
  klemmt.schreibbar = true; klemmt.save();
  gleich([waehrend, klemmt.speichernKlemmt()], [true, false], 'gescheitertes Speichern wird gemerkt, bis es wieder klappt');
  return n;
}
