# Änderungen

## 0.8.2

- Neue Ansicht „Hier fehlen Angaben“ ab Zoomstufe 16, anfangs aus: Übergänge und Bordsteine, Praxen, Toiletten und Aufzüge, denen in OpenStreetMap eine wichtige Angabe fehlt. Haltestellen und Läden lassen sich dazuschalten.
- „In Karten-App öffnen“ übergibt den Ort am Handy an eine App; dabei steht, welche für den Eintrag passt (Every Door, StreetComplete oder Vespucci). „In OpenStreetMap bearbeiten“ öffnet den Editor der Webseite. „Habe ich ergänzt“ blendet den Eintrag auf diesem Gerät für drei Tage aus.
- Die Karte ändert weiterhin nichts in OpenStreetMap.

## 0.8.1

- Nutzermeldungen laufen ab: „Aufzug defekt“ nach 7 Tagen, Baustellen, Sperren und Engstellen nach 4 Wochen. Hohe Bordsteine und Treppen bleiben. Jede Bestätigung startet die Frist neu.
- Ein defekt gemeldeter Aufzug erscheint schon nach einer Meldung, mit „!“ und dem Zusatz „unbestätigt“, für 24 Stunden. Nach drei Meldungen oder einer Freigabe gilt er als defekt.
- Neue Knöpfe in den Listen: „Ist noch da“ und „Ist weg“, bei Aufzügen „Immer noch defekt“ und „Läuft wieder“. Eine unbestätigte Meldung verschwindet nach einer Rücknahme, eine bestätigte nach drei.
- Neue Meldeart „Baustelle“. Meldungen derselben Art ganz in der Nähe zählen als Bestätigung.
- Anzeige und Vorlesetext nennen den Tag der letzten Meldung; vorgelesen wird „am ersten Januar“.
- Meldedienst 0.8.1 nötig. Die Admin-Seite zeigt, bis wann eine Meldung sichtbar ist, und hat den Knopf „Erledigt“.

## 0.8.0

- Neue Ebene „Aufzüge“ ab Zoomstufe 14, anfangs aus: Aufzüge aus OpenStreetMap, an Bahnhöfen der DB InfraGO mit aktuellem Zustand, Störungsgrund und Uhrzeit. Dafür neue Optionen `fasta_client_id` und `fasta_api_key`. Der Zugang bleibt auf dem Server; abgefragt wird höchstens alle fünf Minuten und nur, wenn jemand Aufzüge ansieht.
- Bei Aussetzern der Bahn-Schnittstelle gilt der letzte Zustand mit Uhrzeit bis zu 15 Minuten, danach „Zustand unbekannt“.
- Ist die Ebene „Aufzüge“ an, erscheinen Aufzüge nicht zusätzlich bei den Hindernissen und Orten.
- Aufzüge, die in OpenStreetMap als Punkt und zugleich als Raum eingetragen sind, erscheinen nur einmal, auch bei Hindernissen und Orten.
- Neue Ebene „Behindertenparkplätze“ ab Zoomstufe 14, anfangs aus, mit Anzahl, Lage, Gebühr, Höchstparkdauer und Beschreibung. Benachbarte Einzelplätze mit gleichen Angaben sind zusammengefasst.
- Symbole beider Ebenen lassen sich mit TalkBack antippen; die Listen sind nach Entfernung sortiert und haben „Auf der Karte zeigen“. „Gleis 3/4“ und „Hbf“ werden natürlich vorgelesen.
- Einleitungssatz und Dokumentation an den heutigen Stand angepasst.

## 0.7.9

- Neuer Knopf „An der Kartenmitte melden“ öffnet den Meldedialog auch ohne Doppelklick, etwa mit TalkBack.
- Ein Fadenkreuz zeigt die Kartenmitte.
- Die Überschriften der Auswahlgruppen im Meldedialog werden nur einmal angesagt.
- Der Meldedialog zeigt nur noch die Auswahl, die zu „Ort“ oder „Hindernis“ passt.

## 0.7.8

- Die Karte öffnet beim letzten Ausschnitt; das lässt sich abschalten.

## 0.7.7

- Neue WC-Filter: nur rollstuhlgeeignete WCs und nur WCs mit Euroschlüssel.

## 0.7.6

- Statt „24/7“ steht bei WCs „rund um die Uhr“, damit es richtig vorgelesen wird.
- Uhrzeiten und Wochentagskürzel bei WCs werden natürlich vorgelesen; am Bildschirm bleibt der Text.

## 0.7.5

