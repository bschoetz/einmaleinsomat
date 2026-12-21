[← Zur Startseite](../README.md)

# Spielstand und Schutz

Oberste Regel: Der Spielstand darf nie kaputtgehen. Alles liegt im
`localStorage` des Browsers unter diesen Schlüsseln:

| Schlüssel | Inhalt |
|---|---|
| `einmaleinsomat` | der Spielstand (JSON, Format siehe `validate()`) |
| `einmaleinsomat.sicherung` | tägliche Sicherung, Datum in `.sicherung.tag` |
| `einmaleinsomat.sicherung.ersetzt` | Tag des letzten Imports, Zurückholens oder Löschens, bis zur nächsten Sicherung |
| `einmaleinsomat.sicherung.alt` | die Sicherung davor |
| `einmaleinsomat.vorher` | größter Stand, der durch Import, Zurückholen oder Löschen ersetzt wurde („Vorigen Stand zurückholen“) |
| `einmaleinsomat.vorher.klein` | zuletzt ersetzter Stand, wenn er kleiner war als der in `.vorher`; ebenfalls über „Vorigen Stand zurückholen“ |
| `einmaleinsomat.unlesbar.<Länge>` | aufgehobener Stand, den die App nicht lesen konnte |

- Tägliche Sicherung: beim ersten Laden und beim ersten Rundenstart des Tages.
  Ein kleinerer Stand ersetzt nie eine größere Sicherung. Ausnahme: Nach Import, Zurückholen oder
  Löschen ist er gewollt und wird ab dem nächsten Tag einmal trotzdem gesichert, sonst hätte ein
  Neuanfang lange keine Sicherung. Die größere liegt dann in `.sicherung.alt`.
- Import, Zurückholen und Löschen laufen alle über `ersetze()`: bisherigen Stand nach `.vorher`, dann
  ersetzen. Gelesen wird er dafür aus dem Speicher, denn nach einem kurzen Lesefehler ist er oft wieder da.
  Gelingt das Lesen oder Aufheben nicht, wird nichts ersetzt und es kommt eine Meldung.
- In `.vorher` verdrängt ein kleinerer Stand nie einen größeren. „Vorigen Stand zurückholen“ holt also den
  größten aufgehobenen Stand, nicht immer den letzten. Ein kleinerer ersetzter Stand landet in `.vorher.klein`,
  sonst wäre z. B. das Kind nach einem Neuanfang und einem Fehltipp auf „Alles löschen“ ganz weg.
  Liegen beide bereit, fragt „Vorigen Stand zurückholen“ nach (`vorigeStaende()`): zuerst der zuletzt geübte,
  mit Datum und Zahl der Antworten, nach „Abbrechen“ der andere.
- `.sicherung.alt` und `.unlesbar.<Länge>` sind in der App nicht erreichbar, nur über die Entwicklerwerkzeuge.
- Lesefehler-Sperre: Wirft der Browser beim Lesen einen Fehler, fehlt der Stand
  oder ist er unlesbar, obwohl eine Sicherung da ist, oder lässt sich ein unlesbarer Stand nicht
  aufheben, zeigt der Start eine rote Warnung. Dann startet keine Runde und es
  wird nichts gespeichert. „Los!“, „Exportieren“ und „Alles löschen“ sind gesperrt (der Export wäre leer),
  ein Knopf in der Warnung führt zu „Daten“. Ausweg: Browser neu starten, sonst „Sicherung
  zurückholen“ oder Import (beides hebt die Sperre bewusst auf).
- Lücke: Fehlen Stand und Sicherungen zugleich, sieht das aus wie ein erster Start. Die Sperre
  greift nicht, und die nächste Aufgabe überschreibt den Stand, falls er nur kurz weg war. Gemessen
  nur in Chromium bei lokal geöffneter Datei (siehe [Stolperfallen](entwicklung.md#stolperfallen)).
- Zweiter Tab: Speichert ein anderer Tab, lädt dieser neu, statt dessen Stand
  mit seinem älteren zu überschreiben. Dasselbe gilt, wenn der Browser die Seite per „Zurück“ aus seinem
  Zwischenspeicher (bfcache) holt: Dort kommen keine `storage`-Ereignisse an.
- `settings.stumm: true` heißt Töne aus. Fehlt der Schlüssel, sind sie an; so ändert das Laden alte Stände nicht.
- Einheiten mit unbekanntem Schlüssel bleiben beim Laden erhalten, damit eine
  ältere App-Version keine Daten einer neueren löscht.
- `days[tag].f` fehlt in älteren Ständen und wird dann weggelassen. Eine ältere
  App-Version entfernt das Feld beim Speichern; es fehlt dann nur der Vergleich
  mit früher, keine Übungsdaten.
- Seit Build 23 braucht „flott“ zwei Zeiten. Ältere Stände zeigen danach einmalig weniger flotte
  Felder; die Zeiten selbst bleiben erhalten. `days[tag].f` von davor ist nach der alten Regel
  gezählt, der Vergleich mit früher kann deshalb eine Weile fehlen.
- Seit Build 45 ist „flott“ nur ohne Fehler unter den letzten 5 Zeiten. Ältere Stände zeigen danach einmalig weniger
  flotte Felder; die Zeiten bleiben erhalten, `days[tag].f` von davor ist nach der alten Regel gezählt.
- Die Sicherungen liegen im selben Browser. Gegen gelöschte Website-Daten oder
  ein verlorenes Handy hilft nur „Exportieren“.
