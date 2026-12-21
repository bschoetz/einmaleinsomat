# Einmal-Eins-O-Mat – Arbeitsnotizen für Claude

Einmaleins-Trainer, ausgeliefert als eine einzige `index.html` (Vanilla JS, keine
Abhängigkeiten). **Geändert wird nur in `src/`**, `node build.mjs` baut daraus die
`index.html`. Nur die betroffene Datei in `src/` lesen, nicht die fertige. Ein Grundschulkind übt damit am Handy; ein Elternteil (der Nutzer)
schaut in die Auswertung. Fachliche Logik, Bedienung und Stolperfallen stehen in
`docs/` (`bedienung.md`, `logik.md`, `spielstand.md`, `entwicklung.md`) – vor jeder Änderung
die passende Seite lesen und danach mitpflegen. Die `README.md` ist nur die kurze Startseite.

## Was dem Nutzer wichtig ist (in dieser Reihenfolge)

1. **Der Spielstand darf nie kaputtgehen.** Wörtliche Vorgabe. Jede Änderung an
   `load()`, `save()`, `validate()`, Import, Sicherung oder am Datenformat darauf
   prüfen: Was passiert mit einem bestehenden Stand? Im Zweifel nicht speichern,
   statt etwas zu überschreiben. Altstände müssen ohne Verlust geladen werden
   (Test „Altstand bleibt beim Laden vollständig erhalten“ erweitern, wenn sich
   das Format ändert; `VERSION` nur mit Migration anheben, sonst verwirft
   `validate()` den Stand).
2. **Mobile first.** Zielgerät: Handy, Firefox für Android, Hochformat. Der
   Übungsbildschirm muss ohne Scrollen passen (ab 320×560).
3. **Eingabe muss flutschen**, weil die Antwortzeit gemessen wird: eigener
   Ziffernblock, `pointerdown`, keine OK-Taste in den Rechenmodi, kein sichtbarer
   Timer, kein Zeitdruck.
4. Keine ungefragten Extras (keine Punkte, Streaks, Profile; Töne gibt es seit 21.12.2026 auf Wunsch des Kindes). Vorschläge
   nennen, aber erst nach einem Ja bauen.

## Arbeitsweise

- Sprache: Deutsch, auch UI-Texte (echte Umlaute), Commit-Messages ohne Umlaute.
- Nach jeder Änderung: `node build.mjs` (baut und testet, → „N Tests ok, M Speichertests ok, App startet, Zurück-Geste ok, Build …“), dann
  `src/` und `index.html` zusammen committen (Remote `origin`: öffentliches GitHub-Repo `bschoetz/einmaleinsomat`, per HTTPS).
- **Nur pushen, wenn der Nutzer es ausdrücklich sagt**, damit nichts Ungetestetes auf GitHub landet.
- Neue Logik als reine Funktion schreiben und im Selbsttest (`runTests()`) abdecken.
  Speichertests nur in `src/speicher.test.mjs` (Node, Ersatzobjekt): `?test` läuft live neben
  dem echten Spielstand und darf den `localStorage` nie anfassen.
- Nach Änderungen an Oberfläche oder Abläufen nach dem Build: `node entwurf/pruefung/pruefen.mjs` (nur lokal, nicht im Repo;
  erwartet „N Prüfungen ok“, rund 15 s, Chromium und Firefox, 360×640 und 320×560). Neue Abläufe dort ergänzen.
  Tests immer stumm (Wunsch des Nutzers): `pruefen.mjs` und `build.mjs` sind es, eigene Skripte ebenso starten.
  `… pruefen.mjs fotos` nimmt `bilder/` neu auf, danach ansehen. Schlägt etwas nur manchmal fehl, die Ursache suchen.
  Nach Änderungen an Pausenregel, `schedule` oder `pick`: `node entwurf/pruefung/verlernt.mjs` (nur lokal) simuliert, ob eine
  verlernte Aufgabe wieder zurückfällt; mit Commit als Argument gegen einen alten Stand.
- Sichtbare Änderungen headless rendern und ansehen (360×640), nie ein sichtbares
  Fenster öffnen. Dafür Playwright aus `entwurf/pruefung/node_modules` nehmen (Chromium und Firefox, mit Touch).
  Immer über http testen, nicht per `file://` (siehe Stolperfallen), und nie mit dem echten Spielstand.
