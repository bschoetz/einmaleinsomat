# Einmal-Eins-O-Mat

![Ein Schnabeltier am Ufer zwinkert und hält den Daumen hoch, darüber steht „Einmal-Eins-O-Mat“.](vorschau.png)

Single-Page-Web-App (ausgeliefert als eine Datei, Vanilla JS, keine Abhängigkeiten), mit der ein
Kind am Handy das kleine Einmaleins übt: Mal, Geteilt und Teiler. Die App misst
unsichtbar die Antwortzeit pro Aufgabe, speichert sie im Browser und übt gezielt
die langsamen Aufgaben, mit eingestreuten gut laufenden. Eine Auswertung zeigt
Eltern und Kind, wo es hapert und wie viel geübt wurde.

<p>
  <img src="bilder/start.png" width="19%" alt="Startbildschirm mit Schnabeltier, Auswahl von Modus, Reihen und Anzahl">
  <img src="bilder/richtig.png" width="19%" alt="Richtige Antwort: Das Schnabeltier freut sich">
  <img src="bilder/falsch.png" width="19%" alt="Falsche Antwort: Das Schnabeltier zeigt die Lösung in der Sprechblase">
  <img src="bilder/bild.png" width="19%" alt="Rundenende mit dem Einmaleins-Bild">
  <img src="bilder/auswertung.png" width="19%" alt="Auswertung mit Übungszeiten">
</p>

## Bedienung

- `index.html` im Browser öffnen (lokal oder vom Webserver). Auf dem Handy am
  besten „Zum Home-Bildschirm hinzufügen“.
- Start: Modus (Mal / Geteilt / Beides / Teiler), Reihen und Rundenlänge
  (10, 20, 30 oder 40 Aufgaben, Standard 20) wählen, dann „Los!“.
  Der Modus steht nach jedem Laden wieder auf „Beides“ (Absicht).
- Rechenmodi: Eingabe über den eigenen Ziffernblock, ohne OK-Taste. Gewertet
  wird, sobald die Ziffernzahl der Lösung erreicht ist. Bei einem Fehler wird
  die Lösung gezeigt und muss einmal abgetippt werden.
- Das Schnabeltier am Ufer freut sich über Antworten, die auf Anhieb stimmen
  (drei Varianten). Nach einem Fehler bleibt es traurig, bis die richtige Lösung
  eingegeben ist, dann zwinkert es mit Daumen hoch. Hinweise und die Lösung stehen
  in seiner Sprechblase. Bei „weniger Bewegung“ im System wechselt nur das Gesicht.
- Teiler: Zu einer Zahl alle Teiler von 1 bis 10 ankreuzen und „Fertig“ tippen;
  die 1 ist vorausgewählt. Bei einem Fehler sind die richtigen grün umrandet,
  falsch angekreuzte rot; das Kind stellt die richtige Auswahl ein.
- Nach jeder gelösten Aufgabe ist der Bildschirm 0,5 s grün; Eingaben in dieser Zeit
  werden ignoriert, damit nichts in die nächste Aufgabe rutscht.
- Punkte oben: auf Anhieb richtige werden grün und höher, andere bleiben kleine gelbe Punkte.
- Doppeltipps: In den ersten 0,3 s einer Runde zählt keine Eingabe, und 0,4 s nach ✕
  öffnet der Kopf des Starts das Bild nicht.
- Rundenende: wie viele richtig, ein Satz zum Fortschritt und das Einmaleins-Bild.
- Einmaleins-Bild (fürs Kind; am Rundenende oder am Start per Tipp auf die
  Sprechblase des Schnabeltiers bzw. den ganzen Kopf):
  - Eine Kachel je Aufgabe, die sich mit der Stufe füllt: leer, 30 %, 60 %, voll
    mit ✓ („noch nicht dran“, „angefangen“, „fast flott“, „flott“).
  - Gerade geübte Kacheln haben einen Ring, gestiegene einen orangen und hüpfen
    kurz. Eine neue, nur falsch beantwortete Aufgabe gilt nicht als gestiegen.
    Ein Tipp zeigt die Aufgabe und, falls sie schneller wurde,
    „vorher …, jetzt …“.
  - Umschalter ×, ÷, ∣, sobald mehr als eine Art geübt wurde.
  - Darunter die Zahl flotter Felder und ein früherer Stand zum Vergleich.
