[← Zur Startseite](../README.md)

# Wertung und Auswahl

- Lerneinheiten: 55 Mal-Einheiten `m:a:b` (Tauschaufgaben zählen als eine),
  100 Geteilt-Einheiten `d:p:t` mit eigenen Zeiten, 62 Teiler-Einheiten `t:N`
  (jede Zahl des Einmaleins außer der 1, dazu alle Primzahlen bis 100).
- Reihen-Auswahl: Eine Einheit gehört dazu, wenn einer ihrer Faktoren (bei
  Geteilt Teiler oder Ergebnis) eine gewählte Reihe ist.
- Gemessen wird vom Anzeigen der Aufgabe bis zur letzten Ziffer (Teiler: bis „Fertig“). Gewertet wird
  nur der erste Versuch, nicht das Abtippen der Lösung.
- Wert einer Einheit = Median der letzten 5 gültigen Zeiten; ein Fehler geht
  als 15 s ein. Stufen: neu, langsam (> 5 s), mittel (3–5 s), schnell (< 3 s).
  Tippzuschlag auf beide Grenzen: +0,5 s bei zweistelliger Lösung, bei Teilern
  +1 s pro anzukreuzendem Teiler; Primzahlen über 10 pauschal +5 s, weil dort
  alle Zahlen durchzuprüfen sind (Schätzwert). Daraus ergibt sich:

  | | schnell (flott) | mittel (fast flott) | langsam (angefangen) |
  |---|---|---|---|
  | Ergebnis bis 9 | unter 3 s | 3–5 s | über 5 s |
  | Ergebnis ab 10 | unter 3,5 s | 3,5–5,5 s | über 5,5 s |
  | Teiler von 12 (4 anzukreuzen) | unter 7 s | 7–9 s | über 9 s |
  | Primzahl über 10 | unter 8 s | 8–10 s | über 10 s |

- „Schnell“ (flott) gibt es nur ohne Fehler unter den letzten 5 Zeiten (`tempo`, seit 21.12.2026: vorher blieb eine
  Aufgabe mit zwei Fehlern im Fenster flott), und erst ab 2 gewerteten Zeiten, vorher höchstens „mittel“ (`level`).
  Die Auswahl nimmt `tempo` (ohne die Regel „ab 2 Zeiten“; eine schnelle Aufgabe mit Fehler im
  Fenster zählt dort als schnell, sonst käme sie allein im Topf „mittel“ jede dritte Aufgabe), damit einmal schnell
  gelöste Aufgaben in der nächsten Runde nicht gehäuft wiederkommen. Ausnahme: Sind über 66 % der
  Felder einer Rechenart flott (gezählt am ganzen Bild, egal welche Reihen gewählt sind), gilt dort
  auch für die Auswahl `level`, damit die letzten gelben Felder bald drankommen.
- Auswahl: ca. 35 % Fokus (die 3 langsamsten, nach Zeit minus Zuschlag), 25 % neue (zufällig aus allen gewählten Reihen), 20 % übrige
  langsame und mittlere, 20 % schnelle; leere Töpfe: Fokus, dann neu, dann mittel, dann schnell. Bis 21.12.2026
  füllten neue nur die Fokus-Plätze, in der Reihenfolge 2, 5, 10, 1, 3 …; in echter Nutzung kamen so viele Runden
  lang nur leichte Aufgaben. Bei den schnellen kommen lange nicht geübte eher dran, solche mit erst
  einer Zeit oder mit schneller Zeit, aber einem Fehler im Fenster, vierfach gewichtet, damit das Bild nicht zu langsam wächst. Gezogen wird nie eine der letzten 2 Aufgaben;
  ebenso keine, die schon auf ihre Wiedervorlage wartet. Nur die Wiedervorlage oder ein zu kleiner
  Vorrat kann eine davon bringen.
- Fehler: Wiedervorlage nach 2 Zwischenaufgaben (ungewertet) und nach 6 (gewertet), solange die Runde läuft;
  Primzahlen über 10 nur einmal (siehe unten).
- Teiler, Primzahlen von 11 bis 97: immer dabei, egal welche Reihen gewählt sind.
  Hier passt nur die vorausgewählte 1, also gleich „Fertig“. Nach einem Fehler
  erklärt der Hinweis, dass es eine Primzahl ist. In 10 Aufgaben
  hintereinander kommt höchstens eine (je Runde gezählt), sonst wird es
  frustrierend. Darum kommt sie nach Fehler oder Pause auch erst 10 Aufgaben
  später wieder statt nach 2 und 6. Ist der Platz frei, wird mit 15 % Chance eine gezogen.
- Ausreißer/Pausen, nur bei richtigen Antworten: App im Hintergrund, oder Zeit > 10 s und > 3× üblicher Wert,
  oder > 60 s plus Zuschlag (wie bei den Stufen) bei neuer Aufgabe, dort aber nur, solange bei ihr noch keine
  Zeit verworfen wurde (auch nicht wegen Hintergrund): Wer immer so lange rechnet, käme sonst nie voran. Die Zeit wird
  verworfen, die Aufgabe kommt nach 3 Zwischenaufgaben wieder (Primzahlen siehe oben). Diese Wiederholung
  zählt immer, außer die App war im Hintergrund: Sonst bliebe eine verlernte Aufgabe für immer flott.
- „Beides“ = Mal und Geteilt; eine Geteilt-Aufgabe kommt erst, wenn die
  zugehörige Mal-Aufgabe mittel oder schnell ist. Teiler ist ein eigener Modus.
- Einmaleins-Bild: abgeleitet aus den Stufen. `days[tag].f` merkt sich je Übungstag
  die flotten Kacheln `[Mal, Geteilt, Teiler]`. Verglichen wird mit dem letzten
  Tag, der mindestens eine Woche her ist, sonst mit dem ältesten. Der Vergleich
  steht nur da, wenn es damals weniger waren (aber nicht 0). Gezählt werden Kacheln: 7 · 8 füllt zwei.
- Fällt eine Aufgabe zurück, sinken Bild und Zahl ehrlich mit, dazu steht
  „braucht noch mal Übung“. Bewusst keine Punkte, Serien oder Abzeichen.
- Sitzung = eine Runde, auch abgebrochen; Dauer = aktive Zeit (Hintergrundzeit
  abgezogen). Nach jeder Aufgabe fortgeschrieben und bis zur letzten als abgebrochen vermerkt, also
  auch nach Neuladen oder wenn das Handy die App beendet. Bis zu 10000 Sitzungen.
- Übungszeiten-Liste: Runden mit weniger als 15 min Abstand werden zu einer
  Zeile zusammengefasst (nur Anzeige); die Dauer bleibt die Summe der aktiven
  Zeiten.
- Teiler-Zeiten zählen nicht in die „Zeit“-Spalte des Tagesverlaufs (mehrere
  Tipper pro Aufgabe würden den Median verzerren).
