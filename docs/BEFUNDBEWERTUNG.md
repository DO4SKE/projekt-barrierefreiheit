# Bewertung der verbliebenen Sicherheitsbefunde – 0.1.0

Prüfdatum: 11.12.2026. Auftrag: prüfen, ob Ingress-Abmeldung und BusyBox-Befund ohne zusätzliche Ports oder Berechtigungen noch innerhalb von Version 0.1.0 behebbar sind. Keine neue Funktionsphase, keine Änderungen an der HA-Instanz und keine vorgetäuschte Behebung.

## Nachtrag zum implementierten Backport

BusyBox-Backport inzwischen implementiert und mit CI #12 binär geprüft. Der folgende ursprüngliche Machbarkeitsbefund ist für BusyBox überholt; aktuelle Quellen, Lizenz, Tests und Wartungsregeln in [BUSYBOX-BACKPORT.md](BUSYBOX-BACKPORT.md), Installationsstand in ../DEVELOPMENT_STATUS.md. Die Ingress-Sitzungsgrenze bleibt bestehen.

## Ursprüngliches Untersuchungsergebnis

| Befund | Innerhalb der Grenzen behebbar? | Tatsächlicher Nachweis |
| --- | --- | --- |
| BusyBox CVE-2025-60876 | Grundsätzlich ja, durch gezielten Quellcode-Backport und Neubau des vorhandenen Alpine-Pakets; ein reguläres Update im bisherigen Zweig bietet aktuell keinen ausgewiesenen Fix | Offizielle Quellen und Prüfsummen geprüft; Sicherheits-Patch passt konfliktfrei auf BusyBox 1.37.0, auch nach beiden Alpine-wget-Patches. Noch kein kompilierter/geprüfter Backport und keine Installation. |
| Sofortiger Entzug des Ingress-Zugriffs nach HA-Abmeldung | Nicht zuverlässig als reine App-Korrektur innerhalb des bestehenden Modells | Supervisor 2026.12.0 validiert eine eigenständige Ingress-Sitzung, die HA-Abmeldung ist kein an die App übermitteltes Widerrufssignal. Die vorhandenen App-Eingaben unterscheiden beide Zustände nicht zuverlässig. |

Die Befunde bleiben bis zur tatsächlichen Umsetzung beziehungsweise Klärung offen. Der bestehende installierte und zuletzt geprüfte Stand wird durch diese Machbarkeitsprüfung nicht geändert.

## BusyBox: Prüfung des tatsächlichen Paketpfads

Der verwendete Zweig bleibt Alpine 3.24. Die aktuelle offizielle Rezeptur enthält BusyBox 1.37.0-r32. In ihrer secfixes-Zuordnung steht weiterhin kein Fix für CVE-2025-60876; ein erneutes apk upgrade allein ist deshalb kein belegter Lösungsweg. Debian dokumentiert dagegen einen Fix ab 1:1.37.0-8. Dieser ändert die URL-Verarbeitung von wget, um rohe Steuerzeichen und Leerzeichen zurückzuweisen.

Durchgeführte Quellprüfungen, ausschließlich in work/:

1. Offizielles BusyBox-1.37.0-Quellarchiv heruntergeladen; SHA-512 gegen die Prüfsumme in Alpines APKBUILD verifiziert.
2. Offizielles Debian-Quellpaket busybox_1.37.0-8.debian.tar.xz aus dem Debian-Snapshotarchiv bezogen. SHA-256 gegen die im Debian-Abschlussbericht veröffentlichte Prüfsumme geprüft: `cc38cddf57e659b1c22263e6b0420060562c33174a94b4ff5d3ea83fc332b0df`.
3. Den darin enthaltenen Patch wget-disallow-control-chars-in-URLs-CVE-2025-60876.patch extrahiert und mit git apply --check gegen die unveränderte BusyBox-1.37.0-Datei geprüft: erfolgreich.
4. Beide wget-bezogenen Alpine-Patches (Accept-Header und HTTPS-Unterstützung) gegen ihre SHA-512-Werte aus APKBUILD geprüft, auf die Arbeitskopie angewandt und den Sicherheits-Patch erneut mit git apply --check geprüft: erfolgreich.

Das prüft die Anwendbarkeit auf den relevanten Quellstand. Es beweist weder einen erfolgreichen Paketbuild noch die ABI-/Init-Kompatibilität oder die Abwehr im tatsächlich installierten Binärprogramm. Es wurden kein PoC gegen fremde Systeme, keine Angriffe auf OSM und keine neuen Scans des unveränderten App-Images ausgeführt.

