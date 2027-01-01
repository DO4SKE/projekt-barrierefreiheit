Stand: 01.01.2027, Version 0.8.2 lokal (Hier fehlen Angaben; nur Karte). Offen: Abnahme, TalkBack, Übergabe an Every Door, GitHub-Prüfung (Schwachstellenscan).

Stand: 01.01.2027, Version 0.8.1 lokal (Meldungen laufen ab; Karte und Meldedienst). Offen: Abnahme, TalkBack, PostgreSQL-Test, GitHub-Prüfung (Schwachstellenscan).

Stand: 01.01.2027, Version 0.8.0 lokal (Aufzüge mit Zustand der Bahn, Behindertenparkplätze). Mit nachgestellten Antworten geprüft. Abruf mit echtem Bahn-Zugang und TalkBack vom Benutzer bestätigt. Offen: GitHub-Prüfung (Schwachstellenscan).

Stand: 30.12.2026, Version 0.6.0 lokal (Hindernisse melden). Offen: Abnahme, TalkBack, PostgreSQL-Test, GitHub-Prüfung (Schwachstellenscan).

Stand: 30.12.2026, Version 0.5.6 lokal (keine Toiletten in öffentlichen Verkehrsmitteln). Offen: Abnahme, TalkBack, GitHub-Prüfung (Schwachstellenscan).

Stand: 27.12.2026, Version 0.5.3 lokal (Rollstuhl-WCs). Offen: Abnahme (WC Essen Hbf), TalkBack, GitHub-Prüfung (Schwachstellenscan).

Stand: 27.12.2026, Version 0.5.2 lokal (weniger Meldungen). Offen: TalkBack-Abnahme, Rückmeldung zu 0.4.3, GitHub-Prüfung (Schwachstellenscan).

Stand: 27.12.2026, Version 0.5.1 lokal (Beschreibung beim Sehprofil). Offen: Abnahme, TalkBack, Regeln mit Betroffenen prüfen, GitHub-Prüfung (Schwachstellenscan).

Stand: 27.12.2026, Version 0.5.0 lokal (Profile und Bewertung). Offen: Abnahme, TalkBack, Regeln mit Betroffenen prüfen, GitHub-Prüfung (Schwachstellenscan).

Stand: 27.12.2026, Version 0.4.3 lokal (Auswahl der Hindernisse nach Art). Offen: Abnahme auf der Testinstanz, GitHub-Prüfung (Schwachstellenscan).

Stand: 27.12.2026, Version 0.4.2 lokal (Orte abschaltbar). Offen: Abnahme auf der Testinstanz, GitHub-Prüfung (Schwachstellenscan).

Stand: 27.12.2026, Version 0.4.1 lokal (Schalter, Legende, Bildzeichen). Offen: GitHub-Prüfung (bei 0.4.0 scheiterte nur der Schwachstellenscan an curl und sqlite-libs im Basis-Image), Abnahme auf der Testinstanz.

Stand: 26.12.2026, Version 0.4.0 lokal (Auftrag 1: Hindernisse laden und anzeigen). Node-Tests bestehen lokal. Offen: Chromium-Regression, CI, Schwachstellenscan, Docker-Bau, Einbau auf der isolierten Testinstanz und Abnahme am Hauptbahnhof Essen (Knoten 33993741, Treppen, Tastatur, TalkBack).

Offen (zurückgestellt für den TalkBack-Durchgang am Ende): TalkBack sagt nach dem Einleitungssatz „Nicht in Karte“, auch beim Vorwärtswischen vom Seitenanfang. Ursache ungeklärt.

Stand: Version 0.3.2 lokal vorbereitet (einspaltige Oberfläche, Schrift und Karte größer, vom Wunsch einer sehbehinderten Person ausgehend). Erst nach Prüfung auf der Testinstanz und bei GitHub gilt sie als abgenommen.

Stand: 19.12.2026, Version 0.3.1 lokal (noch nicht auf GitHub). Neu seit 0.3.0: App-Optionen melde_url und overpass_url, eigener Overpass-Server mit overpass-api.de als Reserve, erweiterte Beschriftung, TalkBack-Verbesserungen, BusyBox ohne eigenen Backport (Alpine ab 1.37.0-r35). 45 Node-Tests bestehen lokal. Auf der isolierten Testinstanz manuell bestätigt: Meldedialog mit und ohne Melde-URL, Optionen im Reiter Konfiguration, Karte lädt Orte vom eingetragenen Server (Browser-Netzwerkanzeige), Postfiliale und Packstation erscheinen. Noch nicht geprüft: Chromium-Regression, CI, Schwachstellenscan und die Docker-Prüfung auf GitHub für 0.3.1.

Früherer Stand:
Stand: 12.12.2026, Version 0.3.0 lokal: Meldedienst mit Adaptern (SQLite getestet, PostgreSQL ungetestet). 16 Service-Tests und 37 Karten-Tests bestehen. Ende-zu-Ende mit SQLite geprüft. OFFEN: PostgreSQL-Test, Deployment im internen Netz, Admin-Oberfläche, MariaDB-Adapter, Orte-Datei für Schnellstart. Logo und Favicon eingebaut (Entwurf, nicht abgenommen).

# Entwicklungsstatus – Projekt Barrierefreiheit 0.1.0

Stand: 12.12.2026, Version 0.2.0 lokal: Zonen (Overpass) und Mausrad-Zoom umgesetzt; 31 Node-Tests und Chromium-Regression bestanden. ACHTUNG: overpass-api.de hat diesen Rechner dauerhaft gesperrt (Antwort: „permanently banned“). Live-Abruf der Zonen daher nicht funktionsfähig, bis eigener Overpass-Server in settings.json eingetragen ist. Vorher: Vollendung Umfang 0.1.0 lokal: Hinweis im leeren Kartenkasten, Ansicht nur einmal sichtbar, neues Farbschema mit Kontrasttest; 22 Node-Tests und Chromium-Regression bestanden; Pixel-/Screenreader-Prüfung und HA-Rollout offen. Zuvor: Textüberarbeitung 0.1.0 umgesetzt (Startansicht, Texte in de.json, Zoomstufen in Worten, Zonenkonzept in docs/ZONENKONZEPT.md). Lokal: 19 Node-Tests und Chromium-Regression bestanden; noch nicht auf HA ausgerollt, keine Pixel-/Screenreader-Prüfung dafür. Vorher: 11.12.2026, M9-01 und TB-01 auf der isolierten HA-Testinstanz installiert, gezielter Desktop-Nachtest erfolgreich; Pixel-/TalkBack-Nachtest offen. Diese Datei bei Unterbrechungen zuerst lesen und nach jedem wesentlichen Arbeitsschritt aktualisieren. Kein Beginn von 0.2.0.

## Aktueller Stand und nächster Schritt

