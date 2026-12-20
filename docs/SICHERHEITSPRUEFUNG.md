# Sicherheitsprüfung – Projekt Barrierefreiheit 0.1.0

> **Hinweis 19.12.2026 (0.3.1):** Der eigene BusyBox-Backport ist entfallen, weil Alpine den Fix ab 1.37.0-r35 selbst liefert. Befunde und Nachweise unten beschreiben den Stand bis 0.3.0. Für 0.3.1 liegen noch keine neuen Scan-Ergebnisse vor.

Prüfzeitraum: 10.–11.12.2026. **Prüfungen durchgeführt, keine uneingeschränkte Sicherheitsfreigabe.** Der korrigierte Quellstand und sein unabhängiger AMD64-CI-Build bestehen die unten beschriebenen Prüfungen. Im ursprünglichen Scan-Schritt blieb die HA-Testinstallation unverändert. Am 11.12.2026 wurden die Sicherheitskorrekturen auf ausdrücklichen Auftrag installiert und nachgetestet; siehe Nachtrag unten. Der konkrete Image-Stand dieser Installation wurde nicht über Host-/Dockerzugriff ausgelesen.

## Ergebnisse

| Prüfung | Ergebnis und Grenze |
| --- | --- |
| Echte HA-Instanz ohne Anmeldung | Frische Inkognito-Sitzung: Ingress-Startseite und app.mjs jeweils 401 Unauthorized; Seitenleistenroute fordert Anmeldung. Anschließend Prüffenster geschlossen, Eigentümersitzung erhalten. |
| App-Konfiguration auf HA | Version 0.1.0 läuft, keine Konfigurations-/Hostportfelder. Sichtbare HA-Sicherheitsbewertung 7/8; keine eigenständige Sicherheitszertifizierung. |
| Direkter Zugriff aus zweitem Container | HTTP 403 trotz gefälschtem X-Forwarded-For und X-Ingress-Path. Getrennte Container auf einem temporären CI-Docker-Netz, keine Hostports. |
| Laufender Prozess | Tatsächliche Node-App-UID 65534 im CI-Container; S6-Init davon getrennt als root. |
| HTTP- und Dateischutz | Schreibmethoden, nicht freigegebene Dateien und Traversalversuche abgewiesen; gefälschte Proxy-Header umgehen den Peerfilter nicht. |
| Ungültige Anfrageziele | Neuer Fehler lokal reproduziert, anschließend behoben. Elf automatisierte Tests einschließlich HTTP-400-Antwort und weiterhin erreichbarem Healthpfad bestanden. |
| Image-Schwachstellenscan | Grype 0.122.1, gültige Datenbank vom 10.12.2026; vollständige Befunde und genaue Ausnahmen dokumentiert. BusyBox-CVE durch geprüften Quellbackport korrigiert; Rohbefunde bleiben sichtbar. Aktueller Nachweis: security/scan-backport.json. |
| Source-Musterprüfung | Keine privaten Instanzadressen, Ingress-Sitzungs-URLs, üblichen GitHub-Tokenpräfixe oder privaten Schlüsselmarker gefunden. Das ersetzt keinen vollständigen Secret-Scanner. |
| Nichtadmin | App-Nutzung und sichtbare Verwaltungsroutensperren bestanden; sofortiger Ingress-Entzug nach HA-Abmeldung nicht bestanden. Ergebnis in [NICHTADMIN-TEST.md](NICHTADMIN-TEST.md). |

Erfolgreicher Sicherheitslauf: https://github.com/DO4SKE/projekt-barrierefreiheit/actions/runs/48616686462, Code-Commit 2b1d493e13a761a002f20e1aa2fe0255fe6c07d6. Die Rohberichte verbleiben zusätzlich 30 Tage als GitHub-Actions-Artefakt security-evidence. Dauerhaft dokumentierte Auszüge: [vor Korrektur](security/scan-before.json), [nach Korrektur](security/scan-after.json), [Einzelbewertungen](security/REVIEW.json).

## Gefundener Fehler im eigenen Webserver

Ein rohes HTTP-Anfrageziel wie `//[` löste bei der URL-Auswertung einen nicht abgefangenen Fehler aus. Ein eigens dafür gestarteter lokaler Testprozess brach mit Exitcode 1 ab. Auf der HA-Instanz wurde kein Absturzversuch ausgeführt. Im Ingress-Modus werden fremde Socket-Peers bereits vorher abgewiesen; aus einer autorisierten Ingress-Sitzung wäre der betreffende Codepfad grundsätzlich erreichbar.

