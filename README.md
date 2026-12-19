# Einmal-Eins-O-Mat

Single-Page-Web-App (eine Datei, Vanilla JS, keine Abhängigkeiten), mit der ein
Kind am Handy Mal- und Geteilt-Aufgaben des kleinen Einmaleins übt. Die App misst
unsichtbar die Antwortzeit pro Aufgabe, speichert sie im Browser und übt gezielt
die langsamen Aufgaben, mit eingestreuten gut laufenden.

## Bedienung

- `index.html` im Browser öffnen (lokal oder von einem beliebigen Webserver).
  Auf dem Handy am besten „Zum Home-Bildschirm hinzufügen“.
- Start: Modus (Mal / Geteilt / Beides / Teiler), Reihen und Rundenlänge (10–40) wählen, „Los!“.
- Eine Runde hat 10, 20, 30 oder 40 Aufgaben (Standard 20). Eingabe über den eigenen Ziffernblock, ohne
  OK-Taste: gewertet wird, sobald die Ziffernzahl der Lösung erreicht ist.
- Bei einem Fehler wird die Lösung gezeigt und muss einmal abgetippt werden.
- „Auswertung“: Übungszeiten (Sitzungen mit Start, Ende, Dauer), 10×10-Raster
  je Rechenart, „Hier hapert's“, Tagesverlauf, Export/Import/Löschen.
- Selbsttest der Logik: `index.html?test` öffnen, erwartet „N Tests ok“.
  Headless: `chromium --headless --dump-dom "file://$PWD/index.html?test"`.

## Logik in Kürze

- Lerneinheiten: 55 Mal-Einheiten (Tauschaufgaben zählen als eine) und
  100 Geteilt-Einheiten mit eigenen Zeiten.
- Wert einer Einheit = Median der letzten 5 gültigen Zeiten; ein Fehler geht
  als 15 s ein. Stufen: neu, langsam (> 5 s), mittel (3–5 s), schnell (< 3 s);
  bei zweistelligen Lösungen je +0,5 s Tippzuschlag.
- Auswahl: ca. 50 % Fokus (die 3 langsamsten, aufgefüllt mit neuen Aufgaben in
  Reihenfolge 2, 5, 10, 1, 3, 4, 6, 7, 8, 9), 30 % mittlere, 20 % schnelle
  (lange nicht geübte bevorzugt). Nie dieselbe Aufgabe in den letzten 2.
- Fehler: Wiedervorlage nach 2 Zwischenaufgaben (ungewertet) und nach 6 (gewertet).
- Ausreißer/Pausen: App im Hintergrund, oder Zeit > 10 s und > 3× üblicher Wert,
  oder > 20 s bei neuer Aufgabe. Die Zeit wird verworfen, die Aufgabe kommt nach
  3 Zwischenaufgaben wieder.
- „Teiler“: Zu einer Zahl des Einmaleins (2–100, 41 Zahlen) alle Teiler von
  1 bis 10 ankreuzen und „Fertig“ tippen; die 1 ist vorausgewählt. Bei einem
  Fehler werden die richtigen grün umrandet und müssen eingestellt werden.
  Zeitzuschlag für die Stufen: 1 s pro anzukreuzendem Teiler. Teiler-Zeiten
  zählen nicht in die „Zeit“-Spalte des Tagesverlaufs.
- „Beides“: Geteilt-Aufgabe erst, wenn die zugehörige Mal-Aufgabe mittel/schnell ist.
- Sitzungsdauer = aktive Zeit (Hintergrundzeit abgezogen); bis zu 10000 Sitzungen.
- Übungszeiten-Liste: Runden mit weniger als 15 min Abstand werden zu einer Zeile
  zusammengefasst (nur Anzeige); die Dauer bleibt die Summe der aktiven Zeiten.

## Dateien

- `index.html` – die gesamte App inklusive Selbsttest.

## Stolperfallen

- Daten liegen nur im `localStorage` des jeweiligen Browsers (Key
  `einmaleinsomat`). Safari kann sie nach 7 Tagen ohne Besuch löschen; darum
  gelegentlich exportieren. Anderer Browser oder andere URL = leerer Stand.
- Spielstand-Schutz: Beim ersten Start pro Tag wird der Stand nach
  `einmaleinsomat.sicherung` kopiert (die vorige Sicherung nach `.sicherung.alt`);
  „Sicherung zurückholen“ in der Auswertung spielt sie zurück. Ein unlesbarer
  Stand wird nie überschrieben, sondern als `einmaleinsomat.unlesbar.<Zeit>`
  aufgehoben. Die Sicherungen liegen im selben Browser, ersetzen also keinen Export.
- Schlägt das Lesen des Spielstands fehl (Browser-Speicher klemmt), zeigt der
  Start eine rote Warnung, Runden starten nicht und es wird nichts gespeichert,
  damit kein leerer Stand den echten überschreibt.
- Kein `navigator.storage.persist()`: stand im Verdacht, in Firefox für Android
  den Speicher nach einem Neuladen zu blockieren (nicht bewiesen).
- `file://` und jede Web-Adresse haben getrennte Speicher; nach einem Umzug
  per Export/Import übertragen.
- Nur „langsam“ belegt Fokus-Plätze. Würde „mittel“ mitzählen, kämen bei drei
  dauerhaft mittleren Aufgaben nie neue nach.
- Die Schwellen (3 s, 5 s, 50/30/20) sind Praxis-Faustregeln, keine Studienwerte.
- Der Tagesverlauf behält 60 Tage, die Sitzungsliste 10000 Einträge.
- Auf echten Geräten (iOS Safari, Android Chrome) bisher nicht getestet, nur
  headless in Chromium mit Touch-Emulation.
