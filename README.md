# YoTools

YoTools is a Bun workspaces monorepo containing the YoTools web application and its API service.

- `apps/web` — Next.js 16 web app. Client-side PDF, image, QR, text/JSON, and color tools run fully in the browser; PDF files are never uploaded.
- `apps/api` — Native Bun API service for media extraction, downloads, thumbnails, and optional global Upstash analytics.
- `packages/contracts` — Shared TypeScript contracts for media and analytics types.
- `packages/shared` — Shared catalog, formatting, and date utilities with no React, lucide, Node, or Bun dependencies.
- `packages/config` — Shared TypeScript config presets.
- `packages/pdf` — Client-side PDF toolkit library, consumed only by the web app.
- `packages/media` — Client-side image optimizer library.
- `packages/extractors` — Server-only media extractors and URL/fetch security helpers, consumed only by the API.

## Prerequisites

- [Bun](https://bun.sh) 1.4.5
- `ffmpeg` available on `PATH` for optional server-side MP3 transcoding (the API still works without it)

## Setup

Install all workspace dependencies from the repository root:

```bash
bun install
```

## Local Development

Start the API and web app in separate terminals. The web app proxies `/api/*` to `API_URL` (default `http://localhost:3001`).

Terminal 1 — API:

```bash
bun run dev:api
```

Terminal 2 — Web:

```bash
bun run dev:web
```

Open `http://localhost:3000`. The API health check is available at `http://localhost:3001/health`.

## Commands

Run commands from the repository root:

```bash
bun run lint          # ESLint across the monorepo
bun run typecheck     # TypeScript checks for all workspaces
bun test              # Unit tests across workspaces
bun run build:web     # Production build for apps/web
bun run build:api     # Bundle apps/api to apps/api/dist
```

To build the web app against a specific API URL:

```bash
API_URL=https://api.example.com bun run build:web
```

## Environment Variables

Copy `.env.example` into the appropriate local environment files as needed.

| Variable | Used by | Description |
| --- | --- | --- |
| `API_URL` | Web | Server-side base URL for `/api/*` rewrites. Defaults to `http://localhost:3001`. Trailing slashes are stripped. |
| `WEB_ORIGIN` | API | Exact web origin allowed by CORS. Defaults to `http://localhost:3000`. |
| `PORT` | API | API listen port. Defaults to `3001`. |
| `HOSTNAME` | API | API listen hostname. Defaults to `0.0.0.0`. |
| `UPSTASH_REDIS_REST_URL` | API | Upstash Redis REST URL for global analytics. Analytics stays local mode when unset. |
| `UPSTASH_REDIS_REST_TOKEN` | API | Upstash Redis REST token. |
| `NEXT_PUBLIC_SITE_URL` | Web | Public canonical site URL for metadata, sitemap, and OpenGraph. |

`UPSTASH_REDIS_REST_URL` also accepts `KV_REST_API_URL`, and `UPSTASH_REDIS_REST_TOKEN` also accepts `KV_REST_API_TOKEN`.

## API Routes

The web app rewrites these paths to `apps/api`:

- `GET /health`
- `GET /api/analytics`, `POST /api/analytics`
- `POST /api/extract`
- `GET /api/download`
- `GET /api/thumbnail`

## Vercel Deployment

The Next.js application lives in `apps/web`, not the repository root. In the Vercel dashboard:

1. Set the project **Root Directory** to `apps/web`.
2. Set the `API_URL` and `WEB_ORIGIN` environment variables for the deployment.
3. Keep `.vercel` local and uncommitted.

## Docker

Both services are published as separate container images:

- Web: `ghcr.io/<owner>/<repo>` from `apps/web/Dockerfile`
- API: `ghcr.io/<owner>/<repo>-api` from `apps/api/Dockerfile`

Build and run from the repository root:

```bash
docker build -f apps/web/Dockerfile -t yotools-web:local --build-arg API_URL=http://localhost:3001 .
docker run --rm -p 3000:3000 yotools-web:local

docker build -f apps/api/Dockerfile -t yotools-api:local .
docker run --rm -p 3001:3001 -e WEB_ORIGIN=http://localhost:3000 yotools-api:local
```

The web image bakes `API_URL` in at build time because Next.js rewrites are compiled into the standalone server. Set the GitHub Actions repository variable `API_URL` to the public API base URL so the CD workflow passes it to the web image build. The API image includes `ffmpeg` for MP3 transcode downloads.