**UI-Rollout abgeschlossen.** Code 505c4e460f1b4aded5a79910ab8324fab2ca5ebf / CI #14 erfolgreich. Vollständiger App-Ordner (15 Dateien) über vorhandenen File Explorer übertragen; Supervisor bestätigt erfolgreichen AMD64-Neubau am 11.12.2026 **02:52:37 Europe/Berlin**. Start/Ingress/0.1.0, echte Karte, Zoom/Ostverschiebung und Hell/Dunkel geprüft. Gezielter DevTools-Offline-Test: eigene persistente Fehlermeldung vor der Karte, keine defekten Bildsymbole; nach Online/Beenden/Aktivieren erfolgreiche Erholung. Aktualisierter Umschalter als Ein-/Aus-Button ohne Datenschutzbeschreibung; Text im Lesefluss erhalten. File Explorer bestätigt gestoppt, Autostart/Watchdog aus; Browser-Netzwerkeinstellungen zurückgesetzt, DevTools geschlossen, Karte nach Neuladen aus. Keine zusätzlichen Ports/Rechte, kein 0.2.0, NVDA nicht gestartet. Vollständiger Nachtest: [Testbericht](TESTBERICHT.md#ui-rollout-und-desktop-nachtest--11122026).

**Nächster Schritt:** Nur tatsächliche Pixel-/TalkBack-Nachtests M9 und S5/TB-01 durchführen, sobald der Benutzer sie fortsetzen möchte; Ergebnisse als neuen Durchlauf in docs/SELBSTTEST.md erfassen. Bereits bestandene M1–M8/S1–S4 nicht wiederholen. P1 bleibt unterbrochen; NVDA ohne neuen Benutzerwunsch nicht starten. Ingress-Abmeldegrenze und direkte HA-Imagewerte bleiben Abnahmegrenzen. Kein erneuter Transfer/Neubau nötig. Dokumentation, Repository und ZIP beim Abschluss byteweise abgleichen.

**BusyBox-Backport abgeschlossen.** Geprüfter Code 523b311c952028e365c244d3c14bc895fdb9b776; CI #12 erfolgreich, Nachweise in docs/security/busybox-backport.json und scan-backport.json. Auf HA vollständiger Quellstand erfolgreich neu gebaut am 11.12.2026 00:47:11 Europe/Berlin und gestartet. Ingress/Version, echte OSM-Karte, Zoom/Verschieben, Hell/Dunkel und Fehler-/Healthantworten nachgetestet; Konfiguration ohne Hostportfelder. File Explorer bestätigt gestoppt, Autostart aus. Keine neuen Ports/Rechte, kein 0.2.0. Technische Arbeiten und Dokumentationsabschluss fertig. Abschlussdateien werden byteweise gegen GitHub und ZIP geprüft. Bei späterer Wiederaufnahme nur vorhandene Nachweise/Artefakte abgleichen; keine erneute Entwicklung oder Installation nötig. Ingress-Abmeldung, reale Geräte/Screenreader und direktes HA-Imageinventar bleiben Abnahmegrenzen.

## Offene Selbsttests – nächste Benutzerprüfung

Am 11.12.2026 die konkrete Checkliste und eine ausfüllbare Ergebnisvorlage in [docs/SELBSTTEST.md](docs/SELBSTTEST.md) ergänzt. **Im Durchlauf MOB-2026-12-11-01 sind M1 bis M8 laut Benutzerbericht bestanden; M9 als Fehler M9-01 erfasst. Zusätzlich S1 bis S4 mit TalkBack im separaten Durchlauf TALKBACK-2026-12-11-01 funktional bestanden; insgesamt über die Checkliste 12 bestanden / 2 fehlerhafte Prüfschritte / 9 nicht geprüft. S5 wegen TB-01 (wiederholte Ansage) mit Fehler abgeschlossen; Darstellung/Bedienung mit TalkBack und vergrößerter Anzeige bestanden. Es handelt sich um zwei offene Befunde M9-01 und TB-01.**

- Smartphone/Tablet ohne Screenreader: M1–M9 (Start, Ausrichtungen, Scrollen, Karte, Touch, große Schrift, Themes, Abruf beenden, Verbindungsunterbrechung/Wiederherstellung).
- PC-Screenreader: P1–P8 (Inhalte, Namen/Zustände, Tab-Reihenfolge, Sprunglink, Kartenmodus, Browserzoom, Ansagen, sichtbarer Fokus).
- Mobiler Screenreader: S1–S5 (Wischreihenfolge, Doppeltipp/Zustand, alternative Schaltflächenbedienung, Karte verlassen, Ausrichtungen/große Schrift/Ansagen).
- Echtes Betriebssystem-Kontrastdesign: K1.
- Pro tatsächlich geprüfter Geräte-/Browser-/Hilfsmittelkombination eigenen Durchlauf ausfüllen; fehlende Kombinationen bleiben ausdrücklich nicht geprüft. Fehler mit reproduzierbarer Bedienfolge und Nachtest erfassen. Mindestens echtes Smartphone, für Tabletfreigabe zusätzlich echtes Tablet; weitere verfügbare Plattformen getrennt protokollieren.

