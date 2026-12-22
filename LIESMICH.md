# LIFE veröffentlichen – GitHub Pages + kaul-digital.com

Dieser Ordner ist das **Veröffentlichungs-Repository** für LIFE. Er ist genauso aufgebaut wie deine Kaul-Digital-App. Hochgeladen wird **nur dieser Ordner**, nie der ganze Ordner `LIFE-Begleiter`.

| Datei | Wofür |
|---|---|
| `public/` | Die fertige App, so wie sie online geht. **Nicht von Hand ändern**: Sie wird mit `node bauen.js` aus `../app` erzeugt. |
| `bauen.js` | Kopiert `../app` nach `public/`, ohne Tests, und bricht ab, wenn etwas Geheimes dabei wäre, Dateien fehlen, die Versionen nicht passen, der Begleiter nicht lesbar antwortet oder die Krisenkarte mit 112 nicht erscheint |
| `.github/workflows/pages.yml` | Veröffentlicht `public/` bei jedem Hochladen auf GitHub Pages, mit einer zweiten Sicherheitsprüfung |
| `.gitignore` | Sperrt geheime Dateien, Schlüssellisten und Tests für Git |

**Stand 21.12.2026:** online **zum Testen** unter https://pkaul70-source.github.io/life-app/ (Repository https://github.com/pkaul70-source/life-app, öffentlich, Pages über GitHub Actions). **Noch nicht bewerben.** Subdomain life.kaul-digital.com ist noch nicht eingerichtet (Schritt 3).

## ⚠ Vor dem ersten Hochladen

1. **Neues Lizenz-Schlüsselpaar** erzeugen (`../05_Lizenz-Werkzeug/ANLEITUNG.md`). Das jetzige stammt aus der Entwicklung.
2. Die roten Punkte in `../03_Uebergabe/OFFENE_PRUEFUNGEN.md` erledigen: fachliche Prüfung, Rechtstexte, Impressum.
3. Wenn die Verkaufsplattform feststeht: `KAUF_URL` in `../app/js/lizenz-ui.js` eintragen. `bauen.js` erinnert dich daran.

Technisch kannst du LIFE auch vorher schon online stellen, zum Beispiel zum Testen auf echten Handys. Dann aber **nicht öffentlich verlinken oder bewerben.**

## Einmalig einrichten

### 1. Repository bei GitHub anlegen
- Auf github.com mit deinem Konto ein **neues Repository** anlegen, Vorschlag für den Namen: `life-app`.
- Beim kostenlosen GitHub-Konto funktioniert Pages nur mit einem **öffentlichen** Repository. Den App-Code kann man dann auf GitHub lesen. Das ist bei jeder Website so und unkritisch, **solange der geheime Lizenzschlüssel nie hineinkommt.** Dafür sorgen `.gitignore`, `bauen.js` und die Prüfung im Workflow.
- Unter **Settings → Pages → Source** „**GitHub Actions**“ wählen.

### 2. Hochladen (im Ordner `06_Veroeffentlichung`)
```powershell
node bauen.js
```
```powershell
git add .
```
```powershell
git commit -m "LIFE 1.0"
```
```powershell
git remote add origin https://github.com/<dein-konto>/life-app.git
```
```powershell
git push -u origin main
```
Unter **Actions** siehst du den Lauf „LIFE veröffentlichen“. Danach ist LIFE unter `https://<dein-konto>.github.io/life-app/` erreichbar. Alle Pfade sind relativ, das funktioniert also auch im Unterordner.

### 3. Subdomain life.kaul-digital.com
1. Bei GitHub: **Settings → Pages → Custom domain** → `life.kaul-digital.com` eintragen und speichern.
2. Bei Jimdo, in den Domain- bzw. DNS-Einstellungen von kaul-digital.com, einen **CNAME-Eintrag** anlegen:
   - Name/Host: `life`
   - Ziel: `<dein-konto>.github.io`
3. Warten, bis GitHub die Domain erkennt (Minuten bis Stunden). Dann bei GitHub „**Enforce HTTPS**“ anhaken.

**Offen:** Ob dein Jimdo-Paket eigene DNS-Einträge für Subdomains erlaubt, habe ich nicht geprüft. Bitte in Jimdo unter den Domain-Einstellungen nachsehen. Falls nicht, gibt es zwei Auswege:
- die github.io-Adresse verwenden, oder
- die Domain für die Subdomain zu einem Anbieter mit DNS-Verwaltung umziehen. Das ist aufwendiger und sollte vorher gut überlegt sein.

### 4. Auf kaul-digital.com verlinken
- Auf Jimdo eine Seite „LIFE“ anlegen: Beschreibung, Preis, Hinweis „kein Medizinprodukt“, Link **„LIFE öffnen“** auf `https://life.kaul-digital.com/`.
- **Kein iframe-Baustein** wie bei HandwerkerPilot. In einer eingebetteten Seite funktionieren Installation und dauerhafte Speicherung je nach Browser nicht zuverlässig.
- Texte für die Seite: siehe „Was du sagen darfst“ in `../03_Uebergabe/VERKAUFSANLEITUNG.md`.

## Neue Version veröffentlichen

1. In `../app` ändern und alle Tests laufen lassen.
2. Die `VERSION` in `../app/sw.js` **und** `../app/js/pwa.js` gleich hochzählen. `bauen.js` prüft das.
3. `node bauen.js`, dann `git add .`, `git commit -m "LIFE 1.0.1"` und `git push`.
4. Installierte Apps zeigen dann „Eine neue Version von LIFE ist da“.

## Datenschutz

GitHub (US-Anbieter) sieht beim Abruf IP-Adressen und Browserkennung der Besucher. Das gehört in die Datenschutzerklärung, Abschnitt „Aufruf der App / Hosting“ im Entwurf. Ob dafür ein Vertrag mit GitHub nötig ist, gehört zur rechtlichen Prüfung.

## Getestet (21.12.2026, lokal)

- `node bauen.js`: 32 Dateien, Version 1.0.0, keine Tests, nichts Geheimes. Die Kopie ist identisch mit `app/`.
- Schutz greift: Eine Datei mit privatem Schlüssel → Abbruch. Ungleiche Versionen → Abbruch.
- `git add -n` würde nur Workflow, `.gitignore`, `bauen.js` und 32 App-Dateien aufnehmen.
- Gebauter Stand im Browser (Unterordner wie bei github.io): Regression 32/32, Service Worker im richtigen Bereich, Manifest relativ, Tests nicht abrufbar (404).
## Online getestet (21.12.2026, github.io)
- Veröffentlichungslauf grün, inklusive Sicherheitsprüfung
- HTTPS, alle 32 Dateien des Offline-Speichers abrufbar, `sw.js` richtig ausgeliefert (JavaScript), Manifest ok
- `tests/` und das Lizenz-Werkzeug online nicht abrufbar (404)
- Keine Abrufe fremder Server
- Krisenablauf mit 112 und TelefonSeelsorge, Tagebuch speichern, Daten nach Neuladen erhalten, Handyansicht ok
- **Nicht prüfbar:** Offline-Betrieb und Installation. Der Testbrowser der Claude-App kann auf fremden Seiten keinen Service Worker anmelden. Bitte auf einem echten Handy testen: installieren, Flugmodus an, LIFE öffnen.
- **Nicht getestet:** Subdomain (noch nicht eingerichtet)
