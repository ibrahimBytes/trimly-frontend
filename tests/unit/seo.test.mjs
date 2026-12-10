import assert from "node:assert/strict"
import test from "node:test"
import worker from "../../src/worker.ts"

const origin = "https://trimly.s-ibrahim-devx.workers.dev"
const product = origin + "/product/trimly"
const stub = {
  BACKEND_ORIGIN: "https://origin.invalid",
  ASSETS: { fetch: async () => new Response("<div id='root'></div>", {
    headers: { "Content-Type": "text/html" },
  }) },
}
const route = (path, method = "GET", host = origin) =>
  worker.fetch(new Request(host + path, { method }), stub)

test("indexable marketing content is readable without scripts or authentication", async () => {
  const response = await route("/product/trimly?source=share")
  assert.equal(response.status, 200)
  assert.match(response.headers.get("content-type"), /^text\/html/)
  assert.equal(response.headers.get("x-robots-tag"), null)
  const html = await response.text()
  assert.ok(html.includes('<link rel="canonical" href="' + product + '">'))
  assert.match(html, /<h1>Short links with built-in click analytics<\/h1>/)
  assert.match(html, /href="\/sign-up"/)
  assert.doesNotMatch(html, /<script\b/)
  const head = await route("/product/trimly", "HEAD")
  assert.equal(head.status, 200)
  assert.equal(await head.text(), "")
  const trailing = await route("/product/trimly/")
  assert.equal(trailing.status, 308)
  assert.equal(trailing.headers.get("location"), product)
})

test("sitemap contains only the canonical product page; workspace shell opts out", async () => {
  const response = await route("/sitemap.xml")
  assert.equal(response.status, 200)
  assert.match(response.headers.get("content-type"), /^application\/xml/)
  assert.deepEqual([...((await response.text()).matchAll(/<loc>([^<]+)<\/loc>/g))].map(x => x[1]), [product])
  for (const path of ["/", "/settings/profile-security", "/links/test"]) {
    const shell = await route(path)
    assert.equal(shell.status, 200)
    assert.equal(shell.headers.get("x-robots-tag"), "noindex", path)
  }
  assert.doesNotMatch(await (await route("/product/trimly", "GET", "https://staging.invalid")).text(), /Short links with built-in click analytics/)
})

test("existing short-link redirects are not replaced or marked noindex", async t => {
  const previous = globalThis.fetch
  t.after(() => { globalThis.fetch = previous })
  globalThis.fetch = async req => {
    assert.equal(new URL(req.url).pathname, "/api/urls/trimly")
    return new Response(null, { status: 302, headers: { Location: "https://github.com/ibrahimBytes/trimly" } })
  }
  const redirect = await route("/trimly")
  assert.equal(redirect.status, 302)
  assert.equal(redirect.headers.get("location"), "https://github.com/ibrahimBytes/trimly")
  assert.equal(redirect.headers.get("x-robots-tag"), null)
})
