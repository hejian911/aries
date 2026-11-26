# Aries

Aries is a marketplace-focused web platform organized as an Nx monorepo. The workspace includes a customer-facing Next.js app, a seller portal, a NestJS HTTP gateway and authentication microservice, and shared database, Redis, and error-handling packages.

## Workspace

| Project | Purpose | Local address / notes |
| --- | --- | --- |
| `@aries/frontend` | Customer-facing Next.js application | `http://localhost:3000` |
| `@aries/seller-ui` | Seller portal built with Next.js | `http://localhost:4200` |
| `@aries/gateway-service` | NestJS HTTP API gateway; routes requests to the auth service | `http://localhost:8080/api`; Swagger UI at `/api/api-docs` |
| `@aries/auth-service` | NestJS authentication microservice over TCP | `127.0.0.1:6001` |
| `@aries/database` | Shared Prisma client and MongoDB schema for users, sellers, and shops | `packages/database/prisma` |
| `@aries/redis` | Shared Redis client used by authentication flows | `packages/database/redis` |
| `@aries/error-handler` | Shared service error handling | `packages/error-handler` |

The `*-e2e` projects contain end-to-end test setup for the applications and services.

## Technology

- Nx 24 for workspace orchestration, task caching, and project graph
- pnpm workspaces (`pnpm@12.16.1`)
- Node.js 24 in CI
- Next.js 16 and React 19 for the web applications
- NestJS 12 for the gateway and authentication service
- Prisma 6 with MongoDB, and Redis via ioredis
- TypeScript 6, Jest 30, Playwright, ESLint, and Tailwind CSS 4

## Authentication cookies

The gateway issues six canonical auth cookies. All are `HttpOnly`, `Secure`, `SameSite=None`, `Path=/`, and valid for 7 days. Only the gateway writes them — the auth service runs over TCP and has no access to the HTTP response object. `POST /api/logout` expires all six, together with four retired aliases.

### Role-based cookies (session isolation)

| Cookie | Issued when | Purpose |
| --- | --- | --- |
| `user-access-token` | User login / refresh | Session credential for the customer portal; the gateway `JwtAuthGuard` prefers it on user routes. |
| `seller-access-token` | Seller login / refresh | Session credential for the seller portal; read by `/api/current-seller` and other seller routes. |
| `user-refresh-token` | Alongside the user access token | Long-lived credential read by `/api/refresh-token` to renew the user session. |
| `seller-refresh-token` | Alongside the seller access token | Long-lived credential for renewing the seller session. |

The customer and seller portals share a domain, so cookies are shared by domain. Splitting them by role lets a single browser hold both sessions at once instead of one sign-in overwriting the other.

### Standard cookies (role-agnostic fallback)

| Cookie | Purpose |
| --- | --- |
| `access_token` | Same value as the current role-based access cookie. Read by role-agnostic middleware, the guard fallback, and standard tooling. |
| `refresh_token` | Same value as the current role-based refresh cookie. The standard name read by `/api/refresh-token`, matching OAuth2 conventions. |

Both pairs carry identical values and attributes; a caller that does not care about the role can authenticate with either name.

### Role resolution and identity changes

Before writing cookies, the gateway resolves the role from the auth-service response (`role` / `seller`) and from the JWT claims carried by the tokens. Claims take precedence over route-level defaults, so `/api/login-seller` receiving a user token cannot write seller cookies by mistake. When an identity changes (for example, a user elevated to seller), the response re-issues **both** role-specific pairs with the current token — including the other role's access and refresh cookies — even if the request presented no cookie under that name. This prevents a leftover cookie from the previous role being sent by the browser and used to mint an access token for a stale identity.

### Retired aliases

`refresh-token`, `access-token`, `seller_refresh_token`, and `user_refresh_token` are no longer issued. Any response that issues tokens actively expires them with the same attributes used when they were set, and `logout` clears them as well. A legacy client presenting one of these aliases still has its value read and migrated onto a canonical cookie in the same response, so sessions survive the upgrade. The auth service only reads canonical names, so the gateway mirrors a legacy value into `refresh_token` for that in-flight refresh request.

> **Local development note:** these cookies are `Secure; SameSite=None`, so browsers — and cookie jars such as curl or Python `requests` — will not store them over plain HTTP. Inspect `Set-Cookie` headers directly when testing locally, or run the gateway behind HTTPS.

## Prerequisites

Install Node.js 24, enable Corepack, and have MongoDB and Redis available. The local Redis default is `127.0.0.1:6379`. The HTTP gateway connects to the auth service at `127.0.0.1:6001`.

```sh
corepack enable
pnpm install --frozen-lockfile
```

Configure the following environment values before starting the services. A root `.env` file is ignored by Git; do not commit credentials or secrets.

| Variable | Used for |
| --- | --- |
| `DATABASE_URL` | MongoDB connection string for Prisma |
| `REDIS_DATABASE_URI` or `REDIS_URL` | Redis connection URL; alternatively configure `REDIS_HOST`, `REDIS_PORT`, `REDIS_USERNAME`, `REDIS_PASSWORD`, and `REDIS_DATABASE` |
| `ACCESS_TOKEN_SECRET`, `REFRESH_TOKEN_SECRET` | JWT signing secrets; set strong values rather than relying on the development defaults |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SERVICE`, `SMTP_USER`, `SMTP_PASS` | Email delivery for authentication messages |
| `NEXT_PUBLIC_SERVER_URI` | API base URL used by both web apps; defaults to `http://localhost:8080` |

Generate the Prisma client and synchronize the schema with MongoDB:

```sh
pnpm db:generate
pnpm db:push
```

## Run locally

Start the frontends, gateway, and auth microservice together:

```sh
pnpm dev
```

The workspace script starts the frontend on port `3000`, seller UI on `4200`, gateway on `8080`, and auth service on TCP port `6001`. MongoDB and Redis must already be running; email-dependent flows also need working SMTP settings.

To start projects individually:

```sh
pnpm exec nx dev @aries/frontend
pnpm exec nx dev @aries/seller-ui
pnpm exec nx serve @aries/gateway-service
pnpm exec nx serve @aries/auth-service
```

## Nx tasks

Run the same target set used by CI:

```sh
pnpm exec nx run-many -t lint test build typecheck
```

Run a task for one project, inspect its targets, or open the workspace graph:

```sh
pnpm exec nx build @aries/frontend
pnpm exec nx show project @aries/gateway-service
pnpm exec nx graph
```

Useful database and port cleanup scripts:

```sh
pnpm db:studio
pnpm kill-ports
```

Nx discovers projects and targets from the workspace configuration and project package files. Use `pnpm exec nx show projects` to list projects. CI runs on pushes to `master` and pull requests; it installs dependencies with the frozen lockfile and runs lint, test, build, and typecheck targets.