Die URL-Auswertung fängt ungültige Ziele nun ab und antwortet HTTP 400. Ein Regressionstest sendet drei ungültige rohe Ziele und prüft nach jeder Antwort die weitere Erreichbarkeit. Kein Umgehen des Ingress-Schutzes, keine zusätzlichen Rechte oder Ports.

## Scanner, Lieferkette und Paketkorrekturen

Der Scanner läuft ausschließlich auf einem flüchtigen GitHub-Runner. Das offizielle Linux-AMD64-Releasearchiv von Anchore Grype 0.122.1 wird vor Ausführung gegen SHA-256 `f1ba7e2917ee1395618de20a98da0aa7c0fb1788927797651047c50502a37538` geprüft. Diese Prüfsumme wurde gegen die GitHub-Release-Asset-Metadaten verifiziert; das ist keine unabhängige Hersteller-Signaturprüfung. Quellen: https://github.com/anchore/grype/releases/tag/v0.122.1 und https://oss.anchore.com/docs/reference/grype/cli/.

Keine Image- oder HA-Daten werden an einen kostenpflichtigen Scandienst hochgeladen. Die Schwachstellendatenbank wird heruntergeladen und lokal auf dem Runner angewendet. Checkout, Node-Setup und Artefakt-Upload sind auf Release-Commits gepinnt. Workflow-Rechte bleiben contents:read; Checkout speichert keine Git-Zugangsdaten. Die App selbst erhält keine Scanner-Abhängigkeit.

Der erste Scan meldete 39 Paketbefunde zu 26 verschiedenen Advisory-IDs: 0 kritisch, 21 hoch, 15 mittel, 3 niedrig. Im Docker-Build werden nun die bestehenden Alpine-3.24-Pakete vor Installation von Node aktualisiert. Dadurch verschwinden unter anderem bekannte Befunde zu OpenSSL, libxml2 und BusyBox. Es erfolgt kein Wechsel auf einen anderen Alpine-Zweig.

Ein hoher Go-Standardbibliotheksbefund lag im ungenutzten Basisimage-Hilfsprogramm `/usr/bin/tempio` (GO-2026-5972). Die Node-Anwendung benötigt keine Templateverarbeitung. Das Programm wird deshalb aus dem endgültigen Dateisystem entfernt. Start, Ingress-Peersperre und Prozess-UID sind danach erneut geprüft. Der Containercheck bestätigt die Abwesenheit von tempio und einer SQLite-CLI im gesamten PATH. Quelle zum Go-Befund: https://go.dev/issue/80405.

## Aktuelle Scanbefunde nach BusyBox-Backport

| Advisory | Scannerbewertung | Betroffene Pakete | Bewertung dieses Images |
| --- | --- | --- | --- |
| CVE-2026-119586 | Hoch | sqlite-libs 3.54.1-r0 | Nicht betroffen: CVE betrifft .recover im SQLite-Kommandozeilenprogramm und das Weiterleiten seiner Ausgabe an sqlite3. CLI fehlt; Anwendung verwendet weder SQLite noch .recover. Abwesenheit wird in CI geprüft. |
| CVE-2024-9410 | Mittel | ada-libs 4.0.0-r0 | Falsche Produktzuordnung: CVE betrifft Ada.cx Sentry von Ada Support; Alpine ada-libs ist der C++-URL-Parser ada-url. |
| CVE-2025-60876 | Mittel | busybox, busybox-binsh, ssl_client, jeweils 1.37.0-r32001 | Behoben durch eigenen, binär geprüften Backport des SUSE/Debian-Patches. CPE-Matching ignoriert die Paketrevision und meldet weiterhin 1.37.0; nur exakt diese eigene Revision ist als fixed bewertet. Referenz reproduziert Header-Injektion; gepatchte Binärdatei blockiert vor Verbindungsaufbau. |

Die Rohzählung bleibt sichtbar: **0 kritisch, 1 hoch, 4 mittel, 0 niedrig**. Nach zwei genauen, versionsgebundenen Nichtbetroffenheitsbewertungen und drei versionsgebundenen Backport-Fixbewertungen bleiben **0 handlungsrelevante bekannte Scannerbefunde**. Das ist keine Garantie der Schwachstellenfreiheit. Keine generelle CVE-Unterdrückung und kein „nur behobene Schwachstellen anzeigen“-Filter. Neue oder andere hohe/kritische Befunde lassen CI fehlschlagen. Ausnahmen müssen bei Änderungen an Paketversionen oder Image-Inhalt erneut geprüft werden.

