[← Zur Startseite](../README.md)

# Entwicklung

## Dateien

Alle Pfade ab dem Hauptordner des Repos.

- `index.html` – die fertige App in einer Datei, inklusive Icons, Favicon und
  Selbsttest. **Generiert**, nie von Hand ändern.
- `vorschau.png` – Bild der Link-Vorschau (1200×630); die App selbst lädt es nie.
- `build.mjs` – setzt `index.html` aus `src/` zusammen, mit Selbsttest und
  Probestart (braucht Node und `chromium`, keine Pakete).
- `bilder/` – Bildschirmfotos für die README, mit erfundenen Übungsdaten.
  360×640 in doppelter Auflösung, bei sichtbaren Änderungen erneuern.
- `src/index.html` – Gerüst: Kopf, Icons, die Bildschirme. Zeilen
  `@include <Datei>` werden durch den Dateiinhalt ersetzt.
- `src/hilfe.html` – der Bildschirm „Hilfe“.
- `src/style.css` – alle Stile außer denen des Schnabeltiers.
- `src/tier.svg`, `src/tier.css` – das Schnabeltier und seine Animationen; `src/ufer.svg` – der Hintergrund.
- `src/vorschau.html` – Quelle von `vorschau.png`, neu rendern mit `node build.mjs vorschau`.
  Figur und Ufer kommen per `@include` aus `src/`; nach Änderungen daran das Bild neu rendern.
- `src/js/` – das Skript, in dieser Reihenfolge eingebunden:
  - `logik.js` – reine Logik inkl. `validate()`
  - `speicher.js` – Laden, Speichern, Sicherung, Ersetzen
  - `oberflaeche.js` – Hilfsfunktionen, Bildschirmwechsel, Startbildschirm
  - `tier.js` – Steuerung des Schnabeltiers
  - `klang.js` – Töne bei richtig und falsch (Marimba, Web Audio)
  - `runde.js` – Übungsrunde
  - `bild.js` – Einmaleins-Bild und Rundenende
  - `auswertung.js` – Auswertung
  - `init.js` – Start und alle Listener (auch Export, Import, Zurückholen, Löschen)
  - `test.js` – Selbsttest (`?test`)
- `src/speicher.test.mjs` – Tests für `speicher.js`, nur im Build, nicht in der fertigen Datei.
- `CLAUDE.md` – Arbeitsnotizen: Prioritäten des Nutzers, Arbeitsweise, Aufbau
  des Codes, Vorgeschichte.
- `docs/` – diese Doku.

## Bauen und testen

```sh
node build.mjs   # erwartet „N Tests ok, M Speichertests ok, App startet, Zurück-Geste ok, Build N vom …“
```

Der Build schreibt erst `index.neu.html`, prüft `speicher.js` in Node gegen ein
Ersatzobjekt statt `localStorage`, führt den Selbsttest aus und
startet die App einmal normal und prüft die Zurück-Geste aus Hilfe und Runde. Nur wenn alles klappt, ersetzt er die `index.html`.
Bei einem Fehler endet er mit Exit-Code 1, `index.html` bleibt unverändert und
`index.neu.html` zum Nachsehen liegen.

Build-Nummer (Kopfzeile der Hilfe, Platzhalter `@BUILD@` in `src/hilfe.html`): Der Build liest
die letzte Nummer aus der bisherigen `index.html` und zählt 1 dazu, mit deutscher Uhrzeit.
Ändert sich sonst nichts, bleiben Nummer und Zeit stehen. Fehlt die `index.html`, beginnt sie
wieder bei 23, also nie löschen. Zu welchem Commit eine Nummer gehört:
`git log --oneline -S'Build 23<br>' -- index.html` (der älteste Treffer).

- Selbsttest der Logik: `index.html?test` öffnen, erwartet „N Tests ok“.
  Headless: `chromium --headless --dump-dom "file://$PWD/index.html?test"`.

## Hochladen

- Nach jeder Änderung `upload/index.html`. Einmalig auch `upload/vorschau.png` in
  denselben Ordner, erneut nur, wenn sich das Bild geändert hat.
