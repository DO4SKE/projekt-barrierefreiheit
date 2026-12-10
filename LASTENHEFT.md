# Lastenheft

## Ziel und Zielgruppe

Projekt Barrierefreiheit ist eine quelloffene Kartenanwendung für ALLE Menschen. Zunächst Home-Assistant-App, später eigenständig betreibbar. Kein endgültiger Produktname. OSM ist zentrale Datenbasis; keine technische Abhängigkeit von Wheelmap oder inclumap. Kostenpflichtige Dienste dürfen keine zwingende Voraussetzung sein.

## Umfang 0.1.0

Vollständiges Repository, installierbare AMD64-App mit Home-Assistant-Ingress, interaktive OSM-Karte mit Zoom und Verschiebung, responsives Layout, helle/dunkle Ansicht, barrierefreie Grundbedienung, sichtbare Version, deutsche Dokumentation und automatisierte Tests. Nur Grundgerüst; kein produktiver Schreibzugriff, kein OAuth, keine Suche oder Bewertung.

## Fachliche Leitlinien für spätere Phasen

Nodes, Ways und Relations unterstützen. Unbewertete Orte anzeigen; keine künstliche Beschränkung auf Ortskategorien. Vorhandene Informationen und Beschreibungen sichtbar machen. Persönliche Profile berücksichtigen körperliche, visuelle, auditive, kognitive Bedürfnisse und Neurodivergenz. Positive Merkmale und Hilfsmittel gleichwertig erfassen. Unbekannt ist ein eigener Zustand. Persönliche Einschätzungen liegen getrennt von objektiv überprüfbaren OSM-Fakten; weder private Profile noch subjektive Gesamturteile automatisch in OSM übertragen.

Langfristige Funktionen stehen in ROADMAP.md: Ebenen, GPS, Suche, OAuth2, Neuanlage und Bearbeitung, Offline-Erfassung, Historie, Statistiken, HA-Sensoren, individuelle Routen.

## Nichtfunktionale Anforderungen

Deutsch, für weitere Sprachen vorbereitet; Smartphone, Tablet und PC. Modularer Code, offene Lizenz, dokumentierte Abhängigkeiten. Keine Schlüssel im Repository, unnötigen Rechte oder externen Portfreigaben. Ausschließlich separate Testumgebung; bestehende HA-Instanzen bleiben unangetastet. OSM-Lizenz-/API-Regeln beachten; keine Massenänderungen oder regelwidrige Nominatim-Nutzung.

## Abnahme 0.1.0

Automatisierte Tests müssen bestehen. AMD64-Container muss bauen und starten. In isoliertem Home Assistant: Installation, Ingress und Seitenleiste prüfen; direkter Zugriff wird abgewiesen. Manuell Desktop/Tablet/Smartphone, Touch, Tastatur, 200/400-Prozent-Zoom, Hell/Dunkel und Screenreader prüfen. Vor Aktivierung keine externen Kartenanfragen; nach Aktivierung nur sichtbare Kacheln. Keine OSM-Schreibrequests. Attribution sichtbar. Bekannte Grenzen im Testbericht ausweisen. Weiterentwicklung erst nach bestandener Abnahme.