- „Auswertung“:
  - Übungszeiten: „Heute“ und „Letzte 7 Tage“, darunter die Sitzungen mit
    Start, Ende, Dauer, Aufgaben, richtig.
  - Raster je Rechenart (Mal, Geteilt: 10×10; Teiler: 62 Zahlen), eingefärbt
    nach Stufe; Tipp auf ein Feld zeigt Details.
  - „Hier hapert's“: die 10 langsamsten Aufgaben, sortiert nach Zeit minus Zuschlag.
  - Tagesverlauf: Aufgaben, Anteil richtig, mittlere Zeit, Übungsdauer.
  - Daten: Exportieren, Importieren, Sicherung zurückholen, Alles löschen.
- „Hilfe“ (am Start neben „Auswertung“): oben fürs Kind, ohne Sekunden; darunter
  aufklappbar für Eltern mit den Regeln der Wertung. Wer Grenzen oder Regeln in
  `logik.js` ändert, muss die Texte in `src/hilfe.html` mitziehen.
- Am Desktop gehen auch die Zifferntasten (Teiler: 0 steht für 10,
  Enter = Fertig; hat ein Knopf den Fokus, löst Enter diesen aus).
- Selbsttest der Logik: `index.html?test` öffnen, erwartet „N Tests ok“.
  Headless: `chromium --headless --dump-dom "file://$PWD/index.html?test"`.

## Logik in Kürze

- Lerneinheiten: 55 Mal-Einheiten `m:a:b` (Tauschaufgaben zählen als eine),
  100 Geteilt-Einheiten `d:p:t` mit eigenen Zeiten, 62 Teiler-Einheiten `t:N`
  (jede Zahl des Einmaleins außer der 1, dazu alle Primzahlen bis 100).
- Reihen-Auswahl: Eine Einheit gehört dazu, wenn einer ihrer Faktoren (bei
  Geteilt Teiler oder Ergebnis) eine gewählte Reihe ist.
- Wert einer Einheit = Median der letzten 5 gültigen Zeiten; ein Fehler geht
  als 15 s ein. Stufen: neu, langsam (> 5 s), mittel (3–5 s), schnell (< 3 s).
  Tippzuschlag auf beide Grenzen: +0,5 s bei zweistelliger Lösung, bei Teilern
  +1 s pro anzukreuzendem Teiler; Primzahlen über 10 pauschal +5 s, weil dort
  alle Zahlen durchzuprüfen sind (Schätzwert).
- „Schnell“ (flott) gibt es erst ab 2 gewerteten Zeiten, vorher höchstens „mittel“ (`level`).
  Die Auswahl richtet sich dagegen nur nach der Zeit (`tempo`), damit einmal schnell
  gelöste Aufgaben in der nächsten Runde nicht gehäuft wiederkommen.
- Auswahl: ca. 50 % Fokus (die 3 langsamsten, aufgefüllt mit neuen Aufgaben in
  Reihenfolge 2, 5, 10, 1, 3, 4, 6, 7, 8, 9), 30 % übrige langsame und mittlere, 20 % schnelle
  (lange nicht geübte bevorzugt). Gezogen wird nie eine der letzten 2 Aufgaben;
  nur die Wiedervorlage oder ein zu kleiner Vorrat kann eine davon bringen.
- Fehler: Wiedervorlage nach 2 Zwischenaufgaben (ungewertet) und nach 6 (gewertet).
- Teiler, Primzahlen von 11 bis 97: immer dabei, egal welche Reihen gewählt sind.
  Hier passt nur die vorausgewählte 1, also gleich „Fertig“. Nach einem Fehler
  erklärt der Hinweis, dass es eine Primzahl ist. In 10 Aufgaben
  hintereinander kommt höchstens eine (je Runde gezählt), sonst wird es
  frustrierend. Darum kommt sie nach Fehler oder Pause auch erst 10 Aufgaben
  später wieder statt nach 2 und 6. Ist der Platz frei, wird mit 15 % Chance eine gezogen.
