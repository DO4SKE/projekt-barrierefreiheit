# Projekt Barrierefreiheit

Version **0.3.0** (lokal, noch nicht ausgerollt), experimentelles quelloffenes Kartengrundgerüst (eigener Anwendungscode: MIT; BusyBox-Abhängigkeit und Backport: GPL-2.0-only).

Für alle Menschen: körperliche, visuelle, auditive und kognitive Bedürfnisse sowie relevante Informationen für neurodivergente Menschen gehören zum Projektziel. Die Karte zeigt OSM-Kacheln und, nach Aktivierung, Orte mit OSM-Angabe zum Rollstuhl sowie freigegebene Nutzerangaben. Fehlende Angaben bleiben unbekannt; aus fehlenden Tags wird nichts geschlossen.

## Start

Voraussetzung für lokalen Betrieb: Node.js 22 oder neuer, empfohlen 24. Keine npm-Installation notwendig.

    node app/server.mjs

Anschließend http://127.0.0.1:8099 öffnen. Ohne Home Assistant. Tests:

    node --test tests/*.test.mjs

Nutzermeldungen brauchen zusätzlich den Meldedienst in services/meldungen (Node 22+, PostgreSQL im internen Netz). Die Karte bekommt seine Adresse über MELDE_URL; ohne diese Variable ist die Meldefunktion aus. Details: [services/meldungen/README.md](services/meldungen/README.md).

    npm test   # im Ordner services/meldungen

Installation in einer separaten Home-Assistant-OS-Testinstanz: [INSTALLATION.md](INSTALLATION.md).

## Enthalten

Interaktive OSM-Rasterkarte: Verschieben per Ziehen, Pfeiltasten oder Mausrad, Zoom per +/− und Mausrad; Startansicht; Anzeige des Zoomstands in Worten; Legende als Overlay (grün vorhanden, gelb eingeschränkt, rot nicht vorhanden, grau unbekannt); responsives Layout; System-/Hell-/Dunkel-Modus; deutsche Oberfläche; Logo als Favicon und im Header; Impressum und Datenschutz im Header; Ingress-Konfiguration für AMD64. Der Kartenabruf ist beim Start aus und wird erst durch Klick aktiviert. Mit „Mein Standort“ (nur Browser, nicht gespeichert) lässt sich zur eigenen Position springen. Ab Zoomstufe 17 können Nutzende per Doppelklick einen Ort melden (nur mit MELDE_URL).

## Aufbau

- app/config.yaml, app/Dockerfile: installierbare Home-Assistant-App als lokaler Build.
- app/server.mjs: unabhängig nutzbarer HTTP-Server mit Ingress-Zugriffsschutz.
- services/meldungen/: Meldedienst für Nutzerangaben (Node, PostgreSQL für den Betrieb, SQLite für Tests). Freigabe nach drei verschiedenen Meldern oder durch Admin.
- app/public/: Browseroberfläche, Projektion und Kartenkomponente, Einstellungen, deutsche Sprachressource.
- tests/: automatisierte Unit-, HTTP- und UI-Strukturtests ohne externe Netzwerkzugriffe.
- .github/workflows/: Tests, AMD64-Build und Container-Sperrtest in CI.
- docs/: Architektur, Abhängigkeiten, Quellen und Abnahmecheckliste; [Konzept Bereiche mit Angaben](docs/ZONENKONZEPT.md) (noch nicht umgesetzt).

[Lastenheft](LASTENHEFT.md) · [Roadmap](ROADMAP.md) · [Änderungen](CHANGELOG.md) · [Testbericht](TESTBERICHT.md) · [Entwicklungsregeln](AGENTS.md)

## Daten, Datenschutz und Grenzen

OSM-Daten © OpenStreetMap-Mitwirkende, ODbL: https://www.openstreetmap.org/copyright. Der MIT-Code umfasst keine OSM-Kacheln. Bei bewusster Kartenaktivierung lädt der Browser sichtbare Kacheln direkt von tile.openstreetmap.org; IP-Adresse, Browserdaten, Herkunfts-Origin und Kartenausschnitt werden dabei übertragen. Normales Browser-Caching bleibt aktiv. Kein Prefetch, Service Worker, Offlinearchiv, Nominatim oder OSM-API-Aufruf. Öffentliche Kacheln haben keine Verfügbarkeitsgarantie; für größeren Betrieb eigene Infrastruktur prüfen.

Theme-Auswahl und das zufällige Meldekennzeichen werden ausschließlich lokal im Browser gespeichert. Zonen-Daten stammen vom öffentlichen Dienst Overpass API (overpass-api.de); dabei werden Kartenausschnitt und IP-Adresse übertragen. Meldungen speichert der Meldedienst nur mit einem Hash des Kennzeichens; IP-Adressen werden nicht gespeichert. Ältere Meldungen werden noch nicht automatisch gelöscht. Kartenmittelpunkt und Ansichten werden nicht persistent gespeichert oder serverseitig protokolliert. Standortdaten bleiben im Browser. Im geteilten Browser ist die Theme-Einstellung gemeinsam. Die Karte selbst bietet keine semantische Ortsliste; die Anwendung ist noch keine vollständig auf WCAG-Konformität geprüfte Lösung. OSM-Kartenstil bleibt auch im dunklen Modus unverändert und lesbar.

## Stand der HA-Abnahme (Version 0.1.0)

0.1.0 wurde auf einer separaten AMD64-Testinstanz installiert und über Ingress/Seitenleiste geprüft. Zwei dabei gefundene Fehler (S6-Umgebung und Browserzoom bei Kartenfokus) sind im aktuellen Quellstand korrigiert. Im aktuellen Quellstand bestehen 15 automatisierte Node-Tests; zusätzlicher realer Chromium-Fixturetest in CI. Die vollständige Geräte-/Screenreader- und Sicherheitsabnahme ist noch offen; Einzelheiten im TESTBERICHT.md.

Repository: https://github.com/DO4SKE/projekt-barrierefreiheit

Konkrete verbleibende Geräte- und Screenreaderprüfungen: [Selbsttest](docs/SELBSTTEST.md).

Sicherheitsprüfung und verbleibende Befunde: [Sicherheitsbericht](docs/SICHERHEITSPRUEFUNG.md). Die dort beschriebenen Korrekturen wurden am 11.12.2026 auf ausdrücklichen Auftrag in die lokale HA-Testinstallation übernommen und nachgetestet. Vorbereitung des [Nichtadmin-Tests](docs/NICHTADMIN-TEST.md).

Nichtadmin-Nachtest: App-Nutzung und sichtbare Verwaltungsgrenzen bestanden. Eine bereits gültige direkte Ingress-Sitzung blieb jedoch nach HA-Abmeldung bis zum Ende der privaten Browsersitzung erreichbar. Deshalb bleibt die vollständige Sicherheitsabnahme offen; [Ergebnis und Sitzungsgrenze](docs/NICHTADMIN-TEST.md).

Wiederaufnahmestand und abgeschlossenes Rolloutprotokoll: [DEVELOPMENT_STATUS.md](DEVELOPMENT_STATUS.md). Dieser Abschnitt bezieht sich auf 0.1.0; die Version 0.3.0 wurde noch nicht auf Home Assistant ausgerollt.

BusyBox-Sicherheitsbackport innerhalb 0.1.0 implementiert und binär geprüft: [Backport, Quellen und Wartung](docs/BUSYBOX-BACKPORT.md). Rohbefunde bleiben sichtbar; kein handlungsrelevanter bekannter Scanbefund nach exakter Einzelbewertung. Originaler Datumstest zeigt eine vorbestehende, nachgewiesen unveränderte Einschränkung. Sofortiger HA-Logout-Entzug bleibt offen: [Befundbewertung](docs/BEFUNDBEWERTUNG.md). Aktueller Installationsstand in DEVELOPMENT_STATUS.md.

Aktuelle UI-Korrekturen innerhalb 0.1.0: [M9-01 und TB-01](docs/UI-KORREKTUREN-0.1.0.md). Fehlerregion unabhängig von Positionsmeldungen, defekte Kachelbilder ausgeblendet und wiederholte Datenschutzbeschreibung der Umschalttaste entfernt. Dieser UI-Stand wurde auf HA erfolgreich neu gebaut (11.12.2026 02:52:37 Europe/Berlin) und am Desktop einschließlich gezieltem Kachelausfall/Wiederherstellung nachgetestet. Manuelle Pixel-/TalkBack-Nachtests stehen noch aus; Einzelheiten im Testbericht.
