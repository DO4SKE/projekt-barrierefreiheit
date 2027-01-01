# Projekt Barrierefreiheit 0.8.1

Experimentelles Grundgerüst für eine separate AMD64-Testinstanz. Installieren, starten, „In Seitenleiste anzeigen“ aktivieren und über „Weboberfläche öffnen“ aufrufen. Karte mit „OSM-Karte laden“ bewusst aktivieren. Pfeiltasten, Ziehen und Richtungsschaltflächen verschieben; +/− zoomen. System/Hell/Dunkel ist auswählbar.

Konfigurationsoptionen: die optionale Melde-URL („melde_url“; ohne sie lässt sich der Meldedialog nur ansehen) und ein optionaler eigener Overpass-Server („overpass_url“, zum Beispiel http://overpass.example.org:8080; overpass-api.de dient dann als Reserve). Mit „fasta_client_id“ und „fasta_api_key“ (kostenloser Zugang zu „FaSta - Station Facilities Status“ im DB API Marketplace) zeigt die Karte den aktuellen Zustand der Aufzüge an Bahnhöfen der DB InfraGO; ohne sie gilt er als unbekannt. Aufzüge und Behindertenparkplätze lassen sich ab Zoomstufe 14 zuschalten. Ab Zoomstufe 16 lässt sich die Ebene „Hindernisse“ zuschalten (standardmäßig aus, höchstens 300 Einträge): Treppen, Bordsteine und Übergänge, Aufzüge, Rampen und Sperren aus OpenStreetMap, ohne Bewertung. Fehlende Angaben bedeuten unbekannt. Optional bewertet ein Profil die Hindernisse; das ersetzt nicht den Blick vor Ort.

Keine OSM-Bearbeitung. Der Standort wird nur nach Druck auf „Mein Standort“ abgefragt. Keine Ports oder Zusatzrechte erforderlich. Internet ist für OSM-Kacheln nötig. © OpenStreetMap-Mitwirkende, ODbL: https://www.openstreetmap.org/copyright.

Die vollständige INSTALLATION.md, TESTBERICHT.md und docs/ABNAHME.md liegen im Repository eine Ebene oberhalb dieses App-Ordners. Vor weiterer Entwicklung ist die isolierte HA-Abnahme erforderlich.