- Ausreißer/Pausen: App im Hintergrund, oder Zeit > 10 s und > 3× üblicher Wert,
  oder > 20 s plus Zuschlag (wie bei den Stufen) bei neuer Aufgabe. Die Zeit wird
  verworfen, die Aufgabe kommt nach 3 Zwischenaufgaben wieder (Primzahlen siehe oben).
- „Beides“ = Mal und Geteilt; eine Geteilt-Aufgabe kommt erst, wenn die
  zugehörige Mal-Aufgabe mittel oder schnell ist. Teiler ist ein eigener Modus.
- Einmaleins-Bild: abgeleitet aus den Stufen. `days[tag].f` merkt sich je Übungstag
  die flotten Kacheln `[Mal, Geteilt, Teiler]`. Verglichen wird mit dem letzten
  Tag, der mindestens eine Woche her ist, sonst mit dem ältesten. Der Vergleich
  steht nur da, wenn es damals weniger waren (aber nicht 0). Gezählt werden Kacheln: 7 · 8 füllt zwei.
- Fällt eine Aufgabe zurück, sinken Bild und Zahl ehrlich mit, dazu steht
  „braucht noch mal Übung“. Bewusst keine Punkte, Serien oder Abzeichen.
- Sitzung = eine Runde, auch abgebrochen; Dauer = aktive Zeit (Hintergrundzeit
  abgezogen). Nach jeder Aufgabe fortgeschrieben. Bis zu 10000 Sitzungen.
- Übungszeiten-Liste: Runden mit weniger als 15 min Abstand werden zu einer
  Zeile zusammengefasst (nur Anzeige); die Dauer bleibt die Summe der aktiven
  Zeiten.
- Teiler-Zeiten zählen nicht in die „Zeit“-Spalte des Tagesverlaufs (mehrere
  Tipper pro Aufgabe würden den Median verzerren).

## Spielstand und Schutz

Oberste Regel: Der Spielstand darf nie kaputtgehen. Alles liegt im
`localStorage` des Browsers unter diesen Schlüsseln:

| Schlüssel | Inhalt |
|---|---|
| `einmaleinsomat` | der Spielstand (JSON, Format siehe `validate()`) |
| `einmaleinsomat.sicherung` | tägliche Sicherung, Datum in `.sicherung.tag` |
| `einmaleinsomat.sicherung.alt` | die Sicherung davor |
| `einmaleinsomat.vorher` | Stand vor dem letzten Import, Zurückholen oder Löschen |
| `einmaleinsomat.unlesbar.<Länge>` | aufgehobener Stand, den die App nicht lesen konnte |

- Tägliche Sicherung: beim ersten Laden und beim ersten Rundenstart des Tages.
  Ein kleinerer Stand ersetzt nie eine größere Sicherung.
- Lesefehler-Sperre: Wirft der Browser beim Lesen einen Fehler, fehlt der Stand
  obwohl eine Sicherung da ist, oder lässt sich ein unlesbarer Stand nicht
  aufheben, zeigt der Start eine rote Warnung. Dann startet keine Runde und es
  wird nichts gespeichert. Ausweg: Browser neu starten, sonst „Sicherung
  zurückholen“ oder Import (beides hebt die Sperre bewusst auf).
- Zweiter Tab: Speichert ein anderer Tab, lädt dieser neu, statt dessen Stand
  mit seinem älteren zu überschreiben.
- Einheiten mit unbekanntem Schlüssel bleiben beim Laden erhalten, damit eine
  ältere App-Version keine Daten einer neueren löscht.
- `days[tag].f` fehlt in älteren Ständen und wird dann weggelassen. Eine ältere
  App-Version entfernt das Feld beim Speichern; es fehlt dann nur der Vergleich
  mit früher, keine Übungsdaten.
- Die Sicherungen liegen im selben Browser. Gegen gelöschte Website-Daten oder
  ein verlorenes Handy hilft nur „Exportieren“.