- Gebührenpflichtige WCs lassen sich ausblenden.
- Die WC-Liste ist nach Entfernung zur Kartenmitte sortiert und nennt die Meter.
- „Auf der Karte zeigen“ zentriert die Karte auf das WC und öffnet die Beschreibung.

## 0.7.4

- WC-Symbole auf der Karte lassen sich mit TalkBack antippen und werden vorgelesen.
- Adressen werden ohne Postleitzahl vorgelesen; am Bildschirm bleibt sie stehen.

## 0.7.3

- Am Handy bleibt die angetippte Beschreibung offen, auch wenn die Karte neu lädt oder der Finger leicht wackelt.

## 0.7.2

- Suchtreffer sind kürzer: Name, Straße mit Hausnummer, PLZ und Ort.
- Die WC-Liste zeigt die Adresse aus OpenStreetMap; fehlt sie, holt „Adresse anzeigen“ die nächstgelegene Adresse.

## 0.7.1 – Antippen am Handy

- Am Handy zeigt Antippen eines Symbols (WC, Ort, Hindernis) seine Beschreibung; erneutes Antippen oder Tippen daneben schließt sie.

## 0.7.0 – Orts- und Adresssuche

- Orts- und Adresssuche über der Karte. Neue Option `such_url` (leer = aus), für den öffentlichen Dienst `https://nominatim.openstreetmap.org/search`. Regeln: https://operations.osmfoundation.org/policies/nominatim/

## 0.6.0 – Hindernisse melden

- Hindernisse melden: feste Arten (hoher Bordstein, Treppe ohne Rampe, Sperre oder Engstelle, Aufzug defekt) oder Angabe zu einem vorhandenen Hindernis. Freigabe ab drei Meldern oder über die neue Admin-Seite /admin des Meldedienstes. Der Meldedienst läuft jetzt auch als eigene lokale Home-Assistant-App.

## 0.5.6 – Keine Toiletten in öffentlichen Verkehrsmitteln

- Linien öffentlicher Verkehrsmittel (Zug, S-Bahn, U-Bahn, Straßenbahn, Bus, Fähre u. a.) und damit Toiletten in diesen erscheinen nicht mehr bei Orten und WCs.

## 0.5.5 – Weitere einstellbare Profilwerte

- Je Profil sind auch Steigung und Durchgangsbreite einstellbar. Gespeicherte Bordsteinwerte bleiben erhalten.

## 0.5.4 – WCs in Lokalen getrennt

- WCs in Lokalen sind anfangs ausgeblendet. Das Häkchen „Auch WCs in Lokalen anzeigen“ blendet sie mit hellem Symbol ein.

## 0.5.3 – Rollstuhl-WCs

- Rollstuhl-WCs mit eigenem Symbol, Schalter, Liste und eigener Abfrage (ab Zoomstufe 14), mit Rollstuhl-Angabe, Euroschlüssel, Öffnungszeiten, Gebühr und Beschreibung aus OpenStreetMap.

## 0.5.2 – Weniger Meldungen

- Die Zeile mit der Anzahl der Orte entfällt. Fehlen Orte wegen der Begrenzung, sagt das ein Satz ohne Zahlen.
- TalkBack: Ladehinweise, Anzahlen und die Ansichtszeile werden nicht mehr von selbst vorgelesen, nur Fehler und Hinweise mit Handlungsbedarf.

## 0.5.1 – Beschreibung beim Sehprofil

- Beim Profil Sehbeeinträchtigung enthält die Beschreibung keine Angaben mehr, die nur Räder betreffen (rollstuhlgeeignet, Rampe an Treppen).

## 0.5.0 – Profile und Bewertung

- Neue Bewertung der Hindernisse je Profil (Rollstuhl, Elektrorollstuhl, Scooter, Rollator, Sehbeeinträchtigung), Voreinstellung „Ohne Bewertung“. Zeichen ✓ ! ✕ ? am Symbol, Begründung in der Liste.
- Die zwei Bordsteingrenzen sind je Profil änderbar und werden im Browser gespeichert. Voreinstellung 1 cm und 3 cm.
- Die Regeln sind Voreinstellungen, teils an DIN 18040 angelehnt, teils eigene Festlegungen. Keine gerätegenaue Bewertung.

## 0.4.3 – Auswahl nach Art

- Unter „Hindernisse anzeigen“ lässt sich jede Art einzeln an- und abwählen; die Wahl wird im Browser gespeichert. Abgefragt werden nur die gewählten Arten.

## 0.4.2 – Orte abschaltbar