Primärquellen der Einzelbewertungen (am 10.12.2026 über die CVE-API abgerufen):

- https://cveawg.mitre.org/api/cve/CVE-2026-119586
- https://cveawg.mitre.org/api/cve/CVE-2024-9410
- https://cveawg.mitre.org/api/cve/CVE-2025-60876
- https://pkgs.alpinelinux.org/package/v3.24/main/x86_64/ada-libs
- https://secdb.alpinelinux.org/v3.24/main.json

## Historischer Imagenachweis vor BusyBox-Backport

Grype 0.122.1; Datenbankschema v6.1.10, gebaut 2026-12-10T06:26:23Z, valid=true. Scanzeit 2026-12-10T18:30:28Z. Alpine 3.24.4, amd64, Node-Paket 24.22.3-r0. Image-Config-ID laut Scanner: sha256:ea29ef4f7694fe4bfefbed6a72be81a81764c0ad7b2d01474809eb6aecebb5bd. Manifest-Digest laut Scanner: sha256:2fd9a5d44a37babfaba6a406cb931ad1715734ef087a3481e7a4023160d0bbeb. Docker meldete für den lokalen Imageindex sha256:11246334b226fdeedeceee035cf693108acc93c6608a7ed5595ef89d2a0fdadd. Diese unterschiedlichen Objektarten nicht miteinander oder mit dem HA-Build verwechseln.

## Grenzen und Übernahme in die Testinstanz

Der Scan erfasst bekannte Paket-/Binärbefunde im endgültigen Image-Dateisystem, keinen vollständigen Penetrationstest, keine Garantie der Schwachstellenfreiheit und keinen Scan des HA-Hosts oder des separat installierten File Explorers. Das entfernte Programm kann weiterhin in einer unteren Image-Schicht enthalten sein; der Scan verwendet das endgültige zusammengesetzte Dateisystem. Basisimage und Alpine-Paketquellen bleiben veränderlich, spätere Builds können andere Ergebnisse liefern.

Die HA-Testinstanz ist über HTTP erreichbar; ihr LAN-Verkehr ist nicht transportverschlüsselt. Diese Prüfung richtet weder TLS noch externe Zugänge ein. Nur im vorgesehenen isolierten Testnetz verwenden.

Die tatsächliche HA-Container-UID, sein Image-Digest/Paketinventar und ein fremder interner HA-Container als Anfragequelle sind über die vorhandene Oberfläche nicht nachgewiesen. Dafür wären zusätzlicher Host-/Dockerzugriff oder zusätzliche Berechtigungen nötig. Es wurden weder neue privilegierte Werkzeuge noch Ports dafür eingerichtet. Der unabhängige CI-Test ergänzt diese Nachweise, ersetzt sie auf HA nicht.

Historischer Stand vor dem Rollout: Die Sicherheitskorrekturen waren im Repository und ZIP enthalten, noch nicht im laufenden HA-Image. Dieser Stand ist durch den ausdrücklich autorisierten Rollout am 11.12.2026 überholt. AGENTS.md verlangt: „Sicherheitsupdates prüfen; Updates nicht automatisch auf Test- oder Produktivinstanzen ausrollen.“ Für eine bewusst freigegebene Übernahme die korrigierten Dateien Dockerfile und server.mjs im lokalen App-Quellordner ersetzen, ausschließlich die Projekt-App neu aufbauen und Start/Ingress erneut prüfen. Ein einfacher Neustart übernimmt keine Image-Änderungen. File Explorer ist weiterhin gestoppt; keine Installations- oder Rechteänderungen an HA während dieser Sicherheitsprüfung.

## Ergänzung: Nichtadmin- und Abmeldetest

Am 10.12.2026 mit einem vom Betreiber angelegten regulären Benutzer im separaten Inkognito-Fenster geprüft. App, Karte, Zoom, Verschieben, Theme und Neuladen funktionieren. Die vier direkten Verwaltungsrouten werden zum vorhandenen Dashboard umgeleitet; keine schreibenden Backend-API-Aufrufe getestet. Die Eigentümersitzung bleibt funktionsfähig.