Aktueller geführter Durchlauf: **MOB-2026-12-11-01** in docs/SELBSTTEST.md angelegt. M1 bis M8 laut Benutzerbericht bestanden auf Google Pixel 9a / Android 17 / Google Chrome / Screenreader aus. Chrome-Version unbekannt. M2 bestätigt lesbare und erreichbare Inhalte ohne Überlappungen/Abschneiden in Hoch- und Querformat. M3 bestätigt zuverlässiges Scrollen außerhalb der Kartenfläche in beiden Ausrichtungen ohne Festhängen. M4 bestätigt sichtbare Kartenkacheln mit Straßen und Ortsnamen nach bewusster Aktivierung; Karte bleibt für M5 aktiviert. M5 bestätigt zuverlässiges Einfinger-Verschieben und alle Richtungs-/Zoomschaltflächen. M6 nach ausdrücklicher Benutzerklarstellung bestanden: Auch die Anzeigegröße mit vergrößerter Ansicht wurde bereits geprüft, Inhalte in beiden Ausrichtungen lesbar/erreichbar. Genaue Anzeigegrößenstufe unbekannt. Die frühere Einschätzung eines noch nötigen M6-Nachtests ist überholt. M7 jetzt für aktuell dunkles Smartphone-Systemdesign bestanden: Benutzer hat „Dunkles Design“ am Gerät nachgesehen; gemeldete dunkle Systemdarstellung passt dazu. Hell/Dunkel und gespeicherte Auswahl bereits bestätigt. Automatischer Wechsel zwischen Systemdesigns nicht zusätzlich geprüft. M8 bestätigt: Kartenabruf beenden leert die Karte; erneutes Aktivieren lädt Kacheln wieder. M9-01 dokumentiert: fehlende Kacheln zeigen defekte Bildsymbole; Benutzer bestätigt ausdrücklich keine verständliche Karten-Textmeldung. Wiederherstellung nach Verbindung und erneuter Aktivierung erfolgreich. Keine weitere M9-Ergebnisrückfrage nötig. Historischer Fehler; inzwischen korrigiert, auf HA installiert und am Desktop nachgetestet. Pixel-Nachtest offen. TalkBack auf dem Pixel ist vom Benutzer eingeschaltet. Separater Durchlauf TALKBACK-2026-12-11-01: S1 bestanden, alle Inhalte in nachvollziehbarer Reihenfolge erreichbar, keine Karten-Fokusfalle. S2 funktional bestanden: Aktivieren/Beenden per Doppeltipp und verständliche Aktionsansage bestätigt. TB-01 zusätzlich erfassen: aktiver Kartenabruf wiederholt den gesamten bereits angesagten Beschreibungstext. Historisch aria-describedby auf Datenschutzhinweis vorhanden; inzwischen entfernt und strukturell nachgetestet. Reale TalkBack-Ansage noch offen. S3 laut Benutzer bestanden: Erscheinungsbild, +/− und alle Richtungen erreichbar und per Doppeltipp bedienbar. S4 laut Benutzer bestanden: Kartenbereich in beiden Richtungen verlassbar, Quellenlinks und Versionsangabe erreichbar. S5 durchgeführt: Hoch-/Querformat mit vergrößerter Anzeige und aktivem TalkBack erreichbar/bedienbar, ursprüngliche Anzeigegröße wiederhergestellt. Benutzer bestätigt keine weiteren Ansageprobleme außer TB-01; S5 deshalb insgesamt mit Fehler abgeschlossen. TalkBack-Abschnitt vollständig durchgeführt: 4 bestanden / 1 Fehler. TB-01 ist korrigiert und installiert; auf TalkBack nachtesten; keine erneute Beweisführung durch Benutzer verlangen. Nächste manuelle Prüfung P1 am PC. Benutzer bestätigt: bisher kein PC-Screenreader eingerichtet; Hilfe zur NVDA-Einrichtung ausdrücklich beauftragt. Offizielle Download-/Hilfeseite geprüft; für den Browser-Test zunächst temporäre Ausführung ohne dauerhafte Installation vorgesehen. Benutzer bestätigt jetzt: NVDA läuft und spricht. Konkrete Version/Ausführungsart nicht separat bestätigt; P1 bleibt nicht geprüft. Eigener Durchlauf PC-2026-12-11-01 angelegt; P1-Teilbeobachtung aktualisiert: Benutzer kann den vollständigen Text durch Bewegen der Maus in die Zeile vorlesen lassen. Tastaturnavigation/Lesemodus noch ungeklärt, kein gesicherter fehlender Text. Google Chrome jetzt vom Benutzer bestätigt, Version unbekannt. Benutzer meldet, dass dieser Such-/Vorleseablauf nicht wie beschrieben funktioniert. Suchdialog erscheint laut neuer Benutzerpräzisierung; restlicher Ablauf funktioniert nicht. UI-Prüfung hat Chrome-Suchleiste statt NVDA-Suchdialog identifiziert und per Escape geschlossen. Desktoplayout und NVDA-Tasten direkt geprüft; direkt ausgelöster Vorleseablauf laut Benutzer ebenfalls nicht vollständig. Benutzer meldet störendes Buchstabieren bei Eingaben. NVDA inzwischen über bestätigte Beenden-Aktion geschlossen. P1 unterbrochen/offen, kein erfolgreicher Nachweis. Keine weiteren NVDA-Versuche oder Neustarts ohne erneuten Benutzerwunsch. Ursache noch ungeklärt; keine sichere App-Fehlerzuordnung. P1 bleibt offen; P2 erst nach Klärung anleiten. M6 ohne Screenreader bleibt abgeschlossen. Chrome- und TalkBack-Version unbekannt. PC-Screenreader-/Tabletprüfungen nicht vorwegnehmen. Smartphone-Abschnitt einschließlich M9-01 bereits in GitHub/ZIP gesichert (Commit a4682b5a6d30245f75e6180523e7bd6b4cee6018); TalkBack-Ergebnisse jetzt mit Testbericht/Abnahme nach GitHub und ZIP synchronisieren; diese Dokumentation enthält den abgeschlossenen Testabschnitt. M6 ist abgeschlossen; keinen erneuten Nachtest verlangen. Keine Ergebnisse vorwegnehmen.

Nächster Schritt: Benutzerergebnisse anhand der IDs auswerten, tatsächliche Resultate in Testbericht/Abnahme übernehmen und festgestellte Fehler gezielt bearbeiten. Bereits bestandene technische Prüfungen und den BusyBox-Rollout nicht wiederholen. Ingress-Abmeldegrenze und weitere technische Nachweisgrenzen bleiben separat offen; vollständige Abnahme nicht allein aus dieser Checkliste ableiten. Aktueller UI-Rollout ist oben dokumentiert; keine weiteren Installationen, Ports oder Berechtigungen, weiterhin ausschließlich 0.1.0.

Die folgenden Abschnitte beschreiben den abgeschlossenen vorherigen Sicherheitsrollout und bleiben als Historie erhalten.

Der ausdrücklich autorisierte Sicherheitsrollout ist auf der isolierten HA-Testinstanz abgeschlossen. Abschließender AMD64-Neubau laut Supervisor am 11.12.2026 00:01:46 Europe/Berlin erfolgreich; neues Image gestartet. Ingress zeigt Version 0.1.0. Fehlerantwort „Fehlerhaftes Anfrageziel.“ ist lesbar; anschließend Health-Endpunkt weiter erreichbar. Karte, Zoom, Ostverschiebung und Hell/Dunkel nachgetestet. Keine Projekt-App-Konfigurations-/Hostportfelder. File Explorer ist wieder gestoppt, sein Autostart bleibt aus. Projekt-App läuft. Kein 0.2.0 begonnen.

Nachtest im Test-/Sicherheitsbericht und in der Abnahmecheckliste eingetragen. CI für Code-Commit 5808fe28656956c99eeb1091a918e660c0ad5156 ist erfolgreich: https://github.com/DO4SKE/projekt-barrierefreiheit/actions/runs/48668449194. Elf Tests, AMD64-Build, Container-Peer-/UID-Check und Grype-Scan bestanden. Der aktuelle CI-Build enthält Node 24.24.0-r0; die drei mittleren BusyBox-Paketbefunde bleiben unverändert offen. scan-final.json enthält die aktuellen Nachweise.

Technischer Lieferstand 0.1.0 einschließlich autorisiertem Rollout und möglichem Desktop-Nachtest ist fertiggestellt. Die vollständige Geräte-/Screenreader- und Sicherheitsabnahme ist ausdrücklich nicht abgeschlossen. Keine weitere Funktionsphase beginnen. Nächste fachliche Schritte sind die unten genannten Benutzer-/Hostprüfungen und Klärung des Logout-Verhaltens. Bei Wiederaufnahme zuerst lokalen Git-Stand, Repository und ZIP/SHA256SUMS abgleichen; nur tatsächlich fehlende Abschlussübertragungen fortsetzen, keine bestandenen Tests neu entwickeln.

