# Selbsttests für Smartphone, Tablet und Screenreader – 0.1.0

Bitte ausschließlich die vorhandene Testinstanz und Version 0.1.0 verwenden. Keine OSM-Anmeldung oder Bearbeitung erforderlich. Ergebnisse mit Datum, Gerät, Betriebssystem, Browser, Hilfsmittelversion, Schritten, Erwartung und tatsächlicher Beobachtung dokumentieren. Private Netzwerkadressen, Ingress-URLs und Standortdaten nicht öffentlich veröffentlichen.

## Smartphone und Tablet

1. Über Home Assistant → Seitenleiste → Projekt Barrierefreiheit öffnen. Name, Version, Hinweise und Schaltfläche „OSM-Karte laden“ müssen erreichbar sein. Vor Aktivierung bleibt die Karte leer.
2. Hoch- und Querformat prüfen. Texte, Theme-Auswahl, Kartenschaltflächen, Quellenangabe und Versionsfooter müssen ohne Abschneiden erreichbar sein. Außerhalb der Karte muss die Seite mit einem Finger scrollbar bleiben.
3. Karte einmal aktivieren. Mit einem Finger verschieben; anschließend mit Norden/Süden/Westen/Osten und +/− denselben Bedienumfang prüfen. Bedienflächen müssen zuverlässig antippbar sein. Pinch-Zoom ist in 0.1.0 nicht implementiert und deshalb kein erwartetes Ergebnis.
4. Größere Systemschrift und Browservergrößerung prüfen. Bedienelemente dürfen sich nicht überdecken; Texte müssen lesbar und Quellenlinks erreichbar bleiben.
5. System/Hell/Dunkel auswählen, Seite neu öffnen und gespeicherte Auswahl prüfen. OSM-Kacheln behalten ihren eigenen hellen Kartenstil.
6. „Kartenabruf beenden“ betätigen. Karte wird leer; eine erneute bewusste Aktivierung muss funktionieren.
7. Optional nach vollständigem Laden kurz Flugmodus einschalten: fehlende neue Kacheln müssen verständlich gemeldet werden. Danach Verbindung wiederherstellen und Abruf aus-/einschalten. Eine neue Offline-Sitzung, Offline-Karten und Offline-Erfassung gehören nicht zu 0.1.0.

Mindestens ein echtes Smartphone testen; für eine Gerätefreigabe zusätzlich ein Tablet. Android/Chrome sowie iPhone/iPad mit Safari getrennt protokollieren, soweit verfügbar.

## Screenreader am PC

Mit NVDA und Firefox oder Chrome testen; genaue Kombination angeben. Zuerst durch Überschriften, Bedienelemente und Links navigieren. Name, Version, Datenschutzhinweis und „unbekannt“-Hinweis müssen verständlich vorgelesen werden. Theme-Auswahl, Aktivierungsschaltfläche und alle Zoom-/Richtungsaktionen müssen eindeutige Namen haben; der gedrückte Zustand des Kartenabrufs muss erkennbar sein.

Danach nur mit Tastatur: Skip-Link erreichen und auslösen; anschließend Theme, Zoom, Richtungen, Karte und Quellenlinks erreichen. Fokus muss sichtbar und jederzeit aus der Karte herausführbar sein. Prüfen, ob Pfeiltasten im passenden Fokus-/Formularmodus die Karte bedienen; im Lesemodus darf der Screenreader seine eigenen Befehle behalten. Strg+Plus/Minus muss weiter den Browser vergrößern. Änderungen der Kartenposition und ein provozierter Kachelausfall sollen verständlich, ohne dauernde störende Ansagen gemeldet werden.

Die Rasterkarte enthält in 0.1.0 noch keine semantische Ortsliste. Einzelne Straßen/Orte lassen sich deshalb nicht als zugängliche Objekte abfragen. Das ist eine dokumentierte Grenze, keine bestandene gleichwertige Kartennutzung für blinde Menschen.

## Mobiler Screenreader

Mit TalkBack unter Android bzw. VoiceOver unter iOS prüfen: Wischreihenfolge, Namen/Zustände, Aktivierung per Doppeltipp, Theme-Auswahl, Zoom- und Richtungsschaltflächen, Verlassen der Karte und Quellenlinks. Die Richtungsschaltflächen müssen auch funktionieren, wenn Ziehgesten vom Screenreader übernommen werden. Rotieren und größere Schrift erneut prüfen. Störende, fehlende oder doppelte Ansagen notieren.

## Weitere offene technische Abnahme

Nichtadmin-Zugriff mit einem vom Betreiber bereitgestellten Testkonto; echtes Betriebssystem-Kontrastdesign; weitere Browser; reale Browserspeichersperre; vollständiger Offline-Neustart. Containerpakete, Prozess-UID und Schwachstellenscan sind im Testbericht getrennt als erhoben oder offen zu kennzeichnen. Keine Konten, Rechte oder Ports nur für einen Test erweitern.

## Ergebnisvorlage

- Datum / prüfende Person:
- Gerät / Betriebssystem / Browser / Hilfsmittel mit Version:
- Prüfschritt:
- Erwartung:
- Beobachtung / reproduzierbare Schritte:
- Ergebnis: bestanden / Fehler / nicht geprüft:
- Auswirkung und gegebenenfalls hilfreicher Alternativweg:

Fehler vor einer vollständigen Abnahme bewerten und beheben. Weitere Funktionsphasen bleiben bis zur erfolgreichen Abnahme und erneutem Entwicklungsauftrag ausgesetzt.
