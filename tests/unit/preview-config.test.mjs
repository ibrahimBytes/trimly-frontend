import assert from "node:assert/strict"
import test from "node:test"
import { preparePreview } from "../../scripts/prepare-worker-preview.mjs"

const production = {
  name: "trimly",
  vars: { BACKEND_ORIGIN: "https://prod.example.test" },
  assets: { binding: "ASSETS", directory: "./dist" },
}
const env = {
  TRIMLY_PREVIEW_ACCESS_READY: "true",
  VITE_GOOGLE_CLIENT_ID: "123-review.apps.googleusercontent.com",
  TRIMLY_PREVIEW_BACKEND_ORIGIN: "https://stage.example.test",
}

test("Preview has its own upstream and leaves production config untouched", () => {
  const config = preparePreview(production, env)
  assert.deepEqual(config.previews, {
    vars: { BACKEND_ORIGIN: env.TRIMLY_PREVIEW_BACKEND_ORIGIN },
  })
  assert.equal(config.vars.BACKEND_ORIGIN, "https://prod.example.test")
  assert.equal(config.assets.binding, "ASSETS")
  assert.equal(production.previews, undefined)
})

test("Preview fails closed without Access, OAuth or a separate HTTPS backend", () => {
  assert.throws(() =>
    preparePreview(production, { ...env, TRIMLY_PREVIEW_ACCESS_READY: "" }),
  )
  assert.throws(() =>
    preparePreview(production, { ...env, VITE_GOOGLE_CLIENT_ID: "" }),
  )
  for (const origin of [
    "",
    "https://PRoD.example.test:8443",
    "https://prod.example.test.",
    "https://trimly.s-ibrahim-devx.workers.dev",
    "http://stage.example.test",
    "https://stage.example.test/path",
    "https://username:pass@stage.example.test",
    "https://stage.example.test?test=true",
  ]) {
    assert.throws(() =>
      preparePreview(production, {
        ...env,
        TRIMLY_PREVIEW_BACKEND_ORIGIN: origin,
      }),
    )
  }
})
