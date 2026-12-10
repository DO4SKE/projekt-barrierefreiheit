# Nichtadmin-Test – Ergebnis und Vorbereitung – Version 0.1.0

Nur die bereits bereitgestellte isolierte Testinstanz verwenden. Der Betreiber hat ein separates Konto angelegt und selbst im Inkognito-Fenster angemeldet. Der Agent hat weder Konto noch Zugangsdaten angelegt oder geändert.

## Vorbereitung durch den Betreiber

1. Mit dem vorhandenen Eigentümerkonto Einstellungen → Personen → Benutzer öffnen. Direkt geht auch der Pfad `/config/users` auf der Testinstanz. Falls der Benutzer-Reiter nicht angezeigt wird, den direkten Pfad verwenden; keine Rechte anderer Konten ändern.
2. „Benutzer hinzufügen“ wählen. Anzeigename beispielsweise „Barrierefreiheit Test“, Benutzername `barrierefreiheit_test`.
3. Ein eigenes temporäres, ausreichend starkes Passwort setzen. Es ausschließlich selbst im Browser eingeben; nicht im Chat, Repository oder Testbericht veröffentlichen.
4. „Administrator“ ausgeschaltet lassen. „Nur lokaler Zugriff“ einschalten, sofern angeboten. Falls eine Rollenauswahl vorhanden ist, für den regulären Nichtadmin-Test „Benutzer“ wählen; eine zusätzliche reine Leserolle ist ein separater Test.
5. Speichern. Keine Person, Standortverfolgung, Gruppenrechte, Langzeittokens oder App-Berechtigungen ergänzen.
6. Die bestehende Eigentümersitzung geöffnet lassen. Ein neues Inkognito-Fenster verwenden und dort selbst mit dem Testkonto an derselben Testinstanz anmelden. Vorher alle alten Inkognito-Fenster schließen, damit keine andere Sitzung geteilt wird. Kein Passwort speichern.
7. Wenn ich den Test über deinen Computer fortsetzen soll, nach der manuellen Anmeldung „Nichtadmin angemeldet“ mitteilen. Zugangsdaten sind dafür nicht erforderlich.

Offizielle Grundlage: https://www.home-assistant.io/docs/configuration/user-configuration/ (geprüft am 10.12.2026).

## Erwartete Prüfungen

| Prüfung | Erwartung |
| --- | --- |
| Identität | Profil zeigt das separate Testkonto, keinen Administrator-/Eigentümerstatus |
| Seitenleiste | Projekt Barrierefreiheit sichtbar beziehungsweise als persönlicher Eintrag einblendbar |
| Direkter App-Pfad | `/local_projekt_barrierefreiheit` öffnet die lokal installierte App nach Anmeldung |
| Ingress | Anwendung und ihre eigenen Ressourcen laden ohne Übernahme von Eigentümer-Cookies oder Ingress-URLs |
| Version und Bedienung | 0.1.0, bewusste Kartenaktivierung, Zoom, Verschieben, Theme und Attribution funktionieren |
| Verwaltungsgrenze | Kein Start/Stopp, Neubau, App-Store, Dateizugriff oder Benutzerverwaltung über das Testkonto; direkte Verwaltungslinks ebenfalls prüfen |
| Abmeldung | Nach Abmeldung kein App-Ingress-Zugriff mehr aus dieser Sitzung |
| Eigentümersitzung | Bestehende Eigentümersitzung bleibt unabhängig funktionsfähig |

Home Assistant kann für gesperrte Frontend-Routen eine allgemeine HTML-Seite mit anschließendem Berechtigungsfehler anzeigen. Deshalb tatsächliche Verwaltungsaktionen beziehungsweise deren Verfügbarkeit prüfen; ein HTTP-200-Status der SPA allein beweist keine Berechtigung.

## Protokoll und Abschluss

Datum, Home-Assistant-/Browserversion, Kontorolle, Prüfschritte, Erwartung und tatsächliches Ergebnis notieren. Keine Passwörter, Cookies, Tokens oder vollständigen Ingress-URLs aufzeichnen. Beim ersten Berechtigungsfehler anhalten und nichts durch zusätzliche Rechte „reparieren“.

Nach Abschluss aus dem Testkonto abmelden und das temporäre Konto als Eigentümer bei Bedarf selbst löschen. Bestehende Konten nicht verändern. Nichtadmin-Erfolg ersetzt weder den unangemeldeten Zugriffstest noch die Geräte-/Screenreaderabnahme.

## Durchgeführter Test am 10.12.2026

