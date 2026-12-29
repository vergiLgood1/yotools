# YoTools

YoTools is a Bun workspaces monorepo containing the YoTools Next.js application.

- `apps/web` — Next.js 16 app. Client-side PDF, image, QR, text/JSON, and color tools run fully in the browser; PDF files are never uploaded. Same-origin API Route Handlers handle media extraction, downloads, thumbnails, and optional global Upstash analytics.
- `packages/contracts` — Shared TypeScript contracts for media and analytics types.
- `packages/shared` — Shared catalog, formatting, and date utilities with no React, lucide, Node, or Bun dependencies.
- `packages/config` — Shared TypeScript config presets.
- `packages/pdf` — Client-side PDF toolkit library, consumed only by the web app.
- `packages/media` — Client-side image optimizer library.
- `packages/extractors` — Server-only media extractors and URL/fetch security helpers, consumed only by server-side Route Handler modules.

## Prerequisites

- [Bun](https://bun.sh) 1.4.5
- Optional: `ffmpeg` on `PATH` for server-side MP3 transcoding (the app still works without it)

## Setup

Install all workspace dependencies from the repository root:

```bash
bun install
```

## Local Development

Start the single Next.js app:

```bash
bun run dev:web
```

Open `http://localhost:3000`. API routes are served by the same Next.js app under `/api/*`; the health check is available at `http://localhost:3000/health`.

## Commands

Run commands from the repository root:

```bash
bun run lint          # ESLint across the monorepo
bun run typecheck     # TypeScript checks for all workspaces
bun test              # Unit tests across workspaces
bun run build:web     # Production build for apps/web
```

## Environment Variables

Copy `.env.example` into the appropriate local environment file as needed.

| Variable | Description |
| --- | --- |
| `UPSTASH_REDIS_REST_URL` | Upstash Redis REST URL for global analytics. Analytics stays in local mode when unset. |
| `UPSTASH_REDIS_REST_TOKEN` | Upstash Redis REST token. |
| `NEXT_PUBLIC_SITE_URL` | Public canonical site URL for metadata, sitemap, and OpenGraph. |

`UPSTASH_REDIS_REST_URL` also accepts `KV_REST_API_URL`, and `UPSTASH_REDIS_REST_TOKEN` also accepts `KV_REST_API_TOKEN`.

## API Routes

The Next.js app serves these same-origin Route Handlers:

- `GET /health`
- `GET /api/analytics`, `POST /api/analytics`
- `POST /api/extract`
- `GET /api/download`
- `GET /api/thumbnail`

## Vercel Deployment

The Next.js application lives in `apps/web`, not the repository root. In the Vercel dashboard:

1. Set the project **Root Directory** to `apps/web`.
2. Set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` if global analytics is enabled.
3. Keep `.vercel` local and uncommitted.

## Docker

The web app is published as a single container image:

- Web: `ghcr.io/<owner>/<repo>` from `apps/web/Dockerfile`

Build and run from the repository root:

```bash
docker build -f apps/web/Dockerfile -t yotools-web:local .
docker run --rm -p 3000:3000 yotools-web:local
```

The image includes `ffmpeg` for optional MP3 transcode downloads.