- Der Nutzer wünscht für größere Änderungen: Konzept → Opus baut → Review durch
  Opus-Agents. Reviews ausdrücklich an Opus-Subagents geben, wenn er es verlangt.
- Gestaltung: Fable entwirft erst eine eigene Seite in `entwurf/` (nur lokal, nicht
  committen), meist drei Varianten als Standbilder; der Nutzer wählt, dann wird eingebaut.
  Aufträge für Entwürfe klein halten und erst die gewählte Variante gründlich prüfen.
  Wünsche wörtlich weitergeben, eigene Ideen als solche kennzeichnen.
- Deployment macht der Nutzer selbst: Er lädt `upload/index.html` hoch (Apache,
  kein Cache-Control); `upload/vorschau.png` nur einmalig und bei geändertem Bild.
  **Die Web-Adresse gehört nie ins Repo** (auch nicht in Commit-Nachrichten), sie
  steht nur lokal in `adresse.txt`. Was live ist, lässt sich prüfen: Datei per
  `curl` holen und mit `git show <commit>:index.html` vergleichen (bis auf
  `og:image`). Die Testseite live: Adresse plus `?test`.
- Es können Commits von anderen Sitzungen dazukommen (z. B. `2213d44`, `c03b570`). Vor dem
  Arbeiten `git log` ansehen und fremde Änderungen als gewollt behandeln. Hat
  jemand direkt `index.html` geändert, die Änderung erst nach `src/` übertragen,
  sonst überschreibt sie der nächste Build.

## Aufbau des Codes

Dateiliste in `docs/entwicklung.md`, Abschnitt „Dateien“.

- `src/style.css`: Farben als CSS-Variablen (nur dunkel), ein Abschnitt je Bildschirm.
- `src/index.html`: fünf Bildschirme als `<section class="screen">`: `#start`, `#quiz`, `#end`, `#stats`, `#help` (aus `src/hilfe.html`).
  In `#quiz` gibt es zwei Eingabeblöcke: `#pad` (Ziffern) und `#tpad` (Teiler).
- Icons: SVG-Sammlung (`<symbol id="i-…">`) direkt nach `<body>`, eingebunden per
  `<svg class="ic"><use href="#i-…"/></svg>`; Modus-Knöpfe und Tabs nutzen
  Textzeichen (×, ÷, ∣). Knöpfe haben Text plus Icon, Zahlenknöpfe nur die Zahl; Ausnahme am Start unten: Töne (Note) und Hilfe („?“) nur als Symbol.
  Favicon als Data-URL im `<head>`.
- Skript (`src/js/`):
  - **Reine Logik** (`logik.js`): `parts`, `label`, `solved`, `tol`, `tempo`, `level`, `buildPool`,
    `pick`, `nextTask`, `schedule`, `isPause`, `record`, `press`, `sameSet`,
    `isPrim`, `activeMs`, `groupSessions`, `practiceSums`, `validate`, `parseStored`;
    fürs Bild `felder`, `flottAlle`, `bilanz`, `neueReihen`, `fazit`, `damals`, `startText`.
  - **Speicher** (`speicher.js`): `load`, `save`, `backupDaily`, `ersetze` (einziger Weg, den ganzen Stand auszutauschen), `stateSize`, Schalter
    `readFailed`, `saveFailed` (Schlüssel-Tabelle in `docs/spielstand.md`).
  - **Oberfläche:** `oberflaeche.js`: `show`, `toast`, `renderStart`; `tier.js`: `zeigeTier` (reine Zierde, ändert nie Wertung oder Daten); `klang.js`: `klangWecken`, `spieleKlang` (ebenso Zierde); `runde.js`: `startRound` → `ask` → `key`/`tkey` → `judge` →
    `complete` → `finish`, `falscheEingabe` (rot stehen lassen); `bild.js`: `showBild`, `renderBild`, `tippBild`; `auswertung.js`: `openStats`, `renderStats`, `renderDetail`;
    `init.js`: `init` hängt alle Listener an.
- Lerneinheiten per Schlüssel: `m:a:b` (Mal, a ≤ b), `d:p:t` (p geteilt durch t),
  `t:N` (Teiler von N). `ALL` listet alle, `VALID` prüft beim Laden.
- Sitzung = kompaktes Array `[start, ende, aktive ms, Aufgaben, richtig, abgebrochen]`.

## Bewusste Entscheidungen (nicht „reparieren“)

