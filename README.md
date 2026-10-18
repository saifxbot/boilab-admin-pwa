# Boilab Admin PWA

Staff admin console for the Boilab ebook platform — an installable PWA that
consumes the platform-independent **Boilab API** (NestJS). This repo shares
only the generated API types with the backend; it is otherwise standalone.

## Stack

- **Next.js (App Router) + TypeScript**, client-rendered behind auth
- **Tailwind CSS v4** + shadcn/ui-style primitives (`src/components/ui`)
- **TanStack Query** (server state) · react-hook-form + zod (forms)
- **Typed SDK** generated from the backend's OpenAPI (`openapi-typescript` + `openapi-fetch`)
- **Auth**: AWS Cognito OIDC (Hosted UI, Authorization Code + PKCE) via `react-oidc-context`; RBAC from the `cognito:groups` claim

## Getting started

```bash
npm install
cp .env.example .env.local   # fill Cognito values
npm run dev                  # http://localhost:3001
```

The backend must be reachable at `NEXT_PUBLIC_API_BASE_URL` (origin only — the
generated paths already include `/api/v1`). Run it locally on port 3000.

### Required env (`.env.local`)

| Var                                    | Meaning                                               |
| -------------------------------------- | ----------------------------------------------------- |
| `NEXT_PUBLIC_API_BASE_URL`             | Backend origin, e.g. `http://localhost:3000`          |
| `NEXT_PUBLIC_COGNITO_AUTHORITY`        | `https://cognito-idp.<region>.amazonaws.com/<poolId>` |
| `NEXT_PUBLIC_COGNITO_CLIENT_ID`        | Cognito app client id                                 |
| `NEXT_PUBLIC_COGNITO_HOSTED_UI`        | Hosted UI domain                                      |
| `NEXT_PUBLIC_REDIRECT_URI`             | `http://localhost:3001/auth/callback`                 |
| `NEXT_PUBLIC_POST_LOGOUT_REDIRECT_URI` | `http://localhost:3001`                               |

> Register the redirect + logout URIs in the Cognito app client. Add Google /
> Facebook as identity providers for social login.

## Scripts

| Script                       | Does                                                              |
| ---------------------------- | ----------------------------------------------------------------- |
| `npm run dev`                | Dev server on :3001                                               |
| `npm run build` / `start`    | Production build / serve                                          |
| `npm run lint` / `typecheck` | ESLint / `tsc --noEmit`                                           |
| `npm run gen:api`            | Regenerate `src/lib/api/schema.ts` from `openapi/boilab-api.json` |
| `npm run format`             | Prettier                                                          |

When the backend contract changes, refresh `openapi/boilab-api.json` (from the
backend's `/docs-json`) and run `npm run gen:api`.

## Structure

```
src/
  app/            # routes: / (landing), /dashboard, /languages, /books,
                  #         /books/[bookId], /taxonomy, /people, /auth/callback
  components/     # ui/ (shadcn-style), app-shell, auth/Protected, providers
  features/       # feature modules: dashboard, languages, books, taxonomy, people
  lib/
    api/          # generated schema + openapi-fetch client (Bearer, idempotency, envelope unwrap)
    auth/         # OIDC config, provider, RBAC helpers
    query/        # TanStack Query provider
  config/         # typed env
openapi/          # backend OpenAPI snapshot (source for the typed SDK)
```

## Progress (updated 2026-10-18)

Milestone **M1** is complete and **M2 (catalog management)** is underway. Every
feature consumes the typed SDK, is guarded by RBAC (REVIEWER+ to read,
EDITOR+ to write), and lands via a reviewed PR with CI (lint, typecheck,
prettier, Vitest, and a production build) green before merge.

| Item | Scope | Status |
| ---- | ----- | ------ |
| M1 | Auth shell (Cognito OIDC + PKCE), RBAC guard, dashboard (`GET /admin/dashboard`), typed SDK, CI | ✅ |
| M2.1 | **Languages** — list, create, edit, archive/restore | ✅ |
| M2.2 | **Books** — searchable/filterable list (status, sort, pagination) + read-only detail view | ✅ |
| M2.3 | **Taxonomy** (genres/themes/moods) and **People** (authors/translators) — CRUD + archive/restore, tabbed views | ✅ |
| M2.4 | **Book create/edit** — metadata form (languages, people, taxonomy associations) | 🔜 next |

Patterns established so far: generic kind-parameterized hooks for the shared
taxonomy and people endpoints, optimistic-safe mutations with `If-Match`
revisions, dedicated idempotent archive/restore POSTs, and `Suspense`-wrapped
dynamic routes for Next's Cache Components build.

## Roadmap (M1 → M6)

1. **M1** — auth shell + RBAC guard + **dashboard**, typed SDK, CI. ✅
2. **M2** — catalog management: languages ✅, books (list/detail) ✅, taxonomy ✅, people ✅, book create/edit 🔜.
3. **M3** — publishing pipeline: EPUB upload → version → validate → publish/unpublish/archive, preview-settings.
4. **M4** — home-section merchandising.
5. **M5** — feedback moderation, users, audit logs.
6. **M6** — PWA polish (service worker, icons, offline shell), hosting (S3 + CloudFront).
