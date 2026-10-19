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
| `npm test`                   | Vitest unit tests                                                 |
| `npm run test:e2e`           | Playwright e2e (real browser, stubbed backend + injected auth)    |
| `npm run gen:api`            | Regenerate `src/lib/api/schema.ts` from `openapi/boilab-api.json` |
| `npm run format`             | Prettier                                                          |

When the backend contract changes, refresh `openapi/boilab-api.json` (from the
backend's `/docs-json`) and run `npm run gen:api`.

## Structure

```
src/
  app/            # routes: /dashboard, /languages, /books (+ /new, /[bookId], /[bookId]/edit),
                  #         /taxonomy, /people, /home, /feedback, /users, /audit,
                  #         /offline, /auth/callback
  components/     # ui/ (shadcn-style), app-shell, auth/Protected, pwa (SW + install), providers
  features/       # dashboard, languages, books, taxonomy, people, home, feedback, users, audit, uploads
  lib/
    api/          # generated schema + openapi-fetch client (Bearer, idempotency, envelope unwrap)
    auth/         # OIDC config, provider, RBAC helpers
    query/        # TanStack Query provider
  config/         # typed env
e2e/              # Playwright suite — stub backend + injected OIDC session (fixtures/)
public/           # PWA icons + service worker (sw.js)
openapi/          # backend OpenAPI snapshot (source for the typed SDK)
DEPLOYMENT.md     # hosting options + build env + backend storage/CORS prerequisites
```

> **API envelope:** single payloads are `{ data, meta }` (dashboard, detail,
> create/update); list/collection endpoints return the DTO itself
> (`{ data: [...], page }` / `{ data: [...] }`) with no `meta`. `unwrap()` strips
> the envelope only when `meta` is present. The backend also omits empty arrays
> (e.g. `authors`) despite the schema marking them required — guard every
> `.map` with `(x ?? [])`.

## Progress (updated 2026-10-19)

**All feature milestones (M1–M6) are implemented.** Every feature consumes the
typed SDK, is guarded by RBAC (REVIEWER+ read, EDITOR+ write, ADMIN for
users/audit/publishing), and landed via a reviewed PR with CI — lint, typecheck,
prettier, SDK-drift, **Vitest**, a production **build**, and the **Playwright
e2e** suite — green before merge.

| Item     | Scope                                                                                                               | Status                        |
| -------- | ------------------------------------------------------------------------------------------------------------------- | ----------------------------- |
| M1       | Auth shell (Cognito OIDC + PKCE), RBAC guard, dashboard, typed SDK, CI                                              | ✅                            |
| M2.1–2.4 | **Catalog** — Languages, Books (list/detail/**create/edit**), Taxonomy, People                                      | ✅                            |
| M3.1–3.5 | **Publishing** — EPUB upload (SHA-256 checksum) → versions → validation (poll) → attach EPUB → publish/unpublish/archive → covers → preview-settings | ✅                            |
| M4       | **Home merchandising** — sections CRUD + ordered book lists                                                         | ✅                            |
| M5.1–5.3 | **Moderation & ops** — feedback queue, users (suspend/unsuspend), audit logs                                        | ✅                            |
| M6       | **PWA** — manifest, icons, service worker + offline shell, install button                                           | ✅                            |
| —        | **Hosting** — AWS deploy (Amplify / OpenNext) + production object-storage/CDN                                        | ⛭ infra (see `DEPLOYMENT.md`) |

Established patterns: generic kind-parameterized hooks (taxonomy/people),
`If-Match` optimistic concurrency, idempotent archive/restore/workflow POSTs, a
reusable 3-step upload helper (presign → PUT → complete) that computes a
browser-side **SHA-256** checksum via `crypto.subtle`, react-query
`refetchInterval` polling for validation jobs, and `Suspense`-wrapped dynamic
routes for Next's Cache Components build.

### Verified live

Smoke-tested against the real backend (2026-10-19): all sections render, and
create/moderation writes persist. This surfaced bugs the stubbed e2e missed —
the list-envelope shape and omitted-array guards — now fixed.

The **full content pipeline now works end-to-end** against real object storage:
a book was uploaded (3-step presigned PUT with a browser-computed **SHA-256
checksum**), validated (ClamAV + EPUBCheck), its **EPUB asset attached**,
published, and served through the preview link from S3. The books list also
gained a **status column** and a per-row **archive** action (ADMIN). The only
remaining gap is **hosting** (see `DEPLOYMENT.md`) and production
object-storage/CDN provisioning.

## Roadmap (M1 → M6)

1. **M1** — auth shell + RBAC guard + dashboard, typed SDK, CI. ✅
2. **M2** — catalog: languages, books (list/detail/create/edit), taxonomy, people. ✅
3. **M3** — publishing pipeline: upload → versions → validation → publish/unpublish/archive → covers → preview-settings. ✅
4. **M4** — home-section merchandising. ✅
5. **M5** — feedback moderation, users, audit logs. ✅
6. **M6** — PWA (manifest/icons/service worker/offline) ✅; **hosting** pending an infra decision (`DEPLOYMENT.md`).
