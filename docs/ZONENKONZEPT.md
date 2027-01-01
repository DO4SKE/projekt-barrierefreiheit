# Konzept: Bereiche mit Angaben

Stand: 12.12.2026. Nur Konzept. Die Funktion gehört zu einer späteren Version (ROADMAP Punkt 1 und 5). In 0.1.0 gibt es keine Ortsdaten und keine Bewertungen.

## Begriff

Der Begriff „barrierefreie Zonen“ wird nicht verwendet. Fehlende Angaben in OpenStreetMap heißen nicht „barrierefrei“. Die Anzeige nennt konkrete Bereiche mit ihren Angaben: „Bereiche mit Angaben“.

## Vier Zustände je Merkmal

| Zustand | Bedeutung | Darstellung |
| --- | --- | --- |
| vorhanden | Angabe liegt vor, z. B. `wheelchair=yes` | Text, nicht nur Farbe |
| eingeschränkt | Angabe liegt vor, aber mit Einschränkung, z. B. `wheelchair=limited` | Text |
| nicht vorhanden | Angabe sagt ausdrücklich „nein“ | Text |
| unbekannt | Keine Angabe | Text „unbekannt“, nie grün |

Unbekannt ist ein eigener Zustand. Er wird nie als sicher oder zugänglich dargestellt.

## Jede Angabe mit Herkunft

Je Angabe stehen Quelle (OSM-Objekt-ID, Tag) und Stand (Datum der Abfrage). Objektive OSM-Fakten und persönliche Einschätzungen bleiben getrennt. Persönliche Einschätzungen liegen nur lokal im Profil und werden nie nach OSM übertragen.

## Ebenen nach Bedürfnis, keine Kategoriefilter

Ebenen blenden zusätzliche Informationen ein, sie blenden aber keine Orte aus. Vorgesehen sind Ebenen für:

- Mobilität (Rollstuhl, Rampen, Aufzüge, Stufen)
- Sehen (Leitsysteme, taktile Elemente, Kontraste)
- Hören (Induktionsschleifen, Untertitel, Hinweise)
- Reizarmut (Ruhe, Licht, Lautstärke, Menschenmengen) für neurodivergente Menschen

## Einblenden nach Maßstab

Bereiche erscheinen ab Zoomstufe 14. Darunter zeigt die Karte nur die Anzahl je Bereich. So bleibt die Karte lesbar.

## Gleichwertige Textfassung

Jeder Bereich ist auch als Textkarte und Listeneintrag verfügbar. Die Karte ist nur die visuelle Ergänzung. Bildschirmlesegeräte lesen dieselben Angaben.

## Sprache

Kurze Sätze, konkrete Begriffe, keine Marketingsprache. Beispiel: „Eingang mit Rampe, Stufe am Hintereingang, keine Angabe zu Toiletten.“

## Offene Punkte

- Datenquelle: Overpass oder eigener Dienst, Lizenz- und Nutzungsregeln prüfen.
- Ortssuche bleibt außerhalb von 0.1.0 (keine Nominatim-Abfragen).
- Ob Ruhe-Ebenen eine eigene Datenquelle brauchen, ist offen.
