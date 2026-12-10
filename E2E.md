# Trimly Browser E2E

Trimly uses Playwright for real-browser end-to-end tests.

## Prerequisites

- Node.js/npm installed
- Trimly backend running at `http://localhost:8080`
- PostgreSQL, Redis, and Kafka running as required by the backend

The Playwright config automatically starts/reuses the Vite frontend at `http://localhost:8443`.

## Install

```bash
npm install
npx playwright install chromium
```

## Run

```bash
npm run test:e2e
```

Useful modes:

```bash
npm run test:e2e:headed
npm run test:e2e:ui
npm run test:e2e:report
```

## Environment overrides

```bash
E2E_FRONTEND_URL=http://localhost:8443 E2E_BACKEND_URL=http://localhost:8080 npm run test:e2e
```

The tests create unique accounts so repeated local runs do not depend on fixed test users. They intentionally use the real Trimly backend rather than mocking authentication or URL APIs. 