**Abweichung:** HA-Abmeldung sperrt den normalen App-Pfad, beendet aber den bereits gültigen direkten Ingress-Zugriff im selben Browserkontext nicht sofort. Auch erzwungenes Neuladen zeigte weiterhin die App. Nach Schließen aller privaten Fenster und Öffnen einer neuen privaten Sitzung lieferte dieselbe Ingress-Adresse 401. Das ist eine dokumentierte Grenze des geprüften Sitzungsmodells und verhindert die vollständige Abnahme des sofortigen Sitzungsentzugs. Kein Umgehen des Socket-Peerfilters und kein Zugriff aus einer frischen Sitzung ohne Cookie beobachtet. Details, Quellen und Grenzen in NICHTADMIN-TEST.md.

## Installierter Sicherheitsstand und aktueller CI-Nachweis – 11.12.2026

Die Sicherheitskorrekturen wurden nach ausdrücklichem Benutzerauftrag über den bestehenden File Explorer in den lokalen Projekt-App-Quellordner übertragen. Supervisor bestätigte den abschließenden AMD64-Neubau und Start am 11.12.2026 um 00:01:46 Europe/Berlin. Ungültiges Ziel und anschließender Health-Aufruf sowie Oberfläche, Karte, Zoom/Verschieben und Hell/Dunkel nachgetestet. Die beim ersten Rollout aufgezeichnete HTTP-Kette zeigte 400 und danach 200; die abschließende feste Fehlermeldung ist auch ohne durchgereichtes charset korrekt lesbar. Keine neuen Ports, Rechte oder HA-Konfigurationsänderungen. File Explorer abschließend gestoppt; Projekt-App läuft.

Für Code 5808fe28656956c99eeb1091a918e660c0ad5156 besteht CI https://github.com/DO4SKE/projekt-barrierefreiheit/actions/runs/48668449194. Elf Tests, AMD64-Build, fremder Container/gefälschte Proxy-Header → 403, UID 65534, tempio-/SQLite-CLI-Abwesenheit und Scan bestanden. Alpine 3.24.4, Node-Paket 24.24.0-r0 im CI-Build. Aktuelle Image-Identität und Scanner-/DB-Daten: [scan-final.json](security/scan-final.json). Frühere Scans bleiben als historische Nachweise erhalten. Die Befundzählung und offenen BusyBox-Meldungen sind unverändert.

Der eigenständig gebaute HA-Container wurde weiterhin nicht über Host-/Dockerzugriff inventarisiert oder gescannt. Die erfolgreiche Übernahme und Funktionsprüfung darf nicht mit einem identischen Image-Digest zu CI gleichgesetzt werden. Der bekannte Logout-/Ingress-Sitzungsbefund ist durch diesen Rollout nicht behoben.

## Prüfung der Behebbarkeit innerhalb von 0.1.0

Die [vertiefte Befundbewertung](BEFUNDBEWERTUNG.md) vom 11.12.2026 enthält den Quellen-/Prüfsummennachweis für einen konfliktfrei anwendbaren BusyBox-Sicherheits-Backport sowie die Analyse der Ingress-Sitzungsgrenze. Kein Laufzeitfix oder HA-Update aus dieser Untersuchung; keine zusätzlichen Ports oder Berechtigungen. Der Backport braucht einen eigenen Binär-/Paketnachweis, und die Ingress-Abmeldekopplung liegt außerhalb einer verlässlichen reinen App-Korrektur im bisherigen Modell.

## BusyBox-Backport: abschließender CI-Nachweis