- Modus wird bei jedem Laden auf „Beides“ gesetzt (`init`, Commit `2213d44`,
  vom Nutzer): damit nicht unbemerkt nur Mal geübt wird.
- Nur „langsam“ belegt Fokus-Plätze, sonst wäre der Fokus dauerhaft belegt.
- Flott nur ohne Fehler unter den letzten 5 Zeiten, und neue Aufgaben in einem eigenen Topf (25 %, zufällig aus allen
  gewählten Reihen) statt der Reihe nach über die Fokus-Plätze (21.12.2026, vom Nutzer gewählt nach Nachrechnung mit
  echten Daten und der Vergleichsseite `entwurf/bewertung/`). Leere Töpfe: Fokus → neu → mittel → schnell; die Simulation
  des Agents hatte „neu“ zuletzt, dann kamen am Anfang zu drei Vierteln schon gekonnte leichte Aufgaben.
  Simuliert (Kind wie in den Daten, Beides, 40er-Runden): leichte Aufgaben in Runde 1–5 45 % statt 100 %, alle 55 Mal-
  Aufgaben nach 26 Runden statt nie in 30; eine nicht gekonnte Aufgabe fällt nach 3 statt 16 Runden, ein Kind mit 10 %
  Ausrutschern bleibt zu 96 % flott. Preis: das Bild wächst langsamer (46 statt 57 flotte Mal-Felder nach 22 Runden).
- Flott erst ab 2 gewerteten Zeiten (19.12.2026, vom Nutzer gewählt). `pick()` nimmt trotzdem `tempo`
  statt `level`: Vorgabe des Nutzers, Runde 2 soll nicht wieder die Aufgaben aus Runde 1 bringen
  (simuliert, Kind kann alles: mit `level` rund 41 % Wiederholung, mit `tempo` unverändert rund 30 %).
  Im Topf „schnell“ zählen Aufgaben mit erst einer Zeit vierfach, sonst wächst das Bild zu langsam
  (Review-Befund; Beides nach 20 Runden 185 statt 148 Felder, Wiederholung nicht höher).
  Ebenso schnelle mit einem Fehler im Fenster: Sie zählen für die Auswahl als schnell (Bild: fast flott). Sonst kam ein
  einzelner Vertipper bei sonst flottem Bild etwa jede dritte Aufgabe (Fable-Review 21.12.2026, Vorgabe des Nutzers).
- Pausengrenze bei neuen Aufgaben 60 s statt 20 s, und nur die erste lange Zeit wird verworfen (19.12.2026, Vorgabe
  des Nutzers): Bei einem langsam rechnenden Kind zählte sonst nie etwas.
- Die Wiederholung nach einer verworfenen Zeit zählt in derselben Runde immer, außer die App war im Hintergrund
  (19.12.2026, vom Nutzer bestätigt): sonst blieben verlernte Aufgaben für immer flott.
- Ersetzte Stände liegen auf fünf Plätzen (`VORHER` in `speicher.js`), sind alle voll, weicht der kleinste (21.12.2026,
  siehe `docs/spielstand.md`). „Vorigen Stand zurückholen“ bietet alle nacheinander an, der zuletzt geübte zuerst.
- Über 66 % flotte Felder einer Rechenart: `pick()` nimmt dort `level` statt `tempo` (19.12.2026, Vorgabe
  des Nutzers: die letzten gelben Felder kamen kaum noch dran).
- Zurück-Geste (19.12.2026, vom Nutzer gewählt): beendet die Runde wie ✕, ohne Rückfrage. `show()` hält
  genau einen Verlaufseintrag (`'offen'`), `popstate` in `init.js` führt zum Start. Kein `beforeunload`.
- UX-Review (19.12.2026, Fable, Konzept in `entwurf/ux-review/`, nur lokal): Raster vor den Listen, Bild groß, falsche
  Eingabe bleibt stehen, vom Nutzer bestätigt. Abgelehnt: Knopf „Alle“ bei den Reihen, Zahlen am Rand des Bildes.
  Das Konzept-Paket samt Buchtext, auf dem es beruht, kommt nie ins Repo (urheberrechtlich geschützt).
- Kein `navigator.storage.persist()` und kein `Array.prototype.at()`.
- Übungszeiten werden nur für die Anzeige zusammengefasst (< 15 min Abstand);
  gespeichert bleiben Einzelrunden, die Dauer ist die Summe der aktiven Zeiten.
