# The output is static, so it is built once on the build machine for every target.
FROM --platform=$BUILDPLATFORM node:24.21.0-alpine AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run build && mkdir -p /empty/caddy

# Only COPY below, so no emulation is needed for other architectures.
FROM caddy:2.11.9-alpine
COPY --from=build --chown=1000:1000 /empty/ /data/
COPY Caddyfile /etc/caddy/Caddyfile
COPY --from=build /app/out /srv
USER 1000:1000
HEALTHCHECK --interval=10s --timeout=3s --start-period=5s CMD wget -q --spider http://127.0.0.1:8081/
