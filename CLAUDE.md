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
  - `figs.json` – gezeichnete Figuren (Aquarell-Teilsets als WebP: Körper, Köpfe, Hände, Einzelkörper fürs Zimmer). Gemeinsames Koordinatensystem 704×731. `swapFigs`/`swapSolo` in `fx.js` ersetzen damit die alten Vektorfiguren auf Startscreen (beide + Handschlag) und im Zimmer (nur die gewählte Rolle); Körper atmen (`.fig`), Köpfe nicken (`.head`). Startscreen außerdem mit Aquarell-Hintergrund (inkl. Titel), gemalten Sprechblasen und Buttons (`bg`, `bubL/bubF`, `btnEmpty/btnWall/btnInfo` in `figs.json`). Der „Tippe“-Button wählt abwechselnd Leader/Follower und kippt dabei hin und her (`tipToggle`).
- `build.py` baut daraus die fertige `index.html` im Hauptordner (eine Datei mit allem drin).
- `index.html` = Ergebnis. **Nie direkt bearbeiten**, immer `python3 build.py` laufen lassen und beide Dateien committen.
- `manifest.webmanifest` und `sw.js` (installierbare Web-App/PWA) werden ebenfalls von `build.py` erzeugt. **Nie direkt bearbeiten.** Die App läuft installiert im Vollbild (`display: fullscreen`). Der Service Worker lädt immer zuerst aus dem Netz, der Cache dient nur offline als Notfall; der Cache-Name enthält die Build-Version.
- `assets/icon/` – App-Icon (Schlüssel mit Schwung, mit Adobe Firefly erstellt): `icon-original-1024.png` ist die Quelle, daraus sind alle Größen abgeleitet (normal, maskable für Android, Apple-Touch-Icon, Favicons).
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
- Samsung Internet färbt die Seite im Dunkelmodus um (SVG und Bilder werden verfälscht, nur direkt gezeichnete Canvas-Flächen bleiben korrekt; der Browser meldet den Dunkelmodus NICHT, auch nicht in der installierten App). Testseite: darktest.html. Stand 03.12.2026: Für alle Samsung-Internet-Nutzer erscheint beim Start ein Hinweis („Komische Farben?“) mit Checkbox „Nicht mehr anzeigen“ (localStorage `wcsNoSamsungHint`). Echte Lösung wäre Canvas-Umbau oder eigene Android-Hülle; für das Hobbyprojekt vorerst nicht geplant.
- Gemeinsame Wall of Westie (Datenbank, Moderation)
- Schriften selbst hosten (Datenschutz)
- Erlaubnis und Originaltexte von Berlin loves WCS
- Rechtlich vollständiges Impressum vor öffentlichem Launch

  - Aquarell-Umbau Teil 2 (Dez. 2026), alles über `figs.json` + Code in `fx.js`/`screens2.js`/`app.js`:
    - Levelauswahl: `lvBg` (Hintergrund mit Titelschild), `lvB1–4` (Abzeichen), `lvSignL/lvSignF` (Rollenschild rot/grün), `lvBack`; Umbau in `swapLevelArt`, Rollenschild in `lvRoleSign`. Texte sind an Neigung und Mitte der gemalten Rahmen ausgerichtet.
    - Startbildschirme (confirm): `cfBg1–4` (Strahlen, aus einem Bild umgefärbt, drehen sich um 195/330), `cfB1–4` (Abzeichen), `cfRoleL/cfRoleF`, `cfStart`, `cfX`; Umbau in `lvAnimate` (screens2.js).
    - Kopfzeile (`topBadges`): `cfB*` + Rollenband. Schließen-Knöpfe nutzen `cfX` (Klasse `.round.xi`).
    - Titelscreen: Sprechblasen `bubYL/bubYF` mit weichem Schlagschatten; Hände `hands` schwingen mit (`.hands`, Keyframes `hsw`).
    - Zimmer L1–3: `roomBg` (Regal liegt auf der alten Regalhöhe), `roomPlank` als Layer über der Diskokugel (Marker `<!--PLANK-->`), Ghettoblaster/Kassette in L3 auf dem Boden.
    - Themen-Icons `ic_*` und Schilder `lb_*` ersetzen per IIFE am Ende von `fx.js` alle Vorkommen (A.icons, Zimmer, Q-Vorlagen, MK-Vorlagen). Figur-Sockel zeigt `L<level>` (`text.lvn`, gesetzt im `render`-Wrapper).
  - Wall of Westie (echt, geteilt): `netlify/functions/wall.mts` (Pfad `/api/wall`, Netlify Blobs; GET Liste, POST neu, PUT ersetzen, DELETE entfernen). Sticker-Daten stecken im Blob-Schlüssel (`id~ts~idx~R~lvl~s<platz>~name`; feste Plätze, freie Plätze werden beim nächsten Kleben wieder belegt), Geheimnis pro Sticker als SHA-256 im Store `wall-of-westie-tokens`. Wortfilter + max. 6 neue Sticker pro IP/Stunde. Admin-Löschen mit Header `x-admin-key` = Umgebungsvariable `WALL_ADMIN_KEY` (Netlify, Scope Functions); Verwaltungsseite `wall-admin.html`.
  - Frontend `src/wall.js`: lädt die Wand, klebt/ersetzt/entfernt den eigenen Sticker, merkt ihn in localStorage (`wcs-wall-own`), Layout in 3 Spalten (älteste oben). Hinweistexte: Quiz-Antworten werden nicht gespeichert, Name/Rolle/Level sind öffentlich.