- Neuer Schalter „Rollstuhl-Zugang von Orten anzeigen“, standardmäßig an. Ausgeschaltet entfallen Symbole, Liste, Legendeneinträge und Abfrage der Orte.
- Legende: leeres Sechseck vor der Erklärung der Hindernisse.
- Bei ausgeblendeten Orten ordnet ein Doppelklick die Meldung keinem vorhandenen Ort zu.

## 0.4.1 – Bedienung und Darstellung der Hindernisse

- Der Schalter „Hindernisse anzeigen“ steht über der Karte, direkt unter „OSM-Karte laden“.
- Die Legende steht unter der Karte, ist aufklappbar und anfangs zu.
- Jede Hindernisart hat ein eigenes Bildzeichen und eine eigene Farbe.

## 0.4.0 – Hindernisse laden und anzeigen (nicht ausgerollt)

- Neue Ebene „Hindernisse“, standardmäßig aus, ab Zoomstufe 16, höchstens 300 Einträge: Treppen, Bordsteine und Übergänge, Aufzüge, Rampen, Sperren. Ohne Bewertung.
- Violette Sechsecke mit Buchstaben (T, Ü, B, A, R, S), Liste „Hindernisse im Ausschnitt“ mit Beschreibung in Worten, Legendeneintrag nur bei eingeschalteter Ebene.
- Gemeinsamer Overpass-Abruf für Orte und Hindernisse (eigener Server zuerst, Reserve, Teilergebnisse).
- Der Server liefert `obstacles.mjs` aus; der Test in `tests/app.test.mjs` prüft das.
- Legende: Symbole werden auf schmalen Bildschirmen nicht mehr zusammengedrückt.
- TalkBack: Impressum und Datenschutz stehen nicht mehr in einem eigenen Navigationsbereich, die Ansage „Nicht in Rechtliches“ entfällt. Offen: TalkBack meldet beim Einleitungssatz jetzt „Nicht in Karte“.
- Tests: neu `tests/hindernisse.test.mjs`. Chromium-Regression, CI und Schwachstellenscan sind für 0.4.0 noch nicht gelaufen.

## 0.3.2 – Einspaltige Oberfläche mit größerer Schrift und Karte (nicht ausgerollt)

- Die Seite ist auf allen Bildschirmbreiten einspaltig: Einleitung mit „OSM-Karte laden“, darunter die Karte in voller Breite, darunter Bedienung und Orte im Ausschnitt. Textblöcke haben eine Höchstbreite von 60 rem.
- Die Grundschrift wächst mit der Fensterbreite (mindestens 18 px, bei 2560 px Breite etwa 26 px, höchstens 28 px) und folgt der Grundschriftgröße des Browsers. Knöpfe, Eingabefelder und Zoomtasten haben Mindestgrößen in rem statt fester 44 px und wachsen mit.
- Die Karte darf bis 1400 px hoch werden (bisher 840 px), damit sie auf großen Bildschirmen und Fernsehern mehr Fläche nutzt.
- Der Datenschutzhinweis unter „Karte“ hat die Größe des Einleitungssatzes.
- Test `tests/layout.test.mjs` sichert Reihenfolge, einspaltiges Layout, wachsende Schrift, rem-Mindestgrößen und die Größe des Datenschutzhinweises.

## 0.3.1 – Eigener Overpass-Server, Beschriftung, TalkBack (nicht ausgerollt)

- Neue App-Optionen `melde_url` und `overpass_url`: Adressen stehen nicht mehr im Code. Ohne `melde_url` öffnet sich der Meldedialog trotzdem, Senden ist gesperrt und ein Hinweis erklärt den Grund.
- Eigener Overpass-Server (`overpass_url`) wird zuerst abgefragt, `overpass-api.de` dient als Reserve. Die Reserve startet bei Fehler, Fehlerstatus, unvollständiger Antwort oder nach zehn Sekunden Wartezeit; der Hauptserver wird dabei nicht abgebrochen, die erste vollständige Antwort gewinnt. `overpass.private.coffee` entfällt.
- Overpass-Abfrage `out body center`: `out tags` liefert bei Knoten keine Koordinaten und ließ Punkte wie Postfilialen verschwinden. Unvollständige Antworten (Fehlervermerk `remark`) werden gekennzeichnet und nicht zwischengespeichert; neue Fehlermeldung ohne falschen Hinweis auf die Internetverbindung.
- Beschriftung der Orte: Name, sonst Marke (bei Packstationen mit Nummer), sonst Betreiber, sonst Art des Objekts (deutsche Bezeichnungen für amenity, shop, tourism, leisure, office, highway, railway, public_transport, entrance, building, Wegweiser mit Ziel), sonst „Ohne Namensangabe“.
- TalkBack: Kartenhinweis mit Satzpausen, Legende wird als „Legende“ angesagt, gesperrter Sende-Knopf zeigt das Verbotszeichen.
- BusyBox: Der eigene Backport entfällt, weil Alpine den Fix für CVE-2025-60876 ab 1.37.0-r35 selbst liefert. Das Dockerfile bricht ab, wenn BusyBox älter als 1.37.0-r35 ist. Ordner `app/backport` entfernt; die frühere Beschreibung bleibt in `docs/BUSYBOX-BACKPORT.md` als Historie.
- Datenschutztext nennt den eingetragenen Overpass-Server und overpass-api.de.
- Tests: 45 Node-Tests bestehen lokal (neu: `tests/overpass-optionen.test.mjs`). Chromium-Regression, CI und Schwachstellenscan für 0.3.1 sind noch nicht gelaufen.

