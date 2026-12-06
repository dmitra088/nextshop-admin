# nextshop-admin

[![CI](https://github.com/dmitra088/nextshop-admin/actions/workflows/ci.yml/badge.svg)](https://github.com/dmitra088/nextshop-admin/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

> Part of **[NextShop](https://github.com/dmitra088/nextshop-infra)**: Next.js 16 multi-zone microfrontends with Express 5 + PostgreSQL
> services. [Live demo](https://140-245-254-0.sslip.io) · [Architecture](https://github.com/dmitra088/nextshop-infra/blob/main/docs/architecture.md) ·
> [All eleven repos](https://github.com/dmitra088/nextshop-infra#repos)

The NextShop **admin zone**: the back office for the people who run the shop. It's one of four Next.js 16
[multi-zones](https://nextjs.org/docs/app/guides/multi-zones) behind a single origin. The gateway (Caddy) sends `/admin`
and `/admin-static` here, and every other path goes to the storefront, checkout or account zone, or to a service.

Phase 1 is **read-only**. The catalog and orders are web-kit's mock data, and customers are real accounts from
auth-service. Create, update and delete screens arrive in Phase 2 with the catalog and order services.

## Install

`@dmitra088/nextshop-web-kit` comes from GitHub Packages, which needs a token even for your own private packages.
`.npmrc` reads it from `NODE_AUTH_TOKEN`, and the GitHub CLI's token works (it has `read:packages`):

```powershell
# PowerShell (the variable lasts for this terminal only)
$env:NODE_AUTH_TOKEN = gh auth token
npm ci
```

```sh
# Git Bash, macOS, Linux
NODE_AUTH_TOKEN=$(gh auth token) npm ci
```

Without it npm stops with `E401 Unauthorized … nextshop-web-kit`. If a failed install leaves a half-written
`node_modules` that Windows won't let npm remove (`EPERM`), close editors using the folder, delete `node_modules` and
run the install again.

On its own this repo runs only the admin zone, at http://localhost:3103. To run the whole site, clone
[nextshop-infra](https://github.com/dmitra088/nextshop-infra), the workspace root: `npm run clone` there fetches every
repo into place, then `npm install` (with the same token) and `npm run dev` serve it at http://localhost:3000.

## Routes

| Path | What it is | Access |
|---|---|---|
| `/admin/login` | Email-and-password sign-in. A signed-in account without the admin role sees "This account doesn't have admin access." and a Sign out button, never a redirect. | Public |
| `/admin` | Overview: tiles for products (72), departments (12), demo orders and real customers, plus the five newest accounts | Admin |
| `/admin/products` | The mock catalog as a table, with an in-browser text filter and a department select | Admin |
| `/admin/orders` | The two seed orders, labelled as demo data | Admin |
| `/admin/customers` | Every account, newest first, from Better Auth's admin `listUsers` | Admin |
| `/admin/*` (anything else) | A 404 inside the admin shell, shown after the admin check | Admin |
| `/admin-static/healthz` | Health: `{"ok":true,"service":"admin","sha":"<GIT_SHA>"}`, `cache-control: no-store` | Public |

`/admin-static/_next/*` holds this zone's assets (`assetPrefix`).

### How access works

- **`proxy.ts`** (web-kit's `createZoneProxy("admin")`):
  - The health path passes.
  - Paths another app owns get a plain 404 `Not served by the admin zone.`
  - `/admin/**` without a Better Auth session cookie gets a 307 to `/admin/login?next=<path>`. `/admin/login` is
    never redirected.
  - It only checks that the cookie exists.
- **Every dashboard page calls `requireAdmin("<its path>")`**, which asks auth-service for the session and checks
  `hasAdminRole(user.role)`.
  - Signed out, or a junk cookie: back to `/admin/login?next=…`.
  - A signed-in customer: `/admin/login?…&error=forbidden`, which shows the no-access state.
  - auth-service unreachable: the page fails closed with an error inside the shell, never a sign-in redirect.
  - The `(dash)` layout only reads the same cached session for its chrome and never redirects, so `?next=` keeps the
    page's own path.
- **`/admin/login`** sends a verified admin on to `?next=`, or to `/admin` if there is none. Only a session that
  auth-service vouches for counts, so a stale cookie can't cause a loop.
  - The form signs in from the browser with `authClient.signIn.email`.
  - It then asks `authClient.getSession()` for the role: an admin gets a full page load to `?next=`, and anyone else
    gets the no-access state.
- **Sign out** follows contracts §6:
  1. A Server Action (`lib/actions.ts`) clears the `checkout` cookie.
  2. The browser calls `authClient.signOut()`.
  3. A full page load goes to `/`. On the no-access screen it goes back to `/admin/login` instead, signed out, so you
     can sign in with an admin account.
- **Customers** come from `GET /api/auth/admin/list-users?limit=100&sortBy=createdAt&sortDirection=desc`, called
  server-side with the admin's own forwarded cookie through web-kit's `authFetch`.
  - auth-service re-checks the role.
  - 401, 403, 429, 5xx and unreachable each get their own message.

Admin accounts are created only by auth-service's CLI (`npm run admin:create`; see nextshop-auth-service). There's no
sign-up here, and Google sign-in isn't offered.

## Environment

Server code reads these at runtime, never `NEXT_PUBLIC_*`, so one image runs everywhere. `instrumentation.ts`
validates them with zod at startup (`lib/env.ts`), and production refuses to start without both URLs.

| Variable | Local | Production |
|---|---|---|
| `PUBLIC_URL` | `http://localhost:3000` | `https://140-245-254-0.sslip.io` (the VM; `https://dXXXX.cloudfront.net` on AWS) |
| `AUTH_INTERNAL_URL` | `http://localhost:4000` | `http://auth-service:4000` |
| `GIT_SHA` | `dev` | Build arg → env. Reported by the health route and part of `deploymentId`. |

Copy `.env.example` to `.env.local`. Without it, the local defaults above apply.

## Local development

This repo normally lives in the nextshop-infra workspace at `zones/admin`. Run commands from the workspace root:

```sh
npm run dev                          # everything, behind the gateway on http://localhost:3000
npm run dev -w zones/admin           # just this zone on http://localhost:3103
npm run lint -w zones/admin
npm run typecheck -w zones/admin
npm run test -w zones/admin          # vitest: lib/**/*.test.ts
npm run build -w zones/admin         # next build (standalone output)
```

Browse through the gateway (`http://localhost:3000/admin`): signing in needs auth-service on the same origin. On its
own port (`:3103`), the zone serves its own pages and answers every other path with a 404.

Make a local admin with `npm run admin:create -- --email admin@example.com --name "Shop Admin"` from the workspace root,
then sign in at http://localhost:3000/admin/login.

### Layout

```
app/
  admin/login/            sign-in page, form, no-access state (own minimal layout)
  admin/(dash)/           the admin shell (layout, error, 404) and the dashboard pages
  admin-static/healthz/   health route
components/               shell pieces: nav, sign-out button, tables, notices
lib/                      env, session, customers (list-users), products rows and filter, login helpers
proxy.ts                  web-kit zone proxy with this zone's literal matcher
```

Links go through web-kit's `ZoneLink`/`ZoneNavLink`: `next/link` within this zone, and a plain `<a>` (a full page load)
into other zones. ESLint bans importing `next/link` directly. Static files would go under `public/admin-static/`,
because root `public/` paths belong to the storefront.

## Deploy

- **CI** (`.github/workflows/ci.yml`, pull requests): `npm ci` with the GitHub Packages token, then lint, typecheck,
  test and build.
- **Deploy** (`.github/workflows/deploy.yml`, pushes to `main`, gated by the repo variable `DEPLOY_ENABLED=true`):
  calls `dmitra088/nextshop-infra/.github/workflows/deploy-app.yml` with `app: admin` and
  `health-path: /admin-static/healthz`. That workflow:
  1. Builds the image from the `Dockerfile`, with the npm token as a BuildKit secret, for the deploy target's platform:
     linux/amd64 for the Oracle VM that runs the live demo today, arm64 for AWS.
  2. Ships it: streamed over SSH to the VM, or pushed to ECR on AWS.
  3. Rolls it out on the host (over SSH on the VM, with SSM on AWS).
  4. Checks that `/admin-static/healthz` on the public URL reports the new commit's sha.
- **Image**: multi-stage `node:24-alpine`, runs `next build` with `ARG GIT_SHA`, and copies the standalone output to a
  non-root runtime (uid 1001). It sets `HOSTNAME=0.0.0.0` and `PORT=3000`, has a Node `fetch` healthcheck, and runs
  `CMD ["node","server.js"]`.
- **Dependabot**: monthly grouped updates for npm and GitHub Actions.

## License

[MIT](LICENSE) © 2026 Debjoy Mitra