## Bereits abgeschlossen – nicht erneut entwickeln

- Vollständiges MIT-Repository, deutsche Dokumentation und Grundgerüst 0.1.0. Öffentliches Repository: https://github.com/DO4SKE/projekt-barrierefreiheit.
- Lokaler Git-/GitHub-Stand vor diesem Rollout: 88a0d732734356226f5433a3ef6783110b076b88. Der neue Code-Commit 5808fe28656956c99eeb1091a918e660c0ad5156 enthält die beiden Fehlertexte und diese Statusdatei; Die aktualisierte Dokumentation hält den finalen Rollout- und Abnahmestand fest.
- Ursprüngliche HA-Installation, Seitenleiste/Ingress, AMD64-Build, Karte, Zoom, Verschieben, Themes, 200/400-Prozent-Zoom, Tastatur/Skip-Link, Chromium forced-colors, CSS-Kontraste und Browser-Netzwerkverhalten geprüft.
- Frühere Fehler behoben: Mercator-Rückrechnung, S6-Umgebung mit with-contenv, Browserzoom-Modifikatoren. Nicht zurücksetzen.
- Sicherheitskorrekturen: ungültige rohe URL-Ziele werden abgefangen; Alpine-3.24-Pakete beim Build aktualisiert; ungenutztes tempio entfernt. Elf automatisierte Tests bestehen.
- CI: unabhängiger AMD64-Build, UID 65534, fremder Container mit gefälschten Proxy-Headern → 403. Grype 0.122.1 mit überprüfter Prüfsumme. Letzter geprüfter vollständiger CI-Lauf: https://github.com/DO4SKE/projekt-barrierefreiheit/actions/runs/48617630779.
- Scan: roh 0 kritisch / 1 hoch / 4 mittel. Zwei genaue Nichtbetroffenheitsbewertungen (SQLite-CLI fehlt; ada-libs nicht Ada.cx). Drei mittlere Paketbefunde zum selben BusyBox-CVE bleiben offen. Details und Nachweise in docs/SICHERHEITSPRUEFUNG.md und docs/security/.
- Nichtadmin-Test: reguläres separates Betreiberkonto, App-Nutzung und sichtbare Verwaltungsroutensperren bestanden. Kein Backend-Schreibversuch. Konto abgemeldet, Inkognito-Fenster geschlossen, Eigentümersitzung erhalten.
- Abmeldegrenze: direkter Ingress bleibt im bisherigen Browserkontext nach HA-Logout erreichbar; frische private Sitzung nach Schließen aller privaten Fenster → 401. Nicht als bestanden deklarieren; keine HA-Authentisierungseinstellungen ändern. Details in docs/NICHTADMIN-TEST.md.

## Sicherheitsrollout: tatsächlicher HA-Stand

- Benutzer hat Installation der Sicherheitskorrekturen und Nachtest ausdrücklich beauftragt. Separate bereitgestellte HA-Testinstanz, lokale App-ID `local_projekt_barrierefreiheit`. Keine Produktionsinstanz bearbeiten.
- Vorhandenen File Explorer nur vorübergehend gestartet, ausschließlich Ingress. Keine aktive Hostport-Zuordnung auf seiner Konfigurationsseite. Er wurde am 11.12.2026 nach dem Transfer wieder gestoppt; Autostart bleibt aus.
- Auf HA gespeichert: Dockerfile mit `apk upgrade --no-cache && apk add --no-cache nodejs && rm -f /usr/bin/tempio` und server.mjs mit abgefangenem URL-Parserfehler, zunächst noch alten Umlaut-Fehlertexten.
- Erster autorisierter Neubau: Supervisor meldet am 10.12.2026 19:52:12 Europe/Berlin erfolgreiches AMD64-Build/Rebuild und anschließenden Start des neuen Images. App-Protokoll: Webserver gestartet. Ingress zeigt 0.1.0.
- Praktisch im Chrome-Netzwerkpanel geprüft: gezielt ungültiges Anfrageziel → HTTP 400 Bad Request; anschließend Health-Endpunkt → HTTP 200 OK. Kein Absturz.
- Dabei erkannt: HA-Ingress liefert Klartext ohne charset weiter; die Umlaut-Fehlermeldung wurde falsch dargestellt. Lokal beide relevanten Meldungen durch korrektes Deutsch ohne Umlaute ersetzt; elf Tests danach bestanden. Diese letzte Textkorrektur wurde am 11.12.2026 auf HA gespeichert, erfolgreich neu gebaut und nachgetestet.
- DevTools inzwischen geschlossen. Normaler Eigentümer-Chrome vorhanden; nach dem Rollout wurde die betriebsbereite Projekt-App hinterlassen. File Explorer ist gestoppt. Im Editor niemals Strg+L für URLs verwenden (Ace kann es abfangen); Alt+D verwenden. Bei UI-Eingaben aktuelle Ansicht prüfen.
- Keine privaten Instanzadressen, Ingress-URLs, Cookies, Tokens oder Zugangsdaten in diese Datei oder andere veröffentlichte Dateien übernehmen. Keine HAR-Datei speichern. Keine Terminal-/Hostzugänge oder neuen Berechtigungen für zusätzliche Nachweise einrichten.

## Verbleibende Abnahmegrenzen

- Echte Smartphones/Tablets, Screenreader und Betriebssystem-Kontrastdesigns gemäß docs/SELBSTTEST.md.
- Tatsächlicher HA-Image-Digest/Paketinventar und Prozess-UID direkt aus dem HA-Host nicht ausgelesen; CI-Nachweise sind nicht identisch mit HA-Nachweisen.
- Vollständiger Offline-Neustart und reale Browserspeichersperre nicht getestet; gezielter Kachelausfall und Speicherfehler im VM-Test bereits geprüft.
- BusyBox-Befund durch geprüften Backport behoben; fortbestehende Ingress-Sitzung nach Logout bleibt offen. Keine vollständige Sicherheits-/Barrierefreiheitsfreigabe behaupten.

## Verbindlicher Rahmen

Nur Projekt Barrierefreiheit 0.1.0; keine zusätzlichen Ports, Rechte, Produktions-OSM-Schreibzugriffe oder weiteren Entwicklungsphasen. Fehlende Informationen bleiben unbekannt. AGENTS.md beachten. Benutzerautorisierung für diesen gezielten Rollout liegt vor; keine erneute Freigabe dafür nötig.

## Fortschrittsjournal

