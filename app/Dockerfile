FROM ghcr.io/home-assistant/base:3.24
RUN apk upgrade --no-cache && apk add --no-cache nodejs && rm -f /usr/bin/tempio
WORKDIR /opt/app
COPY server.mjs ./server.mjs
COPY public ./public
ENV HA_INGRESS=1 HOST=0.0.0.0 PORT=8099
LABEL io.hass.version="0.1.0" io.hass.type="app" io.hass.arch="amd64"
CMD ["/command/with-contenv", "/usr/bin/s6-setuidgid", "nobody", "node", "server.mjs"]
