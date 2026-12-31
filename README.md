# Findlinge

Ein düsteres Rollenspiel in der Lausitz und im Spreewald, November 2027. 153 eigene Wesen, vierundzwanzig Nebengeschichten, mehrere Enden.

## Auf Cloudflare bringen (alles im Browser)

1. Auf GitHub ein neues Repository `findlinge` anlegen und den Inhalt dieses Ordners hochladen. GitHub nimmt im Browser höchstens 100 Dateien auf einmal. Deshalb in drei Schritten, für jede ZIP-Datei einzeln: entpacken, alles daraus auf der Hauptseite des Repositorys ablegen, bestätigen. Teil 1 ist das Programm, Teil 2 sind die Stimmen (`public/stimme`), Teil 3 sind Musik, Bilder und Bibliotheken (`public/ton`, `public/bild`, `public/vendor`). GitHub fügt die Ordner zusammen. Bei Aktualisierungen Teil 1 immer zuletzt hochladen: Dann liegen Stimmen und Bilder schon bereit, wenn das neue Programm startet. `package.json` und `wrangler.jsonc` müssen ganz oben liegen.
2. Im Cloudflare-Dashboard unter Workers & Pages eine neue Anwendung aus diesem Repository anlegen. Name: `findlinge`. Deploy-Befehl: `npx wrangler deploy`. Ein Build-Befehl ist nicht nötig.
3. Adresse öffnen, in Safari „Zum Home-Bildschirm“ wählen.
4. Im Startmenü „Mit Passkey synchronisieren“, dann „Neuen Passkey anlegen“. Auf weiteren Geräten „Mit vorhandenem Passkey anmelden“. Der Passkey gilt nur für diese Adresse.

Der Speicher (Durable Object mit SQLite) entsteht beim ersten Deploy von selbst. Es ist keine Datenbank und kein Schlüssel einzurichten.

## Ohne Netz spielen

Beim ersten Öffnen legt das Spiel Programm, Bilder und Musik auf dem Gerät ab (rund 10 MB). Danach startet es auch ohne Netz, am besten vom Home-Bildschirm. Stimmen kommen beim Spielen dazu. Wer alle auf einmal möchte: Einstellungen, „Offline spielen“, „Jetzt laden“ (rund 36 MB). Spielstände liegen immer zuerst auf dem Gerät und werden mit dem Passkey abgeglichen, sobald wieder Netz da ist.

## Am Computer spielen

Dieselbe Adresse in Chrome, Edge, Safari oder Firefox öffnen. Das Spiel erkennt Maus und Tastatur, vergrößert Schrift und Felder passend zum Fenster und blendet die Knöpfe aus. Als eigenes Programm: in Chrome und Edge „App installieren“, in Safari „Zum Dock hinzufügen“.

W A S D oder Pfeiltasten laufen, Umschalt rennen, E handeln, 1 bis 9 Antworten, Esc zurück, M Karte, Tab Menü, F Vollbild, H alle Tasten. Maus und Gamepad gehen auch.

## Schutz

- Spielstände auf dem Server sind nur mit deinem Passkey erreichbar. Es gibt keine Passwörter und keine E-Mail-Adressen.
- Das Spiel selbst kann jeder öffnen, der die Adresse kennt. Suchmaschinen werden abgewiesen.
- Wer nicht möchte, dass Fremde einen Passkey anlegen und Speicher belegen: in Cloudflare unter Settings, Variables and Secrets das Geheimnis `ZUGANG` mit einem eigenen Wort anlegen. Neue Passkeys brauchen dann dieses Wort, vorhandene nicht.
- Die Regeln für den Browser stehen in `public/_headers`, die Bremse gegen massenhafte Anfragen in `src/worker.js`.

## Aufbau