- 10.12.2026: Sicherheits-Dockerfile und URL-Fehlerbehandlung übertragen, erster Rolloutbuild erfolgreich; HTTP 400 und danach HTTP 200 über reale HA-Ingress-Kette aufgezeichnet.
- 11.12.2026: Unterbrochenen Editor wieder aufgenommen, regulär abgelaufene Ingress-Sitzung über HA erneuert, neue Fehlertexte gespeichert.
- 11.12.2026 00:01:46 Europe/Berlin: Abschließender Supervisor-Neubau erfolgreich. Fehlertext lesbar und Health weiter erreichbar. Oberfläche und Kartenbedienung erfolgreich nachgetestet.
- 11.12.2026: App-Konfiguration ohne Portfelder bestätigt. File Explorer gestoppt, Projekt-App läuft. Browser auf betriebsbereiter App mit Version 0.1.0 hinterlassen.

- 11.12.2026: Abschließender Code-CI-Lauf 48668449194 erfolgreich geprüft. Sicherheitsbericht, Testbericht, Installation, Abnahmecheckliste, README, Changelogs, Architektur und Entwicklungsregeln auf den neuen Stand gebracht. Nur Dokumentationsabschluss folgt auf den geprüften Code-Stand; deshalb kein erneuter vollständiger Scan für reine Textänderungen nötig.

## Zusatzauftrag: Behebbarkeit beider Restbefunde – 11.12.2026

Prüfung abgeschlossen, keine Laufzeit-/HA-Änderungen. Details: docs/BEFUNDBEWERTUNG.md.

- BusyBox: offizieller Alpine-3.24-Stand weiterhin 1.37.0-r32 ohne ausgewiesenen CVE-2025-60876-Fix. Debian-Sicherheits-Quellarchiv und BusyBox-Archiv gegen veröffentlichte Prüfsummen geprüft. Sicherheits-Patch ist konfliktfrei anwendbar, auch nach beiden Alpine-wget-Patches. Das ist ein Quellnachweis, kein kompilierter oder installierter Fix. Ein eigener wartbarer Alpine-Backport wäre noch in 0.1.0 möglich; dafür sind Paket-/Regressions-/Image- und HA-Nachtests erforderlich. Befund nicht ausblenden.
- Ingress: Quell- und API-Prüfung bestätigen eigenständige gleitende Supervisor-Sitzung. Kein verlässliches HA-Logout-Widerrufssignal an unsere App. Keine sichere reine App-Korrektur unter den jetzigen Grenzen; keine globalen HA-/Cookie-/Authentisierungsänderungen vorgenommen.
- Keine bereits bestandenen Bedienungs-/CI-Tests wiederholt. Produktcode, installierte App, Ports und Berechtigungen unverändert. Kein 0.2.0.
- Nächste technische Entscheidung: gezielter BusyBox-Backport als gesonderter Korrekturschritt innerhalb 0.1.0; bis zu erfolgreichem Binärnachweis nicht als behoben deklarieren. Ingress-Sitzungskopplung bleibt HA-seitig zu klären.

- Ergänzend aktuelle stabile HA-Releases geprüft: Core 2026.12.2 / Supervisor 2026.12.3. Relevante Vergleichsdateien unverändert; Supervisor-Sitzungsdatei identisch. Kein belegter Update-Fix und kein HA-Update vorgenommen. Quell-Prüfnachweis: docs/security/backport-source-check.json.

## Laufender Auftrag: BusyBox-Backport – 11.12.2026

Vom Benutzer ausdrücklich beauftragt: Backport innerhalb 0.1.0 implementieren, vollständig prüfen und nur bei Erfolg auf der isolierten Testinstanz installieren. Keine neuen Ports oder Berechtigungen. Noch kein kompilierter Fix und keine neue Installation. Nächster Schritt: fest gepinntes Alpine-Rezept mit geprüftem Sicherheits-Patch bauen; verwundbare Referenz und gepatchte Binärdatei vergleichen; Image/Scanner/HA-Nachtest dokumentieren. Frühere Bedienungstests nicht erneut entwickeln. Ingress-Logout-Befund bleibt separat offen.


- Backport CI #9: elf Tests und verwundbare AMD64-Referenz bestanden; tatsächliche CRLF-Header-Injektion reproduziert. Paketbau vor Quellabruf an Versionsguard gescheitert (apk-info-Ausgabe nicht als stabile Schnittstelle geeignet). Guard auf exakte installierte APK-Datenbank umgestellt; kein HA-Rollout. Neuer CI-Lauf erforderlich.

- CI #10: vollständiger Paketbau, gepatchte Binärregression und S6-/Containergrenzen bestanden; Scan noch laufend. Zusätzlich wird derselbe Binärtest jetzt zwingend bei jedem finalen Docker-Build als nobody ausgeführt, damit auch der unabhängige HA-Neubau den Fix tatsächlich prüft. Deshalb nochmals vollständiger CI-Lauf vor Installation. File Explorer zum Transfer vorübergehend gestartet, keine Port-/Rechteänderung.

- CI #10 vollständig erfolgreich, inklusive Scan: Rohzählung 0 kritisch / 1 hoch / 4 mittel, nach zwei Nichtbetroffenheitsbewertungen und drei exakten BusyBox-fixed-Bewertungen keine handlungsrelevanten bekannten Befunde. 304 Applets erhalten; nur busybox, busybox-binsh und ssl_client ersetzt. Finaler Folge-CI für Build-internen Binärnachweis läuft. Auf HA vollständiger App-Ordner mit allen 15 Dateien einschließlich backport/ hochgeladen; Uploadliste bestätigt alle als Completed. Noch kein HA-Neubau ausgelöst.


- Vertiefte CI-Logprüfung: Original-BusyBox-Testsuite meldet einmal FAIL date-timezone trotz erfolgreichem Gesamtstatus (Statusüberschreibung im alten Testharness). Installation zurückgehalten. Build prüft jetzt alle FAIL-Zeilen explizit; nur dieser eine Fall ist zulässig, und Installer muss für alle sieben originalen Datums-Testeingaben identische Ausgaben/Fehler/Exitcodes zwischen offizieller und gepatchter Binärdatei nachweisen. Kein tatsächlicher HA-Neubau bisher. Abschließender neuer CI nötig.

- CI #12 für 523b311c952028e365c244d3c14bc895fdb9b776: vollständiger Paket-/Imagebau einschließlich expliziter FAIL-Kontrolle und siebenfachem Datumsvergleich sowie gepatchte Binärregression bestanden. Keine Datumsregression. S6-/Scannerabschluss noch abzuwarten. Letzter App-Quelltransfer auf HA enthält alle vier Backportdateien inklusive dieser zusätzlichen Kontrollen; alle 15 Upload-Dateien Completed. HA-Neubau noch nicht ausgelöst.

