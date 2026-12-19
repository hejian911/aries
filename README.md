# Aries

Aries is a marketplace-focused web platform organized as an Nx monorepo. The workspace combines a customer-facing Next.js storefront, a seller portal (Merchant Studio), a NestJS HTTP API gateway backed by TCP microservices (`auth-service`, `product-service`, `utility-service`), and shared packages for contracts, UI components, Prisma/MongoDB, Redis, and error handling.

## Workspace

### Applications & Services

| Project                  | Purpose                                                                                                                                                        | Local address / ports                                                         |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `@aries/frontend`        | Customer-facing Next.js 16 application (`/login`, `/signup`, `/forgotPassword`)                                                                                | `http://localhost:3000`                                                       |
| `@aries/seller-ui`       | Seller portal & Merchant Studio built with Next.js 16 (`/login`, `/signup`, `/forgotPassword`, `/dashboard`, `/dashboard/products/new`)                        | `http://localhost:4200`                                                       |
| `@aries/gateway-service` | NestJS HTTP API gateway (`@nestjs/platform-node`); routes HTTP requests to TCP microservices, enforces JWT auth & dynamic throttling, and manages auth cookies | `http://localhost:8080/api`; Swagger UI at `/api/api-docs` (inspector `9230`) |
| `@aries/auth-service`    | NestJS TCP microservice for user/seller auth, OTP verification, shops, and Stripe Connect onboarding                                                           | `127.0.0.1:6001` (inspector `9229`)                                           |
| `@aries/product-service` | NestJS TCP microservice for product catalog routes                                                                                                             | `127.0.0.1:6002` (inspector `9231`)                                           |
| `@aries/utility-service` | NestJS TCP microservice for shared utility routes                                                                                                              | `127.0.0.1:6003` (inspector `9232`)                                           |

### Shared Packages

| Package                | Purpose                                                                                                                                               | Path                       |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------- |
| `@aries/contracts`     | Shared `Role` enum and centralized HTTP/TCP route constants (`AUTH_*`, `PRODUCT_*`, `UTILITY_*`)                                                      | `packages/contracts`       |
| `@aries/ui`            | Shared React 19 UI component library (Base UI, Tailwind CSS 4, CVA, Lucide, Sonner)                                                                   | `packages/ui`              |
| `@aries/database`      | Shared Prisma 6 client and MongoDB schema (`User`, `Seller`, `Shop`, `ShopReview`, `site_config`, embedded `Image` type)                              | `packages/database/prisma` |
| `@aries/redis`         | Shared `ioredis` client used for OTP codes, cooldowns, and lockout tracking                                                                           | `packages/database/redis`  |
| `@aries/error-handler` | Shared `AppError` classes (`ValidationError`, `AuthError`, `ForbiddenError`, `NotFoundError`, `DatabaseError`, `RateLimitError`) and `TcpErrorFilter` | `packages/error-handler`   |

### End-to-End Test Projects

- **Playwright (Chromium, Firefox, WebKit):** `@aries/frontend-e2e`, `@aries/seller-ui-e2e`
- **Jest HTTP E2E:** `@aries/gateway-service-e2e`
- **Jest TCP E2E:** `@aries/auth-service-e2e`, `@aries/product-service-e2e`, `@aries/utility-service-e2e`

## Architecture & Gateway Routes

All web traffic enters through `@aries/gateway-service` (`/api`), which forwards requests over TCP to the appropriate microservice and maps structured `TcpErrorFilter` errors back into HTTP responses:

| Gateway Prefix                      | Target Microservice               | Highlights                                                                                                                                                                                                                                                                                                                                       |
| ----------------------------------- | --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `/api/*` (auth, user, seller, shop) | `@aries/auth-service` (`6001`)    | `/api/health`, `/api/data`, `/api/register`, `/api/create-user`, `/api/create-seller`, `/api/create-shop`, `/api/create-stripe-connect-account-link`, `/api/login`, `/api/login-seller`, `/api/verify-login-otp`, `/api/forgot-password`, `/api/reset-password`, `/api/refresh-token`, `/api/current-user`, `/api/current-seller`, `/api/logout` |
| `/api/products/*`                   | `@aries/product-service` (`6002`) | Public: `GET /api/products/health`, `GET /api/products`, `GET /api/products/:id`; Protected: `POST /api/products`, `PATCH /api/products/:id`, `DELETE /api/products/:id`                                                                                                                                                                         |
| `/api/utility/*`                    | `@aries/utility-service` (`6003`) | `GET /api/utility/health`, `ALL /api/utility/data`                                                                                                                                                                                                                                                                                               |

