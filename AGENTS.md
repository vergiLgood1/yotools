<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# YoTools Monorepo Guide

## Layout

- `apps/web` — Next.js 16 app. Features live under `src/features/<domain>`; cross-feature UI, hooks, data, and utilities live under `src/shared`. Route files under `src/app` only compose feature, shared, or server modules. API Route Handlers live under `src/app/api` and `src/app/health`; their server logic lives under `src/server/api`.
- `packages/contracts` — Shared media and analytics TypeScript contracts.
- `packages/shared` — Catalog and formatting/date helpers.
- `packages/config` — Shared TypeScript config presets (`tsconfig.base.json`, `client`, `next`, `bun`).
- `packages/pdf` — Client-side PDF toolkit.
- `packages/media` — Client-side image optimizer.
- `packages/extractors` — Server-only media extractors and security helpers, consumed only by `apps/web/src/server/api`.

## Package Boundaries

- PDF processing in `packages/pdf` stays 100% client-side. Never upload PDF files or introduce a server PDF route.
- `@yotools/extractors` and `@upstash/redis` are server-only. They may only be imported from `apps/web/src/server/**`; client components, hooks, and shared browser code must never import them.
- `apps/web/src/server/**` and server Route Handlers must never import `@yotools/pdf`.
- `packages/shared` must not import React, `lucide-react`, Node built-ins (`node:*`), or use `Bun.*` APIs.
- Feature folders in `apps/web/src/features` may use shared aliases (`@/shared/...`) and workspace packages. Keep UI shared across features in `@/shared/components`, not in another feature.
- Use relative imports within a feature and shared aliases across features.

## Commands

Run from the repository root:

```bash
bun install
bun run dev:web
bun run lint
bun run typecheck
bun test
bun run build:web
```

Tests are colocated in each package's `__tests__` directory and feature tests live in `apps/web/src/features/<domain>/__tests__`. Server API tests live in `apps/web/src/server/api/__tests__`. Boundary tests in `apps/web/src/shared/__tests__/boundaries.test.ts` enforce the package dependency rules.
