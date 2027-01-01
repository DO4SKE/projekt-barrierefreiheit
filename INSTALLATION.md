# Installation und Prüfung – Version 0.1.0

## Voraussetzungen

Ausschließlich eine neue, isolierte Home-Assistant-OS-Test-VM auf AMD64 verwenden. Keine vorhandene produktive Installation verändern. Benötigt werden Supervisor mit App-Store, Internet für Image-Build und optionale Kartenanzeige sowie Zugriff auf das lokale App-Verzeichnis der Testinstanz. Home Assistant Container allein hat keinen Supervisor/App-Store. Es wird keine Portfreigabe am Router benötigt.

## Lokale Installation in Home Assistant

1. Repository auf den Entwicklungsrechner entpacken. Keine Zugangsdaten eintragen.
2. Auf der separaten Testinstanz über eine bereits für diese Testumgebung eingerichtete Dateiübertragung den Ordner **app** vollständig nach **/addons/projekt_barrierefreiheit/** kopieren. /addons ist der lokale App-Ordner des Supervisors; nicht /config/addons. Nur diesen neuen Ordner verwenden. Falls ein Dateiübertragungswerkzeug erst eingerichtet werden muss, ausschließlich in der Test-VM und ohne Router-Portfreigabe vorgehen.
3. Unter Einstellungen → Apps (in älteren Oberflächen Add-ons) → App-Store nach Updates suchen/neu laden. Unter „Lokale Apps“ Projekt Barrierefreiheit öffnen.
4. Installieren wählen. Supervisor baut das AMD64-Image lokal aus app/Dockerfile. Der erste Build benötigt Netzwerkzugriff auf ghcr.io und Alpine-Paketquellen. Build-Protokoll kontrollieren.
5. Starten wählen. „Beim Booten starten“ ist absichtlich zunächst aus. „In Seitenleiste anzeigen“ aktivieren. „Weboberfläche öffnen“ wählen.
6. Die Seite muss Version 0.1.0 und eine zunächst leere Kartenfläche anzeigen. „OSM-Karte laden“ aktiviert die Kacheln. Attribution muss sichtbar bleiben.
7. Zoom +/−, Ziehen, Richtungsschaltflächen und Pfeiltasten in der fokussierten Karte prüfen. System/Hell/Dunkel auswählen. Danach die Abnahmecheckliste in docs/ABNAHME.md ausfüllen.

Repository: https://github.com/DO4SKE/projekt-barrierefreiheit. Diese HTTPS-URL lässt sich im Test-App-Store unter Repositories hinzufügen. repository.yaml liegt bei. Der bisher tatsächlich getestete Installationsweg ist die lokale Übertragung über File Explorer; eine Neuinstallation aus GitHub muss gesondert geprüft werden.

## Fehlerdiagnose

- App fehlt: Ordnerpfad, config.yaml und AMD64-Architektur prüfen; App-Store aktualisieren.
- Buildfehler: GHCR-/Alpine-Erreichbarkeit und vollständige kopierte Dateien prüfen. Nicht Schutzmodus oder Rechte erweitern.
- HTTP 403 bei direktem Zugriff ist beabsichtigt. Ausschließlich Ingress verwenden. Es gibt keinen freigegebenen App-Hostport.
- Leere Karte: zuerst bewusst aktivieren; Internet und Browserstatus prüfen. OSM kann Anfragen begrenzen. Nicht wiederholt massenhaft neu laden.
- Ingress-Fehler: App-Protokoll und Supervisor-Netz prüfen. Der Server erlaubt nur 172.30.32.2 als tatsächlichen Peer; keine Client-Header zur Umgehung hinzufügen.

## Ohne Home Assistant lokal testen

Node.js 22 oder neuer installieren, empfohlen 24. Im Projektordner:

    node --test tests/*.test.mjs
    node app/server.mjs

http://127.0.0.1:8099 öffnen. Der Server bindet standardmäßig ausschließlich an Loopback. Beenden mit Strg+C. Keine npm-Pakete erforderlich. Nicht mit HOST=0.0.0.0 öffentlich betreiben; der lokale Modus hat keine eigene Anmeldung.

## Optionaler Containercheck auf Entwicklungsrechner mit Docker

    docker build --platform linux/amd64 -t projekt-barrierefreiheit:0.1.0 app
    docker run --rm -p 127.0.0.1:8099:8099 -e HA_INGRESS=0 projekt-barrierefreiheit:0.1.0

Die explizite Umgebungsvariable deaktiviert nur für diesen lokalen Container den Ingress-Filter. Keine solche Änderung in Home Assistant vornehmen. Bei belegtem Port vorher den lokalen Node-Server beenden. Containerbeendigung mit Strg+C.

## Deinstallation

Nur die neue Test-App stoppen und über den App-Store deinstallieren. Anschließend bei Bedarf ausschließlich den zuvor angelegten lokalen App-Ordner entfernen. Es werden keine bestehenden HA-Konfigurationen oder OSM-Daten verändert.

## Im Test erfolgreich verwendeter Weg: File Explorer über Ingress

Am 10.12.2026 mit Home Assistant OS 18.4 / AMD64, Core 2026.12.1 und Supervisor 2026.12.0 geprüft:

1. Ausschließlich in der separaten Testinstanz **File Explorer** aus **Home Assistant Community Apps** installieren. In seiner Netzwerkkonfiguration direkte Ports deaktiviert lassen; keine Portnummer zuweisen. Anmeldung über Home Assistant eingeschaltet lassen.
2. File Explorer starten und über „Benutzeroberfläche öffnen“ aufrufen. Quelle **local_apps** wählen.
3. Datei-Aktionen → Hochladen → Ordner/Mappe. Aus diesem Projekt ausschließlich den vollständigen Ordner **app** wählen und den Browser-Ordnerupload bestätigen. Danach müssen unter local_apps/app das Dockerfile, config.yaml, server.mjs und public liegen. Keine Dateien nach config oder ssl kopieren.
4. App-Store → Menü → Nach Updates suchen. Unter Local apps **Projekt Barrierefreiheit 0.1.0** installieren. Der Supervisor baut das Image lokal.
5. App starten; „In Seitenleiste anzeigen“ einschalten. Nach Abschluss des Starts die Oberfläche über Ingress öffnen. Keine Hostportfreigabe nötig.
6. Karte bewusst laden; Zoom, Verschieben, Theme und Versionsanzeige prüfen. Fehler und offene Prüfungen im TESTBERICHT.md nachlesen.
7. File Explorer nach abgeschlossener Übertragung stoppen und dessen „Beim Systemstart starten“ deaktivieren. Die Projekt-App kann weiterlaufen; ihr Autostart und automatische Updates sind zunächst aus.

Nur das im aktuellen ZIP enthaltene korrigierte Dockerfile verwenden: Sein CMD beginnt mit **/command/with-contenv**. Ohne diesen Eintrag können S6-Umgebungsvariablen fehlen und Ingress 502 melden. Nach einer Quellkorrektur im App-Ordner über die Projekt-App → Steuerung → Menü → **Neu aufbauen** gehen; ein einfacher Neustart übernimmt keine Änderungen am Image. Die anfängliche S6-Warnung zu einem leeren s6-rc.d-Verzeichnis ist im Testbericht dokumentiert.