## Technology Stack

- **Monorepo & Tooling:** Nx 24, pnpm workspaces (`pnpm@12.21.0`), Node.js 24 (CI), TypeScript 6, Webpack 5, SWC, ESLint 9, Prettier 3
- **Web Frontends:** Next.js 16 (App Router), React 19, Tailwind CSS 4, Base UI (`@base-ui/react`), shadcn, Lucide icons, Motion, Sonner toasts
- **Client State, Forms & Data:** TanStack Query v5, TanStack Form + Zod 4, Zustand 5, Axios (with automatic `401` token-refresh interceptor)
- **Backend & Microservices:** NestJS 12 (`@nestjs/platform-node`, `@nestjs/microservices` TCP transport), `@nestjs/swagger` + Swagger UI, `@nestjs/throttler`, `jsonwebtoken`, `bcrypt`, `nodemailer` + EJS templates, Stripe SDK (`stripe` v23) for Stripe Connect onboarding
- **Data & Caching:** Prisma 6 with MongoDB, Redis via `ioredis` 6
- **Testing:** Jest 30 + React Testing Library 16 (unit tests & backend HTTP/TCP E2E), Playwright (multi-browser E2E)

## Authentication cookies

The gateway issues six canonical auth cookies. All are `HttpOnly`, `Secure`, `SameSite=None`, `Path=/`, and valid for 7 days. Only the gateway writes them — the auth service runs over TCP and has no access to the HTTP response object. `POST /api/logout` expires all six, together with four retired aliases.

### Role-based cookies (session isolation)

| Cookie                 | Issued when                       | Purpose                                                                                           |
| ---------------------- | --------------------------------- | ------------------------------------------------------------------------------------------------- |
| `user-access-token`    | User login / refresh              | Session credential for the customer portal; the gateway `JwtAuthGuard` prefers it on user routes. |
| `seller-access-token`  | Seller login / refresh            | Session credential for the seller portal; read by `/api/current-seller` and other seller routes.  |
| `user-refresh-token`   | Alongside the user access token   | Long-lived credential read by `/api/refresh-token` to renew the user session.                     |
| `seller-refresh-token` | Alongside the seller access token | Long-lived credential for renewing the seller session.                                            |

The customer and seller portals share a domain, so cookies are shared by domain. Splitting them by role lets a single browser hold both sessions at once instead of one sign-in overwriting the other.

### Standard cookies (role-agnostic fallback)

| Cookie          | Purpose                                                                                                                           |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `access_token`  | Same value as the current role-based access cookie. Read by role-agnostic middleware, the guard fallback, and standard tooling.   |
| `refresh_token` | Same value as the current role-based refresh cookie. The standard name read by `/api/refresh-token`, matching OAuth2 conventions. |

Both pairs carry identical values and attributes; a caller that does not care about the role can authenticate with either name.

### Role resolution and identity changes

Before writing cookies, the gateway resolves the role from the auth-service response (`role` / `seller`) and from the JWT claims carried by the tokens. Claims take precedence over route-level defaults, so `/api/login-seller` receiving a user token cannot write seller cookies by mistake. When an identity changes (for example, a user elevated to seller), the response re-issues **both** role-specific pairs with the current token — including the other role's access and refresh cookies — even if the request presented no cookie under that name. This prevents a leftover cookie from the previous role being sent by the browser and used to mint an access token for a stale identity.

### Retired aliases

`refresh-token`, `access-token`, `seller_refresh_token`, and `user_refresh_token` are no longer issued. Any response that issues tokens actively expires them with the same attributes used when they were set, and `logout` clears them as well. A legacy client presenting one of these aliases still has its value read and migrated onto a canonical cookie in the same response, so sessions survive the upgrade. The auth service only reads canonical names, so the gateway mirrors a legacy value into `refresh_token` for that in-flight refresh request.