- Abschließender CI #12 erfolgreich: https://github.com/DO4SKE/projekt-barrierefreiheit/actions/runs/48674205236 für 523b311c952028e365c244d3c14bc895fdb9b776. Elf App-Tests, verwundbare Referenz, gepatchte Binärtests im Build und separatem Container, 304 Applets, sieben Datumsvergleiche identisch, S6/UID65534/403/Scan bestanden. Upstream-Log 912 PASS / 29 SKIPPED / 1 vorbestehender FAIL date-timezone. Nachweise in docs/security/busybox-backport.json und scan-backport.json.
- Autorisierten HA-Neubau ausgelöst; Supervisor bestätigt Buildstart am 11.12.2026 00:42:09 Europe/Berlin. Noch auf Abschluss warten; App während Neubau gestoppt. Kein zweiter Neubau auslösen. File Explorer läuft vorübergehend weiter; nach erfolgreichem Nachtest stoppen. Keine neuen Ports/Rechte.


- Während HA-Neubau: Übertragung abgeschlossen, File-Explorer-Stopp ausgelöst; Autostart sichtbar aus. HA-Neubau nicht erneut auslösen. Abschlussstatus und App-Nachtest noch ausstehend.

- 11.12.2026 00:47:11 Europe/Berlin: Supervisor bestätigt erfolgreichen BusyBox-Backport-Neubau, um 00:47:12 neues Image gestartet. Ingress/Version, Karte, Zoom 6→7, Osten, Hell/Dunkel, Fehlerantwort und anschließend Health erfolgreich. Keine Konfigurations-/Hostportfelder. File Explorer bestätigt gestoppt; Projekt-App betriebsbereit hinterlassen. Abschließende Dokumentations-/Paketübertragung folgt.

- Abschluss: Backport-Code, Provenienz, GPL-Hinweise, Sicherheitsbewertung, Installationsanleitung und Testbericht aktualisiert. GitHub- und ZIP-Abgleich umfasst alle 45 Repository-Dateien; zugehörige SHA256SUMS liegt neben dem ZIP. Technischer Backport-Auftrag abgeschlossen; keine pauschale Sicherheits-/WCAG-Freigabe.

- 11.12.2026: Benutzerauftrag Dokumentation umgesetzt: konkrete Selbsttest-Checkliste mit stabilen IDs M1–M9, P1–P8, S1–S5 und K1 sowie ausfüllbarem Umgebungs-, Ergebnis-, Fehler- und Nachtestprotokoll. Kein neuer Test als bestanden eingetragen. Nur Dokumentation geändert; HA-Installation und Sicherheitsrahmen unverändert.

- 11.12.2026: Geführten Smartphone-Durchlauf MOB-2026-12-11-01 auf Benutzerauftrag angelegt. M1 vorbereitet, Ergebnis noch ausstehend; keine Tests als bestanden behauptet. Änderungen zunächst lokal im fortlaufenden Prüfprotokoll, Veröffentlichung/ZIP-Abgleich nach Eingang von Ergebnissen bündeln.

- 11.12.2026: Benutzerbericht M1 vollständig erfüllt erfasst (Google Pixel 9a, Android 17, Google Chrome, Screenreader aus). Name/Version/Hinweise lesbar, Aktivierung erreichbar, Karte zunächst leer. Durchlauf 1 bestanden / 0 Fehler / 22 nicht geprüft. M2 als nächster Schritt angeleitet; Ergebnis ausstehend. Fortlaufende Protokolländerungen weiterhin lokal, Veröffentlichung und ZIP-Abgleich gebündelt nach Prüfabschnitt.

- 11.12.2026: Benutzerbericht M2 vollständig erfüllt erfasst: Hoch-/Querformat lesbar und erreichbar, keine Überlappungen/abgeschnittenen Inhalte. Durchlauf MOB-2026-12-11-01: 2 bestanden / 0 Fehler / 21 nicht geprüft. M3 angeleitet, Ergebnis ausstehend. Fortlaufende Änderungen lokal; Veröffentlichung und ZIP-Abgleich nach Prüfabschnitt bündeln.

- 11.12.2026: Benutzerbericht M3 vollständig erfüllt erfasst: Scrollen außerhalb der Kartenfläche im Hoch-/Querformat nach oben und unten zuverlässig, kein Festhängen. Durchlauf MOB-2026-12-11-01: 3 bestanden / 0 Fehler / 20 nicht geprüft. M4 angeleitet, Ergebnis ausstehend. Fortlaufende Änderungen lokal; Veröffentlichung und ZIP-Abgleich nach Prüfabschnitt bündeln.

- 11.12.2026: Benutzerbericht M4 vollständig erfüllt erfasst: Nach bewusster Kartenaktivierung erscheinen Straßen und Ortsnamen; Karte bleibt aktiviert. Durchlauf MOB-2026-12-11-01: 4 bestanden / 0 Fehler / 19 nicht geprüft. M5 angeleitet, Ergebnis ausstehend. Fortlaufende Änderungen lokal; Veröffentlichung und ZIP-Abgleich nach Prüfabschnitt bündeln.

- 11.12.2026: Benutzerbericht M5 vollständig erfüllt erfasst: Einfinger-Verschieben sowie alle Richtungs- und Zoomschaltflächen zuverlässig. Durchlauf MOB-2026-12-11-01: 5 bestanden / 0 Fehler / 18 nicht geprüft. M6 angeleitet, Ergebnis und Vergrößerungseinstellung ausstehend. Fortlaufende Änderungen lokal; Veröffentlichung und ZIP-Abgleich nach Prüfabschnitt bündeln.

- 11.12.2026: M6-Benutzerbeobachtung dokumentiert: größte Systemschrift, nur Adresszeile sichtbar vergrößert, App in Hoch-/Querformat lesbar und erreichbar; ursprüngliche Größe wiederhergestellt. Benutzer bewertet „Alles erfüllt“, fachlicher Vergrößerungsnachweis der App-Inhalte bleibt jedoch offen. Status M6 weiterhin nicht geprüft mit Teilbeobachtung; 5 bestanden / 0 bestätigte Fehler / 18 nicht vollständig geprüft. M7 angeleitet, Ergebnis ausstehend. Fortlaufende Änderungen lokal; Veröffentlichung und ZIP-Abgleich nach Prüfabschnitt bündeln.

- 11.12.2026: M7-Teilbeobachtung dokumentiert: Hell/Dunkel funktionieren, Dunkel nach Neuladen erhalten. Abschließende Benutzerklarstellung: Smartphone-Systemeinstellung unbekannt, HA-Benutzer standardmäßig Dunkel. M7-Systemabgleich bleibt offen; kein bestätigter App-Fehler. Weiterhin 5 bestanden / 0 bestätigte Fehler / 18 nicht vollständig geprüft. M8 angeleitet, Ergebnis ausstehend. Fortlaufende Änderungen lokal; Veröffentlichung und ZIP-Abgleich nach Prüfabschnitt bündeln.

