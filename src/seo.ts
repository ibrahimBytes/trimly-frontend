const ORIGIN = "https://trimly.s-ibrahim-devx.workers.dev"
const PRODUCT_PATH = "/product/trimly"
const PRODUCT_URL = ORIGIN + PRODUCT_PATH
const TITLE = "Trimly | URL shortener and link analytics"
const DESCRIPTION = "Create short links, choose custom aliases, and track clicks with Trimly, a URL shortener with an analytics dashboard."
const LOGO = "/brand/trimly-symbol-192-v1.webp"

const homepage = `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<title>${TITLE}</title>
<meta name="description" content="${DESCRIPTION}">
<link rel="canonical" href="${PRODUCT_URL}">
<link rel="icon" href="/brand/trimly-favicon-v1.ico" sizes="48x48">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Trimly">
<meta property="og:title" content="${TITLE}">
<meta property="og:description" content="${DESCRIPTION}">
<meta property="og:url" content="${PRODUCT_URL}">
<meta property="og:image" content="${ORIGIN}/brand/trimly-pwa-512-v1.png">
<meta property="og:image:alt" content="Official Trimly logo">
<meta name="twitter:card" content="summary">
<style>
  * { box-sizing: border-box }
  body { margin: 0; background: Canvas; color: CanvasText; font: 1rem/1.6 system-ui, sans-serif }
  main, footer { max-width: 46rem; margin: auto; padding: 1.5rem }
  main { padding-top: clamp(2rem, 8vw, 5rem) }
  .brand { display: flex; align-items: center; gap: .65rem; font-weight: 700 }
  h1 { font-size: clamp(2.1rem,6vw,3.5rem); line-height: 1.1; letter-spacing: -.04em; margin: 1.4rem 0 1rem }
  h2 { font-size: 1.2rem; margin-top: 2.4rem }
  a { text-underline-offset: .2em }
  .actions a { margin-right: 1rem }
  footer { border-top: 1px solid GrayText; margin-top: 1rem }
</style>
</head><body>
<main>
  <div class="brand"><img src="${LOGO}" width="36" height="36" alt="">Trimly</div>
  <h1>Short links with built-in click analytics</h1>
  <p>Turn a long URL into a short link you can share. Use your Trimly dashboard to manage your links and see how often they’re clicked.</p>
  <p class="actions"><a href="/sign-up">Create an account</a><a href="/sign-in">Sign in</a></p>
  <h2>Choose a short link people can read</h2>
  <p>Use the code Trimly generates for you or choose a custom alias when it’s available. Share the short link instead of the full destination URL.</p>
  <h2>Track clicks over time</h2>
  <p>See total clicks and daily activity for individual links, and use the workspace dashboard to compare activity across your links.</p>
  <h2>Manage everything in one place</h2>
  <p>Find your existing links, review their details, and manage your account settings from your private workspace.</p>
</main>
<footer><a href="/help">Help</a> · <a href="/privacy">Privacy</a> · <a href="/terms">Terms</a></footer>
</body></html>`

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${PRODUCT_URL}</loc></url></urlset>
`

export function publicSearchResponse(url: URL, method: string): Response | undefined {
  if (url.origin !== ORIGIN || (method !== "GET" && method !== "HEAD")) return
  if (url.pathname === PRODUCT_PATH + "/") return Response.redirect(PRODUCT_URL, 308)
  let value: string
  let type: string
  if (url.pathname === PRODUCT_PATH) {
    value = homepage
    type = "text/html; charset=utf-8"
  } else if (url.pathname === "/sitemap.xml") {
    value = sitemap
    type = "application/xml; charset=utf-8"
  } else return
  return new Response(method === "HEAD" ? null : value, {
    headers: { "Content-Type": type, "Cache-Control": "public, max-age=300", "X-Content-Type-Options": "nosniff" },
  })
}

export function keepAppShellOutOfSearch(url: URL, headers: Headers) {
  if (url.origin === ORIGIN && headers.get("Content-Type")?.includes("text/html")) {
    headers.set("X-Robots-Tag", "noindex")
  }
}