Code `523b311c952028e365c244d3c14bc895fdb9b776`, [erfolgreicher Lauf #12](https://github.com/DO4SKE/projekt-barrierefreiheit/actions/runs/48674205236). Elf App-Tests; originaler Fehler im Referenzimage reproduziert; gepatchte Binärdatei im Image-Build sowie separat als UID 65534 geprüft. Drei gültige/kodierte URLs funktionieren, sechs rohe Steuerzeichen-/Leerzeichenfälle werden vor jeder Anfrage abgewiesen. Nur drei bereits vorhandene Pakete ersetzt; 304 Applets unverändert, alle übrigen Pakete/Versionen identisch. S6-Start, fremder Container trotz gefälschter Header → 403, App-UID 65534 und Abwesenheit tempio/SQLite-CLI bestätigt.

Originale Alpine-Testsuite: 912 PASS, 29 SKIPPED, ein vorbestehender FAIL date-timezone. Dieser wird ausdrücklich nicht als bestanden dargestellt. Zusätzliche FAIL-Kontrolle verhindert weitere maskierte Fehler; alle sieben Datums-Testeingaben im Original und Backport ergeben identische Ausgaben/Fehler/Exitcodes. Details: [Backport und Wartung](BUSYBOX-BACKPORT.md). Binär-/Paketnachweis: [busybox-backport.json](security/busybox-backport.json). Aktueller Scan mit Image-Identität: [scan-backport.json](security/scan-backport.json). Vorherige Berichte bleiben historische Nachweise.

## HA-Übernahme des BusyBox-Backports

Nach vollständig erfolgreichem CI #12 den identischen vollständigen App-Quellordner (15 Dateien, einschließlich vier Backportdateien) über den vorhandenen File Explorer und Ingress auf die isolierte Testinstanz übertragen. Upload aller Dateien als Completed bestätigt. Supervisor: Buildstart 11.12.2026 00:42:09, Build fertig 00:47:11, successfully rebuilt 00:47:11.803, Start des neuen Images 00:47:12.272 (Europe/Berlin). Version bleibt 0.1.0.

Der erfolgreiche Image-Build setzt den geprüften Installations-/Inventarvergleich, sieben Datumsvergleiche und den CVE-Binärtest als nobody voraus. Das ist ein durch den Build erzwungener Nachweis; die Oberfläche liefert kein separat ausgelesenes HA-Paketinventar, keinen Binärhash und keinen Image-Digest. Der HA-Build wurde nicht mit einem zusätzlichen Hostscanner gescannt. CI-Hash und HA-Image dürfen nicht gleichgesetzt werden.

| Nachtest auf HA | Beobachtung |
| --- | --- |
| Start | Supervisor startet neues Image; App-Protokoll meldet Webserver gestartet |
| Ingress/Seitenleiste/Version | Neue Oberfläche erreichbar, Version 0.1.0, Kartenabruf zunächst aus |
| Karte | Nach bewusster Aktivierung echte OSM-Kacheln sichtbar |
| Zoom/Verschieben | Zoom 6 → 7, Ostverschiebung 10,4515° → 11,5501° bei 51,1657° |
| Erscheinungsbild | Hell und Dunkel sichtbar geprüft, abschließend Dunkel wiederhergestellt |
| Fehler-/Healthverhalten | Ungültiges Ziel zeigt lesbar Fehlerhaftes Anfrageziel.; unmittelbar danach Health-Antwort ok. In diesem Nachtest wurden die Antwortinhalte geprüft, keine neuen DevTools-Statuscodeaufzeichnungen erstellt |
| Konfiguration | Keine Konfigurations-/Hostportfelder; config.yaml und Berechtigungsumfang unverändert |
| Abschluss | Projekt-App betriebsbereit auf Seitenleistenroute, Kartenabruf nach Neuladen aus; File Explorer bestätigt gestoppt, Autostart aus |

Keine neuen Ports oder Rechte, kein HA-/Supervisor-Update, keine OSM-Schreibzugriffe und keine Version 0.2.0. Ingress-Logout-Verhalten und Geräte-/Screenreaderabnahme bleiben separat offen.

## CI-Nachweis nach UI-Korrekturen M9-01 / TB-01

[CI #14](https://github.com/DO4SKE/projekt-barrierefreiheit/actions/runs/48691725244) erfolgreich für 505c4e460f1b4aded5a79910ab8324fab2ca5ebf. 15 Node-Tests, echter Chromium-Fixturetest, AMD64-Build, BusyBox-Regression und Containergrenzen (UID 65534, fremder Peer trotz Headern 403) bestanden. Keine Konfigurations-/Docker-/Server-/Backportänderung und keine neuen Laufzeitabhängigkeiten. [Aktueller Scan](security/scan-ui-fixes.json): roh 0 kritisch / 1 hoch / 4 mittel; genaue bisherige Einzelbewertungen greifen weiterhin, keine handlungsrelevanten bekannten Scannerbefunde. [UI-Testnachweis](ui-fix-tests.json). Das eigenständige HA-Image wurde nicht verändert oder neu gescannt; Nachtests stehen nach späterer Übernahme aus.
