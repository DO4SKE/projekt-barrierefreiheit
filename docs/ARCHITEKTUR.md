# Technische Entscheidungen und Abhängigkeiten

## Trennung

Home-Assistant-Verpackung liegt in app/config.yaml und Dockerfile; Webserver und Browser benötigen keine HA-API. Dadurch ist lokaler unabhängiger Betrieb bereits möglich. Server: Node.js-Standardbibliothek, feste Dateiliste statt allgemeinem Dateisystemzugriff. Schreibmethoden werden mit 405 abgewiesen. Keine Datenbank oder OSM-API vorhanden.

## Karte

Eine kleine eigene Rasterkartenkomponente verwendet Web Mercator, 256-Pixel-Kacheln, Zoom 2 bis 19 und Begrenzung auf Mercator-Breitengrade. Sie hält nur aktuell sichtbare Kacheln im DOM, nutzt Browser-HTTP-Caching und lädt ohne Aktivierung nichts. Die Datumsgrenze wird zyklisch behandelt. Keine externe Kartenbibliothek und keine technische Abhängigkeit von Wheelmap/inclumap. Diese bewusste Minimierung senkt die Paketabhängigkeiten; dafür fehlen ausgereifte GIS-Funktionen, Pinch-Zoom, Mausrad-Zoom, Vektorgeometrien und semantische Kartenobjekte. Zoom ist über Schaltflächen und Tastatur möglich.

Die Tile-URL steht in app/public/settings.json, getrennt vom Code. Standard ist OSM. Ein anderer Anbieter verlangt zusätzlich Anpassung der CSP in server.mjs sowie sichtbare korrekte Attribution und Prüfung seiner Nutzungsbedingungen. Kein frei wählbarer URL-Proxy oder Server-Fetch.

## Erscheinungsbild und Sprache

Systemmodus über prefers-color-scheme, explizite Auswahl per CSS-Datenattribut. Nur Theme wird in localStorage gespeichert; Fehler bei gesperrtem Speicher sind toleriert. Texte sind teilweise in de.json ausgelagert; weitere statische deutsche Labels befinden sich noch im HTML und Controller. Vor einer zweiten Sprache müssen diese vollständig in Ressourcen überführt und Sprachumschaltung ergänzt werden. Keine Mehrsprachigkeit behauptet.

Arbeitsname/Version sind in settings.json für die Laufzeitanzeige zentralisiert. Die anfänglichen HTML-Fallbacks, HA-Panel-/App-Metadaten, Docker-Label, package.json und Dokumentation müssen bei einer Umbenennung/Versionserhöhung ebenfalls synchron angepasst werden. Der technische Slug sollte stabil bleiben. Tests prüfen die Kernversionen.

## Sicherheit

Im App-Container HA_INGRESS=1, bindet intern auf 8099, kein Hostport. Nur tatsächliche Supervisor-Adresse 172.30.32.2 zugelassen, auch IPv4-mapped IPv6. Header werden nicht als Authentisierung verwendet. Keine HA-/Supervisor-API-Rechte, Geräte, Hostnetzwerke, Volume-Mappings oder Secrets. Node läuft über s6-setuidgid als nobody; Basissystem nutzt den offiziellen S6-Init. Kein persistenter App-Datenspeicher erforderlich. CSP begrenzt Skripte und Verbindungen auf eigene Dateien, Bilder zusätzlich auf OSM. Inline-Styles sind für Kachelpositionierung erlaubt, keine Inline-Skripte. Referrer-Policy überträgt für OSM nur den Origin, nicht den Ingress-Token im Pfad. Normale Browser senden ihren User-Agent.

Standalone bindet nur an 127.0.0.1 und besitzt keine eigene Anmeldung. Öffentliche Bereitstellung braucht ein getrenntes Hosting-/Authentisierungskonzept.

## Abhängigkeiten und Versionierung

- Node.js ≥22; lokal geprüft mit 24.22.3. Standardmodule http, fs, url; Tests node:test und assert. Keine npm-Laufzeit- oder Entwicklungsabhängigkeiten, daher kein package-lock.json notwendig.
- Container: offizielles ghcr.io/home-assistant/base:3.24, darin Alpine nodejs-Paket und s6-setuidgid. Basistag ist ausdrücklich gesetzt; kein implizites BUILD_FROM. Kein build.yaml erforderlich, da nur AMD64 und explizites FROM.
- Node.js-Paket und Basisimage-Patchstände werden beim Build aus registrierten Quellen bezogen; noch keine Digest-/Paket-Pins und kein reproduzierbarer Bit-für-Bit-Build. Vor Freigabe Build-Protokoll, Image-Digest, Paketversionen und Sicherheitsprüfung erfassen. Basistag und Paketverfügbarkeit wurden durch den erfolgreichen Supervisor-Build validiert.
- CI: GitHub Actions checkout v7.0.1 und setup-node v7.2.0; Ubuntu-Runner, Node 24, Docker. Beide Actions sind auf den verifizierten Release-Commit gepinnt. Automatisches npm-Caching ist deaktiviert, da keine npm-Pakete benötigt werden. Der Workflow prüft zusätzlich den laufenden Node-Prozess auf eine von root verschiedene UID und protokolliert Image-ID sowie Node-/Alpine-Paketversionen. Er veröffentlicht keine Hostports. Ausführungsstand siehe TESTBERICHT.md.
- Browser: ES-Module, Pointer Events, ResizeObserver, fetch, CSS-Mediaqueries; aktuelle Browser erforderlich. Kein Polyfill für alte WebViews.
- Externer Kartendienst: https://tile.openstreetmap.org, kostenfrei im Rahmen der Richtlinie, keine SLA. Keine Kacheln Teil des Repositories.

