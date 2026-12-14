# syntax=docker/dockerfile:1.7
#
# Production image for the web app (TanStack Start, served by srvx).
# Build from the REPO ROOT so the workspace and lockfile are in context:
#   docker build -f apps/web/Dockerfile --build-arg VITE_API_URL=https://api.example.com -t budget-web .
# or just `docker compose up --build` (see compose.yaml).

ARG NODE_VERSION=22
ARG PNPM_VERSION=11.10.0

FROM node:${NODE_VERSION}-alpine AS base
ARG PNPM_VERSION
ENV PNPM_HOME=/pnpm PATH=/pnpm:$PATH CI=true
RUN npm install -g pnpm@${PNPM_VERSION}
WORKDIR /repo

# Download every package in the lockfile. This layer only changes when the
# lockfile or workspace settings do, so source edits reuse it.
FROM base AS fetch
COPY pnpm-lock.yaml pnpm-workspace.yaml ./
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store pnpm fetch

FROM fetch AS build
COPY . .
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store \
    pnpm install --offline --frozen-lockfile
# VITE_* values are compiled into the browser bundle, so they are build
# arguments, not runtime env. VITE_API_URL must be reachable from the
# user's browser (not a Docker-internal hostname).
ARG VITE_API_URL=http://localhost:5222
ENV VITE_API_URL=${VITE_API_URL}
RUN pnpm turbo run build --filter=web
# A self-contained copy of the web app with production dependencies only:
# the server bundle imports react, @tanstack/* etc. from node_modules.
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store \
    pnpm --filter web deploy --prod --legacy /prod/web

FROM node:${NODE_VERSION}-alpine AS runtime
ENV NODE_ENV=production PORT=3000
WORKDIR /app
COPY --from=build --chown=node:node /prod/web/package.json ./package.json
COPY --from=build --chown=node:node /prod/web/node_modules ./node_modules
COPY --from=build --chown=node:node /repo/apps/web/dist ./dist
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- "http://127.0.0.1:${PORT}/" >/dev/null || exit 1
CMD ["node_modules/.bin/srvx", "serve", "--prod", "--entry", "dist/server/server.js", "--static", "../client"]
