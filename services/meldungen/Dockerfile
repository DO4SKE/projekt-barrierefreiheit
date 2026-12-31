FROM ghcr.io/home-assistant/base:3.24
RUN apk upgrade --no-cache && apk add --no-cache nodejs && rm -f /usr/bin/tempio
WORKDIR /opt/meldungen
COPY server.mjs start.mjs ./
COPY lib ./lib
COPY schema ./schema
COPY speicher ./speicher
COPY admin ./admin
LABEL io.hass.version="0.6.0" io.hass.type="app" io.hass.arch="amd64"
CMD ["node", "start.mjs"]
