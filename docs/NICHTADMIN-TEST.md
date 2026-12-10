# Nichtadmin-Test vorbereiten – Version 0.1.0

Nur die bereits bereitgestellte isolierte Testinstanz verwenden. Die Benutzerverwaltung ist im angemeldeten Browser bereits geöffnet. Es wurde kein Testkonto angelegt.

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
