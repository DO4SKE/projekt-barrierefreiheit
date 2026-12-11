# Testbericht – Projekt Barrierefreiheit 0.1.0

Prüfzeitraum: 10.–11.12.2026. **Aktueller Quellstand: 15 automatisierte Node-Tests und echter Chromium-Fixturetest in CI bestanden. UI-Korrekturen M9-01/TB-01 auf HA installiert und am 11.12.2026 nachgetestet (Details am Dateiende). Historischer HA-Stand: Installation, AMD64-Build, Start, Neustart und Ingress auf der bereitgestellten Testinstanz erfolgreich. Die vollständige Barrierefreiheits- und Geräteabnahme bleibt offen.** Keine weitere Entwicklungsphase begonnen.

Aktueller Zusatzstand: BusyBox-Backport 1.37.0-r32001 in CI und auf der HA-Testinstanz erfolgreich gebaut und nachgetestet (11.12.2026 00:47:11 Europe/Berlin). Einzelheiten und der ausdrücklich vorbestehende Datumstestfehler stehen in den abschließenden Backport-Abschnitten.

## Prüfumgebung

- Automatisiert: Windows-Entwicklungsarbeitsverzeichnis, Node.js v24.22.3, keine npm-Zusatzpakete.
- Home Assistant: separate, vom Benutzer bereitgestellte Testinstanz; Home Assistant OS 18.4, amd64 / qemux86-64, Core 2026.12.1, Supervisor 2026.12.0. Versionswerte aus dem Startprotokoll des File Explorers abgelesen.
- Manuell über den Computer des Benutzers: Google Chrome unter Windows, vorhandene angemeldete Sitzung. Chrome 159.0.0.0 laut tatsächlich übermitteltem User-Agent. Keine weiteren Benutzer oder Zugangsschlüssel angelegt.
- Dateiübertragung: File Explorer 0.1.0 aus dem Home Assistant Community App-Store, FileBrowser Quantum v1.5.6-stable; ausschließlich Ingress. Der Windows-Ordnerdialog wurde einmal vom Benutzer bestätigt. Alle Uploads wurden als abgeschlossen angezeigt.
- App-Quellen auf der Testinstanz: File-Explorer-Quelle local_apps, darin app/config.yaml, Dockerfile, server.mjs, DOCS.md, CHANGELOG.md und public mit sechs Browserdateien. Der technische App-Identifier lautet local_projekt_barrierefreiheit. Private Netzwerkadresse und Ingress-Sitzungs-URLs werden nicht in die veröffentlichbare Dokumentation übernommen.

## Automatisierte Tests

