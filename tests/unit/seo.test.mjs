import assert from "node:assert/strict"
import test from "node:test"
import { readFileSync } from "node:fs"
import worker from "../../src/worker.ts"

const origin = "https://trimly.s-ibrahim-devx.workers.dev"
const product = origin + "/"
const stub = {
  BACKEND_ORIGIN: "https://origin.invalid",
  ASSETS: { fetch: async () => new Response("<div id='root'></div>", {
    headers: { "Content-Type": "text/html" },
  }) },
}
const route = (path, method = "GET", host = origin) =>
  worker.fetch(new Request(host + path, { method }), stub)

test("indexable marketing content is readable without scripts or authentication", async () => {
  const response = await route("/?source=share")
  assert.equal(response.status, 200)
  assert.match(response.headers.get("content-type"), /^text\/html/)
  assert.equal(response.headers.get("x-robots-tag"), null)
  const html = await response.text()
  assert.ok(html.includes('<link rel="canonical" href="' + product + '">'))
  assert.match(html, /<h1>Short links with built-in click analytics<\/h1>/)
  assert.match(html, /href="\/sign-up"/)
  assert.match(html, /rel="apple-touch-icon"[^>]*href="\/brand\/trimly-apple-touch-v1\.png"/)
  assert.match(html, /rel="manifest" href="\/brand\/trimly-v1\.webmanifest"/)
  assert.doesNotMatch(html, /<script[^>]+src=/)
  const data=JSON.parse(html.match(/<script type="application\/ld\+json">([^<]+)/)[1])
  assert.equal(data["@graph"].length,2)
  assert.ok(data["@graph"].some(item => item["@type"] === "SoftwareApplication"))
  assert.ok(data["@graph"].every(item => item.url === product))
  assert.ok(data["@graph"].every(item => !item.aggregateRating && !item.review))
  assert.ok(html.includes('href="/workspace/links"'))
  const head = await route("/", "HEAD")
  assert.equal(head.status, 200)
  assert.equal(await head.text(), "")
  assert.match(await (await route("/robots.txt")).text(), /Sitemap: https:\/\/trimly\.s-ibrahim-devx\.workers\.dev\/sitemap\.xml/)
})

test("sitemap contains only the canonical product page; workspace shell opts out", async () => {
  const response = await route("/sitemap.xml")
  assert.equal(response.status, 200)
  assert.match(response.headers.get("content-type"), /^application\/xml/)
  assert.deepEqual([...((await response.text()).matchAll(/<loc>([^<]+)<\/loc>/g))].map(x => x[1]), [product])
  for (const path of ["/workspace/links", "/settings/profile-security", "/links/test"]) {
    const shell = await route(path)
    assert.equal(shell.status, 200)
    assert.equal(shell.headers.get("x-robots-tag"), "noindex", path)
  }
  assert.doesNotMatch(await (await route("/", "GET", "https://staging.invalid")).text(), /Short links with built-in click analytics/)
})

test("the isolated preview is visible for testing but not eligible for indexing", async () => {
  const env = {...stub, TRIMLY_SEO_PREVIEW: "true"}
  const preview = await worker.fetch(new Request("https://staging.invalid/"),env)
  assert.equal(preview.headers.get("x-robots-tag"),"noindex, nofollow")
  assert.match(await preview.text(), /Short links with built-in click analytics/)
  const robots = await worker.fetch(new Request("https://staging.invalid/robots.txt"),env)
  assert.match(await robots.text(),/Disallow: \/$/m)
})

test("existing short-link redirects keep destinations and opt out of indexing", async t => {
  const previous = globalThis.fetch
  t.after(() => { globalThis.fetch = previous })
  globalThis.fetch = async req => {
    assert.equal(new URL(req.url).pathname, "/api/urls/trimly")
    return new Response(null, { status: 302, headers: { Location: "https://github.com/ibrahimBytes/trimly" } })
  }
  const redirect = await route("/trimly")
  assert.equal(redirect.status, 302)
  assert.equal(redirect.headers.get("location"), "https://github.com/ibrahimBytes/trimly")
  assert.equal(redirect.headers.get("x-robots-tag"), "noindex")
})


test("Cloudflare sends API posts and arbitrary short codes to the Worker, not the SPA", () => {
  const config = JSON.parse(readFileSync(new URL("../../wrangler.jsonc", import.meta.url), "utf8"))
  assert.deepEqual(config.assets.run_worker_first, [
    "/*", "!/assets/*", "!/brand/*", "!/footer-bg.png",
  ])
})
