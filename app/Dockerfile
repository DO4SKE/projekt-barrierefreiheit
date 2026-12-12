FROM ghcr.io/home-assistant/base:3.24 AS runtime-base
RUN apk upgrade --no-cache && apk add --no-cache nodejs && rm -f /usr/bin/tempio
FROM runtime-base AS busybox-build
COPY backport /backport
RUN sh /backport/build.sh
FROM runtime-base AS runtime
COPY --from=busybox-build /output/packages/main/x86_64/ /tmp/backport-apks/
COPY --from=busybox-build /output/keys/ /tmp/backport-keys/
COPY --from=busybox-build /output/doc/ /usr/share/doc/projekt-barrierefreiheit-busybox/
COPY backport/install.mjs /tmp/install-backport.mjs
COPY backport/regression.mjs /tmp/busybox-regression.mjs
RUN node /tmp/install-backport.mjs && /usr/bin/s6-setuidgid nobody node /tmp/busybox-regression.mjs && rm -rf /tmp/backport-apks /tmp/backport-keys /tmp/install-backport.mjs /tmp/busybox-regression.mjs
WORKDIR /opt/app
COPY server.mjs ./server.mjs
COPY public ./public
ENV HA_INGRESS=1 HOST=0.0.0.0 PORT=8099
LABEL io.hass.version="0.3.0" io.hass.type="app" io.hass.arch="amd64"
CMD ["/command/with-contenv", "/usr/bin/s6-setuidgid", "nobody", "node", "server.mjs"]