### Konkreter Weg für eine Korrektur in 0.1.0

Ein zulässiger Backport würde die bisherige HA-Basis und Alpine 3.24 beibehalten, die vollständige Alpine-BusyBox-Rezeptur samt Konfiguration verwenden und ausschließlich den geprüften Sicherheits-Patch ergänzen. Der Build benötigt zusätzliche Werkzeuge nur in einer getrennten Build-Stufe; das fertige App-Image benötigt dafür keine neuen Laufzeitrechte, Ports oder HA-API-Berechtigungen.

Ein solcher Build muss eindeutig als eigener Backport identifizierbar sein. Quellen, Patch, Konfiguration, Prüfsummen, GPL-2.0-only-Lizenzpflichten, Buildanleitung und Updatepfad müssen dokumentiert werden. Er darf später keine neueren Alpine-Sicherheitskorrekturen unbemerkt mit einem älteren Eigenbau überschreiben.

Vor Übernahme sind mindestens erforderlich:

- Paketbuild und BusyBox-/Shell-Kompatibilität mit S6 und der bisherigen HA-Basis.
- Lokaler Regressionstest ohne Hostport: normale URL funktioniert; rohe CR/LF-, Steuerzeichen- und Leerzeichenfälle werden zurückgewiesen, bevor zusätzliche HTTP-Header übertragen werden. Anfragen ausschließlich an einen temporären Loopback-Testserver im Testcontainer.
- App-Start, nobody-UID, Ingress-Peersperre, HTTP-Tests und erneuter Image-Scan.
- Bewertung eventuell weiter sichtbarer CPE-Meldungen anhand des nachweislich gepatchten Binärprogramms. Eine Scanner-Ausnahme allein ist kein Patch.
- Erst danach kontrollierter Neubau und Nachtest der isolierten HA-App.

Keine geeigneten Abkürzungen: Debian-Binärpakete in Alpine einmischen, auf edge wechseln, den Paketnamen nur zur Scannerberuhigung ändern, lediglich /usr/bin/wget löschen oder BusyBox vollständig entfernen. Insbesondere bleibt das Applet gegebenenfalls über busybox wget erreichbar; BusyBox stellt zugleich Shell-/Init-Werkzeuge der Basis bereit.

**Entscheidung dieser Prüfung:** Ein Backport ist quellseitig nachgewiesen möglich und gehört als Wartungskorrektur noch zu 0.1.0. Er ist bisher nicht gebaut, binär validiert oder installiert. Bis dahin bleibt der Befund offen; keine neue pauschale Nichtbetroffenheitsausnahme.

## Ingress-Abmeldung: Grenze der App

Der praktische Test ist bereits dokumentiert: Nach HA-Abmeldung verlangt die normale App-Route wieder Anmeldung, die zuvor gültige direkte Ingress-Sitzung bleibt im selben Browserkontext zunächst verwendbar. Nach Schließen aller privaten Fenster wird eine neue private Sitzung mit 401 abgewiesen. Dieser Test wird hier nicht ohne Anlass wiederholt.

Quellprüfung von Supervisor 2026.12.0:

- Der Ingress-Handler validiert das ingress_session-Cookie und leitet danach zur App weiter. Benutzeridentität und Administratorrolle werden getrennt aufgelöst; ein aktives HA-Refresh-Token der aktuellen Browsersitzung wird der App nicht als Widerrufsnachweis mitgeliefert.
- Die Ingress-Sitzung hat ein eigenes gleitendes Zeitfenster von 15 Minuten, das gültige Zugriffe erneuern. Ein bestehender Benutzer bleibt auch nach seiner Browserabmeldung ein vorhandener Benutzer. Ein Benutzerheader beweist deshalb keine aktuell angemeldete Core-Sitzung.
- Die dokumentierten Erzeugungs-/Validierungsendpunkte sind Core vorbehalten. Die App hat absichtlich keine Core-/Supervisor-API-Rechte und erhält keinen zugehörigen Bearer-Token.

Damit kann unser Server zwei ansonsten gleiche, vom Supervisor zugelassene Anfragen vor und nach HA-Abmeldung nicht zuverlässig auseinanderhalten. Ein künstlich kurzer App-Timeout wäre nur eine Zeitbegrenzung und keine sofortige Abmeldeerkennung. Cache-Control:no-store verhindert ebenfalls keinen weiterhin autorisierten neuen Proxy-Request; im ursprünglichen Test war auch erzwungenes Neuladen erfolgreich.