- Schwellen (3 s / 5 s, 35/25/20/20, Zuschläge) sind Faustregeln aus der Recherche.
- Einmaleins-Bild (19.12.2026, Konzept von Fable): eine Farbe statt Ampel, Sätze
  über Aufgaben statt Lob fürs Kind, kein „von 100“. Die Ampel bleibt der
  Auswertung (Elternsicht) vorbehalten. Sekunden sieht das Kind nur beim Tipp auf eine
  Kachel, und nur bei Verbesserung (langsamer ist oft bloß der Fehlerzuschlag).
  Grundlage: eigene Verbesserung sehen hält bei der Stange (Leonard et al. 2022,
  doi.org/10.1037/dev0001467), nahe Ziele (Bandura & Schunk 1981), informieren statt
  belohnen (Deci et al. 1999), Rückmeldung zur Aufgabe statt zur Person (Kluger & DeNisi
  1996). Nur auf Abstract-Ebene geprüft.
- Primzahlen über 10: höchstens eine in 10 Aufgaben (Vorgabe des Nutzers, gegen Frust);
  die 5 s Zuschlag sind geschätzt.
- Schnabeltier (19.12.2026, entworfen von Fable, vom Nutzer gewünscht): Jubel nur bei `firstTry`,
  traurig bis zur richtigen Eingabe, dann `mut`. Aufruf immer erst nach `record()`/`save()`.
  Platz gewählt: Übung am Ufer über den Tasten, Start im Kopf (Sprechblase führt zum Bild).
- Grüne Phase 500 ms und weiches Einblenden von Rot: Wunsch des Nutzers, war ihm zu „blitzig“. Die nächste
  Ziffer nach einem Fehler ist dagegen sofort türkis, sonst sähe sie kurz falsch aus.
- Töne (21.12.2026, Wunsch des Kindes, vom Nutzer aus zehn Vorschlägen in `entwurf/sounds/` gewählt: Marimba). Im
  Browser erzeugt, keine Tondateien. „Richtig“ nur auf Anhieb (wie der Jubel), „falsch“ bei jedem Fehler. Schalter am Start
  unten als Notenknopf zwischen „Auswertung“ und „?“ (Hilfe nur noch als Symbol, Wunsch des Nutzers); eine eigene
  Zeile machte den Start 46 px zu hoch, im Übungsbildschirm fehlt bei 320 px und 40 Punkten der Platz. Gespeichert wird nur
  `settings.stumm: true`, damit Laden alte Stände nicht verändert. Der Ton ist erst nach einem Klick erlaubt,
  darum weckt `startRound()` ihn bei „Los!“/„Nochmal“.
- Name bleibt „Einmal-Eins-O-Mat“ („Ein-Mal-Eins-O-Mat“ wurde erwogen).
- Nur dunkel, egal was das System vorgibt (Wunsch des Nutzers, 19.12.2026).

## Vorgeschichte, die man kennen sollte

- 19.12.2026: Auf dem Handy (Firefox Android) war nach einem Upload mehrfach die
  Auswertung leer bzw. die App reagierte nicht; `?test` lief, ein Firefox-Neustart
  brachte alles zurück. Nie reproduziert. Verdacht: Browser-Speicher klemmte
  nach dem Neuladen (möglicher Auslöser `storage.persist()`), nicht bewiesen.
  Folge: Lesefehler-Sperre (`readFailed`), tägliche Sicherung, Aufheben
  unlesbarer Stände. Wenn es wieder auftritt: fragen, ob die rote Warnung auf
  dem Startbildschirm erscheint (ja = Speicher-Theorie bestätigt).
- 19.12.2026: Beim Bau von `entwurf/pruefung/` fiel auf, dass Chromium bei `file://` nach dem Neuladen manchmal
  einen ganz leeren Speicher liefert (Zahlen in `docs/entwicklung.md`). Erklärt den Firefox-Vorfall nicht:
  in Firefox und über http nie gesehen.
- Das Projekt lag anfangs versehentlich in `~/Github/linux/einmaleinsomat` und
  wurde hierher umgezogen; es gehört nicht ins Dotfiles-Repo.
- 19.12.2026: Veröffentlicht unter MIT. Dabei wurde die Historie ab `Doku: README neu
  gegliedert …` neu geschrieben, um die Web-Adresse zu entfernen; ältere Klone passen nicht mehr.