## Dateien

- `index.html` – die fertige App in einer Datei, inklusive Icons, Favicon und
  Selbsttest. **Generiert**, nie von Hand ändern.
- `vorschau.png` – Bild der Link-Vorschau (1200×630); die App selbst lädt es nie.
- `build.mjs` – setzt `index.html` aus `src/` zusammen, mit Selbsttest und
  Probestart (braucht Node und `chromium`, keine Pakete).
- `bilder/` – Bildschirmfotos für diese README, mit erfundenen Übungsdaten.
  Von Hand aufgenommen (360×640, doppelte Auflösung), bei sichtbaren Änderungen erneuern.
- `src/index.html` – Gerüst: Kopf, Icons, die Bildschirme. Zeilen
  `@include <Datei>` werden durch den Dateiinhalt ersetzt.
- `src/hilfe.html` – der Bildschirm „Hilfe“.
- `src/style.css` – alle Stile außer denen des Schnabeltiers.
- `src/tier.svg`, `src/tier.css` – das Schnabeltier und seine Animationen; `src/ufer.svg` – der Hintergrund.
- `src/vorschau.html` – Quelle von `vorschau.png`, Renderbefehl steht darin; nicht Teil des Builds.
  Figur und Ufer sind darin eine Kopie: Änderungen an `src/tier.svg` kommen nicht von selbst ins Bild.
- `src/js/` – das Skript, in dieser Reihenfolge eingebunden:
  - `logik.js` – reine Logik inkl. `validate()`
  - `speicher.js` – Laden, Speichern, Sicherung
  - `oberflaeche.js` – Hilfsfunktionen, Bildschirmwechsel, Startbildschirm
  - `tier.js` – Steuerung des Schnabeltiers
  - `runde.js` – Übungsrunde
  - `bild.js` – Einmaleins-Bild und Rundenende
  - `auswertung.js` – Auswertung
  - `init.js` – Start und alle Listener (auch Export, Import, Zurückholen, Löschen)
  - `test.js` – Selbsttest (`?test`)
- `src/speicher.test.mjs` – Tests für `speicher.js`, nur im Build, nicht in der fertigen Datei.
- `CLAUDE.md` – Arbeitsnotizen: Prioritäten des Nutzers, Arbeitsweise, Aufbau
  des Codes, Vorgeschichte.

## Bauen

```sh
node build.mjs   # erwartet „N Tests ok, M Speichertests ok, App startet“
```

Der Build schreibt erst `index.neu.html`, prüft `speicher.js` in Node gegen ein
Ersatzobjekt statt `localStorage`, führt den Selbsttest aus und
startet die App einmal normal. Nur wenn alles klappt, ersetzt er die `index.html`.
Bei einem Fehler endet er mit Exit-Code 1, `index.html` bleibt unverändert und
`index.neu.html` zum Nachsehen liegen.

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
- Nur „langsam“ belegt Fokus-Plätze. Würde „mittel“ mitzählen, kämen bei drei
  dauerhaft mittleren Aufgaben nie neue nach.
- Die Schwellen (3 s, 5 s, 50/30/20, Zuschläge) sind Praxis-Faustregeln, keine
  Studienwerte.
- Der Tagesverlauf behält 60 Tage, die Sitzungsliste 10000 Einträge.
- Bei 320 px Breite sind die Teiler-Tasten nur etwa 53 px breit, und der
  Startbildschirm scrollt leicht („Auswertung“ liegt unter dem Rand).
  Querformat ist nicht gestaltet.
- `?test` deckt nur die reine Logik ab und darf den `localStorage` nie anfassen: Es läuft
  live neben dem echten Spielstand. Speichertests gehören darum in `src/speicher.test.mjs`.
  Import, Zurückholen, Löschen und das Zusammenspiel der Tabs haben keinen Test im Repo.
- Auf echten Geräten nie getestet, nur headless (Chromium mit Touch-Emulation,
  Desktop-Firefox).

## Lizenz

MIT, siehe [LICENSE](LICENSE).
