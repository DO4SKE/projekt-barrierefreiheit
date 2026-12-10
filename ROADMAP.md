# Roadmap

## Freigabeschranke

Vor weiterer Entwicklung muss Version 0.1.0 einschließlich AMD64-Build, echtem HA-Ingress und manueller Barrierefreiheitsprüfung erfolgreich getestet werden. Anschließend separater Entwicklungsauftrag. Die folgenden Punkte sind ausschließlich Planung, keine Implementierungszusage oder Versionsfreigabe.

1. Lesende OSM-Objektabfrage mit Nodes, Ways, Relations und unbewerteten Orten ohne Kategorienzwang; Datenherkunft, Beschreibung, unbekannte Werte und zuschaltbare Ebenen.
2. Individuelle lokale Profile für alle Bedürfnisse; objektive Merkmale getrennt von persönlichen Einschätzungen. Mehrsprachigkeit vervollständigen und Hilfsmitteltests ausbauen.
3. GPS mit Einwilligung, Orts-/Adress-/OSM-ID-Suche über richtlinienkonforme selbst betriebene oder geeignete Dienste; keine öffentliche Nominatim-Autovervollständigung.
4. Bearbeitung und Neuanlage zunächst ausschließlich gegen eine explizite OSM-Test-API, OAuth2, Änderungenvorschau, manuelle Bestätigung, Konfliktbehandlung und Review. Produktivschreiben braucht gesonderte Freigabe und Sicherheitskonzept.
5. Bordsteine, Bürgersteige, Übergänge, Rampen, Aufzüge, Haltestellen, Bahnhöfe, Toiletten und weitere Objekte; physische, sensorische und kognitive Barrieren, neurodivergente Bedürfnisse, positive Merkmale und Hilfsmittel.
6. Offline-Erfassungsentwürfe mit späterer kontrollierter Übertragung; nicht gleichbedeutend mit Offline-Download öffentlicher Kacheln. Historie, Statistiken und datensparsame Home-Assistant-Sensoren.
7. Individuelle barrierefreie Routenplanung, Unsicherheitsanzeige und selbstständig betreibbare Bereitstellung. Unbekannte Routeneigenschaften niemals als sicher oder zugänglich behaupten.
