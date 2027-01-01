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

## 0.7.1

- Am Handy zeigt Antippen eines Symbols (WC, Ort, Hindernis) seine Beschreibung; erneutes Antippen oder Tippen daneben schließt sie.

## 0.7.0

- Orts- und Adresssuche über der Karte. Neue Option `such_url` (leer = aus; die Bremse von einer Anfrage je Sekunde gilt nur für den öffentlichen Dienst), für den öffentlichen Dienst `https://nominatim.openstreetmap.org/search`. Regeln: https://operations.osmfoundation.org/policies/nominatim/

## 0.6.0

- Hindernisse melden: feste Arten (hoher Bordstein, Treppe ohne Rampe, Sperre oder Engstelle, Aufzug defekt) oder Angabe zu einem vorhandenen Hindernis. Freigabe ab drei Meldern oder über die neue Admin-Seite /admin des Meldedienstes. Der Meldedienst läuft jetzt auch als eigene lokale Home-Assistant-App.

## 0.5.6

- Linien öffentlicher Verkehrsmittel (Zug, S-Bahn, U-Bahn, Straßenbahn, Bus, Fähre u. a.) und damit Toiletten in diesen erscheinen nicht mehr bei Orten und WCs.

## 0.5.5

- Neben den Bordsteinwerten sind je Profil auch Steigung und Durchgangsbreite einstellbar (Voreinstellung 6 % und 10 %, 90 cm und 70 cm). Gespeicherte Bordsteinwerte bleiben erhalten.

## 0.5.4

- WCs in Lokalen sind anfangs ausgeblendet. Das Häkchen „Auch WCs in Lokalen anzeigen“ blendet sie mit hellem Symbol ein.

## 0.5.3

- Rollstuhl-WCs mit eigenem Symbol, Schalter, Liste und eigener Abfrage (ab Zoomstufe 14), mit Rollstuhl-Angabe, Euroschlüssel, Öffnungszeiten, Gebühr und Beschreibung aus OpenStreetMap.

## 0.5.2

- Die Zeile mit der Anzahl der Orte entfällt. Fehlen Orte wegen der Begrenzung, sagt das ein Satz ohne Zahlen.
- TalkBack: Ladehinweise, Anzahlen und die Ansichtszeile werden nicht mehr von selbst vorgelesen, nur Fehler und Hinweise mit Handlungsbedarf.

## 0.5.1

- Mehr Abstand zwischen Profilauswahl und den Bordsteinfeldern.

- Beim Profil Sehbeeinträchtigung enthält die Beschreibung keine Angaben mehr, die nur Räder betreffen (rollstuhlgeeignet, Rampe an Treppen).

## 0.5.0

- Neue Bewertung der Hindernisse je Profil (Rollstuhl, Elektrorollstuhl, Scooter, Rollator, Sehbeeinträchtigung), Voreinstellung „Ohne Bewertung“. Zeichen ✓ ! ✕ ? am Symbol, Begründung in der Liste.
- Die zwei Bordsteingrenzen sind je Profil änderbar und werden im Browser gespeichert. Voreinstellung 1 cm und 3 cm.
- Die Regeln sind Voreinstellungen, teils an DIN 18040 angelehnt, teils eigene Festlegungen. Keine gerätegenaue Bewertung.

## 0.4.3

- Unter „Hindernisse anzeigen“ lässt sich jede Art einzeln an- und abwählen; die Wahl wird im Browser gespeichert. Abgefragt werden nur die gewählten Arten.

## 0.4.2

- Neuer Schalter „Rollstuhl-Zugang von Orten anzeigen“, standardmäßig an. Ausgeschaltet entfallen Symbole, Liste, Legendeneinträge und Abfrage der Orte.
- Legende: leeres Sechseck vor der Erklärung der Hindernisse.

## 0.4.1

- Der Schalter „Hindernisse anzeigen“ steht über der Karte, direkt unter „OSM-Karte laden“.
- Die Legende steht unter der Karte, ist aufklappbar und anfangs zu.
- Jede Hindernisart hat ein eigenes Bildzeichen und eine eigene Farbe.

## 0.4.0

- Neue abschaltbare Ebene „Hindernisse“ (ab Zoomstufe 16): Treppen, Bordsteine, Übergänge, Aufzüge, Rampen und Sperren mit Symbolen, Liste und Legende, ohne Bewertung.

## 0.3.2

- Einspaltige Oberfläche: Einleitung, Karte in voller Breite, darunter Bedienung und Orte.
- Schrift wächst mit der Fensterbreite, Mindestgrößen der Bedienelemente wachsen mit; die Karte darf höher werden.

## 0.3.1

- Neue Optionen `melde_url` und `overpass_url`; eigener Overpass-Server mit overpass-api.de als Reserve.
- Erweiterte Beschriftung der Orte, TalkBack-Verbesserungen, BusyBox ohne eigenen Backport.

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

- M9-01: dauerhafte separate Kachelfehlermeldung vor der Karte, defekte Kachelbilder ausgeblendet, keine Meldungswiederholung je Kachel; veraltete Bildereignisse ignoriert und Neustart setzt Fehler zurück.
- TB-01: redundante Datenschutzbeschreibung von Umschalttaste entfernt; Datenschutzhinweis im Lesefluss erhalten, initialer Umschaltzustand und Kartenbezug ausgezeichnet.
- Vier neue Node-Regressionen (15 Tests insgesamt) und echter Headless-Chromium-Test mit ausschließlich lokalen Bildfixtures; Ausführungs-/Nachteststand in DEVELOPMENT_STATUS.md. Keine HA-Installation dieses Korrekturstands.