**Teilergebnis: App-Nutzung und sichtbare Verwaltungsgrenzen bestanden; sofortiger Ingress-Sitzungsentzug bei HA-Abmeldung nicht bestanden. Keine vollständige Freigabe.** Getestet wurde die bereits installierte lokale App 0.1.0 auf HA OS 18.4, Core 2026.12.1, Supervisor 2026.12.0, Chrome 159 unter Windows. Die neueren Sicherheitskorrekturen im Repository waren noch nicht auf diesem HA-Image installiert.

| Prüfung | Beobachtung | Ergebnis |
| --- | --- | --- |
| Kontorolle | Eigentümer-Benutzerliste zeigt das separate Testkonto als Benutzer, getrennt von Eigentümer und Administratoren | Bestanden |
| Sitzungstrennung | Test im separaten Inkognito-Fenster; keine Eigentümer-Cookies, Passwörter oder Zugriffstokens übertragen | Bestanden |
| Seitenleiste | Projekt Barrierefreiheit sichtbar und darüber aufrufbar; kein Einstellungs-/Verwaltungseintrag sichtbar | Bestanden |
| Ingress und Ressourcen | App mit Versionsanzeige, Steuerung und deutschen Hinweisen lädt; Neuladen des direkten App-Pfads ebenfalls erfolgreich | Bestanden |
| Karte | Bewusste Aktivierung zeigt echte Kacheln; Zoom 6 auf 7, Ostverschiebung 10,4515 auf 11,5501 Grad | Bestanden |
| Theme | Hell ausgewählt und nach Neuladen weiterhin Hell; Kartenabruf nach Neuladen wieder aus | Bestanden |
| Direkte Verwaltungslinks | Benutzerverwaltung, Projekt-App-Verwaltung, App-Store und File-Explorer-Verwaltung führen jeweils zurück zum bestehenden Dashboard; keine Verwaltungsaktionen verfügbar | Sichtbare Routensperren bestanden |
| HA-Abmeldung | Testprofil abgemeldet; normaler App-Pfad verlangt wieder Benutzername/Passwort | Bestanden |
| Direkter Ingress nach HA-Abmeldung | Dieselbe zuvor verwendete direkte Ingress-Adresse liefert im noch offenen privaten Fenster weiterhin die App, auch nach Strg+Umschalt+R | Erwartung nicht erfüllt |
| Neue private Sitzung | Alle bisherigen Inkognito-Fenster geschlossen; neue private Sitzung liefert für dieselbe Ingress-Adresse 401 Unauthorized | Bestanden |
| Eigentümersitzung | Nach Abschluss weiterhin angemeldet; Benutzerliste einschließlich Testkontorolle und Benutzer-hinzufügen-Aktion nach Neuladen erreichbar | Bestanden |

Die Verwaltungsprüfung umfasst sichtbare Frontend-Routen. Es wurden keine schreibenden Supervisor-/Benutzerverwaltungs-API-Aufrufe provoziert; daraus folgt keine vollständige Backend-Autorisierungsprüfung. File Explorer blieb gestoppt. Keine Daten, Kontorechte, Hostports oder anderen Apps verändert. Das temporäre Testkonto bleibt bestehen, ist abgemeldet und kann vom Betreiber später selbst entfernt werden. Sämtliche Inkognito-Testfenster sind geschlossen.

## Einordnung des Abmeldebefunds

Home Assistant Core und Supervisor-Ingress verwenden getrennte Sitzungen. Die offizielle Dokumentation beschreibt das ingress_session-Cookie; der Quelltext von Supervisor 2026.12.0 legt für Ingress 15 Minuten Gültigkeit an und verlängert sie bei jeder gültigen Anfrage. Das erklärt den beobachteten fortbestehenden Zugriff plausibel, ersetzt aber keine Analyse sämtlicher Abmeldepfade. Die tatsächliche Ablaufzeit wurde nicht ausgesessen oder gemessen. Keine Aussage, dass ein aktiver Ingress-Aufruf nach spätestens 15 Minuten beendet wird.

Quellen: https://contributors.home-assistant.io/apps/supervisor-api/services/ und https://github.com/home-assistant/supervisor/blob/2026.12.0/supervisor/ingress.py (Tag-Quelltext am 10.12.2026 über raw.githubusercontent.com geprüft).

Die App delegiert Anmeldung an HA-Ingress und erhält keine eigenen Supervisor-/Core-API-Rechte. Es wurde keine zusätzliche Anmeldung implementiert und keine globale Sitzungs- oder Sicherheitseinstellung verändert. Für die Abnahme bleibt die Erwartung eines sofortigen Sitzungsentzugs ausdrücklich offen. Bis zur Klärung an gemeinsam genutzten Geräten alle privaten Browserfenster vollständig schließen; bloßes HA-Abmelden genügte im Test nicht. Eine frische Sitzung ohne Cookie hatte keinen Zugriff. Es wurde kein unauthentifizierter Zugriff aus einer vollständig neuen Sitzung festgestellt.
