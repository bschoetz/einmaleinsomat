// Tests für speicher.js. Laufen nur im Build in Node, nie im Browser: ?test steht live neben dem
// echten Spielstand und darf den localStorage nicht anfassen. Hier gibt es nur das Ersatzobjekt.
import assert from 'node:assert/strict';

const STORE = 'einmaleinsomat', BACKUP = STORE + '.sicherung', TAG = BACKUP + '.tag', ALT = BACKUP + '.alt';

export function testSpeicher(code) {
  let n = 0;
  const gleich = (ist, soll, msg) => { n++; assert.deepEqual(ist, soll, msg); };
  // App mit eigenem Speicher laden; lesbar/schreibbar = false: getItem bzw. setItem werfen.
  const starte = (inhalt, { lesbar = true, schreibbar = true } = {}) => {
    const app = { inhalt: { ...inhalt } };
    const localStorage = {
      getItem(k) { if (!lesbar) throw Error('Lesefehler'); return app.inhalt[k] ?? null; },
      setItem(k, v) { if (!schreibbar) throw Error('voll'); app.inhalt[k] = String(v); },
    };
    const teile = new Function('localStorage', 'toast', `'use strict';${code}
      data = load(); return { data, save, keepBefore, dayKey, gesperrt: () => readFailed };`)(localStorage, () => {});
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
  lesefehler.save(); lesefehler.keepBefore();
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
  return n;
}