| Datei | Inhalt |
|---|---|
| `public/js/geschichte.js` | Handlung, Gespräche, Entscheidungen, Enden |
| `public/js/gespraeche.js` | Themen je Person, Leute auf der Straße, Trauer |
| `public/js/kapitel.js` | Ermittlung, Kapitel je Seite, Zeit nach dem Landtag |
| `public/js/neben.js`, `neben2.js` | Nebengeschichten, Fährten, Zusammenleben mit Tieren |
- `js/szenendinge.js`: Jacke, Koffer, Spritzen, Lampe, Tuch, Schatten am Fenster
- `js/kabine.js`: kleines Bild der sprechenden Person bei Autofahrten
- `js/moebel.js`, `js/strasse.js`: Möbel, Straßenausstattung; `js/szenenbild.js`, `js/requisiten.js`: Szenenbilder zu Gesprächen; `js/wegweiser.js`: wohin die Handlung führt, genau oder nur ungefähr (Karte in `js/karte.js`)
- `js/fahrzeug.js`: Autos; `js/fahrten.js`: Dienstwagen und Fahrszenen; `js/laeden.js`: Konsum, Hofladen, Nahkauf
| `public/js/vorspann.js`, `public/bild/` | Gemalter Vorspann und seine Bilder |
| `public/js/hand.js`, `public/bild/hand-*.webp` | Gemalte Bilder für Handgriffe: nähen, verbinden, Besteck, Mikroskop |
| `public/js/blasen.js` | Sprechblasen und Erzählkästen: Form, Platz im Bild, Zeiger zur sprechenden Person |
| `public/js/haende.js`, `handform.js` | Hände aller Figuren: Form, Gelenke, Griffe um Gegenstände |
| `public/js/tuer.js` | Türen in Innenräumen |
| `public/js/regie.js` | Gemeinsame Helfer für Szenen |
| `public/js/orte.js` | Orte und Innenräume als Beschreibung |
| `public/js/zwischenorte.js` | Zehn Durchgangsorte, Verbindungen zwischen allen Orten, Grenzbrücke |
| `public/js/netz.js` | Straßennetz: Entfernungen, kürzester Weg, Sprit, Fahrzeit, Versorgung |
| `public/js/hof.js` | Brennholz, Holzstapel am Waldweg und Mülltonnen |
| `public/js/fernglas.js` | Das Fernglas von Herrn Nowotnik, um den Hals oder auf dem Tisch |
| `public/js/strecke.js` | Grubenlokomotiven, Wagen, Gleise, Zelte, Grenzsperren, Feuerturm, Tankstelle und Ähnliches |
| `public/js/neben3.js` | Nebengeschichten und Begegnungen unterwegs |
| `public/js/daten.js` | Wesen, Attacken, Gegenstände |
| `public/js/arten.js` | 95 weitere Wesen, Vorkommen nach Ort, Tageszeit und Wetter |
| `public/js/kampf.js` | Kampfregeln |
| `public/js/welt.js` | Baut aus einem Ort die 3D-Szene, Licht, Wetter |
| `public/js/einrichtung.js` | Häuser, Läden, Möbel |
| `public/js/rig.js` | Gelenke und Bewegungsarten |
| `public/js/steuerung.js` | Steuerung am Handy |
| `public/js/tastatur.js` | Steuerung am Computer: Tastatur, Maus, Gamepad |
| `public/js/lage.js` | Querformat am Handy, Fenstergröße am Computer |
| `public/js/offline.js`, `public/sw.js` | Spielen ohne Netz |
| `public/js/fuhrpark.js`, `raeder.js` | Panzer, Lastwagen, Bagger, Feldküche, Kähne; Räder aller Autos |
| `public/js/tieroptik.js` | Oberfläche der Tiere: Fell, Licht |
| `public/js/menschen.js`, `wesen.js` | 3D-Modelle, vollständig aus Code |
| `public/js/gangdaten.js`, `gestendaten.js`, `kleinzeug.js` | Bewegungsdaten für den Gang je Tempo; aufgenommene Gesten beim Reden; Gegenstände für Hand und Nahaufnahme |
| `public/js/ton.js` | Filmmusik, die sich beim Spielen komponiert |
| `public/js/haupt.js` | Steuerung, Kamera, Tagesablauf, Menüs |
| `public/js/stand.js` | Spielstand, lokal und in der Wolke |
| `src/worker.js` | Auslieferung, Passkey, Speicherstände |

Bei Änderungen in `public/sw.js` die Versionsnummer in der ersten Zeile (`findlinge-…`) erhöhen.

## Lizenzen

three.js (MIT), Schrift Barlow Condensed (SIL Open Font License). Instrumentenaufnahmen aus VSCO 2 Community Edition und VCSL (beide CC0). Die Bewegungen beim Gehen, Laufen, Drehen, Stehen, Heben, Bücken und Gestikulieren beruhen auf der frei nutzbaren Bewegungssammlung der Carnegie Mellon University (mocap.cs.cmu.edu, gefördert durch NSF EIA-0196217). Alles andere ist für dieses Spiel entstanden.