- Der Build legt `upload/` an, wenn es `adresse.txt` gibt: eine Zeile mit der
  Web-Adresse des Ordners, mit `/` am Ende. Messenger brauchen fürs Vorschaubild
  eine absolute Adresse; beides steht in `.gitignore`, damit sie nicht ins Repo
  kommt. Sonst ist `upload/index.html` gleich der `index.html`.
- Messenger und soziale Medien speichern Vorschauen eine Weile zwischen; nach
  einer Änderung kann dort noch die alte erscheinen.

## Stolperfallen

- Die Dateien in `src/js/` sind keine Module, sondern werden aneinandergehängt
  und teilen sich einen Gültigkeitsbereich. Namen müssen also über alle Dateien
  eindeutig sein; eine neue Datei braucht eine `@include`-Zeile in `src/index.html`.
- Daten hängen an Browser und Adresse. Anderer Browser, andere URL oder
  `file://` statt Web-Adresse = leerer Stand; per Export/Import übertragen.
  Safari kann Daten nach 7 Tagen ohne Besuch löschen.
- Lokal geöffnete Datei in Chrome/Chromium, gemessen am 19.12.2026 unter Last: Nach dem Neuladen war der
  `localStorage` bei etwa 3 % ganz leer (42 von 1426) und beim nächsten Laden fast immer wieder da. Da auch die
  Sicherung fehlt, greift die Lesefehler-Sperre nicht; wer dann weiterübt, überschreibt den Stand. Über http
  (über 3200-mal Chromium) und in Firefox (über 1800-mal) kam es nie vor. Also über einen Webserver nutzen.
- Firefox für Android, 19.12.2026: Nach einem Upload war mehrfach die
  Auswertung leer oder die App reagierte nicht, `?test` lief, ein
  Firefox-Neustart brachte alles zurück. Nie reproduziert; Verdacht: der
  Browser-Speicher klemmte. Daher die Lesefehler-Sperre und kein
  `navigator.storage.persist()` mehr (möglicher Auslöser, nicht bewiesen).
- Der Server schickt kein `Cache-Control`. Nach einem Upload kann das Handy
  kurz eine alte Version zeigen; eine alte Version vor dem Teiler-Modus würde
  beim Speichern Teiler-Daten verwerfen.
- Kein `Array.prototype.at()` verwenden (fehlt in älteren Handy-Browsern).
- `hidden` wirkt nicht auf Elemente mit eigenem `display` (darum
  `#pad[hidden], #tpad[hidden] { display: none }`) und nicht auf `<svg>` (die
  Icon-Sammlung hat Größe 0 und `position: absolute`).
- Das Einmaleins-Bild misst seinen Platz mit Container-Abfragen (`cqw`/`cqh`, Firefox ab 110, Chrome ab 105);
  ältere Browser zeigen es kleiner. `#bildInfo` hält immer zwei Zeilen frei, sonst ändert das Bild
  beim Antippen seine Größe.
- Nur „langsam“ belegt Fokus-Plätze. Würde „mittel“ mitzählen, wäre der Fokus bei drei dauerhaft mittleren
  Aufgaben für immer belegt. Neue Aufgaben haben seit 21.12.2026 einen eigenen Topf.
- Die Schwellen (3 s, 5 s, 35/25/20/20, Zuschläge) sind Praxis-Faustregeln, keine
  Studienwerte.
- Der Tagesverlauf behält 60 Tage, die Sitzungsliste 10000 Einträge.
- Bei 320 px Breite sind die Teiler-Tasten nur etwa 53 px breit, und der
  Startbildschirm scrollt leicht („Auswertung“ liegt unter dem Rand).
  Querformat ist nicht gestaltet: Bei 640×360 verdeckt die Sprechblase die Tasten 1 bis 3.
- `?test` deckt nur die reine Logik ab und darf den `localStorage` nie anfassen: Es läuft
  live neben dem echten Spielstand. Speichertests gehören darum in `src/speicher.test.mjs`.
  Das Ersetzen des Stands (`ersetze()`) ist dort geprüft. Die Knöpfe dazu und das Zusammenspiel der Tabs haben keinen Test im Repo.
- Auf echten Geräten nie getestet, nur headless (Chromium mit Touch-Emulation,
  Desktop-Firefox).