- 11.12.2026: Benutzer hat Smartphone-Systemdesign kontrolliert: „Dunkles Design“. M7 für aktuellen dunklen Systemzustand als bestanden ergänzt; automatischer Wechsel nicht separat nachgewiesen. Benutzer unterscheidet Schriftgröße und Anzeigegröße; bisheriger M6-Test betraf ausschließlich Schriftgröße. Nachtest mit Anzeigegröße offen, kein Ergebnis vorweggenommen. Stand 6 bestanden / 0 bestätigte Fehler / 17 nicht vollständig geprüft. M8-Rückmeldung weiterhin ausstehend; erst danach M9. Änderungen lokal, Veröffentlichung nach Prüfabschnitt bündeln.

- 11.12.2026: Benutzerklarstellung zu M6 korrigierend erfasst: Anzeigegröße wurde ebenfalls bereits geprüft, nicht nur als vorhandene Einstellung benannt. M6 mit zuvor bestätigter Lesbarkeit/Erreichbarkeit in beiden Ausrichtungen als bestanden eingetragen; bisherigen offenen Nachtest entfernt. Stand 7 bestanden / 0 Fehler / 16 nicht geprüft. M8-Ergebnis weiterhin ausstehend. Frühere M6-Zwischenbewertungen im Journal sind durch diese Klarstellung überholt. Änderungen lokal; Veröffentlichung nach Prüfabschnitt bündeln.

- 11.12.2026: Benutzerbericht M8 vollständig erfüllt erfasst: Karte wird beim Beenden leer und lädt nach erneuter Aktivierung wieder Kacheln. Durchlauf MOB-2026-12-11-01: 8 bestanden / 0 Fehler / 15 nicht geprüft. M9 angeleitet, Ergebnis ausstehend. M6 bleibt abgeschlossen. Fortlaufende Änderungen lokal; Veröffentlichung und ZIP-Abgleich nach Smartphone-Prüfabschnitt bündeln.

- 11.12.2026: M9-Befund anhand Benutzerbericht, ausdrücklicher Klarstellung und Screenshot erfasst: defekte Bildsymbole statt verständlicher Kartenfehlermeldung (M9-01). Wiederherstellung funktioniert. Kein fehlendes Benutzerergebnis unterstellen oder erneut abfragen. Screenshot enthält private Instanzadresse und bleibt außerhalb des Repositorys. Stand 8 bestanden / 1 Fehler / 14 nicht geprüft. Fehlerursache/Korrektur/Nachtest offen; nächster manueller Abschnitt Screenreader nach Klärung verfügbarer Kombination. Dokumentation aktuell lokal; GitHub/ZIP-Abgleich noch ausstehend.

- 11.12.2026: Benutzer hat TalkBack auf Pixel eingeschaltet und S1 vollständig erfüllt gemeldet: alle genannten Inhalte in nachvollziehbarer Wischreihenfolge, kein Hängenbleiben im Kartenbereich. Separater Durchlauf TALKBACK-2026-12-11-01 angelegt; Originaldurchlauf ohne Screenreader unverändert. S2 angeleitet, Ergebnis ausstehend. TalkBack-Version unbekannt. Gesamt 9 bestanden / 1 Fehler / 13 nicht geprüft; TalkBack-Abschnitt 1 / 0 / 4. Änderungen lokal, Synchronisierung nach TalkBack-Abschnitt bündeln.

- 11.12.2026: S2 funktional bestanden erfasst; zusätzlicher TalkBack-Bedienungsbefund TB-01: an „Kartenabruf beenden“ erneute vollständige Ansage des bereits vor Aktivierung vorgelesenen Textes. Nicht verschweigen oder als fehlerfreie Ansagen werten; bei S5 mitführen. S3 angeleitet, Ergebnis ausstehend. Gesamt 10 bestanden / 1 Fehler / 12 nicht geprüft, zusätzlich TB-01 offen. Nur Dokumentation geändert; TalkBack-Abschnitt später gebündelt synchronisieren.

- 11.12.2026: S3 laut Benutzerbericht bestanden: Erscheinungsbild, Zoom und sämtliche Richtungsschaltflächen per TalkBack erreichbar und per Doppeltipp bedienbar. TalkBack-Abschnitt 3 bestanden / 0 insgesamt fehlgeschlagene Prüfschritte / 2 nicht geprüft; TB-01 bleibt zusätzlich offen. Gesamt über Checkliste 11 bestanden / 1 Fehler / 11 nicht geprüft. S4 angeleitet, Ergebnis ausstehend. Nur Dokumentation geändert; Synchronisierung nach TalkBack-Abschnitt bündeln.

- 11.12.2026: S4 laut Benutzerbericht bestanden: Kartenbereich in beiden Richtungen verlassbar, Quellenlinks und Versionsangabe erreichbar. TalkBack-Abschnitt 4 bestanden / 0 insgesamt fehlgeschlagene Prüfschritte / 1 nicht geprüft; TB-01 zusätzlich offen. Gesamt über Checkliste 12 bestanden / 1 Fehler / 10 nicht geprüft. S5 als eigener TalkBack-Test von Ausrichtung/Anzeigevergrößerung/Ansagen angeleitet; keine Wiederholung von M6 ohne Screenreader und kein erneuter Nachweis von TB-01 erforderlich. Nur Dokumentation geändert; Synchronisierung nach TalkBack-Abschnitt bündeln.

- 11.12.2026: S5-Benutzerbericht erfasst: Mit vergrößerter Anzeige in beiden Ausrichtungen alles erreichbar und bedienbar, Anzeigegröße wiederhergestellt. Keine weiteren Ansageprobleme außer TB-01. S5 insgesamt mit Fehler wegen TB-01 abgeschlossen; kein neuer dritter Befund. TalkBack 4 bestanden / 1 Fehler / 0 nicht geprüft. Gesamt 12 bestanden / 2 fehlerhafte Prüfschritte / 9 nicht geprüft (P1–P8, K1). Nächster manueller Abschnitt P1; PC-Screenreader-Verfügbarkeit klären. Dokumentationsabschluss dieses Abschnitts mit GitHub-/ZIP-Abgleich; kein Produktcode, HA-Stand, Port oder Recht geändert.

- 11.12.2026: Benutzer hat keinen PC-Screenreader und bittet um NVDA-Einrichtung. Offizielle NV-Access-Downloadquelle und Anleitung für temporäre Ausführung geprüft. Schrittweise Einrichtung anleiten; keine Installation/erfolgreiche Sprachausgabe behaupten, bevor Benutzer bestätigt. Lizenzzustimmung durch Benutzer. Keine Änderungen an HA/Ports/Rechten.

- 11.12.2026: Benutzer bestätigt erfolgreiche NVDA-Sprachausgabe. PC-Durchlauf PC-2026-12-11-01 mit P1–P8 angelegt. P1 angeleitet, alle PC-Ergebnisse noch nicht geprüft. Kein Installationsmodus, NVDA-Version oder Browser aus bloßer Startbestätigung abgeleitet. Gesamtstand bleibt 12 bestanden / 2 fehlerhafte Prüfschritte / 9 nicht geprüft. Neue Einträge zunächst lokal, nach Prüfabschnitt bündeln.

