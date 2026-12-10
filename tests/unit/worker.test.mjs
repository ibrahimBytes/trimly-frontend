import assert from "node:assert/strict"
import test from "node:test"
import worker from "../../src/worker.ts"

test("Worker preserves APIs and short links while restoring SPA deep links", async (t) => {
  const originalFetch = globalThis.fetch
  t.after(() => {
    globalThis.fetch = originalFetch
  })
  const apiCalls = []
  let status = 404
  globalThis.fetch = async (request, options) => {
    apiCalls.push([
      new URL(request.url).pathname,
      new URL(request.url).search,
      request.method,
      options.redirect,
    ])
    return new Response(null, {
      status,
      headers:
        status === 302 ? { location: "https://example.com/destination" } : {},
    })
  }
  const assetCalls = []
  const env = {
    BACKEND_ORIGIN: "https://origin.invalid",
    ASSETS: {
      fetch: async (request) => {
        assetCalls.push([new URL(request.url).pathname, request.method])
        return new Response(request.method === "HEAD" ? null : "SPA")
      },
    },
  }
  const run = (path, method = "GET") =>
    worker.fetch(new Request("https://trimly.invalid" + path, { method }), env)
  const appRoutes = [
    "/sign-in",
    "/sign-up",
    "/settings",
    "/analytics",
    "/about",
    "/help",
    "/privacy",
    "/terms",
  ]
  for (const route of appRoutes) {
    assert.equal(await (await run(route)).text(), "SPA")
    assert.deepEqual(apiCalls.at(-1), [
      "/api/urls" + route,
      "",
      "GET",
      "manual",
    ])
    assert.deepEqual(assetCalls.at(-1), ["/", "GET"])
  }
  assert.equal((await run("/sign-in", "HEAD")).status, 200)
  assert.deepEqual(assetCalls.at(-1), ["/", "HEAD"])
  assert.equal((await run("/sign-in", "POST")).status, 404)
  assert.equal((await run("/missing")).status, 404)
  assert.equal((await run("/api/urls?limit=2")).status, 404)
  assert.deepEqual(apiCalls.at(-1), ["/api/urls", "?limit=2", "GET", "manual"])
  assert.equal(await (await run("/settings/profile-security")).text(), "SPA")
  assert.deepEqual(assetCalls.at(-1), ["/settings/profile-security", "GET"])
  status = 302
  for (const route of ["/trimly", ...appRoutes]) {
    const assetCount = assetCalls.length
    const redirect = await run(route + "?source=test")
    assert.equal(redirect.status, 302)
    assert.equal(
      redirect.headers.get("location"),
      "https://example.com/destination",
    )
    assert.deepEqual(apiCalls.at(-1), [
      "/api/urls" + route,
      "?source=test",
      "GET",
      "manual",
    ])
    assert.equal(assetCalls.length, assetCount)
  }
  status = 410
  assert.equal((await run("/help")).status, 410)
  status = 503
  assert.equal((await run("/sign-in")).status, 503)
})
