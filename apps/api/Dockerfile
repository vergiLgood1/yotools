# syntax=docker/dockerfile:1

FROM oven/bun:1.4.5-alpine AS builder
WORKDIR /app

COPY package.json bun.lock ./
COPY apps/web/package.json ./apps/web/package.json
COPY apps/api/package.json ./apps/api/package.json
COPY packages/config/package.json ./packages/config/package.json
COPY packages/contracts/package.json ./packages/contracts/package.json
COPY packages/shared/package.json ./packages/shared/package.json
COPY packages/pdf/package.json ./packages/pdf/package.json
COPY packages/media/package.json ./packages/media/package.json
COPY packages/extractors/package.json ./packages/extractors/package.json
RUN bun install --frozen-lockfile

COPY . .
RUN bun run build:api

FROM oven/bun:1.4.5-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3001
ENV HOSTNAME=0.0.0.0

RUN apk add --no-cache ffmpeg && \
    addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 yotools

COPY --from=builder --chown=yotools:nodejs /app/apps/api/dist ./dist

USER yotools

EXPOSE 3001

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://127.0.0.1:3001/health || exit 1

CMD ["bun", "dist/index.js"]
