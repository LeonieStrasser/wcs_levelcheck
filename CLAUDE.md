# WCS Levelcheck – Hinweise für Claude Code

Inoffizieller, spielerischer Level-Selbsttest für West Coast Swing nach den Checklisten von Berlin loves WCS.
Eine einzige statische Seite, gehostet auf Netlify (wcs-levelcheck.netlify.app), automatisch aus dem `main`-Branch.

## Aufbau
- `src/` = Quellcode. **Nur hier ändern.**
  - `app.js` – Zustand, Navigation, Screens Start, Raum, Quiz, Auswertung, Werkzeugwand, Impressum
  - `screens2.js` – Screens nach Mockup-Vorlagen (Level, Weinglas, Tür, Legende, Wall, Teilen), `hit()`-Klickflächen
  - `fx.js` – alle Effekte (Partikel-Canvas, Animationen per Web Animations API, Hooks je Screen in `FXH`)
  - `fit.js` – Text-Einpassung (Quiz-Titel, Antwort-Buttons, Sticker)
  - `content.js` – Quiz-Inhalte (sinngemäß nach den Checklisten, Stand Dezember 2026)
  - `assets.json`, `qtpl.json`, `mkt.json` – vorgefertigte SVG-Grafiken und Screen-Vorlagen
- `build.py` baut daraus die fertige `index.html` im Hauptordner (eine Datei mit allem drin).
- `index.html` = Ergebnis. **Nie direkt bearbeiten**, immer `python3 build.py` laufen lassen und beide Dateien committen.
- `tests/` – Playwright-Tests (`flow.py` spielt ein Level durch, `anschk.py` misst Antworttexte gegen Sterne/Icons, `fxtest.py` macht Bildfolgen der Effekte nach `/tmp`).

## Regeln
- Nach jeder Änderung: `python3 build.py`, dann mindestens `python3 tests/flow.py` (muss `ERR []` zeigen).
- Bei Text-/Layout-Änderungen an Quiz-Buttons zusätzlich `python3 tests/anschk.py` (muss `ZU ENG: 0` zeigen).
- Animationen per CSS oder Web Animations API, **nicht per SMIL** (lief auf dem Handy der Nutzerin nicht).
- `prefers-reduced-motion` respektieren: Effekte dann aus, nichts darf nur durch eine Animation sichtbar/unsichtbar werden.
- Seite ist fest 390×844 und wird skaliert; Schriften Lilita One + DM Sans (derzeit über Google Fonts).
- Keine Inhalte, Daten oder Links erfinden. Antworten werden nicht gespeichert; die Wall of Westie ist bisher nur lokal.
- Kommunikation mit der Nutzerin auf Deutsch, kurz und gut lesbar.

## Offene Punkte
- Gemeinsame Wall of Westie (Datenbank, Moderation)
- Schriften selbst hosten (Datenschutz)
- Erlaubnis und Originaltexte von Berlin loves WCS
- Rechtlich vollständiges Impressum vor öffentlichem Launch
