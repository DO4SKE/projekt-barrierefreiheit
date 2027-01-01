FROM ghcr.io/home-assistant/base:3.24
RUN apk upgrade --no-cache && apk add --no-cache nodejs && rm -f /usr/bin/tempio
# Alpine liefert den Fix fuer CVE-2025-60876 (wget) ab BusyBox 1.37.0-r35 selbst; der fruehere Backport ist nicht mehr noetig.
# Der Bau bricht ab, falls das Basis-Image eine aeltere BusyBox ohne diesen Fix enthaelt.
RUN node -e 'const r=require("fs").readFileSync("/lib/apk/db/installed","utf8").split("\n\n").find(x=>/^P:busybox$/m.test(x));const v=(r||"").match(/^V:(.*)$/m);const m=v&&v[1].match(/^(\d+)\.(\d+)\.(\d+)-r(\d+)$/);if(!m)throw Error("BusyBox-Version nicht lesbar");const k=m.slice(1).map(Number),min=[1,37,0,35];let ok=true;for(let i=0;i<4;i++){if(k[i]!==min[i]){ok=k[i]>min[i];break}}if(!ok)throw Error("BusyBox "+v[1]+" ist aelter als 1.37.0-r35 und hat den Fix fuer CVE-2025-60876 nicht")'
WORKDIR /opt/app
COPY server.mjs suche.mjs aufzuege.mjs ./
COPY public ./public
ENV HA_INGRESS=1 HOST=0.0.0.0 PORT=8099
LABEL io.hass.version="0.8.1" io.hass.type="app" io.hass.arch="amd64"
# Als Root die Optionen melde_url, overpass_url, such_url und den Bahn-Zugang aus /data/options.json lesen, dann als "nobody" starten.
CMD ["/command/with-contenv", "/bin/sh", "-c", "if [ -z \"$MELDE_URL\" ]; then MELDE_URL=$(node -e 'try{process.stdout.write(String(JSON.parse(require(`fs`).readFileSync(`/data/options.json`,`utf8`)).melde_url||``))}catch(e){}'); fi; if [ -z \"$OVERPASS_URL\" ]; then OVERPASS_URL=$(node -e 'try{process.stdout.write(String(JSON.parse(require(`fs`).readFileSync(`/data/options.json`,`utf8`)).overpass_url||``))}catch(e){}'); fi; if [ -z \"$SUCH_URL\" ]; then SUCH_URL=$(node -e 'try{process.stdout.write(String(JSON.parse(require(`fs`).readFileSync(`/data/options.json`,`utf8`)).such_url||``))}catch(e){}'); fi; if [ -z \"$FASTA_CLIENT_ID\" ]; then FASTA_CLIENT_ID=$(node -e 'try{process.stdout.write(String(JSON.parse(require(`fs`).readFileSync(`/data/options.json`,`utf8`)).fasta_client_id||``))}catch(e){}'); fi; if [ -z \"$FASTA_API_KEY\" ]; then FASTA_API_KEY=$(node -e 'try{process.stdout.write(String(JSON.parse(require(`fs`).readFileSync(`/data/options.json`,`utf8`)).fasta_api_key||``))}catch(e){}'); fi; export MELDE_URL OVERPASS_URL SUCH_URL FASTA_CLIENT_ID FASTA_API_KEY; exec /usr/bin/s6-setuidgid nobody node server.mjs"]