Dateiübertragung über eine Windows-Ordnerauswahl kann eine manuelle Uploadbestätigung erfordern. Es wird weder ein neuer Home-Assistant-Benutzer noch ein Langzeittoken benötigt, wenn eine bereits angemeldete lokale Browsersitzung verwendet wird.

## Alternative: Installation aus dem veröffentlichten GitHub-Repository

1. In einer separaten AMD64-Testinstanz Einstellungen → Apps → App-Store öffnen.
2. Menü → Repositories öffnen und https://github.com/DO4SKE/projekt-barrierefreiheit hinzufügen.
3. Store aktualisieren, unter Projekt Barrierefreiheit die App Version 0.1.0 öffnen und installieren. Der Supervisor baut das Image aus dem veröffentlichten Quelltext.
4. Starten, Seitenleisteneintrag aktivieren und über Ingress öffnen. Danach dieselben Prüfungen wie oben durchführen; keine Ports oder zusätzlichen Rechte einrichten.

Dieser alternative Store-Installationsweg ist dokumentiert, aber auf der bestehenden Testinstanz nicht zusätzlich ausgeführt. Die dort bereits installierte lokale App wurde unverändert weitergeprüft. Ein Repository-Wechsel erzeugt eine andere Supervisor-App-Identität; lokale und Repository-Installation sind getrennte Installationen.

## Bestätigter Sicherheitsneubau – 11.12.2026

