# Meldedienst (Version 0.8.1)

Nimmt Angaben von Nutzern zur Zugänglichkeit eines Ortes entgegen und liefert freigegebene Angaben aus.
Gespeichert wird in PostgreSQL. Die Datenbank darf nur aus dem internen Netz erreichbar sein, niemals aus dem Internet.

## Freigabe

- **Automatisch:** Drei verschiedene Melder geben dieselbe Angabe an, und es gibt keinen Widerspruch. Die Zahl steht in `lib/regeln.mjs` (`AUTO_FREIGABE_ANZAHL`).
- **Durch einen Admin:** Alle übrigen Angaben bleiben offen, bis ein Admin sie freigibt oder ablehnt.
- Meldungen zählen 180 Tage (`MELDUNG_GUELTIG_TAGE`).
- Eine abgelehnte oder von einem Admin entschiedene Angabe zu einem Ort wird durch neue Meldungen nicht wieder geöffnet.

## Ablauf von Hindernis-Meldungen (ab 0.8.1)

Die Fristen stehen in `lib/regeln.mjs` und zählen ab der letzten Meldung, Bestätigung oder Freigabe.

| Meldung | verschwindet nach |
| --- | --- |
| Aufzug defekt, freigegeben | 7 Tagen |
| Aufzug defekt, noch keine drei Melder | 24 Stunden, sofort sichtbar mit dem Zusatz „unbestätigt“ |
| Baustelle, Sperre oder Engstelle | 28 Tagen |
| hoher Bordstein, Treppe ohne Rampe | gar nicht |

- „Ist weg“ oder „Läuft wieder“: Eine unbestätigte Meldung fällt sofort weg, eine freigegebene nach drei verschiedenen Meldern. Bis dahin steht dort „Angaben widersprechen sich“.
- Eine Ablehnung sperrt Hindernisse mit Frist nur für deren Dauer, die übrigen dauerhaft. „Erledigt“ beendet eine Meldung ohne Sperre.
- Eine neue Meldung derselben Art ganz in der Nähe (10 oder 25 Meter) zählt als Bestätigung.
- Abgelaufene Einträge bleiben in der Datenbank, bis an derselben Stelle neu gemeldet wird.

## Datenschutz

- Gespeichert werden: Ort (OSM-Objekt-ID oder gerundete Koordinate), Angabe, optionaler Name, ein Hash des Melde-Kennzeichens, Zeitpunkt.
- Nicht gespeichert werden: IP-Adressen, Konten, eigene Standortdaten. Die Anfragezähler für Missbrauchsschutz liegen nur im Arbeitsspeicher.
- Das Melde-Kennzeichen erzeugt der Browser zufällig. Der Hash nutzt einen Geheimwert (`MELDE_PEPPER`).

## Als lokale Home-Assistant-App

Diesen Ordner nach `local_apps` kopieren, installieren, unter „Konfiguration“ `admin_passwort` setzen und starten. Daten liegen als SQLite unter `/data`. Admin-Seite: Port 8100, Pfad `/admin`. `karten_adresse` nur eintragen, wenn die Karte unter einem anderen Namen bzw. einer anderen IP läuft.

## Start

Umgebungsvariablen:

| Variable | Bedeutung |
| --- | --- |
| `DB_TYP` | `postgres` (Betrieb, Standard) oder `sqlite` (nur Test) |
| `DATABASE_URL` | Verbindung zur internen PostgreSQL-Datenbank (bei `DB_TYP=postgres`) |
| `DB_PFAD` | Datei der SQLite-Testdatenbank (bei `DB_TYP=sqlite`) |
| `MELDE_PEPPER` | Geheimwert für Melder-Hashes, mindestens 32 Zeichen |
| `ADMIN_TOKEN` | Zugang für Admins, mindestens 32 Zeichen |
| `SITE_ORIGIN` | Adresse der Karte, z. B. `https://barrierefreiheit.example.org` (für CORS) |
| `TRUST_PROXY` | `1`, wenn ein Reverse-Proxy (z. B. BunkerWeb) vor dem Dienst steht |
| `HOST`, `PORT` | Standard `127.0.0.1:8100` |

```
npm install --omit=dev
DATABASE_URL=postgres://meldung:…@db:5432/meldung MELDE_PEPPER=… ADMIN_TOKEN=… SITE_ORIGIN=… npm start
```

Das Schema legt der Dienst beim Start an (`schema/postgres.sql` bzw. `schema/sqlite.sql`).

## Datenbanken

- **Test:** SQLite über `speicher/sqlite.mjs`. Ohne Installation, nur für Tests und lokale Vorführung.
- **Betrieb:** PostgreSQL über `speicher/postgres.mjs`. Dieser Adapter ist noch nicht getestet.
- **Später:** MariaDB als dritter Adapter mit denselben Methoden. Das Schema ist bereits so angelegt, dass nur die Typen angepasst werden.

## Netzwerk

- PostgreSQL nur im internen Netz, ohne Veröffentlichung eines Ports.
- Der Meldedienst läuft im selben internen Netz. Nach außen werden nur `POST /api/meldungen` und `GET /api/orte` freigegeben.
- `/admin/…` niemals öffentlich erreichbar machen. Zugriff nur über das interne Netz oder ein VPN.
- Die Karte braucht in `app/server.mjs` die Umgebungsvariable `MELDE_URL` (Adresse des Meldedienstes). Ohne sie bleibt die Meldefunktion aus.

## Admin-Schnittstelle

```
curl -H "Authorization: Bearer $ADMIN_TOKEN" http://127.0.0.1:8100/admin/offen
curl -X POST -H "Authorization: Bearer $ADMIN_TOKEN" -H "Content-Type: application/json" \
  -d '{"aktion":"freigeben","stufe":"yes"}' http://127.0.0.1:8100/admin/orte/osm:node:123456
curl -X POST -H "Authorization: Bearer $ADMIN_TOKEN" -H "Content-Type: application/json" \
  -d '{"aktion":"ablehnen"}' http://127.0.0.1:8100/admin/orte/osm:node:123456
```

Eine Oberfläche für Admins gibt es noch nicht.

## Tests

```
npm test
```

Alle Tests laufen ohne Datenbankserver. Der Datenbanktest nutzt eine temporäre SQLite-Datei.

**Stand:** Der PostgreSQL-Adapter ist noch nicht getestet, weil in der Entwicklungsumgebung keine PostgreSQL-Instanz gestartet werden konnte.
