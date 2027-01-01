# Projekt Barrierefreiheit 0.7.4

Experimentelles Grundgerüst für eine separate AMD64-Testinstanz. Installieren, starten, „In Seitenleiste anzeigen“ aktivieren und über „Weboberfläche öffnen“ aufrufen. Karte mit „OSM-Karte laden“ bewusst aktivieren. Pfeiltasten, Ziehen und Richtungsschaltflächen verschieben; +/− zoomen. System/Hell/Dunkel ist auswählbar.

Konfigurationsoptionen: die optionale Melde-URL („melde_url“; ohne sie lässt sich der Meldedialog nur ansehen) und ein optionaler eigener Overpass-Server („overpass_url“, zum Beispiel http://overpass.example.org:8080; overpass-api.de dient dann als Reserve). Ab Zoomstufe 16 lässt sich die Ebene „Hindernisse“ zuschalten (standardmäßig aus, höchstens 300 Einträge): Treppen, Bordsteine und Übergänge, Aufzüge, Rampen und Sperren aus OpenStreetMap, ohne Bewertung. Fehlende Angaben bedeuten unbekannt. Optional bewertet ein Profil die Hindernisse; das ersetzt nicht den Blick vor Ort.

Keine OSM-Bearbeitung, Standortbestimmung oder Profile. Keine Ports oder Zusatzrechte erforderlich. Internet ist für OSM-Kacheln nötig. © OpenStreetMap-Mitwirkende, ODbL: https://www.openstreetmap.org/copyright.

Die vollständige INSTALLATION.md, TESTBERICHT.md und docs/ABNAHME.md liegen im Repository eine Ebene oberhalb dieses App-Ordners. Vor weiterer Entwicklung ist die isolierte HA-Abnahme erforderlich.