Die lokale Testinstallation wurde mit den Sicherheitskorrekturen erfolgreich neu gebaut und nachgetestet. Dockerfile aktualisiert die Pakete innerhalb von Alpine 3.24 und entfernt ungenutztes tempio; server.mjs fängt ungültige Anfrageziele ab. Die endgültigen technischen Klartextfehler verwenden keine Umlaute, damit sie auch bei entfernten charset-Angaben korrekt erscheinen. Keine zusätzlichen Ports erforderlich. Ablauf und verbleibende Grenzen stehen im TESTBERICHT.md; Wiederaufnahmepunkt in DEVELOPMENT_STATUS.md.

## App-Optionen ab 0.3.1

In der Konfiguration der App (Reiter Konfiguration) gibt es zwei optionale Einträge:

- `melde_url`: Adresse des Meldedienstes, mit `http://` oder `https://`. Ohne Eintrag lässt sich der Meldedialog nur ansehen.
- `overpass_url`: eigener Overpass-Server, zum Beispiel `http://overpass.example.org:8080`. Der Pfad `/api/interpreter` wird ergänzt, wenn er fehlt. Ohne Eintrag fragt die App nur `overpass-api.de`.

Die Adressen gehören nur in diese Optionen, nie in Dateien des Repositorys. Die Optionen werden beim Start der App gelesen. Erscheinen neue Optionen nach einer Aktualisierung nicht, hilft: App deinstallieren, im App-Store „Nach Updates suchen“, App neu installieren.

> Hinweis ab 0.3.1: Der folgende Abschnitt zum BusyBox-Backport beschreibt den Stand von 0.1.0 bis 0.3.0. Seit 0.3.1 gibt es keinen Ordner `backport` mehr, siehe `docs/BUSYBOX-BACKPORT.md`.

## BusyBox-Backport innerhalb 0.1.0

Der vollständige Ordner **app** umfasst jetzt auch **backport/** mit vier Dateien. Beim Übertragen keine davon auslassen: Dockerfile allein reicht nicht. Anschließend weiterhin **Neu aufbauen**, nicht nur neu starten. Der Quellbau dauert deutlich länger als der frühere reine Paketabruf und benötigt Internet für offizielle Quellen/Pakete. Zusätzliche Hostports, Laufzeitrechte oder HA-API-Freigaben werden nicht benötigt.

Der Build stoppt bewusst, wenn Alpine inzwischen einen anderen BusyBox-Stand liefert. Nicht den Versionsguard entfernen; zuerst den offiziellen Fix beziehungsweise einen neu geprüften Backport verwenden. Buildablauf, Quellen, Lizenz und Diagnose: [BusyBox-Backport](docs/BUSYBOX-BACKPORT.md). Bei fehlgeschlagenem Neubau den vorhandenen Quellstand bewahren und die Projekt-App mit dem zuvor vorhandenen Image wieder starten; keine HA- oder Netzwerkänderungen vornehmen. Bei bereits installiertem neuem Image nur einen dokumentierten, zuvor gesicherten Quellstand neu bauen, falls ein Rückbau tatsächlich nötig ist.

Der BusyBox-Backport wurde am 11.12.2026 auf der isolierten AMD64-Testinstanz erfolgreich neu gebaut (Supervisor 00:47:11 Europe/Berlin) und gestartet. Ingress, Kartenbedienung, Themes und Fehler-/Healthantworten nachgetestet. Der Build benötigt hier etwa fünf Minuten; Dauer abhängig von Hardware/Netz. File Explorer abschließend gestoppt. Vollständiges Protokoll im TESTBERICHT.md.

## UI-Korrekturen M9-01 und TB-01

Der Quellstand enthält innerhalb 0.1.0 weitere UI-Korrekturen: [Beschreibung](docs/UI-KORREKTUREN-0.1.0.md). Sie wurden auf ausdrücklichen Folgeauftrag auf der isolierten Testinstanz installiert: vollständigen App-Ordner mit 15 Dateien übertragen, Neu aufbauen; Supervisor-Erfolg am 11.12.2026 02:52:37 Europe/Berlin. Desktop-Nachtest einschließlich Kachelausfall und Wiederherstellung bestanden, File Explorer danach gestoppt. Kein erneuter Neubau auf dieser Testinstanz nötig. Pixel-/TalkBack-Nachtests für M9/S5 bleiben offen. Keine zusätzlichen Ports oder Rechte erforderlich.
