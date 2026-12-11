# syntax=docker/dockerfile:1

# ---------------------------------------------------------------------------
# myJournal : image unique, l'API Fastify sert aussi le build du front.
# ---------------------------------------------------------------------------

ARG NODE_VERSION=24

# --- Dépendances complètes (build) -----------------------------------------
# Le build produit du JavaScript indépendant de l'architecture : on le fait
# sur la plateforme native du runner, même pour une image arm64.
FROM --platform=$BUILDPLATFORM node:${NODE_VERSION}-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
RUN --mount=type=cache,target=/root/.npm \
    npm ci --ignore-scripts --no-audit --no-fund

# --- Build de l'API et du front ---------------------------------------------
FROM deps AS build
COPY tsconfig.base.json ./
COPY apps/api apps/api
COPY apps/web apps/web
RUN npm run build

# --- Dépendances de production de l'API uniquement -------------------------
FROM node:${NODE_VERSION}-alpine AS prod-deps
WORKDIR /app
COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
RUN --mount=type=cache,target=/root/.npm \
    npm ci --omit=dev --ignore-scripts --no-audit --no-fund --workspace @myjournal/api

# --- Image finale -----------------------------------------------------------
FROM node:${NODE_VERSION}-alpine AS runtime

ARG APP_VERSION=0.0.0-dev
LABEL org.opencontainers.image.title="myJournal" \
      org.opencontainers.image.description="Mon petit journal intime et motivation" \
      org.opencontainers.image.source="https://github.com/lucie-valette/myJournal" \
      org.opencontainers.image.licenses="MIT"

ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=3000 \
    DATA_DIR=/data \
    WEB_DIR=/app/public \
    APP_VERSION=${APP_VERSION}

WORKDIR /app

# npm, npx et yarn sont inutiles à l'exécution : on réduit la surface d'attaque.
RUN rm -rf /usr/local/lib/node_modules/npm /usr/local/lib/node_modules/corepack \
      /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack /opt/yarn-* \
      /usr/local/bin/yarn /usr/local/bin/yarnpkg \
    && mkdir -p /data \
    && chown 1000:1000 /data

COPY --from=prod-deps /app/node_modules ./node_modules
COPY apps/api/package.json ./apps/api/package.json
COPY --from=build /app/apps/api/dist ./apps/api/dist
COPY --from=build /app/apps/web/dist ./public

# Utilisateur « node » de l'image officielle, désigné par son UID pour les orchestrateurs
USER 1000:1000
VOLUME ["/data"]
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:' + process.env.PORT + '/api/health').then((r) => process.exit(r.ok ? 0 : 1), () => process.exit(1))"]

CMD ["node", "--disable-warning=ExperimentalWarning", "apps/api/dist/index.js"]
