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

## Isolated Cloudflare Preview and GitHub checks

The review workflow does not deploy production. It runs TypeScript, the Worker
unit tests, and the build without Cloudflare credentials. A same-repository
pull request from the branding branch only uploads a Preview when the
`trimly-preview-approved` label is explicitly applied. The gated job checks
out the exact head SHA; remove and reapply the label to preview an updated SHA.
Protect access to the `trimly-preview` GitHub environment as permitted by
the repository plan. Do not use `pull_request_target` or enable production
Workers Builds. GitHub requires a workflow to exist on the default branch for
manual dispatch, so the first preview can be uploaded from the trusted review
checkout by an authenticated operator without merging it.

Before starting, provision or identify a staging backend and a separate
database, cache, analytics and account data. Do not reuse or copy production
users, tokens or data. For a remote Preview, configure Cloudflare Access and
authorize intended reviewers first; Preview URLs are public by default.
In GitHub's `trimly-preview` environment set these non-secret variables:

- `TRIMLY_PREVIEW_BACKEND_ORIGIN`: the dedicated staging HTTPS origin.
- `TRIMLY_PREVIEW_GOOGLE_CLIENT_ID`: the staging Google OAuth Web client ID.
  Authorize the stable Preview URL as a JavaScript origin and configure the
  staging backend to validate that same client ID. Use a designated test user.
- `TRIMLY_PREVIEW_ACCESS_READY=true`: set only after verifying Access on the
  Preview hostname. This is an operator assertion, not an Access policy.

Store `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` in the environment's
secrets, never in Git or chat. Scope the token to the intended account and
minimum Preview-required permissions. Cloudflare's Workers Scripts Edit
permission can also allow production changes, so keep it out of build/test
jobs and do not grant it to unreviewed branches or forks.

An authenticated operator can also set the three variables locally (use
`VITE_GOOGLE_CLIENT_ID` for the build) and start the first Preview:

```sh
npm ci
node scripts/prepare-worker-preview.mjs
npm run build
npx --yes wrangler@4.172.1 preview --config wrangler.preview.generated.json --name brand-review
```

This uses native Worker Previews, not a production deploy. Capture the
immutable Preview deployment URL, stable alias, and exact Git commit in the
release record. Never promote a Preview build that uses the staging OAuth
client or staging origin.

### Read-only production inventory

From an authenticated trusted checkout, use Wrangler or the Cloudflare
dashboard. Share only IDs/percentages and variable names/types, never values.

```sh
npx --yes wrangler@4.172.1 deployments status --name trimly --json
npx --yes wrangler@4.172.1 versions list --name trimly --json
```

Record the full serving version IDs, percentages, deployment timestamp,
whether each version is retained and rollback-eligible, and binding types.
A version listed most recently (such as the reported prefix `ddce150f`)
is not proof that it serves traffic. A split deployment needs the original
percentages recorded before either version is changed. Do not invoke rollback
to test eligibility. Check version retention and the continued availability
of bound resources. Confirm variables and secret **names** in the dashboard;
keep the production origin, asset binding and compatibility settings intact.

### Alias-collision gate

The isolated backend blocked reserved alias creation but returned HTTP 500
rather than a client error in the test. Treat this as a release gate until
the behavior is checked on staging and corrected or explicitly accepted.
Do not probe it by creating links on production. No backend change is
included in this frontend branch.

The current backend rejects reserved aliases case-insensitively. Exercise
each app route with no legacy link and then confirm regular custom links
and existing colliding legacy links still redirect. The Worker tries the
origin first and only falls back to the SPA on 404 for a known route. For
a legacy alias that returns 302, keeping the existing short link working
takes priority over a direct app route at the same path. Record and resolve
any actual conflicting alias before promotion; do not rename or delete a
production short link as part of a preview test.

### Manual production promotion only

Keep production credentials and live-changing commands out of the preview
workflow. Once the exact preview commit passes all release gates, confirm the
rollback target and unchanged production traffic, and obtain explicit release
approval. The operator can then build the approved commit using the **production**
OAuth configuration and upload the version without sending traffic to it.
Inspect the uploaded production configuration before promotion. Use a separate
manual deployment action to assign production traffic to that specific full
version ID. Do not run an automatic deployment on push or merge. Recheck the
home, assets, Google and email authentication, redirect and analytics before
calling the release complete. If needed, restore the recorded deployment as
described in Rollback above. SEO/indexing is a separate phase.
