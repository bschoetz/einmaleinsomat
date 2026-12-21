[← Zur Startseite](../README.md)

# Bedienung

- Über einen Webserver öffnen; lokal geöffnet kann in Chrome der Spielstand verloren gehen
  (siehe [Stolperfallen](entwicklung.md#stolperfallen)). Auf dem Handy am besten „Zum Home-Bildschirm hinzufügen“.
- Start: Modus (Mal / Geteilt / Beides / Teiler), Reihen und Rundenlänge
  (10, 20, 30 oder 40 Aufgaben, Standard 20) wählen, dann „Los!“.
  Der Modus steht nach jedem Laden wieder auf „Beides“ (Absicht).
- Rechenmodi: Eingabe über den eigenen Ziffernblock, ohne OK-Taste. Gewertet
  wird, sobald die Ziffernzahl der Lösung erreicht ist. Bei einem Fehler wird
  die Lösung gezeigt und muss einmal abgetippt werden. Die falsche Eingabe bleibt bis zur
  nächsten Taste rot stehen, damit das Kind Vertipper und Rechenfehler unterscheiden kann.
  Geht auch das Abtippen daneben, wechselt der Hinweis („Noch nicht …“).
- Das Schnabeltier am Ufer freut sich über Antworten, die auf Anhieb stimmen
  (drei Varianten). Nach einem Fehler bleibt es traurig, bis die richtige Lösung
  eingegeben ist, dann zwinkert es mit Daumen hoch. Hinweise und die Lösung stehen
  in seiner Sprechblase. Bei „weniger Bewegung“ im System wechselt nur das Gesicht.
- Töne (Marimba): bei einer Antwort, die auf Anhieb stimmt, vier Töne nach oben; bei jedem Fehler zwei
  tiefere. Nach dem Abtippen der Lösung kein Ton. An- und ausschalten am Start unten mit dem Notenknopf (durchgestrichen = aus), Standard an.
- Untere Zeile am Start: „Auswertung“, Notenknopf, „?“ für die Hilfe.
- Teiler: Zu einer Zahl alle Teiler von 1 bis 10 ankreuzen und „Fertig“ tippen;
  die 1 ist vorausgewählt. Bei einem Fehler sind die richtigen grün umrandet,
  falsch angekreuzte rot; das Kind stellt die richtige Auswahl ein.
- Nach jeder gelösten Aufgabe ist der Bildschirm 0,5 s grün; Eingaben in dieser Zeit
  werden ignoriert, damit nichts in die nächste Aufgabe rutscht.
- Punkte oben: auf Anhieb richtige werden grün und höher, andere bleiben kleine gelbe Punkte.
  Ab 30 Aufgaben in zwei Zeilen.
- Doppeltipps: In den ersten 0,3 s einer Runde zählt keine Eingabe, und der Start nimmt in den
  ersten 0,4 s nach der Rückkehr keinen Tipp an.
- Zurück-Geste oder -Taste des Handys: führt von jedem Bildschirm zum Start, mitten in der
  Runde wie ✕ (Gelöstes ist gespeichert). Erst vom Start aus verlässt sie die App.
- Rote Warnung am Start: Der Spielstand ist gerade nicht lesbar. „Los!“, „Exportieren“ und „Alles löschen“ sind dann
  gesperrt, ein Knopf führt zu „Daten“ in der Auswertung (siehe [Spielstand](spielstand.md)).
- Rote Warnung „Speichern klappt gerade nicht“ am Start und am Rundenende: Üben geht weiter, das Geübte ist aber nur in der
  offenen App. Exportieren hilft; klappt das Speichern wieder, verschwindet sie.
- Rundenende: wie viele richtig, ein Satz zum Fortschritt und das Einmaleins-Bild.
- Einmaleins-Bild (fürs Kind; am Rundenende oder am Start per Tipp auf die
  Sprechblase des Schnabeltiers bzw. den ganzen Kopf):
  - Eine Kachel je Aufgabe, die sich mit der Stufe füllt: leer, 30 %, 60 %, voll
    mit ✓ („noch nicht dran“, „angefangen“, „fast flott“, „flott“).
  - Gerade geübte Kacheln haben einen Ring, gestiegene einen orangen und hüpfen
    kurz. Eine neue, nur falsch beantwortete Aufgabe gilt nicht als gestiegen.
    Ein Tipp zeigt die Aufgabe und, falls sie schneller wurde,
    „vorher …, jetzt …“.
  - So groß, wie es ohne Scrollen passt; auch Rand und Lücke nehmen den Tipp an.
  - Umschalter ×, ÷, ∣, sobald mehr als eine Art geübt wurde.
  - Darunter die Zahl flotter Felder und ein früherer Stand zum Vergleich.
- „Auswertung“:
  - Übungszeit: „Heute“ und „Letzte 7 Tage“.
  - Raster je Rechenart (Mal, Geteilt: 10×10; Teiler: 62 Zahlen), eingefärbt
    nach Stufe; Tipp auf ein Feld zeigt Details und schiebt sie ins Bild.
  - „Hier hapert's“: die 10 langsamsten Aufgaben, sortiert nach Zeit minus Zuschlag.
  - Übungszeiten: die letzten 5 Sitzungen mit Start, Ende, Dauer, Aufgaben, richtig.
  - Tagesverlauf: die letzten 7 Tage mit Aufgaben, Anteil richtig, mittlerer Zeit, Übungsdauer.
    Beide Listen wachsen mit „Mehr anzeigen“.
  - Daten: Exportieren, Importieren, Sicherung zurückholen, Vorigen Stand zurückholen (der Stand von vor
    Import, Zurückholen oder Löschen; erst dann sichtbar; bei mehreren aufgehobenen Ständen, höchstens fünf, fragt es nach, welcher), Alles löschen.
- „Hilfe“ (am Start der Knopf „?“ unten rechts): oben fürs Kind, ohne Sekunden; darunter
  aufklappbar für Eltern mit den Regeln der Wertung. Wer Grenzen oder Regeln in
  `logik.js` ändert, muss die Texte in `src/hilfe.html` mitziehen.
  Rechts oben stehen Nummer und Zeit des Builds, also welche Version gerade läuft.
- Am Desktop gehen auch die Zifferntasten (Teiler: 0 steht für 10,
  Enter = Fertig; hat ein Knopf den Fokus, löst Enter diesen aus).