## 0.3.0 – Nutzermeldungen (nicht ausgerollt)

- Neuer Meldedienst in services/meldungen (Node, PostgreSQL, nur intern erreichbar): Angaben annehmen, freigegebene ausliefern, Admin-Schnittstelle.
- Freigabe automatisch ab drei verschiedenen Meldern mit gleicher Angabe ohne Widerspruch, sonst durch Admin.
- Karte: Doppelklick ab Zoomstufe 17 öffnet Angabe (darunter Hinweis statt stiller Ablehnung); „Mein Standort“ für Smartphones; freigegebene Nutzerangaben erscheinen in der Liste und auf der Karte.
- Meldefunktion nur mit MELDE_URL aktiv. Die IP-Adresse wird nicht gespeichert.
- Datenbankzugriff in Adapter getrennt: SQLite (Test, läuft), PostgreSQL (Betrieb, noch ungetestet), MariaDB später.
- End-to-End geprüft: Doppelklick, Formular, Versand bis in die Datenbank (SQLite).

## 0.2.0 – Zonen und Mausrad (nicht ausgerollt)

- Orte mit Angabe zur Rollstuhlnutzung (OSM-Tag wheelchair) im sichtbaren Ausschnitt, ab Zoomstufe 14, als Markierung und als Liste mit Link zu OpenStreetMap. Orte ohne Angabe werden nicht angezeigt.
- Vier Zustände: vorhanden, eingeschränkt, nicht vorhanden, unbekannt; Markierungen unterscheiden sich in Form, nicht nur in Farbe.
- Overpass-Adresse in app/public/settings.json (overpassUrl). Die Browser-Freigabe in app/server.mjs (connect-src) muss zur gewählten Adresse passen.
- Mausrad zoomt bei geladener Karte; Strg+Rad bleibt beim Browser.
- Server liefert zones.mjs aus (war anfangs vergessen und in Tests gefunden).
- Fehler behoben: Verschob man die Karte während einer langsamen Abfrage, blieb der Hinweis „länger als 5 Sekunden“ bis zum Ende stehen. Jede Anfrage hat jetzt eigenen Status; nach 45 Sekunden erscheint „Orte konnten nicht geladen werden“ mit Knopf „Erneut laden“.
- Logo (Figur mit ausgestreckten Armen auf dunkelgrünem Grund) als Favicon: favicon.svg, favicon-32.png, apple-touch-icon.png.
- Kreuzfeld „Verschieben“ (Norden, Süden, Westen, Osten) entfernt. Verschieben geht weiter per Ziehen, Pfeiltasten und Mausrad.
- Zoom-Tasten + und − als Overlay oben rechts auf der Karte (44 Pixel); Startansicht bleibt in der Bedienung.
- Ampelfarben für Orte: grün vorhanden (Kreis), gelb eingeschränkt (abgerundetes Quadrat), rot nicht vorhanden (Quadrat), grau unbekannt (gestrichelt); Legende unter der Liste.
- Hilfetext unter der Bedienung nur noch für Screenreader; die Karte verweist weiter darauf.
- Orte: nach 5 Sekunden Hinweis mit „Erneut laden“, Karte bleibt nutzbar; bereits geladene Ausschnitte kommen aus dem Speicher. Eine Garantie von 5 Sekunden gibt es mit dem öffentlichen Overpass-Dienst nicht.
- Layout neu: Bedienung links, Karte rechts (untereinander auf schmalen Geräten), Kopfzeile mit Versionsabzeichen; Hauptaktion gefüllt, aktiver Zustand deutlich abgesetzt; Ruhe bei reduzierter Bewegung. Hell und Dunkel mit geprüftem Kontrast.
- Vorherige Gestaltung: sachliche Typografie, Bedienleiste in Gruppen (Farben, Zoom und Startansicht, Verschieben als Kreuzfeld), eine klare Hauptaktion, ruhige Flächen ohne Schatten; Hell und Dunkel mit geprüftem Kontrast.
- Orte laden zu Ende, auch wenn die Karte weiterbewegt wird; nur die zuletzt gewünschte Ansicht zählt. Zeitlimit 45 Sekunden, Sperrmeldungen von Overpass werden als Fehler gezeigt.
- Version 0.2.0 in package.json, settings.json, config.yaml, Dockerfile, DOCS.md.


