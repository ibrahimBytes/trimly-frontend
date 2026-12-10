# Trimly frontend release gate

This branch is a candidate, not a production deployment. Do not merge to the
production branch or run a deploy until the gates below pass.

## Recovered baseline versus live

- Baseline Git commit: `47b68dda395c9ef8c299e35d562f8a2e38f3e98e`.
- Live home at the time of comparison advertised `index-CwLRgxad.js`,
  `index-BwAcb84P.css`, and `apiClient-94f1Fww3.js`. The baseline built
  `index-Qhq-ChYP.js` and a different CSS bundle.
- Compared the publicly served assets with a clean baseline build. API client,
  auth pages, and all settings page chunks match after normalizing references
  to hashed filenames. Google sign-in also matches when built with the live
  public OAuth client ID; the unconfigured build omits the widget. Keep
  `VITE_GOOGLE_CLIENT_ID` in Cloudflare's **build** environment. Never add a
  client secret to Vite or Git.
- Main/CSS and two analytics-related chunks differ. Noted changes include
  account menu and mobile navigation markup/classes, QR accessibility and
  analytics display text. Treat the recovered baseline as a candidate, not as
  a byte-for-byte recovery of the deployed build. Compare desktop/mobile
  layout, including the menus and modals, in a preview before promoting it.
- The live `/trimly` returns 302 to the project repository. Live hard loads of
  `/sign-in`, `/sign-up`, `/about`, `/analytics`, and `/settings` returned
  origin 404s. The candidate falls back to the React app shell only for known
  SPA entry routes and only after an origin 404 on GET/HEAD. Existing
  redirects, non-404 origin failures, and API responses are passed through.
- The profile/security route previously threw an error whenever its
  notification callback ran. The candidate supplies an accessible status
  callback. The Spring backend and deployment configuration are unchanged.

## Before promotion

1. In the signed-in Cloudflare account for `trimly`, record the active
   production Worker **version ID(s)** and traffic allocation from
   **Workers & Pages → trimly → Deployments**. Confirm the active version is
   still eligible for rollback. Do not infer it from the asset filenames.
2. Confirm the Git production branch, build command, asset directory and
   published Worker name in Cloudflare. Confirm build-time
   `VITE_GOOGLE_CLIENT_ID`, the configured origin, and required bindings.
   Use a non-production Cloudflare preview and an isolated test backend for
   any test that creates or mutates data. A localhost Worker test harness
   does not prove Cloudflare routing or cache behavior.
3. Verify desktop/mobile, light/dark and branded assets in the preview. Check
   reloads on application routes, email authentication, Google sign-in on
   an OAuth-authorized origin, create link, an actual short-link redirect,
   analytics after a click, and profile/security settings. Verify API 401/403
   behavior is unchanged and versioned brand URLs are cached without caching
   the app shell as immutable. Avoid creating test records in production.
4. Promote only after the preview gates pass. On production verify the
   home/assets, hard-loaded auth page, a known short link with 302 and the
   expected Location, and authenticated flows with a designated test account.

## Rollback

If app route loads, authentication, redirects, analytics, or the published
assets fail after release, stop the rollout and return traffic to the recorded
stable Worker version using **Deployments → Rollback** or the approved
`wrangler rollback <stable-version-id>` workflow. For a pre-existing split
deployment record both versions and percentages; a single-version rollback
does not restore that split. Recheck the live home, main asset references,
auth behavior, and short-link Location. Revert the frontend Git changes
separately if needed to prevent redeployment. A Git revert by itself is not
an immediate Cloudflare rollback.