Nicht als Sicherheitsbehebung verwenden: Auswertung von Browser-Fetch-Headern als Anmeldung, Sperren nur direkter Browseransichten, Zugriff auf interne Parent-DOM-/Storage-Strukturen von HA oder Hinzufügen einer zweiten unverbundenen Abmeldeschaltfläche. Das würde die belegte Sitzungsgrenze nicht zuverlässig schließen. Ein Cookie-Löschen aus unserer App wäre außerdem kein verlässliches Reagieren auf den vorhandenen HA-Abmeldeknopf und könnte andere Ingress-Apps betreffen.

Eine echte Lösung muss an der Kopplung von HA-Abmeldung und Supervisor-Ingress-Sitzung ansetzen oder ein separat entworfenes Authentisierungsmodell verwenden. Letzteres verändert die bisherige technische Entscheidung und kann weitere Zugriffs-/Tokenverarbeitung verlangen. Innerhalb des jetzigen Auftrags werden weder HA-Core/-Frontend gepatcht noch globale Sitzungen, Kontoeinstellungen oder Berechtigungen verändert.

**Entscheidung dieser Prüfung:** Keine behauptete sofortige App-Lösung unter den bestehenden Grenzen. Bis zur HA-seitigen Klärung bleibt der Abnahmepunkt offen. Auf gemeinsam genutzten Geräten alle privaten Browserfenster schließen; HA-Abmelden allein genügte im dokumentierten Test nicht. Dies ist ein Hinweis zur getesteten Sitzungsgrenze, keine Behebung.

## Quellen und Nachweisgrenzen

Geprüft am 11.12.2026:

- Alpine-Rezeptur: https://gitlab.alpinelinux.org/alpine/aports/-/blob/3.24-stable/main/busybox/APKBUILD (über den offiziellen GitHub-Mirror alpinelinux/aports abgerufen).
- Alpine-Sicherheitsdatenbank: https://secdb.alpinelinux.org/v3.24/main.json
- Debian-Fix und veröffentlichte Prüfsummen: https://bugs.debian.org/cgi-bin/bugreport.cgi?bug=1120795
- Exaktes geprüftes Debian-Quellarchiv: https://snapshot.debian.org/file/b74b47cdc1f0dbefee61637e8d2a92c5d1b003f8
- Offizieller Patchverweis: https://lists.busybox.net/pipermail/busybox/2025-November/091840.html
- Ingress-Handler: https://github.com/home-assistant/supervisor/blob/2026.12.0/supervisor/api/ingress.py
- Sitzungsverwaltung: https://github.com/home-assistant/supervisor/blob/2026.12.0/supervisor/ingress.py
- API-Vertrag: https://contributors.home-assistant.io/apps/supervisor-api/services/

Die Quellen-/Prüfsummenprüfung ersetzt keinen Binärtest. Bestehende CI-Nachweise und Scanmeldungen bleiben unverändert gültig für den zuvor gebauten Stand; diese Untersuchung erzeugt keine neue Sicherheitsfreigabe. Version bleibt 0.1.0, keine zusätzlichen Ports oder Berechtigungen, kein Beginn von 0.2.0.

## Prüfung neuerer stabiler HA-Releases

Zum Prüfzeitpunkt melden die offiziellen Release-APIs Core 2026.12.2 und Supervisor 2026.12.3; die letzte Frontend-Veröffentlichung ist 20261125.5. Im Vergleich Core 2026.12.1 → 2026.12.2 und Supervisor 2026.12.0 → 2026.12.3 wurden keine Dateien mit Bezug zu ingress, auth, frontend oder hassio geändert. Die Sitzungsdatei supervisor/ingress.py ist zwischen den genannten Supervisor-Versionen identisch. Daraus ergibt sich kein belegter aktueller Update-Fix für den beobachteten Abmeldepfad. Es wurde kein HA-Update installiert und kein Verhalten der neueren Releases auf der Testinstanz behauptet.

Nachweise: https://github.com/home-assistant/core/compare/2026.12.1...2026.12.2 und https://github.com/home-assistant/supervisor/compare/2026.12.0...2026.12.3. Prüfsummen, Quelltest-Ergebnisse und ausdrücklich nicht durchgeführte Binärtests sind in [backport-source-check.json](security/backport-source-check.json) festgehalten.