- 11.12.2026: P1-Teilbeobachtung erfasst: NVDA liest laut Benutzer den Einleitungstext zu Kartengrundgerüst/unbekannten Angaben nicht vollständig. Keine Auslassung oder Ursache erfinden; mögliche zeilenweise Leseweise zunächst gezielt klären. P1 nicht als bestanden oder gesicherten App-Fehler bewerten. Keine anderen P1-Ergebnisse bestätigt; P2 noch nicht beginnen. Änderungen lokal, später gebündelt synchronisieren.

- 11.12.2026: Benutzer präzisiert P1: Vollständiges erneutes Vorlesen nach Bewegen der Maus in die Zeile. Mausvorlesen ist bestätigt; Tastaturzugriff noch offen. Erst tatsächlich verwendeten Browser klären, dann passend weiterführen; kein gesicherter App-Fehler. P1 nicht als bestanden markieren. Dokumentation lokal aktualisiert.

- 11.12.2026: Benutzer bestätigt Google Chrome für PC-Test. PC-2026-12-11-01 entsprechend ergänzt. P1 bleibt offen; gezielte NVDA-Suche/Alles-vorlesen ohne Maus angeleitet, Ergebnis ausstehend. Tatsächliches Tastaturlayout nicht separat bestätigt; bei abweichender Befehlswirkung berücksichtigen. Keine weiteren Ergebnisse vorwegnehmen.

- 11.12.2026: Benutzer meldet, dass NVDA-Such-/Vorleseanleitung für P1 nicht wie beschrieben funktioniert. Kein genauer Ablauf oder Fehlertext bekannt. Keine pauschale App-Fehlerdiagnose; P1 bleibt offen. Als Nächstes ausschließlich Reaktion auf Einfügen+Strg+F erfragen, statt weitere unbestätigte Tastenkombinationen anzuleiten. Versions-/Tastaturkonfiguration noch unbekannt; Chrome bestätigt. Änderungen lokal protokolliert.

- 11.12.2026: Benutzer präzisiert P1: Suche erscheint, nachfolgender Ablauf funktioniert nicht. Suchaufruf damit bestätigt. Nächste Rückfrage auf Verhalten nach Eingabe/Enter begrenzen; NVDA-Alles-vorlesen beziehungsweise Tastaturlayout erst danach klären. P1 offen, keine Diagnose vorweggenommen.

- 11.12.2026: Direkte Computer-Use-Prüfung identifiziert Chrome-Suchleiste (Suchbegriff, Ergebnis 1 von 1), nicht den erwarteten NVDA-Suchdialog. Per Escape geschlossen, markierter Begriff im Projekttext sichtbar; kompletter Einleitungstext im Accessibility-Baum vorhanden. Ursache der Tastenkombinationsabweichung/NVDA-Taste noch nicht bestätigt. Nächster Schritt: ohne Maus zeilenweise weiterlesen lassen; P1 bleibt offen, keine Sprachausgabe als gehört behaupten. Keine Produkt-/HA-/Rechteänderung.

- 11.12.2026: Benutzer nennt genauen Abbruch im Datenschutzhinweis nach „Ohne“. Direkte NVDA-Diagnose: temporäre NVDA-Ausführung, Desktoplayout, Feststelltaste/Nummernblock-Einfügen/Einfügen aktiviert. Einstellungen unverändert per Abbrechen geschlossen. Über Computer Use echten NVDA-Suchdialog geöffnet, Einleitung gesucht und per Enter bestätigt (Dialog geschlossen), dann fortlaufendes Vorlesen per Einfügen+Pfeil unten ausgelöst. Aktuelle Sprachausgabe nicht selbst gehört; vollständige Ansage vom Benutzer noch zu bestätigen. P1 offen. Keine Produkt-/HA-/Rechteänderung.

- 11.12.2026: Benutzer verneint vollständige Ausgabe auch nach direktem NVDA-Such-/Vorleseablauf und meldet störende Ansage jedes eingegebenen Buchstabens. NVDA über Einfügen+Q → Beenden → Enter geschlossen, verschwundenen Dialog geprüft. Keine Tastatur-/Sprachausgabeeinstellungen geändert. P1 unterbrochen, kein bestandener PC-Test; keine weiteren NVDA-Versuche ohne neuen Benutzerwunsch. Befunde M9-01/TB-01 unverändert offen. Neue PC-Protokolle lokal, GitHub/ZIP-Abgleich noch offen.

- M9-01/TB-01: vier neue integrierte DOM-/Timerregressionen gegen alten Quellstand ausgeführt: alle vier scheitern erwartungsgemäß. Korrigierter Stand: 15 lokale Node-Tests bestanden. Zusätzlichen echten Chromium-Test mit lokalem 404-/Erholungsfixture implementiert, keine OSM-Kacheln. Lokaler Headless-Start wird durch Ausführungsumgebung mit Exit 2147483651 abgebrochen; kein Sandbox-Bypass. Echter Browsertest deshalb zwingend in CI vor Image-Build. Noch kein CI-Erfolg und kein HA-Rollout dieses Standes.

- CI #13: 15 Node-Tests bestanden. Echter Chromium-Prozess startet mit Sandbox, Testseite scheitert jedoch an ERR_NAME_NOT_RESOLVED: die Test-DNS-Sperre erfasste auch die numerische Loopbackadresse. Ausschließlich 127.0.0.1 zusätzlich ausgenommen; externe Namen weiter gesperrt. Kein Produktfehler und kein Sandbox-/Rechte-Bypass. Neuer CI-Lauf erforderlich.

- CI #14: 15 Node-Tests, echter Headless-Chromium-Test und verwundbare BusyBox-Referenz bestanden. Imagebau läuft. Echter Browser prüft Fehlerregion/CSS, Mutationsanzahl, 404-Bilder, Resize/Zoom/Verschieben, Zustände, Beenden/Neustart und Erholung anhand lokaler SVG-Fixtures. Kein öffentlicher Kartendienst im Browsertest; keine Sandbox-Abschaltung. Vollständigen CI-/Scanabschluss abwarten.

- Abschließender CI #14 für 505c4e460f1b4aded5a79910ab8324fab2ca5ebf erfolgreich: 15 Node-Tests, zwölf reale Chromium-Prüfungen, AMD64-Build, BusyBox-Regression, UID65534, 403-Peertest und Grype. Nachweisdateien, Testbericht, Architektur, Installation, Abnahme und Changelogs aktualisiert. Quellkorrekturen M9-01/TB-01 fertig; Endgeräteabnahme nach späterer Installation offen. Ausschließlich Dokumentationsabschluss folgt auf getesteten Code, deshalb kein neuer Vollscan für Textänderungen. GitHub- und ZIP/SHA256-Abgleich umfasst alle Lieferdateien; keine Installation/Port-/Rechteänderung vorgenommen.
