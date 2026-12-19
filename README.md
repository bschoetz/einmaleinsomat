# Einmal-Eins-O-Mat

![Ein Schnabeltier am Ufer zwinkert und hält den Daumen hoch, darüber steht „Einmal-Eins-O-Mat“.](vorschau.png)

Einmaleins-Trainer fürs Handy: Ein Kind übt Mal, Geteilt und Teiler. Die App misst
unsichtbar die Antwortzeit und übt gezielt die Aufgaben, die noch langsam gehen.
Eine Auswertung zeigt, wo es hapert und wie viel geübt wurde.

<p>
  <img src="bilder/start.png" width="19%" alt="Startbildschirm mit Schnabeltier, Auswahl von Modus, Reihen und Anzahl">
  <img src="bilder/richtig.png" width="19%" alt="Richtige Antwort: Das Schnabeltier freut sich">
  <img src="bilder/falsch.png" width="19%" alt="Falsche Antwort: Das Schnabeltier zeigt die Lösung in der Sprechblase">
  <img src="bilder/bild.png" width="19%" alt="Rundenende mit dem Einmaleins-Bild">
  <img src="bilder/auswertung.png" width="19%" alt="Auswertung mit Übungszeit und dem Raster der Mal-Aufgaben">
</p>

- Ohne sichtbaren Timer, Punkte oder Serien; ein Einmaleins-Bild zeigt den Fortschritt.
- Eine einzige HTML-Datei in Vanilla JS, ohne Abhängigkeiten.
- Alle Daten bleiben im Browser.

## Loslegen

`index.html` herunterladen und auf einen Webserver legen. Zum Ausprobieren reicht es, die Datei im
Browser zu öffnen; in Chrome kann dabei aber der Spielstand verloren gehen. Auf dem
Handy am besten „Zum Home-Bildschirm hinzufügen“. Modus, Reihen und Anzahl wählen, dann
„Los!“. Regeln für Kind und Eltern stehen in der App unter „Hilfe“.

**Wichtig:** Der Spielstand liegt nur in diesem einen Browser. Darum ab und zu unter
„Auswertung“ exportieren und die Datei woanders aufheben.

## Mehr dazu

- [Bedienung](docs/bedienung.md): alle Bildschirme im Einzelnen
- [Wertung und Auswahl](docs/logik.md): Stufen, Zeitgrenzen und welche Aufgabe wann drankommt
- [Spielstand und Schutz](docs/spielstand.md): was gespeichert wird und wie es gesichert ist
- [Entwicklung](docs/entwicklung.md): Dateien, Bauen, Hochladen, Stolperfallen

## Lizenz

MIT, siehe [LICENSE](LICENSE).
