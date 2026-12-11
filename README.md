# Trimly — URL Shortener & Link Analytics

**Shorten long URLs, organize links, and track click activity from one workspace.**

[Visit Trimly](https://trimly.s-ibrahim-devx.workers.dev/) · [Frontend source](https://github.com/ibrahimBytes/trimly-frontend) · [Backend source](https://github.com/ibrahimBytes/trimly) · [Browser testing guide](E2E.md)

## About

Trimly is a web application for creating short URLs, managing custom aliases, and reviewing link analytics. This repository contains the **React frontend** and the **Cloudflare Worker** responsible for serving frontend assets and forwarding API and short-link requests to the backend.

> **Release status:** This branch contains the technical SEO candidate. The existing branded production deployment is independent of this branch. The candidate is not approved for production until the [SEO release gates](docs/seo-release.md) and [branding and rollback checks](docs/trimly-brand-release.md) pass.

## Features

- **URL shortening:** Create short links and choose custom aliases where available.
- **Link management:** View and manage links in your authenticated workspace.
- **Analytics:** Inspect link activity and click trends in dashboards and link details.
- **Authentication:** Email/password and Google sign-in flows backed by the Trimly API.
- **Two-factor authentication:** Authenticator-based enrollment and verification, with recovery codes returned during setup.
- **Account settings:** Profile, password, link defaults, notifications, developer, and other settings screens.
- **Responsive interface:** Desktop and mobile layouts, appearance preferences, and versioned official Trimly brand assets.
- **QR code UI:** QR code support through `qrcode.react`.
- **SEO candidate:** Public HTML with canonical metadata, Open Graph, structured data, a sitemap, and a robots policy.

Some account, billing, developer, and branded-link views may represent settings or planned capabilities rather than independently enabled backend functionality. Server-side permissions and security rules are enforced by the backend.

## Tech Stack

| Component | Technology |
| --- | --- |
| Frontend | React 19, TypeScript |
| Routing | React Router 7 |
| Styling | Tailwind CSS 4 |
| Charts | Recharts |
| Icons | Lucide React |
| QR rendering | qrcode.react |
| Tooling | Vite 8, npm, oxfmt |
| Hosting / edge routing | Cloudflare Workers and static assets |
| Browser tests | Playwright, Chromium |

The backend is a **separate service**. Database, cache, message-broker, authentication, and analytics persistence infrastructure are not implemented in this frontend repository.

## Request Architecture

```text
Browser
   |
   v
Cloudflare Worker (src/worker.ts)
   |
   +---- /, robots.txt, sitemap.xml -> SEO responses (src/seo.ts)
   |
   +---- Static Vite assets --------> React application
   |
   +---- /api/* --------------------> Trimly backend API
   |
   +---- /{shortCode} --------------> Backend /api/urls/{shortCode}
```

The Worker forwards API requests to the configured `BACKEND_ORIGIN`. Single-segment paths other than `/` are initially handled as potential short-link redirects. Known SPA entry paths (such as `/sign-in` and `/sign-up`) fall back to the React shell **only** when the backend returns HTTP 404 for a GET/HEAD request. Existing successful short-link redirects retain priority over colliding frontend paths.

The candidate serves its public homepage as HTML at `/`; authenticated users use `/workspace/links`. Cloudflare Access protects the preview, and app shells and preview pages have indexing controls. Requests to `/api/*` and potential aliases reach the Worker before the SPA fallback.

The Worker adds `Server-Timing` and Trimly timing response headers for observing origin and edge request duration. These are measurements, not a performance guarantee.

## Local Development

### Prerequisites

- Node.js compatible with the installed Vite version (prefer a current supported LTS release).
- npm.
- A locally running or appropriately isolated development Trimly backend for API-dependent actions.
- Any PostgreSQL, Redis, and Kafka services required by that backend, configured separately.

### Clone and install

```bash
git clone https://github.com/ibrahimBytes/trimly-frontend.git
cd trimly-frontend
git switch review/trimly-technical-seo
npm ci
```

### Start the app

```bash
npm run dev
```

Open **http://localhost:8443**.

Vite proxies `/api` to `http://localhost:8080` by default. To change the development API target, create `.env.local`:

```dotenv
VITE_API_PROXY_TARGET=http://localhost:8080
```

For Google sign-in, configure the public OAuth client ID for the intended origin when needed:

```dotenv
VITE_GOOGLE_CLIENT_ID=your_public_google_client_id
```

**Security:** `VITE_*` values are visible in client-side builds. Never place OAuth client secrets, database credentials, JWT signing keys, Cloudflare tokens, or other private keys in them. Do not commit local credentials or environment files.

### Production build

```bash
npm run build
npm run preview
```

The build produces the frontend asset directory `dist/`. Vite preview serves the built app locally but does **not** reproduce every Cloudflare Worker routing behavior.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Run Vite development server |
| `npm run build` | Create a frontend production build |
| `npm run preview` | Preview built frontend locally |
| `npm run format` | Run the oxfmt formatter |
| `npm run test:e2e` | Run Playwright browser tests |
| `npm run test:e2e:headed` | Run browser tests with visible Chromium |
| `npm run test:e2e:ui` | Open Playwright testing UI |
| `npm run test:e2e:report` | Open Playwright HTML report |

## Testing

Install the Chromium browser dependency and run tests:

```bash
npx playwright install chromium
npm run test:e2e
```

The Playwright configuration starts or reuses the local Vite server and expects a backend at `http://localhost:8080` by default. Tests exercise real authentication and link APIs, so use **isolated test services and accounts**, not production data.

To override test targets:

```bash
E2E_FRONTEND_URL=http://localhost:8443 \
E2E_BACKEND_URL=http://localhost:8080 \
npm run test:e2e
```

Run the Node-based Worker/preview unit tests separately:

```bash
node --test tests/unit/*.test.mjs
```

See [E2E.md](E2E.md) for browser setup, prerequisites, and debugging options. No test pass is implied merely by the presence of test files.

## Repository Layout

```text
.
├── .github/workflows/       # Controlled preview and CI workflow
├── .figma/                  # Figma Make site configuration
├── docs/                    # Release and verification notes
├── public/
│   └── brand/               # Favicon, symbols, and PWA assets
├── scripts/                 # Preview preparation tools
├── src/
│   ├── api/                 # API client and analytics integration
│   ├── auth/                # Authentication and protected routes
│   ├── components/          # Shared UI and branding
│   ├── hooks/               # Reusable React hooks
│   ├── pages/               # Links, analytics, auth, and settings
│   ├── theme/               # Appearance handling
│   ├── App.tsx              # React application routes
│   ├── seo.ts              # Public HTML and search directives
│   └── worker.ts            # Cloudflare edge request handler
├── tests/
│   ├── e2e/                 # Real-browser integration tests
│   └── unit/                # Worker and preview tests
├── E2E.md                   # Browser test documentation
├── package.json
├── playwright.config.ts
├── vite.config.ts
└── wrangler.jsonc
```

## Cloudflare Deployment

`wrangler.jsonc` configures the Worker named `trimly`, the `src/worker.ts` entry point, `dist/` assets, and the `BACKEND_ORIGIN` variable.

**A README change does not deploy the application.** Cloudflare release operations must follow the separately approved preview and production procedure. Before any production promotion:

1. Verify the exact tested commit and protected preview with an isolated staging backend.
2. Verify email authentication, Google OAuth, Trimly's own 2FA, account authorization, short-link redirects, and analytics.
3. Check responsive UI, brand assets, known deep-link reloads, and backend error handling.
4. Record the active Worker version and traffic allocation, and confirm rollback eligibility.
5. Stop the release if critical authentication, routing, or data-isolation checks fail.

See [docs/trimly-brand-release.md](docs/trimly-brand-release.md) for deployment gating, credential separation, preview handling, and rollback considerations. Never expose credentials in source control, build logs, or public documentation.

## Technical SEO Status

The SEO candidate adds crawlable HTML at `/`, the production canonical URL, page title and description, Open Graph metadata, and `WebSite` and `SoftwareApplication` JSON-LD. The sitemap lists only the canonical public root. `robots.txt` distinguishes the production site from the protected preview; app shells are not indexable.

The candidate must pass staging security, routing, indexing, and regression gates before any production rollout. Google Search Console verification and sitemap submission should occur only after the approved release is deployed and independently verified.

See [the SEO release plan](docs/seo-release.md) for preview checks, rollout, and measurement. A valid sitemap does not guarantee indexing or ranking.

## Maintainer

Developed and maintained by [ibrahimBytes](https://github.com/ibrahimBytes).

**Project:** [Trimly](https://trimly.s-ibrahim-devx.workers.dev/) — URL shortening and link analytics.
