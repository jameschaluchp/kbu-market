FROM node:24-bookworm-slim AS base
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

FROM base AS deps
COPY package*.json ./
COPY prisma/schema.prisma ./prisma/schema.prisma
RUN --mount=type=cache,id=s/4c34a9e2-2afe-45ac-9f6b-c9b642359e96-/root/.npm,target=/root/.npm \
    --mount=type=cache,id=s/4c34a9e2-2afe-45ac-9f6b-c9b642359e96-/root/.cache/prisma,target=/root/.cache/prisma \
    npm ci --prefer-offline --no-audit --maxsockets=5 --fetch-retries=4 --fetch-retry-mintimeout=2000 --fetch-retry-maxtimeout=12000

FROM deps AS build
COPY . .
RUN npm run build

FROM base AS runtime
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000 UPLOAD_DIR=/app/uploads
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
COPY --from=deps --chown=node:node /app/node_modules ./node_modules
COPY --chown=node:node prisma ./prisma
COPY --chmod=755 docker/entrypoint.sh ./entrypoint.sh
RUN mkdir -p /app/uploads && chown node:node /app/uploads
USER node
EXPOSE 3000
ENTRYPOINT ["./entrypoint.sh"]
CMD ["node", "server.js"]
