# Verbindliche Entwicklungsregeln

- Ausschließlich „Projekt Barrierefreiheit“ als Arbeitsbezeichnung verwenden. Anzeigename und Version in app/public/settings.json pflegen; Home-Assistant-Metadaten und Dokumentation synchron halten. Technischen Slug bei späterer Umbenennung wegen Installationsidentität beibehalten.
- Nur isolierte Testsysteme. Niemals bestehende Home-Assistant-Installationen verändern.
- In Version 0.1.0 keine OSM-Schreibfunktion, OAuth-Geheimnisse oder Nominatim-Abfragen implementieren.
- Ab 0.3.0: Nutzermeldungen nur über services/meldungen mit interner PostgreSQL-Datenbank. Die Karte selbst bleibt lesend, und nichts wird automatisch nach OSM geschrieben.
- Keine Zugangsdaten, Standortprotokolle oder personenbezogenen Profile ins Repository aufnehmen.
- Keine Hostports, Hostnetzwerke, Geräte, Hostverzeichnisse oder Supervisor-/Core-API-Berechtigungen für diese Version.
- Ingress nur anhand der Socket-Peer-Adresse des Supervisors freigeben. Client-Header sind kein Berechtigungsnachweis.
- Fehlende Angaben sind unbekannt. Keine Schlussfolgerung „barrierefrei“ aus fehlenden Tags.
- Alle Menschen berücksichtigen: körperliche, visuelle, auditive und kognitive Bedürfnisse sowie Neurodivergenz.
- Später objektive OSM-Fakten mit Quelle/Zeitstempel von privaten Einschätzungen trennen. Nodes, Ways und Relations gleichwertig unterstützen; keine künstlichen Kategorienfilter.
- OSM-Lizenzen und Dienstregeln einhalten. Keine Massenänderungen, Tile-Prefetches oder Offline-Downloads öffentlicher Standardkacheln.
- Relative lokale Webpfade, semantisches HTML, Tastaturbedienung, sichtbaren Fokus und verständliche deutsche Texte erhalten. Neue UI-Texte in Sprachressourcen auslagern.
- Jede funktionale Änderung mit geeigneten Tests prüfen. Keine bestandenen Container-, Browser- oder HA-Tests behaupten, die nicht durchgeführt wurden.
- Abhängigkeiten, Risiken, Einschränkungen und Entscheidungen dokumentieren. Sicherheitsupdates prüfen; Updates nicht automatisch auf Test- oder Produktivinstanzen ausrollen.
- Weitere Entwicklungsphasen erst nach erfolgreichem dokumentiertem Test von 0.1.0 und erneutem Entwicklungsauftrag.

- Vor Wiederaufnahme DEVELOPMENT_STATUS.md lesen. Nach wesentlichen Arbeitsschritten dort tatsächlichen Stand, bestätigte Nachweise, noch offene Schritte und Grenzen aktualisieren; keine privaten Instanzadressen, Ingress-URLs oder Zugangsdaten aufnehmen.