## 0.1.0 – Textüberarbeitung (nicht ausgerollt)

- Alle sichtbaren Texte der Oberfläche in app/public/de.json; keine festen Texte mehr im HTML außer Rechtshinweis und Noscript. Test prüft Vollständigkeit.
- Kürzere, einfachere Sätze (Kartenhinweis, Hilfetext, Farbauswahl „Wie am Gerät“, Ladetext).
- Neue Schaltfläche „Startansicht“ setzt Ausschnitt und Zoom zurück.
- Zoomstufe wird in Worten angezeigt (Land, Region, Stadt, Straßen, Gebäude) statt Koordinaten.
- Versionsnummer nur noch aus settings.json, auch in der Fußzeile.
- Konzept „Bereiche mit Angaben“ in docs/ZONENKONZEPT.md (keine Funktion, keine Daten).
- Leere Karte zeigt einen Hinweis, dass die Kartenbilder erst nach „OSM-Karte laden“ geladen werden.
- Positionsausgabe nur noch für Screenreader; die Ansicht steht sichtbar nur einmal unter der Karte.
- Neues Farbschema (neutrales Grau statt Blaugrau), Kontrast für Hell und Dunkel per Test geprüft (Text 4,5:1, Umrisse 3:1).

## 0.1.0 – 2026-12-10

- Erstes lesendes Grundgerüst mit OSM-Karte, Zoom und Verschiebung.
- AMD64-App-Konfiguration mit Ingress und optionaler Seitenleistenanzeige.
- Responsive Oberfläche, Hell-/Dunkel-/Systemmodus, sichtbarer Tastaturfokus.
- Getrennte Kartenlogik und HTTP-Server, ohne externe JavaScript-Pakete.
- Automatisierte Tests, CI und deutsche Projektdokumentation.
- Keine OSM-Schreibzugriffe oder Barrierefreiheitsbewertungen.

- In der HA-Abnahme korrigiert: S6 startet den CMD nun mit with-contenv, damit HA_INGRESS und interne Bind-Adresse erhalten bleiben.
- In der Browserabnahme korrigiert: Kartensteuerung fängt Strg-/Alt-/Meta-Shortcuts nicht mehr ab; Browserzoom bleibt bei Kartenfokus bedienbar.

- Sicherheitsprüfung: Ungültige HTTP-Anfrageziele liefern 400 statt den Prozess zu beenden.
- Build aktualisiert vorhandene Alpine-Pakete; ungenutztes tempio entfernt.
- CI ergänzt separaten Container-Peertest und gepinnten Grype-Scan mit nachvollziehbarer Einzelbewertung.
- Am 11.12.2026 nach ausdrücklichem Auftrag auf der isolierten HA-Testinstanz neu gebaut und nachgetestet, ohne zusätzliche Ports.
- Technische Klartext-Fehlermeldungen bleiben auch bei durch Ingress entfernter charset-Angabe lesbar.

- Gezielter BusyBox-Quellbackport für CVE-2025-60876 auf das vollständige Alpine-1.37.0-r32-Rezept, eigene APK-Revision r32001; Binärregression gegen verwundbare Referenz, GPL-Quellarchiv und Inventarvergleich ergänzt. Prüf-/Installationsstand siehe DEVELOPMENT_STATUS.md.

- M9-01: dauerhafte separate Kachelfehlermeldung vor der Karte, defekte Kachelbilder ausgeblendet, keine Meldungswiederholung je Kachel; veraltete Bildereignisse ignoriert und Neustart setzt Fehler zurück.
- TB-01: redundante Datenschutzbeschreibung von Umschalttaste entfernt; Datenschutzhinweis im Lesefluss erhalten, initialer Umschaltzustand und Kartenbezug ausgezeichnet.
- Vier neue Node-Regressionen (15 Tests insgesamt) und echter Headless-Chromium-Test mit ausschließlich lokalen Bildfixtures; Ausführungs-/Nachteststand in DEVELOPMENT_STATUS.md. Keine HA-Installation dieses Korrekturstands.
