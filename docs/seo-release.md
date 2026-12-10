# Trimly search readiness

## Baseline and rollback

- Production before SEO: Cloudflare deployment `a8862e26-5828-4a5a-a48f-67d86d6cbe57`, Worker version `cf111e5a-b007-4178-8979-213135db4053`, frontend source `8c9a8a0e3d3784561cee18ab2a1050c42b835e38`.
- Raw production requests showed a generic SPA shell for the root and public support routes. The root required browser-side rendering and sent anonymous users to sign-in. No server-rendered H1 or canonical was present. The sitemap returned HTTP 404. The brand assets and existing short-link redirect were working.
- Distinct accounts use another product named Trimly. Observed search results are discovery evidence, not a measured rank for this site. Bitly, Short.io and TinyURL are established competitors for generic shortening and tracking intent.
- Use the branded shell Worker version above as the primary rollback. Retain the known compatibility version `319a561c-bfff-4373-97c7-bf95505016f4`. Confirm deployment state immediately before any promotion.

## Design and release gates

- The Worker serves identical primary landing HTML to all callers. Signed-in browsers may continue to the workspace early through a local session hint; the hint never authorizes API requests. The protected React workspace is now `/workspace/links`; auth, deep links, and the legacy SPA path remain independent of the public search page.
- The sitemap includes only the canonical public root. Account and workspace shells use `X-Robots-Tag: noindex`; redirects retain their original target and status. The crawler policy allows Google to read those headers rather than hiding private paths solely with robots.txt. No account URLs, user links, analytics, registrations, or private records are emitted in the sitemap or metadata.
- JSON-LD identifies the website and web application. It does not assert ratings, reviews, a price, a legal organization, or customer counts. Breadcrumb markup is unnecessary for the single canonical public product page.
- Reuse the isolated preview, its distinct OAuth client and backend, gated access, and noindex headers. Validate a real Google second-factor flow and email second-factor flow against an isolated backend with working Redis before promoting. Do not point staging at production Redis or change production backend flags for the SEO release.
- Promote in two stages. First keep the live shell and publish the union of old and new hashed assets. Then promote the crawlable root and workspace navigation without discarding the existing asset set. Inspect the registered Google OAuth host, asset hashes, protected routes, and short-link behavior before and after. No Cloudflare plan changes.

## Measurement and growth

- Establish Search Console URL-prefix verification on the exact HTTPS workers.dev subdomain. Submit `/sitemap.xml` and inspect/request indexing of the root after the checks pass. Sitemap acceptance, index status, and rank are three separate observations.
- Record Search Console pages, queries, impressions, clicks and CTR; record referring domains separately. Track conversions only through an existing authorized, privacy-aware source or a specifically approved measurement setup. No new third-party tracking is enabled by this release.
- Compare equal Lighthouse mobile and desktop runs as lab data. Measure field LCP, INP and CLS at the 75th percentile once enough real-user data is available. Do not infer field performance, particularly INP, from one lab result. The intended thresholds are LCP ≤2.5 s, INP ≤200 ms and CLS ≤0.1.
- Days 1–30: validate indexing and canonical selection; measure brand-query baseline; improve any weak snippet only when search intent is clear. Prioritize “Trimly URL shortener” and “URL shortener with analytics.”
- Days 31–60: publish tested walkthroughs for custom aliases and interpreting click counts. Link from the project README and relevant developer discussions when genuinely useful. Avoid bulk submissions or solicitations.
- Days 61–90: compare the initial and latest 28-day windows by branded and non-branded queries, then improve pages with impressions but weak clicks. Review referral quality and real-user performance. If a future budget permits, consider a distinctive custom brand domain; keep the current redirect host operational and migrate canonical URLs carefully. Do not purchase a domain from this plan alone.
