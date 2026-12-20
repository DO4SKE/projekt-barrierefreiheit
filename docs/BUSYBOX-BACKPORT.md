# BusyBox-Sicherheitsbackport für 0.1.0

> **Hinweis 19.12.2026 (0.3.1):** Der Backport ist nicht mehr nötig. Alpine führt CVE-2025-60876 im APKBUILD (secfixes) des Zweigs 3.24-stable unter 1.37.0-r35 als behoben. Der Ordner `app/backport`, die Baustufe und die CI-Schritte dazu wurden entfernt. Das Dockerfile bricht ab, wenn BusyBox älter als 1.37.0-r35 ist. Der folgende Text bleibt als Historie des Stands 0.1.0 bis 0.3.0 erhalten.

## Zweck und Prüfstatus

Gezielte Korrektur von CVE-2025-60876 (HTTP-Header-Injektion durch rohe Steuerzeichen in einer wget-URL). Keine neue Produktfunktion, keine Änderung der App-Version, Hostports oder HA-Berechtigungen. Build und Nachtests werden im DEVELOPMENT_STATUS.md mit tatsächlichem Ergebnis dokumentiert. Vor einem erfolgreichen CI-/HA-Nachtest gilt dieser Text nicht als Installationsnachweis.

## Quellen und Lizenz

- Alpine-aports 3.24, fest gepinnter Commit `897ad9c7f39b3089bedb983517bec25993a59b8b`, Verzeichnis `main/busybox`: https://github.com/alpinelinux/aports/tree/897ad9c7f39b3089bedb983517bec25993a59b8b/main/busybox
- Archiv-SHA256: `319d4394a596fe65a3c6d45e64352fcd714710bda0f765eae9222f6213dc3c98`. Das vollständige originale Rezept prüft sämtliche eigenen Quellen mit SHA512. Alle Alpine-Patches, Konfigurationen und Paketprüfungen bleiben erhalten.
- Original BusyBox 1.37.0: https://busybox.net/downloads/busybox-1.37.0.tar.bz2. SHA512 im originalen APKBUILD.
- Sicherheits-Patch von Radoslav Kolev/SUSE, geprüft von Emmanuel Deloget, aus dem offiziellen Debian-Quellpaket `busybox 1:1.37.0-8`: https://bugs.debian.org/1120795. Quellarchiv-SHA256 `cc38cddf57e659b1c22263e6b0420060562c33174a94b4ff5d3ea83fc332b0df`; Patch-SHA256 `92bc4c959b2f76977f9fa86a1c4f120e7ef13cd6298228b5eb6aa3ca61f462ce`.
- Weitergeleiteter Upstream-Patch: https://lists.busybox.net/pipermail/busybox/2025-November/091840.html. Zusätzlicher früherer Quellnachweis: [backport-source-check.json](security/backport-source-check.json).

BusyBox einschließlich dieses Patches steht unter GPL-2.0-only. Die MIT-Lizenz des eigenen Anwendungscodes ersetzt diese Lizenz nicht. Das Laufzeitimage enthält unter `/usr/share/doc/projekt-barrierefreiheit-busybox/` die Lizenz, Provenienz, Paket-/Binärprüfsummen und `corresponding-source.tar.bz2` mit Original-Quellarchiv, vollständigem Alpine-Rezept, allen Patches/Konfigurationen sowie unseren Build-/Installationsskripten. Dasselbe Verzeichnis wird als CI-Artefakt 30 Tage aufbewahrt. Bei Weitergabe eines Images dessen vollständiges Quellarchiv mitgeben und über die Artefaktfrist hinaus erhalten; nicht ausschließlich auf temporäre CI-Artefakte verweisen.

## Bau und Wartung

`docker build --platform linux/amd64 -t barrierefreiheit:test app` baut zuerst die aktualisierte offizielle HA-Alpine-3.24-Basis, danach in einer separaten Stufe das vollständige Alpine-Paket mit dem zusätzlichen Patch. Nur bereits vorhandene BusyBox-Unterpakete werden im Laufzeitimage ersetzt. Paketnamen, alle fremden Paketversionen und die BusyBox-Applet-Liste müssen identisch bleiben. Compiler, Entwicklungspakete und private Signierschlüssel bleiben ausschließlich in der Bauphase. Der öffentliche projektspezifische Prüfschlüssel wird nur für die lokale Paketinstallation verwendet und danach entfernt; keine dauerhafte zusätzliche APK-Vertrauenswurzel.

