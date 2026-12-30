# Video-Studio

Vertikale Videos (1080 × 1920) im Stil der bisherigen Gerlach-Reels. Ein Video ist eine JSON-Datei
mit Text, Hintergrund und Musik:

```bash
node video-studio/render.mjs video-studio/examples/mythos-vermieter.json
```

Ergebnis in `video-studio/out/`: das MP4 und ein Kontaktbogen (`.jpg`) zur Kontrolle.
Benötigt Node, ffmpeg und Playwright mit Chromium.

## Stile (`style`)

| Stil | Vorbild | Aufbau |
| --- | --- | --- |
| `statement` | Video D, Video B, GIG Shorts 2 | Ein Absatz über schnell geschnittenem Filmmaterial, danach ruhige Bilder. 15 s |
| `reel` | Steuer Reel 4a, 4b, 4c | Karten nacheinander, Disclaimer, Logo und Button. 10–18 s |
| `cards` | Insta Video 3-B | Alle Textkarten sofort sichtbar, zum Anhalten und Lesen. 6 s |
| `kinetic` | Anzeige „Dein Geld“ | Große Zeilen über Filmclips, Schnitt und Text laufen zusammen |

`templates/` enthält die Originaltexte zum Vergleichen, `examples/` neue Texte. Am einfachsten: eine Datei kopieren.
Hintergründe in den Beispielen sind Platzhalterfotos aus der Website.

Eigene Projekte gehören nach `projekte/<name>/`. Der Ordner wird nicht eingecheckt, weil das Repo öffentlich ist.

## Gemeinsame Felder

- `background`: Liste von Clips oder Fotos mit `src` und optional `start`, `length`, `dim` (0–1), `zoom`, `focus` `[x, y]`.
  Der letzte Clip ohne `length` füllt den Rest. Pfade gelten relativ zur JSON-Datei.
- `music`: Pfad oder `{ "src", "start" }`. Ohne Musik ist das Video stumm.
- `fps`: Standard 30. Bei Clips mit 24 fps auf 24 setzen, sonst ruckeln langsame Kamerafahrten.
- `disclaimer`, `grade.tint`, `grade.shade`.
- `**Wort**` färbt gold.

## Felder je Stil

- `statement`: `text`, `text_window` `[von, bis]`, `offset_y`, `duration`
- `cards`: `cards` mit `style` (`title`, `hook`, `point`, `conclusion`) und `text`; `duration`
- `reel`: `scenes`, jede mit `type` und optional `length` in Sekunden
  - `hook`: `title`, `text`
  - `mythos`, `realitaet`: `text`, optional `label`
  - `ablauf`: `steps`, `text`
  - `zahl`: `lead`, `number`, `tail`
  - `rechnung`: `factor`, `result`, `tail`
  - `cta`: `variant` (`button`, `link`, `angebot`), `text`, optional `headline`
- `kinetic`: `scenes`, jede mit `length`, `lines` und optional `size`, `top`, `cta`, `logo`.
  Szenenlängen und Cliplängen gleich wählen. Steht dieselbe goldene Wortgruppe in zwei Szenen
  hintereinander, bleibt sie über den Schnitt stehen und gleitet an ihren neuen Platz.

Das Programm warnt, wenn Text zu lang ist, zu spät fertig wird oder ein Clip zu kurz ist.

## Vor dem Veröffentlichen

- Musikrechte klären. Für Anzeigen gelten oft andere Lizenzen als für normale Beiträge.
- Zahlen und steuerliche Aussagen fachlich prüfen lassen.
