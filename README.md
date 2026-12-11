# Trimly — URL Shortener & Link Analytics

**Create shorter links, manage custom aliases, and understand link activity in one dashboard.**

[Live website](https://trimly.s-ibrahim-devx.workers.dev/) · [Frontend repository](https://github.com/ibrahimBytes/trimly-frontend) · [Backend repository](https://github.com/ibrahimBytes/trimly-backend)

> **Release status:** This README documents the `review/trimly-technical-seo` candidate. The presence of code on this branch does **not** mean the SEO release is deployed to production. See [SEO release gates](docs/seo-release.md) and [branding/deployment gates](docs/trimly-brand-release.md).

## Overview

Trimly is a web-based URL shortener with a React dashboard for managing links and viewing click analytics. The frontend runs on Cloudflare Workers with static Vite assets and an edge Worker that routes application requests to the backend.

### Features

- **URL shortening** with generated codes and available custom aliases.
- **Link management** through an authenticated workspace, with per-link details.
- **Click analytics** including total counts and activity over time.
- **Account access** with email sign-in and Google authentication backed by server-side authentication flows.
- **Security and settings** pages for account and workspace preferences.
- **Responsive UI** with official Trimly branding, light/dark themes, favicon and PWA icon assets.
- **Search-ready public homepage (review candidate)** with crawlable HTML, canonical metadata, Open Graph data, JSON-LD, `robots.txt`, and `sitemap.xml`.

Features that depend on the backend require a configured, reachable Trimly API. Authentication and authorization are enforced by the backend, not by client-side route guards alone.

## Tech Stack

| Layer | Technology |
| --- | --- |
| UI | React 19, TypeScript, React Router 7 |
| Styling | Tailwind CSS 4 |
| Charts and icons | Recharts, Lucide React |
| QR codes | qrcode.react |
| Build tooling | Vite 8, npm |
| Edge hosting | Cloudflare Workers and static assets |
| Browser E2E testing | Playwright (Chromium) |

The backend is a separate service; this repository contains the frontend and Cloudflare Worker entry point, not the backend implementation.

## Architecture

```text
Browser / crawler
       |
       v
Cloudflare Worker (src/worker.ts)
       |
       +-- Public SEO HTML, robots.txt, sitemap.xml (src/seo.ts)
       |
       +-- Static Vite assets / React application
       |
       +-- /api/* ----------------------> Trimly backend API
       |
       +-- /{shortCode} ----------------> Backend redirect handler
```

The Worker checks API paths first. A single-segment path is sent to the backend as `/api/urls/{shortCode}` so existing short links retain their backend redirect behavior. A limited set of known SPA entry paths can fall back to the React shell **only** when the backend returns a 404. Do not assume all SPA paths bypass the redirect handler.

The candidate SEO implementation serves crawlable public HTML at `/`, while the authenticated links workspace uses `/workspace/links`. Search indexing directives intentionally keep app shells and preview environments out of search results.

## Getting Started

### Prerequisites

- Node.js and npm compatible with the Vite version in `package.json` (use a current supported Node.js LTS release).
- A running Trimly backend for authentication, link creation and analytics.
- Backend dependencies configured according to the backend repository.

### Install and run locally

```bash
git clone https://github.com/ibrahimBytes/trimly-frontend.git
cd trimly-frontend
git switch review/trimly-technical-seo
npm ci
npm run dev
```

The Vite development server defaults to **http://localhost:8443**. In development, `/api` is proxied to `http://localhost:8080` unless overridden.

To point the development proxy at another **trusted development/staging backend**, create a local `.env.local` file:

```dotenv
VITE_API_PROXY_TARGET=http://localhost:8080
```

If Google sign-in is required for a local test, configure its **public** OAuth client ID as appropriate for the authorized local origin:

```dotenv
VITE_GOOGLE_CLIENT_ID=your_public_google_oauth_client_id
```

Do **not** put OAuth client secrets, JWT signing keys, database passwords, production tokens or Cloudflare API tokens in `VITE_*` variables: Vite exposes those values to browser bundles. Never commit local environment or credential files.

### Build and preview

```bash
npm run build
npm run preview
```

The production frontend bundle is written to `dist/`. The local Vite preview shows the built frontend; it is **not** a substitute for testing actual Cloudflare Worker routing and hosted SEO responses.

## Available Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Vite development server |
| `npm run build` | Build static frontend into `dist/` |
| `npm run preview` | Preview the Vite build locally |
| `npm run format` | Run `oxfmt` |
| `npm run test:e2e` | Run Playwright browser tests |
| `npm run test:e2e:headed` | Run browser tests in headed mode |
| `npm run test:e2e:ui` | Open Playwright test UI |
| `npm run test:e2e:report` | Open latest Playwright HTML report |

## Tests

Install Playwright's Chromium browser once:

```bash
npx playwright install chromium
```

Run the real-browser suite:

```bash
npm run test:e2e
```

The Playwright configuration launches/reuses the frontend at `http://localhost:8443` and expects the backend at `http://localhost:8080` by default. Tests exercise real backend flows rather than mocking the authentication and URL API.

Optional overrides:

```bash
E2E_FRONTEND_URL=http://localhost:8443 \
E2E_BACKEND_URL=http://localhost:8080 \
npm run test:e2e
```

Worker and SEO unit tests are also present as Node test modules:

```bash
node --test tests/unit/*.test.mjs
```

For additional prerequisites and modes, read [E2E.md](E2E.md). Use isolated development/staging services and test accounts: browser tests may create account and link data.

## SEO and Indexing

The `review/trimly-technical-seo` branch introduces a public page rendered as HTML by the edge Worker rather than requiring crawlers to execute the React app.

Implemented in `src/seo.ts` and `src/worker.ts`:

- Canonical product root: `https://trimly.s-ibrahim-devx.workers.dev/`.
- Public title, description, Open Graph metadata, and JSON-LD for `WebSite` and `SoftwareApplication`.
- `/sitemap.xml` containing the canonical public root only.
- `/robots.txt` with distinct production and preview behavior.
- `X-Robots-Tag` controls for non-public app shells and preview pages.
- Existing short-link redirects preserved through the backend-first route.

**Important:** SEO implementation does not guarantee Google indexing or search ranking. The review candidate must pass release gates before production promotion. Google Search Console verification, sitemap submission and indexing checks are separate post-deployment steps.

See [docs/seo-release.md](docs/seo-release.md) for the detailed rollout and measurement plan.

## Cloudflare Configuration and Release Safety

`wrangler.jsonc` defines the `trimly` Worker, its `src/worker.ts` entry point, static `dist/` assets, and a `BACKEND_ORIGIN` configuration. The development proxy target is different from the Worker backend-origin setting.

**Never deploy this review branch directly over production without validating the exact commit.**

1. Test in a protected Cloudflare preview against an isolated staging backend and separate data stores.
2. Verify email authentication, Google OAuth with Trimly's own second factor, account protection, dashboard navigation, link creation, real redirects and analytics.
3. Verify Worker routing, reserved aliases, sitemap/canonical/robots response headers, brand assets and staging isolation.
4. Confirm the exact CI-tested SHA, the preview deployment, current live Worker version, permissions and rollback target.
5. Promote only after all mandatory release gates pass, using the approved controlled production procedure. Stop on security, isolation or routing regressions.

Preview setup, credential boundaries and rollback instructions are detailed in [docs/trimly-brand-release.md](docs/trimly-brand-release.md). **No deployment or production configuration change is part of this README update.**

## Repository Structure

```text
.
├── .figma/                 # Figma Make configuration and assets
├── .github/workflows/      # Gated preview/CI workflow
├── docs/                   # SEO, branding and deployment notes
├── public/brand/           # Versioned logos, favicon and PWA icons
├── scripts/                # Preview preparation scripts
├── src/
│   ├── api/                # API client and analytics API
│   ├── auth/               # Authentication and route protection
│   ├── components/         # Reusable UI and branding
│   ├── pages/              # Authentication, analytics and settings
│   ├── theme/              # Appearance preferences
│   ├── App.tsx             # React routing
│   ├── seo.ts              # Crawlable page and search directives
│   └── worker.ts           # Cloudflare request routing
├── tests/
│   ├── e2e/                # Playwright browser journeys
│   └── unit/               # Preview, SEO and Worker tests
├── E2E.md                  # Browser E2E instructions
├── package.json
├── playwright.config.ts
├── vite.config.ts
└── wrangler.jsonc
```

## Project Links

- [Trimly live URL](https://trimly.s-ibrahim-devx.workers.dev/)
- [Frontend source](https://github.com/ibrahimBytes/trimly-frontend)
- [Technical SEO review branch](https://github.com/ibrahimBytes/trimly-frontend/tree/review/trimly-technical-seo)
- [Release validation](docs/seo-release.md)
- [Browser test instructions](E2E.md)

---

Maintained by [ibrahimBytes](https://github.com/ibrahimBytes).