Eigene APK-Revision `1.37.0-r32001`: basiert auf Alpine `1.37.0-r32`, mit einem Projektpatch. Die hohe Revisionsnummer ist kein offizieller Alpine-Fix. Beide Build- und Installationsskripte verlangen exakt den erwarteten Originalstand; ein neuerer offizieller BusyBox-Stand bricht den Build ab. Dann zuerst offiziellen Fix prüfen, den Backport entfernen oder auf neuer Basis erneut prüfen. Kein unkontrolliertes Überschreiben künftiger offizieller Updates. Kein `apk upgrade` im laufenden Container; Sicherheitsaktualisierungen durch geprüften Image-Neubau.

Zusätzliche reine Bauabhängigkeiten: alpine-sdk/abuild, C-Toolchain, linux-headers, openssl-dev, utmps-dev/utmps-static, perl, zip sowie vom originalen Rezept aufgelöste Abhängigkeiten. Normales Docker-Build-Netz für Paket-/Quellabruf; keine Privilegierung und keine zusätzlichen Hostports. Die ursprüngliche Alpine-Testsuite führt ihre eigenen lokalen Testserver innerhalb der Bauumgebung aus.

## Verbindliche Nachweise

1. Elf vorhandene App-Tests.
2. Ungepatchtes AMD64-Referenzimage: erfolgreiche Übertragung eines eingeschleusten Headers muss reproduziert werden. Sonst kein brauchbarer Regressionstest.
3. Gepatchtes Image: normale und prozentkodierte URLs bleiben verwendbar; rohe CRLF-, CR-, LF-, Tabulator-, C0- und Leerzeichen-Eingaben scheitern vor einer TCP-Anfrage. Tests laufen als UID 65534, Netzwerk `none`, ausschließlich lokaler Testserver im Container, keine Hostports.
4. Vollständiges Alpine-Paketrezept einschließlich `check()`; Applet-/Paketinventarvergleich beim Installieren; ash-Basistest.
5. S6-App-Start, App-Prozess ohne root, unabhängiger Container mit gefälschten Headern weiterhin 403, Abwesenheit ungenutzter tempio-/SQLite-CLI, aktualisierter Image-Scan.
6. Nur bei Erfolg auf HA übertragen, neu bauen und Start/Ingress/Health/Fehlerbehandlung/Bedienung nachtesten. File Explorer anschließend stoppen.

Ein CPE-Scanner kann trotz tatsächlicher Korrektur weiterhin BusyBox 1.37.0 melden. Rohbefunde bleiben erhalten; ausschließlich die konkrete eigene APK-Revision darf nach erfolgreichem Binärnachweis als `fixed` bewertet werden. Keine pauschale CVE-Unterdrückung. Die Ingress-Sitzung nach HA-Logout wird durch diesen Backport nicht korrigiert.

## Einschränkung der originalen Testsuite

Bei der vollständigen Logauswertung von CI #10: 912 PASS-, 29 SKIPPED- und eine FAIL-Zeile (`date-timezone`). Die Original-Testsuite kann den Fehlerstatus alter Einzeltests durch spätere Tests überschreiben; ein grüner Gesamtprozess genügt deshalb nicht. Der Backport kontrolliert nun zusätzlich jede FAIL-Zeile und bricht bei jeder anderen oder mehrfachen Abweichung ab. Der einzige zulässige vorbestehende Fall wird durch sieben direkte Datumsaufrufe geprüft: Ergebnisse, Fehlertexte und Exitstatus müssen im offiziellen Original und im Backport exakt übereinstimmen, auch im HA-Build. Dieser Datumstest wird nicht als bestanden umgedeutet; es wird ausschließlich nachgewiesen, dass der Backport hier keine Regression einführt. Weitere von Alpine bereits konfigurierte bekannte Fehler/ausgelassene Applets bleiben als SKIPPED sichtbar.

## Bestätigter Abschluss

CI #12 für Code 523b311c952028e365c244d3c14bc895fdb9b776 erfolgreich; [Binär-/Paketnachweis](security/busybox-backport.json) und [Scan](security/scan-backport.json). HA-Testinstanz am 11.12.2026 um 00:47:11 Europe/Berlin erfolgreich neu gebaut, anschließend gestartet und über Ingress nachgetestet. Das aktuelle HA-Image wurde nicht separat per Hostzugriff inventarisiert oder gescannt. Ingress-Abmeldegrenze bleibt offen.