## Reviews bisher

- 19.12.2026, zwei Opus-Reviews nach dem Teiler-Einbau. Logik/Spielstand fand
  die Lücken zweiter Tab, fälschlich leeres Lesen, voller Speicher, veraltete
  App-Version (behoben in `6bb016e`); Eingabe/Bedienung fand nur Kosmetik.
  Nachstell-Skripte lagen im Sitzungs-Scratchpad und sind nicht im Repo.
- 19.12.2026, drei Opus-Reviews nach Einmaleins-Bild und Schnabeltier: zwölf Befunde, alle
  behoben (u. a. Doppeltipp auf „Los!“ und ✕, „gewachsen“ nach lauter Fehlern, Enter bei
  Knopf mit Fokus, Kontraste, Speichertests im Build).
- 19.12.2026, Fable-Review der Flott-Regel (`463e361`), auch mit echtem Spielstand: kein Fehler an
  Wertung oder Spielstand; behoben: Bild wuchs zu langsam, Testlücken bei `bilanz`/`neueReihen`/`fazit`, Hilfetext.
- 19.12.2026, Opus-Review der UX-Umsetzung (`3013439`): fünf kleine Befunde, behoben in `9265a82`, u. a. leerer
  Export im gesperrten Zustand.
- 19.12.2026, Opus-Audit des ganzen Repos: neun Befunde, alle behoben, u. a. keine Sicherung nach „Alles löschen“,
  leerer Start bei unlesbarem Stand trotz Sicherung, voriger Stand nicht erreichbar.
- 19.12.2026, Fable-Audit danach: sechs Befunde, alle behoben. Der schwerste kam aus dem Audit-Commit `b4dad17`:
  „Sicherung zurückholen“ konnte einige Tage nach dem Löschen den alten Stand endgültig überschreiben.
- 21.12.2026, Fable-Review von `93c64b4`, `2525ec3`, `0c8388c`: ein Befund am Spielstand (kleinerer Stand ging beim
  Ersetzen verloren), behoben; Töne, Notenknopf, Tippsperre unauffällig.
- 21.12.2026, Review der ganzen App durch Opus 5.6: fünf Befunde, alle behoben. Der schwerste: Falschen Stand zurückholen
  überschrieb den richtigen in `.vorher.klein`. Dazu gescheitertes Speichern kaum sichtbar, „Mal“ nach dem Löschen.

## Offen / nie geprüft

- Schutzlücke: Sind Stand und Sicherungen zugleich weg, greift die Sperre nicht (`docs/spielstand.md`). Noch keine
  Lösung vorgeschlagen; vor einem Umbau den Nutzer fragen.
- Zweiter Tab und die Knöpfe für Import, Zurückholen und Löschen haben keinen Test im Repo (`load`, `save`, `ersetze` und
  tägliche Sicherung schon; Import, Löschen und Vorigen Stand zurückholen prüft `entwurf/pruefung/`).
- Die neue Auswahl (21.12.2026) mit einem echten Kind beobachten: Wird es zu schwer, weil gleich schwere Reihen kommen?
- Querformat ist nicht gestaltet (Sprechblase verdeckt Tasten); bei 320 px Breite wird es eng.
- `entwurf/` (Entwürfe, UX-Konzept, Prüfwerkzeug) liegt nur auf dem Rechner des Nutzers, ohne Sicherung.
- Echte Geräte: alles ist nur headless (Chromium mit Touch-Emulation, Desktop-
  Firefox) getestet, nie auf echtem Android oder iOS.
- Export/Import mit echter Datei auf dem Handy.
- Zurück-Geste auf echtem Handy. Headless prüft `entwurf/pruefung/` alle Bildschirme, der Build nur Hilfe und Runde.
- Link-Vorschau in echten Messengern.
- Dem Kind einmal zusehen: Trifft es die Felder im Bild? Merkt es nach einem Fehler, was es getippt hat?
  Das entscheidet über die UX-Änderungen besser als jede Messung.
- Töne auf echtem Handy: Lautstärke, Verzögerung, ob Firefox Android sie nach dem Hintergrund wieder zulässt.
- Ob das Schnabeltier beim Rechnen ablenkt und ob die Zuschläge für Primzahlen passen:
  nach einigen Runden in der Auswertung nachsehen.