> **Local development note:** these cookies are `Secure; SameSite=None`, so browsers — and cookie jars such as curl or Python `requests` — will not store them over plain HTTP. Inspect `Set-Cookie` headers directly when testing locally, or run the gateway behind HTTPS.

## Prerequisites

Install Node.js 24, enable Corepack, and have MongoDB and Redis available. The local Redis default is `127.0.0.1:6379`. By default, the HTTP gateway connects to `auth-service` at `127.0.0.1:6001`, `product-service` at `127.0.0.1:6002`, and `utility-service` at `127.0.0.1:6003`.

```sh
corepack enable
pnpm install --frozen-lockfile
```

Configure the following environment values before starting the services. A root `.env` file is ignored by Git; do not commit credentials or secrets.

| Variable                                                           | Used for                                                                                                                           |
| ------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| `DATABASE_URL`                                                     | MongoDB connection string for Prisma                                                                                               |
| `REDIS_DATABASE_URI` or `REDIS_URL`                                | Redis connection URL; alternatively configure `REDIS_HOST`, `REDIS_PORT`, `REDIS_USERNAME`, `REDIS_PASSWORD`, and `REDIS_DATABASE` |
| `ACCESS_TOKEN_SECRET`, `REFRESH_TOKEN_SECRET`                      | JWT signing secrets; set strong values rather than relying on the development defaults                                             |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SERVICE`, `SMTP_USER`, `SMTP_PASS` | Email delivery for registration, login OTP, and password reset messages                                                            |
| `STRIPE_SECRET_KEY`, `STRIPE_REFRESH_URL`, `STRIPE_RETURN_URL`     | Stripe Connect onboarding link creation for sellers                                                                                |
| `NEXT_PUBLIC_SERVER_URI`                                           | API base URL used by both Next.js apps; defaults to `http://localhost:8080`                                                        |
| `AUTH_SERVICE_HOST` / `AUTH_SERVICE_PORT`                          | Optional TCP address override for `@aries/auth-service` (default `127.0.0.1:6001`)                                                 |
| `PRODUCT_SERVICE_HOST` / `PRODUCT_SERVICE_PORT`                    | Optional TCP address override for `@aries/product-service` (default `127.0.0.1:6002`)                                              |
| `UTILITY_SERVICE_HOST` / `UTILITY_SERVICE_PORT`                    | Optional TCP address override for `@aries/utility-service` (default `127.0.0.1:6003`)                                              |

Generate the Prisma client and synchronize the schema with MongoDB:

```sh
pnpm db:generate
pnpm db:push
```

## Run locally

Start both frontends, the API gateway, and all TCP microservices together:

```sh
pnpm dev
```

This starts `frontend` (`3000`), `seller-ui` (`4200`), `gateway-service` (`8080`), `auth-service` (`6001`), `product-service` (`6002`), and `utility-service` (`6003`). MongoDB and Redis must already be reachable; email and payout flows also require SMTP and Stripe settings.

To start projects individually:

```sh
pnpm exec nx dev @aries/frontend
pnpm exec nx dev @aries/seller-ui
pnpm exec nx serve @aries/gateway-service
pnpm exec nx serve @aries/auth-service
pnpm exec nx serve @aries/product-service
pnpm exec nx serve @aries/utility-service
```

## Nx tasks

Run the same target set used by CI:

```sh
pnpm exec nx run-many -t lint test build typecheck
```

Run all end-to-end test suites (Playwright + Jest HTTP/TCP):

```sh
pnpm exec nx run-many -t e2e
```

Run a task for a single project, inspect its targets, or open the workspace graph:

```sh
pnpm exec nx build @aries/frontend
pnpm exec nx e2e @aries/product-service-e2e
pnpm exec nx show project @aries/gateway-service
pnpm exec nx graph
```

Useful database, cache, and port cleanup scripts:

```sh
pnpm db:studio
pnpm build:clean
pnpm kill-ports
```

Nx discovers projects and targets from the workspace configuration and project `package.json` files. Use `pnpm exec nx show projects` to list all projects. CI runs on pushes to `master` and pull requests; it installs dependencies with the frozen lockfile and runs `lint`, `test`, `build`, and `typecheck` targets.