## Quellen, geprüft am 10.12.2026

- App-Konfiguration: https://contributors.home-assistant.io/apps/reference/configuration/
- Image-Build: https://contributors.home-assistant.io/apps/guides/dockerfile/
- App-Dateien: https://contributors.home-assistant.io/apps/reference/files/
- Ingress und relative URLs: https://contributors.home-assistant.io/apps/guides/ingress/
- OSM-Kachelregeln: https://operations.osmfoundation.org/policies/tiles/
- OSM-Lizenz: https://www.openstreetmap.org/copyright

Keine Nominatim-Nutzung; vor späterer Suche sind dessen dann aktuelle Regeln gesondert zu prüfen. Produktions-OSM-Schreiben und automatische Massenänderungen sind nicht implementiert.

## Korrektur aus der HA-Abnahme

S6 startet auch CMD mit minimaler Umgebung. Der initiale CMD ohne /command/with-contenv verlor HOST und HA_INGRESS; der Server band dadurch an Loopback, und Ingress lieferte 502. Der CMD lädt nun zuerst die Containerumgebung und wechselt danach zu nobody. Der Standalone-Loopback-Standard und die Supervisor-Peer-Prüfung bleiben erhalten. Quelle: https://contributors.home-assistant.io/apps/guides/s6-overlay/ (10.12.2026). Der bestehende CI-Containercheck würde den ursprünglichen Fehler durch fehlendes HTTP 403 erkennen.

## Korrektur der Tastaturbedienung

Browser-/Hilfsmittelkombinationen mit Strg, Alt oder Meta werden nicht vom Kartenhandler abgefangen. Ein direkter Chrome-Test zeigte zuvor blockierten Browserzoom bei Kartenfokus. Nach Korrektur funktioniert Browserzoom bei unveränderter Kartenstufe; die normale Kartensteuerung bleibt erhalten. Der Test umfasst alle drei Modifikatoren und mehrere betroffene Tasten.

Der Basisimage-Build und der erfolgreiche Start wurden inzwischen auf der isolierten AMD64-HA-Instanz bestätigt. Digest, Node-/Alpine-Version und tatsächliche Prozess-UID des unabhängigen CI-Builds sind jetzt im TESTBERICHT.md erfasst. Die Werte des separat erzeugten HA-Images wurden nicht ausgelesen. Die ursprüngliche Einschränkung fehlender Buildvalidierung ist überholt.

CI-Abhängigkeiten am 10.12.2026 gegen offizielle GitHub-Releases geprüft: https://github.com/actions/checkout/releases/tag/v7.0.1 und https://github.com/actions/setup-node/releases/tag/v7.2.0. Die zuvor verwendeten v4-Actions erzeugten eine Node-20-Abkündigungswarnung des Runners.

## Sicherheitsprüfung nach Erstabnahme

Der Docker-Build aktualisiert den vorhandenen Alpine-3.24-Zweig vor Installation von Node. Das ungenutzte Go-Hilfsprogramm tempio wird aus dem finalen Dateisystem entfernt. URL-Parserfehler führen zu HTTP 400. Ein gepinnter Grype-Scanner läuft nur in CI, nicht in der App; neue hohe/kritische Befunde blockieren nach genauer versionsgebundener Bewertung. Rohzählung und Ausnahmen bleiben sichtbar. Scanner, Prüfsummen, DB-Zeitpunkt, Artefakt-Upload und offene Befunde sind in SICHERHEITSPRUEFUNG.md dokumentiert. GitHub upload-artifact v7.0.2 ist auf cf430e030ddbb5b0abf93d22962f4752f3646cd9 gepinnt. Keine zusätzlichen App-Rechte. Die HA-Testinstallation wurde am 11.12.2026 auf ausdrücklichen Auftrag mit diesen Korrekturen neu gebaut und funktional nachgetestet. Ihr konkreter Image-Digest bleibt separat ungeprüft.

## BusyBox-Backport 0.1.0

Eine zusätzliche Docker-Baustufe kompiliert das vollständige gepinnte Alpine-Paket samt Sicherheits-Patch. Nur zuvor vorhandene Unterpakete werden ersetzt, Paketnamen/Appletliste und fremde Versionen verglichen. Temporäre Signierschlüssel bleiben außerhalb des Laufzeitimages; zusätzliche APK-Vertrauensschlüssel werden nach Verifikation entfernt. Vollständiges GPL-Quellarchiv und Provenienz verbleiben im Image. Exakter Originalversionsguard erzwingt Neubewertung bei Alpine-Updates. Einzelheiten und Bauabhängigkeiten: [BUSYBOX-BACKPORT.md](BUSYBOX-BACKPORT.md).

## UI-Korrekturen aus realer Smartphone-/TalkBack-Prüfung

Kachelfehler haben eine eigenständige persistente Live-Region vor der Karte, getrennt von Koordinaten-/Positionsausgaben. Ein Fehlertext je aktiver Abruf-Sitzung, keine automatische Wiederholung fehlerhafter Downloads. Entfernte Bilder können keine spätere Fehlermeldung auslösen. Datenschutztext bleibt im Lesefluss, ohne dauernde Beschreibungsverknüpfung an der Umschalttaste. Gründe, Regressionen und Grenzen: [UI-KORREKTUREN-0.1.0.md](UI-KORREKTUREN-0.1.0.md). Keine neue Laufzeitabhängigkeit oder HA-Berechtigung.