Reproduktion im Projektverzeichnis:

    node --test tests/*.test.mjs

Letzter Code-Testlauf: **11 Tests, 11 bestanden, 0 fehlgeschlagen, 0 übersprungen**, ca. 0,35 Sekunden lokal. Historische CI-Läufe vor der Sicherheitskorrektur enthielten zehn Tests. Laufzeiten sind systemabhängig. Echte lokale HTTP-Verbindungen auf dynamischen Loopback-Ports; keine öffentlichen Kartenanfragen aus der automatisierten Testsuite.

| Prüfung | Umfang | Ergebnis |
| --- | --- | --- |
| Projektion | Mercator-Rückrechnung mehrerer Koordinaten, Pole, Datumsgrenze, Zoomgrenzen 2–19 | Bestanden |
| Sichtbare Kacheln | Gültige Indizes, Weltumbruch, Begrenzung auf den sichtbaren Ausschnitt | Bestanden |
| Steuerungslogik | Start ohne Kartenabruf, Pfeiltaste, Plus, Zeigerbewegung und Abbruch mit Element-/ResizeObserver-Testersatz | Bestanden |
| Ingress-Peers | Nur Supervisor-Adresse und IPv4-mapped IPv6 zulässig | Bestanden |
| HTTP-Auslieferung | Startseite, Module, Styles, Sprach-/Einstellungsdateien, Healthpfad, MIME, Header, relative Pfade, HEAD | Bestanden |
| Schreib-/Dateischutz | POST/PUT/PATCH/DELETE abgelehnt; Serverquelltext, Konfiguration, .env, unbekannte Pfade und Traversalversuch nicht ausgeliefert | Im HTTP-Test bestanden |
| Gefälschte Proxy-Header | Loopback im Ingress-Modus trotz X-Forwarded-For und X-Ingress-Path abgewiesen | Bestanden |
| Metadaten/UI-Verträge | Kernversionen konsistent, AMD64/Ingress, keine Hostports oder Zusatzrechte; Sprache, Viewport, Labels, Fokus-CSS, Mindestbediengröße und Theme-CSS vorhanden | Bestanden |
| S6-Regression | Startbefehl lädt Containerumgebung vor dem Wechsel zu nobody | Bestanden |
| Shortcut-Regression | Strg-/Alt-/Meta-Tastenkombinationen verändern die Karte nicht und werden nicht abgefangen | Bestanden |

Die Tabelle beschreibt die bisherigen zehn Testfälle; hinzu kommt der unten verlinkte Regressionstest für ungültige rohe HTTP-Ziele. Strukturtests sind keine WCAG-Zertifizierung; Ereignistests mit Testersatz ersetzen keine echte Touchhardware.

## Home-Assistant-Installation und Ingress

1. File Explorer installiert und gestartet. In dessen Netzwerkkonfiguration deaktivierte Ports eingeblendet: direkte 80/tcp-Zuordnung deaktiviert, keine Hostport-Zuordnung gespeichert oder aktiviert.
2. App-Ordner nach local_apps/app übertragen. Home-Assistant-Konfiguration, Automationen und andere vorhandene Dateien wurden nicht bearbeitet.
3. App-Store über „Nach Updates suchen“ aktualisiert. Projekt Barrierefreiheit erschien unter Local apps als Version 0.1.0.
4. Supervisor baute und installierte das AMD64-Image. Startprotokoll meldete einen gestarteten Webserver.
5. Initialer Ingress-Test scheiterte mit 502; Ursache und Korrektur stehen unten. Nach Korrektur und Neubau funktionierten „Benutzeroberfläche öffnen“ und der separate Seitenleisteneintrag.
6. „In Seitenleiste anzeigen“ aktiviert. Aufruf über das Karten-Symbol führte sichtbar zur Anwendung mit Version 0.1.0. Das bereits vorhandene Dashboard wurde nicht verändert.
7. Nach zweiter Korrektur erneut gebaut, anschließend „Neu starten“ für ausschließlich die Projekt-App ausgeführt. Protokoll zeigte Stopp-/Startsequenz und erneut „Webserver gestartet“. Seitenleistenaufruf und echte Kartendarstellung danach erfolgreich.
8. App-Konfigurationsseite: keine Konfigurationsoptionen und keine Netzwerk-Portfelder. Keine neuen Hostports, Hostnetzwerke, Geräte oder API-Berechtigungen für die Projekt-App hinzugefügt.
9. Projekt-App läuft am Ende; ihr Autostart, Watchdog und automatische Updates bleiben aus. File Explorer bleibt installiert, ist aber gestoppt; sein standardmäßig aktiver Autostart wurde nach der Übertragung deaktiviert. Auch dort keine zusätzlichen Ports freigegeben.

Der erste Installationsauftrag war bereits im Hintergrund erfolgreich, während die Oberfläche vorübergehend noch „Installieren“ zeigte. Ein erneuter Versuch meldete „already installed“; der Hinweis wurde geschlossen. Es wurde keine zweite Installation erzeugt.

## Browser-, Karten- und Bedienungsprüfung

| Prüfung | Beobachtung | Ergebnis |
| --- | --- | --- |
| Anfangszustand | Name, Version 0.1.0, Datenschutzhinweis, Hinweis „unbekannt“, leere Karte und Schaltfläche „OSM-Karte laden“ | Bestanden |
| Kartenaktivierung | Nach bewusster Aktivierung echte OSM-Rasterkarte sichtbar; nach Neustart erneut geprüft | Bestanden |
| Zoomschaltflächen | 6 → 7 und zurück; nach letzter Korrektur erneut 6 → 5 geprüft | Bestanden |
| Richtungsschaltfläche | Osten änderte bei Zoom 7 die Länge 10,4515° → 11,5501° | Bestanden |
| Pfeiltaste | Fokussierte Karte verschiebt Mittelpunkt bei Rechtspfeil; nach letzter Korrektur erneut geprüft | Bestanden |
| Tastaturzoom | Minus reduzierte Zoom, Gleichheits-/Plus-Taste erhöhte ihn; nach letzter Korrektur erneut geprüft | Bestanden |
| Ziehen | Horizontales Ziehen änderte bei deaktiviertem Kachelabruf die Kartenkoordinaten korrekt | Bestanden |
| Tab-Navigation | Tab verließ die fokussierte Karte zum OSM-Attributionslink; sichtbarer Fokus vorhanden | Bestanden, keine vollständige Screenreaderprüfung |
| Hell/Dunkel | Beide Modi über native Auswahl sichtbar umgeschaltet | Bestanden |
| Theme-Speicherung | Dunkel blieb nach Neuladen und Neustart erhalten | Bestanden |
| Abruf beenden | Schaltfläche änderte sich zurück zu „OSM-Karte laden“, Karte wurde leer | Bestanden auf UI-Ebene |
| Browserzoom 200/400 Prozent | Chrome-Zoomanzeige geprüft; Texte, Richtungsschaltflächen, Theme-Auswahl, Attribution und Footer bleiben durch Scrollen erreichbar; Bedienelemente brechen um | Sichtprüfung bestanden |
| Quellenangabe | © OpenStreetMap-Mitwirkende, ODbL und Kartenfehler-Link unter der Karte sichtbar, auch bei 400 Prozent | Bestanden |
| Browserzoom mit Kartenfokus | Nach Korrektur Strg+Gleichheitszeichen: Browser 100 → 110 Prozent, Kartenzoom blieb 5; normaler Kartenzoom und Pfeiltaste anschließend weiter funktionsfähig | Bestanden |

Die Vergrößerungsprüfung fand im vorhandenen Desktop-Browser statt und ist kein Test auf einem echten Smartphone oder Tablet. Nach den Prüfungen Browserzoom auf 100 Prozent zurückgesetzt. Nach den erweiterten Prüfungen zeigt die Karte Mittelpunkt 51,1657° / 14,8460°, Zoom 5.

## Gefundene und behobene Fehler

### S6-Umgebung und Ingress

Symptom: Webserver meldete Start, Supervisor konnte aber die interne App-Adresse auf Port 8099 nicht erreichen. Ursache: S6 startet auch CMD mit minimaler Umgebung; ohne with-contenv fehlten HOST und HA_INGRESS. Dadurch griff der Standalone-Standard mit Loopback-Bindung.

Korrektur: Docker-CMD beginnt nun mit /command/with-contenv, danach /usr/bin/s6-setuidgid nobody und Node. Die interne Bind-Adresse ist wieder 0.0.0.0:8099, die Prüfung auf den tatsächlichen Supervisor-Peer ist aktiviert. Keine Ausweitung zulässiger Peers, kein Hostport und keine Deaktivierung des Zugriffsschutzes. Offizielle Erklärung: https://contributors.home-assistant.io/apps/guides/s6-overlay/.

### Browserzoom bei Kartenfokus

Symptom: Strg+Gleichheitszeichen veränderte bei Kartenfokus die Kartenstufe statt des Browserzooms. Ursache: Der Keydown-Handler prüfte keine Modifikatortasten.

Korrektur: Bei Strg, Alt oder Meta kehrt der Kartenhandler zurück, ohne preventDefault aufzurufen. Regression automatisch für Modifikatoren und mehrere Tasten geprüft sowie im realen Chrome nach Neubau bestätigt.

Beide Korrekturen gehören zur laufenden Erstabnahme von 0.1.0; keine neue Funktionsphase wurde eröffnet. Repository und ZIP enthalten die korrigierten Laufzeitdateien.

## Offene Prüfungen und bekannte Grenzen

- Echte Smartphones/Tablets, weitere Browser und Screenreader sind noch nicht geprüft. Erzwungene Farben wurden in Chromium emuliert; ein echtes Windows-Kontrastdesign bleibt separat zu prüfen. Keine Aussage vollständiger WCAG-Konformität.
- Nichtadmin-Aufruf, Kartenbedienung und sichtbare Verwaltungsroutensperren sind inzwischen praktisch geprüft. Der Betreiber legte das separate Konto an. Der sofortige Ingress-Entzug nach HA-Abmeldung ist nicht bestanden; siehe docs/NICHTADMIN-TEST.md.
- Negativer Ingress-Peer-Test ist lokal automatisiert bestanden; ein zusätzlicher Request aus einem anderen Container auf der HA-Instanz wurde nicht durchgeführt. Keine Ports für diese Prüfung geöffnet.
- Vollständiger Offline-Neustart von Home Assistant und des Browsers bleibt ungeprüft. Ein gezielter Kachelausfall wurde dagegen geprüft, siehe unten.
- Gesperrter Browserspeicher wurde mit einem isolierten JavaScript-Testersatz geprüft, nicht durch Änderung realer Browser-Datenschutzeinstellungen.
- Image-Digest, Node-/Alpine-Version und Prozess-UID wurden im unabhängigen CI-Build erhoben (siehe unten). Diese Werte wurden nicht direkt aus dem bereits installierten HA-Image ausgelesen. Ein Image-Vulnerabilitätsscan des korrigierten CI-Images wurde inzwischen durchgeführt; siehe docs/SICHERHEITSPRUEFUNG.md. S6-Init läuft regulär als root.
- S6 meldet beim Start eine Warnung zum leeren s6-rc.d-Verzeichnis. Die Anwendung wird als einzelner CMD-Prozess betrieben; keine eigenen S6-Dienste definiert. Start/Neustart und Ingress funktionieren trotzdem. Warnung für späteren Packaging-Review dokumentiert.
- CI wurde auf GitHub erfolgreich ausgeführt. AMD64-Build sowohl durch den Supervisor als auch unabhängig in GitHub CI erfolgreich; auf dem Windows-Entwicklungsrechner ist kein Docker verfügbar.
- Nur Hintergrundkarte; keine semantisch abfragbaren OSM-Objekte, Profile, GPS, Suche, OAuth, Bearbeitung, Offline-Erfassung, Routing, Historie, Statistiken oder Sensoren. Fehlende Barrierefreiheitsinformationen bleiben unbekannt.
- Kein Pinch-/Mausradzoom; Dunkelmodus ändert die Bedienoberfläche, nicht den OSM-Kartenstil. Weitere Sprachen noch nicht implementiert; einige statische Labels verbleiben im HTML/Controller.
- Öffentliche OSM-Kacheln benötigen Internet, sind best-effort und erlauben kein Offline-Prefetch. Es wurden ausschließlich normale sichtbare Ansichten geprüft, keine Massenabrufe oder OSM-Schreibzugriffe.

## Abnahmestatus und nächste Schritte

Das technische Grundgerüst ist auf der isolierten AMD64-Testinstanz lauffähig und für weitere manuelle Prüfung bereit. Die komplette Abnahme bleibt bis zur dokumentierten Prüfung der offenen Punkte in docs/ABNAHME.md ausstehend. Keine weitere Entwicklungsphase gestartet. Installationsweg einschließlich File Explorer ist in INSTALLATION.md beschrieben.

## Fortgesetzte Prüfungen am 10.12.2026

### Netzwerk und Kachelausfall

Chrome DevTools zeichnete nach Neuladen vor Kartenaktivierung 127 ausschließlich lokale Requests auf (externer Filter: 0/127). Nach Aktivierung wurden zwölf sichtbare Kacheln aus dem Diskcache angezeigt. Ein normaler Zoomschritt lud zwölf weitere Kacheln, teilweise über das Netzwerk. Beispiel: /5/18/11.png lieferte HTTP 200; Referer war ausschließlich der private Herkunfts-Origin, ohne Ingress-Pfad oder Sitzungstoken. Kein Cache-Control:no-cache oder Pragma im Request. Antwort: max-age=94332, stale-while-revalidate=604800, stale-if-error=604800. Browseroption „Cache deaktivieren“ blieb aus.

Nach Deaktivierung wurde die Aufzeichnung geleert und die Karte verschoben: keine neuen externen Anfragen. Anschließend vorübergehend nur https://tile.openstreetmap.org/* blockiert: zehn blockierte Requests und verständliche Fehleranzeige. Nach Entfernen der eigens angelegten Regel und erneuter Aktivierung Karte wieder sichtbar. Keine bleibende Drosselung/Blockierung, kein HAR mit Sitzungsdaten gespeichert. Das ist ein gezielter Kachelausfalltest, kein vollständiger Offlinebetrieb.

### Tastatur und erzwungene Farben

Chromium-Emulation forced-colors:active: Texte, Links, Kartenrahmen, Schaltflächen und Fokus sichtbar. Skip-Link „Zur Kartenbedienung“ per Tastatur erreicht und ausgelöst. Tab-Reihenfolge: Theme, Plus, Minus, Norden, Süden, Westen, Osten, Karte, Attribution, Kartenfehler-Link. Karte per Tab verlassbar. Anschließend forced-colors auf „Keine Emulation“ zurückgestellt. Keine Betriebssystemeinstellungen verändert.

### Gesperrter Browserspeicher

Zusätzlicher automatisierter VM-Test lässt sowohl localStorage.getItem als auch setItem werfen. Initialisierung, Bereitschaftsmeldung, Kartensteuerung-Freigabe und Theme-Wechsel funktionieren weiter. Zehn Tests bestehen; dieses Ergebnis ersetzt keine reale Browser-Speichersperre.

### Rechnerische CSS-Kontraste

Aus den definierten CSS-Farben mit sRGB-Relativluminanz berechnet; keine Messung der Rasterkarte oder nativer Browser-Widgets.

| Modus | Text/Hintergrund | Text/Bedienfläche | Link und Fokus/Hintergrund | Link und Fokus/Bedienfläche | Rahmen/Bedienfläche |
| --- | --- | --- | --- | --- | --- |
| Hell | 14.60:1 | 13.03:1 | 7.31:1 | 6.53:1 | 5.23:1 |
| Dunkel | 15.10:1 | 11.08:1 | 10.42:1 | 7.65:1 | 5.94:1 |

## GitHub und unabhängiger Containercheck

Öffentliches MIT-Repository: https://github.com/DO4SKE/projekt-barrierefreiheit. Vollständiger Quellstand einschließlich verstecktem Workflow-Verzeichnis, Dokumentation und Tests übertragen. Lokale Dateien gegen den abgerufenen Git-Stand abgeglichen. Keine Zugangsdaten, privaten Netzwerkadressen oder Ingress-Sitzungs-URLs veröffentlicht.

Erfolgreicher Prüflauf: https://github.com/DO4SKE/projekt-barrierefreiheit/actions/runs/48613370269, Code-Commit 127efac5acb13db6e57fd3f153e5bfe7935f3364. Alle zehn Tests, AMD64-Build und Containerprüfung bestanden. Container ohne Hostport-Zuordnungen gestartet; interner Loopback-Zugriff lieferte HTTP 403. Tatsächlich laufender App-Prozess aus /proc ermittelt: UID 65534 (nobody), Prozesskennung MainThread. S6-Init ist davon getrennt.

| Merkmal des geprüften CI-Builds | Wert |
| --- | --- |
| Architektur | amd64 |
| Node.js | v24.22.3 |
| Node-Paket laut Buildprotokoll | nodejs 24.22.3-r0 |
| Alpine | 3.24.4 |
| Basisimage-Digest laut Build | sha256:5021aac8a4b7f2a1397e23a9749dfe9f736463ffa471df6b200216c68d530fe6 |
| Build-Image-ID / lokaler Manifestindex | sha256:0e24828bf6fbb6278a8fe2ffda0ed87ce7ec65f5732e15928ecf7a6a62efd6b7 |

Der Digest bezeichnet den konkreten CI-Build, kein veröffentlichtes App-Registry-Image und nicht den separat durch HA erzeugten Build. Änderungen an Basistag/Paketquellen können bei späterem Neubau andere Digests ergeben. Keine bitidentische Reproduzierbarkeit oder Schwachstellenfreiheit behauptet.

Der erste CI-Lauf scheiterte ausschließlich im neu ergänzten UID-Prüfschritt: Dieser suchte nach der Prozesskennung node; Node 24 meldet MainThread. Die Prüfung identifiziert die Anwendung nun anhand der tatsächlichen Argumente node und server.mjs und liest ihre UID aus /proc. Der anschließende Lauf bestätigt die Korrektur. Alte v4-Actions erzeugten zusätzlich eine Runner-Abkündigungswarnung; aktuelle offizielle Releases sind nun mit unveränderlichen Commit-Pins hinterlegt. Laufzeitdateien der bereits geprüften HA-App wurden dabei nicht verändert.

Die konkrete ausstehende menschliche Abnahme ist in [docs/SELBSTTEST.md](docs/SELBSTTEST.md) beschrieben. Smartphone-/Tablet- und Screenreader-Ergebnisse dürfen erst nach Durchführung als bestanden eingetragen werden. Die Weiterentwicklung bleibt bis zur erfolgreichen Abnahme ausgesetzt.

## Ergänzende Sicherheitsprüfung

Elf lokale Tests bestanden. Unangemeldeter Zugriff auf der echten HA-Testinstanz wurde mit einer frischen Inkognito-Sitzung geprüft: Ingress-Seite und Modul 401, Seitenleistenroute verlangt Anmeldung. Unabhängiger CI-Sicherheitslauf einschließlich fremdem Container und gefälschten Proxy-Headern: HTTP 403, tatsächliche UID 65534, AMD64-Build und Scan abgeschlossen.

Der Quellstand behebt einen reproduzierten Absturz bei ungültigen HTTP-Anfragezielen und aktualisiert verfügbare Alpine-Sicherheitspakete; ein ungenutztes verwundbares Hilfsprogramm wird entfernt. Der Scanner meldet nach Korrektur noch fünf Paketbefunde, davon zwei begründet nicht betroffen und drei mittlere zum selben BusyBox-CVE offen. Kein vollständiger Sicherheitsfreigabestatus. Die bereits installierte HA-App wurde bei dieser Prüfung nicht aktualisiert.

Vollständige Nachweise, Quellen, Image-Identität, genaue Ausnahmen und Grenzen: [Sicherheitsprüfung](docs/SICHERHEITSPRUEFUNG.md). Vorbereitung des separaten Testkontos: [Nichtadmin-Test](docs/NICHTADMIN-TEST.md).

## Nichtadmin-Nachtest

Auf der vorhandenen HA-Testinstallation durchgeführt: reguläre Benutzerrolle in der Eigentümersitzung bestätigt; separate Inkognito-Sitzung; Seitenleiste, Version 0.1.0, Kartendarstellung, Zoom/Verschieben und gespeichertes Theme erfolgreich. Direkte Aufrufe der Benutzerverwaltung, Projekt-App-Verwaltung, des App-Stores und der File-Explorer-Verwaltung führen zurück zum Dashboard. Keine schreibenden Verwaltungs-API-Aufrufe oder Kontorechteänderungen.

Abmeldung zeigt eine offene Abweichung: normaler App-Pfad verlangt wieder Anmeldung, die direkte Ingress-Seite blieb in derselben privaten Sitzung auch nach erzwungenem Neuladen erreichbar. Nach vollständigem Schließen der privaten Fenster liefert eine neue private Sitzung 401. Eigentümersitzung nach Neuladen weiterhin funktionsfähig. Deshalb keine pauschale Nichtadmin-/Sicherheitsfreigabe. [Vollständiges Protokoll](docs/NICHTADMIN-TEST.md).

## Autorisierter Sicherheitsrollout und abschließender HA-Nachtest am 11.12.2026

Der Benutzer beauftragte ausdrücklich die Installation der Sicherheitskorrekturen ohne zusätzliche Ports. Über den vorhandenen File Explorer und ausschließlich Ingress wurden im lokalen Projekt-App-Ordner Dockerfile und server.mjs ersetzt. Keine HA-Konfigurationsdateien, anderen Apps oder Kontorechte verändert.

Supervisor bestätigte zunächst am 10.12.2026 um 19:52:12 Europe/Berlin den erfolgreichen AMD64-Neubau und Start. Ein gezielt ungültiges Anfrageziel lieferte in Chrome DevTools HTTP 400 Bad Request; der unmittelbar danach geprüfte Health-Endpunkt HTTP 200 OK. Der Server blieb erreichbar.

Dabei fehlte bei der durchgereichten Klartextantwort die charset-Angabe; Umlaute in der technischen Fehlermeldung waren falsch dargestellt. Die beiden betroffenen festen Fehlertexte verwenden jetzt korrektes Deutsch ohne Umlaute: „Fehlerhaftes Anfrageziel.“ und „Zugriff nur via Home Assistant Ingress.“ Die elf lokalen Tests bestanden anschließend erneut. Während der Unterbrechung abgelaufene Ingress-Anmeldung wurde regulär über die bestehende HA-Sitzung erneuert; danach bestätigte File Explorer die Speicherung. Keine neuen Zugangsdaten.

**Abschließender AMD64-Neubau:** Supervisor meldet am 11.12.2026 um 00:01:46 Europe/Berlin Build/Rebuild erfolgreich und Start des neuen Images. Getesteter Code-Stand: 5808fe28656956c99eeb1091a918e660c0ad5156.

| Nachtest auf HA | Ergebnis |
| --- | --- |
| Ingress und Seitenleistenroute | Oberfläche lädt mit Version 0.1.0 und zunächst deaktiviertem Kartenabruf |
| URL-Fehlerbehandlung | Erneuter Aufruf des ungültigen Ziels zeigt lesbar „Fehlerhaftes Anfrageziel.“; anschließender Health-Aufruf liefert ok |
| Kartendarstellung | Echte OSM-Kacheln nach bewusster Aktivierung sichtbar |
| Zoom/Verschieben | Zoom 6 auf 7; Ostverschiebung von 10,4515 auf 11,5501 Grad |
| Erscheinungsbild | Hell und Dunkel sichtbar umgeschaltet; abschließend Dunkel wiederhergestellt |
| Attribution und Version | OSM-Quellenangabe und Versionsanzeige vorhanden |
| Projekt-App-Konfiguration | Keine Konfigurations-/Hostportfelder; keine neuen Ports oder Rechte |
| Abschlusszustand | Projekt-App läuft; File Explorer wieder gestoppt, Autostart aus; unnötiger Übertragungstab geschlossen |

Aktueller CI-Lauf für denselben Code-Stand: https://github.com/DO4SKE/projekt-barrierefreiheit/actions/runs/48668449194. Elf Tests, AMD64-Build, fremder Container mit gefälschten Headern → 403, tatsächliche UID 65534 und Grype-Scan bestanden. Der neue CI-Build enthält Alpine 3.24.4 und nodejs 24.24.0-r0; dies ist kein direkt aus HA ausgelesenes Paketinventar. Rohzählung weiterhin 0 kritisch, 1 hoch, 4 mittel. Zwei begründete Nichtbetroffenheitsbewertungen; drei mittlere Paketbefunde zum selben BusyBox-CVE offen. [Aktueller Scannachweis](docs/security/scan-final.json).

Die frühere Aussage „noch nicht auf HA installiert“ ist durch diesen ausdrücklich autorisierten Rollout überholt. Die Nichtadmin-/Logout-Beobachtung aus dem vorherigen Test bleibt als Sicherheitsgrenze dokumentiert; die Backend-Korrekturen ändern die Supervisor-Sitzungsverwaltung nicht. Echte Geräte-/Screenreaderabnahme und direktes HA-Imageinventar bleiben offen. Keine vollständige Sicherheits- oder WCAG-Freigabe behauptet; keine weitere Funktionsphase begonnen.

Die frühere Machbarkeitsprüfung ist hinsichtlich BusyBox durch den nachstehenden implementierten Backport überholt. Die Ingress-Abmeldegrenze bleibt offen.

## BusyBox-Backport: ergänzender Testbericht vom 11.12.2026

Geprüfter Code: `523b311c952028e365c244d3c14bc895fdb9b776`; [CI #12 erfolgreich](https://github.com/DO4SKE/projekt-barrierefreiheit/actions/runs/48674205236). Der Backport bleibt Teil von 0.1.0.

| Prüfung | Tatsächliches Ergebnis |
| --- | --- |
| Elf App-Tests | Lokal und CI bestanden |
| Verwundbare Referenz | CRLF-Header-Injektion tatsächlich reproduziert; drei gültige/kodierte URLs erfolgreich |
| Gepatchtes wget | Drei gültige/kodierte URLs erhalten; CRLF, CR, LF, Tab, C0 und Leerzeichen vor Verbindungsaufbau abgelehnt |
| Finaler Image-Build | Derselbe gepatchte Binärtest zwingend als nobody ausgeführt, auch für spätere HA-Builds |
| Alpine-Paketbau | Vollständiges Originalrezept und Konfigurationen, zusätzliche Patch-/Archivprüfsummen, alle Unterpakete gebaut |
| Originale Testsuite | 912 PASS, 29 SKIPPED; ein vorbestehender FAIL date-timezone, ausdrücklich kein fehlerfreier Vollsuite-Nachweis |
| Zusätzliche Regression gegen verdeckte Fehler | Jede FAIL-Zeile kontrolliert; nur einzelner Datumstest zulässig, alle sieben Testeingaben liefern exakt gleiche Ausgaben/Fehler/Exitcodes wie offizielles Original |
| Paket-/Appletinventar | Nur busybox, busybox-binsh, ssl_client auf 1.37.0-r32001; 304 Applets und alle anderen Pakete/Versionen unverändert |
| Containergrenzen | S6 startet, App-UID 65534; fremder Container mit gefälschten Proxy-Headern → 403, keine Hostports |
| Scan | Grype 0.122.1 gültige DB, roh 0 kritisch / 1 hoch / 4 mittel. Zwei Nichtbetroffenheitsbewertungen und drei konkrete Backport-Fixbewertungen; 0 handlungsrelevante bekannte Scannerbefunde |
| GPL/Provenienz | Vollständiges korrespondierendes Quellarchiv, Lizenz, Paket-/Binärnachweis im Image; CI-Artefakt 30 Tage |

Nachweise: [Binär-/Paketprüfung](docs/security/busybox-backport.json), [aktueller Scan](docs/security/scan-backport.json), [Bau-/Wartungsdokumentation](docs/BUSYBOX-BACKPORT.md). Der erste Backport-CI #9 scheiterte am Versionsguard; #10 und #11 bauten erfolgreich, die vertiefte Logprüfung führte zur expliziten Kontrolle des maskierten Datumsfehlers. Erst #12 bildet den abschließend freigegebenen Code einschließlich dieser Kontrolle ab.

## Erfolgreicher BusyBox-Rollout und HA-Nachtest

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

## Smartphone-Benutzerprüfung – Durchlauf MOB-2026-12-11-01

Google Pixel 9a / Android 17 / Google Chrome (Version unbekannt), Screenreader aus. Ergebnisse beruhen auf Benutzerberichten, keine fernbediente Smartphone-Prüfung. M1–M8 bestanden, einschließlich Anzeigegrößenprüfung nach Benutzerklarstellung; Systemdarstellung für den aktuell dunklen Systemzustand bestätigt. M9 nicht bestanden: Fehlende Kacheln zeigen Symbole nicht geladener Bilder, keine verständliche Karten-Textmeldung laut ausdrücklicher Benutzerklarstellung. Wiederherstellung nach erneuter Verbindung und Aktivierung funktioniert. Fehler-ID M9-01, Ursache/Korrektur/Nachtest offen. Screenshot im Chat bestätigt defekte Bildsymbole; wegen privater Instanzadresse nicht veröffentlicht. Detailprotokoll in [SELBSTTEST.md](docs/SELBSTTEST.md). Screenreader-/Tabletprüfungen bleiben offen; keine vollständige Abnahme.

## Mobiler Screenreader – Durchlauf TALKBACK-2026-12-11-01

Google Pixel 9a / Android 17 / Google Chrome / TalkBack eingeschaltet; Chrome- und TalkBack-Version unbekannt. Benutzerbericht S1: alle genannten Inhalte in nachvollziehbarer Reihenfolge erreichbar, keine Fokusfalle im Kartenbereich; S1 bestanden. Eigener Durchlauf wegen geändertem Hilfsmittelmodus in [SELBSTTEST.md](docs/SELBSTTEST.md). S2–S5 noch nicht geprüft, keine pauschale Screenreaderfreigabe.

TalkBack-Ergänzung: S2 laut Benutzer funktional bestanden (Aktivieren/Beenden per Doppeltipp und verständliche Aktionsansagen). Zusätzlicher offener Bedienungsbefund TB-01: An der aktiven Schaltfläche „Kartenabruf beenden“ wird der gesamte schon vor Aktivierung angesagte Text wiederholt. Bei S5 berücksichtigen; keine fehlerfreie Ansagenfreigabe. Quellverweis auf Datenschutzhinweis vorhanden, genaue Ursache noch nicht praktisch nachgewiesen. S3–S5 ausstehend.

TalkBack-Ergänzung S3: Erscheinungsbild, +/− und alle Richtungsschaltflächen laut Benutzer erreichbar und per Doppeltipp bedienbar; S3 bestanden. S4/S5 ausstehend; TB-01 bleibt offen.

TalkBack-Ergänzung S4: Kartenbereich laut Benutzer in beiden Richtungen verlassbar, Quellenlinks und Versionsangabe problemlos erreichbar; S4 bestanden. S5 mit eingeschaltetem TalkBack noch ausstehend; M6 ohne Screenreader abgeschlossen, TB-01 bereits erfasst.

TalkBack-Abschluss S5: Benutzer bestätigt mit vergrößerter Anzeige im Hoch-/Querformat vollständige Erreichbarkeit/Bedienbarkeit; ursprüngliche Anzeigegröße wiederhergestellt. Keine weiteren Ansageprobleme außer TB-01. Darstellung/Bedienung bestanden, S5 wegen TB-01 insgesamt mit Fehler. TalkBack-Abschnitt vollständig durchgeführt: S1–S4 bestanden, S5 Fehler TB-01. Zusammen mit Smartphone-Prüfung 12 bestanden / 2 fehlerhafte Prüfschritte / 9 nicht geprüft; offene Befunde M9-01 und TB-01, keine allgemeine Barrierefreiheitsfreigabe. P1–P8 und K1 weiter offen.

## Automatisierte Korrekturprüfung M9-01 / TB-01

Beide Quellkorrekturen innerhalb 0.1.0 umgesetzt. Vier neue integrierte DOM-/Timerregressionen gegen alten Quellstand: alle vier scheitern, einschließlich reproduzierter Verdrängung der Fehlermeldung durch Positionstimer. Mit Korrektur lokal 15 Node-Tests bestanden. Neuer echter Chromium-Test mit lokalem 404-/Erholungsfixture eingerichtet; lokaler Windows-Headless-Start endet ohne Testresultat mit Exit 2147483651, kein Sandbox-Bypass. CI-Browser-/Image-/Scan-Nachweis noch ausstehend. Die aktuelle HA-Installation enthält diese neuen UI-Korrekturen nicht. Smartphone-/TalkBack-Nachtests bleiben erforderlich; vorhandene Benutzerfehler nicht nachträglich als bestanden umdeuten. [Details](docs/UI-KORREKTUREN-0.1.0.md).

## Abschließender automatisierter Nachweis – M9-01 / TB-01

Code `505c4e460f1b4aded5a79910ab8324fab2ca5ebf`; [CI #14 erfolgreich](https://github.com/DO4SKE/projekt-barrierefreiheit/actions/runs/48691725244).

| Prüfung | Ergebnis |
| --- | --- |
| Alte Quelle mit neuen Regressionen | Vier von vier Fällen scheitern erwartungsgemäß; Positionsupdate verdrängt alte Fehlermeldung reproduziert |
| Node-Tests aktuell | 15 bestanden, 0 Fehler, 0 übersprungen; lokal und CI |
| Echter Browser | HeadlessChrome 158 auf Linux, zwölf DOM-/CSS-/Netzwerk-/Semantikprüfungen bestanden; 16 lokale Fixture-Bildanfragen, keine öffentlichen OSM-Kacheln |
| M9-01 | Fehler bleibt nach Positionstimer, Verschieben, Zoom und Resize sichtbar; defekte Bilder ausgeblendet; eine Fehlermeldungs-Mutation pro Abruf-Sitzung; alte Bildereignisse ignoriert; Neustart/Erholung erfolgreich |
| TB-01 | Datenschutztext vorhanden; keine Beschreibungsverknüpfung am Umschalter; Aktionsname, initialer und geänderter Zustand sowie Kartenbezug geprüft |
| AMD64/BusyBox | Imagebau, Referenz-Injektion und gepatchte Binärregression bestanden; bestehende BusyBox-Einschränkung date-timezone unverändert dokumentiert |
| Containergrenzen | Fremder Container trotz gefälschter Header → 403; App-UID 65534; tempio/SQLite-CLI nicht vorhanden; keine Hostports |
| Grype | Roh 0 kritisch / 1 hoch / 4 mittel. Zwei Nichtbetroffenheits- und drei exakte BusyBox-Fixbewertungen; 0 handlungsrelevante bekannte Scannerbefunde |

[Maschinenlesbarer Testnachweis](docs/ui-fix-tests.json), [aktueller Image-Scan](docs/security/scan-ui-fixes.json), [technische Entscheidungen](docs/UI-KORREKTUREN-0.1.0.md). Der erste neue Browser-CI #13 scheiterte am zu weit gefassten DNS-Testfilter; #14 enthält die explizite Loopbackausnahme. Lokaler Windows-Headless-Start war durch die Ausführungsumgebung blockiert; der bestandene Browsernachweis stammt aus CI. Keine Sandbox-Abschaltung und keine neue Laufzeitabhängigkeit.

Stand beim Abschluss des damaligen reinen Codeauftrags: Keine neuen UI-Dateien auf HA übertragen und kein Neubau auf der Testinstanz ausgelöst. Der nachfolgende autorisierte Rollout ist unten dokumentiert. Die ursprünglichen negativen Smartphone-/TalkBack-Ergebnisse bleiben gültige historische Befunde; M9/S5 erst nach späterer bewusster Übernahme und tatsächlichem Endgerätenachtest als abgenommen bewerten. Browser-DOM-Prüfung beweist keine tatsächliche Sprachausgabe einer bestimmten TalkBack-Version. P1 bleibt separat unterbrochen; NVDA nicht gestartet. Keine zusätzliche Port-/Rechtefreigabe und kein Beginn von 0.2.0.

## UI-Rollout und Desktop-Nachtest – 11.12.2026

Ausdrücklich autorisierter Rollout des in CI #14 geprüften Codes **505c4e460f1b4aded5a79910ab8324fab2ca5ebf**, weiterhin Version **0.1.0**. Über den vorhandenen File Explorer und ausschließlich Ingress den vollständigen App-Ordner übertragen: 15 Dateien sowie app/backport/public jeweils als Completed angezeigt. Supervisor bestätigt frischen AMD64-Build ab **02:52:34** und erfolgreichen Neubau am **11.12.2026 02:52:37 Europe/Berlin**. Startprotokoll enthält „Projekt Barrierefreiheit: Webserver gestartet.“; neue Oberfläche über die HA-Seitenleiste/Ingress nach vollständigem Browser-Neuladen erreichbar.

| Prüfung über Windows/Chrome | Tatsächliches Ergebnis |
| --- | --- |
| Start/Version/Datenschutz | 0.1.0; Karte zunächst leer, Datenschutztext weiterhin vor der Aktivierung sichtbar und im Accessibility-Baum vorhanden |
| Aktivieren/Bedienen | Sichtbare OSM-Kacheln mit Straßen/Ortsnamen; Zoom 6 → 7, Ostverschiebung 10.4515° → 11.5501° erfolgreich |
| M9-01 gezielt | Nur diesen Tab über DevTools Network Offline geschaltet, Cache vorübergehend deaktiviert; Abruf beendet/erneut aktiviert. Eigene verständliche deutsche Fehlermeldung samt Wiederherstellungshinweis sichtbar vor der Karte, als Status im Accessibility-Baum |
| Fehlerbeständigkeit | Hinweis nach weiterem Zoom und Ostverschiebung sowie über mehrere Beobachtungen deutlich länger als 600 ms weiterhin sichtbar; Karte ohne defekte Bildsymbole. Kein vollständiger Offline-Seitenneustart durchgeführt |
| Wiederherstellung | Keine Drosselung/Online zurückgesetzt, Cacheeinstellung wiederhergestellt, DevTools geschlossen. Beenden leert Fehlerhinweis und Karte; erneutes Aktivieren lädt Kacheln wieder ohne Fehlermeldung |
| TB-01 Struktur | Aktualisierte Schaltfläche als Ein-/Aus-Button mit jeweils passendem Aktionsnamen im Accessibility-Baum; keine Datenschutzbeschreibung am Button. Datenschutztext separat erhalten. Keine echte TalkBack-/NVDA-Sprachausgabe in diesem Nachtest |
| Themes/Neuladen | Hell und Dunkel sichtbar wirksam; Dunkel nach Neuladen erhalten. Kartenabruf nach Neuladen wieder aus |
| Laufzeitkonfiguration | HA meldet „Diese App hat keine Konfigurationsoptionen.“; keine zusätzlichen Ports oder Rechte eingerichtet |
| Aufräumen | File Explorer bestätigt Gestoppt, Autostart/Watchdog aus; Projekt-App funktionsfähig mit deaktiviertem Kartenabruf hinterlassen. NVDA nicht gestartet |

Der gezielte Browser-Nachtest für M9-01 ist bestanden. Der strukturelle TB-01-Nachtest ist bestanden; tatsächliche TalkBack-Ansagen bleiben auf dem Pixel nachzutesten. Historische negative Smartphone-/TalkBack-Ergebnisse werden nicht nachträglich überschrieben. Keine Gleichsetzung der CI-Imagewerte mit dem nicht direkt ausgelesenen HA-Imageinventar. Ingress-Abmeldegrenze, P1–P8, K1 und sonstige bereits dokumentierte Geräte-/Abnahmegrenzen bleiben bestehen. Keine Version 0.2.0 begonnen.
