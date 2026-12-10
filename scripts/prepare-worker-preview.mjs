import { readFileSync, writeFileSync } from "node:fs"
import { pathToFileURL } from "node:url"

export function preparePreview(productionConfig, env) {
  if (env.TRIMLY_PREVIEW_ACCESS_READY !== "true") {
    throw new Error(
      "Confirm Cloudflare Access protects Preview URLs before uploading.",
    )
  }
  if (
    !/^[a-zA-Z0-9_-]+\.apps\.googleusercontent\.com$/.test(
      env.VITE_GOOGLE_CLIENT_ID ?? "",
    )
  ) {
    throw new Error("Configure a Google OAuth client ID for the Preview build.")
  }
  if (!env.TRIMLY_PREVIEW_BACKEND_ORIGIN) {
    throw new Error("Configure a dedicated Preview backend origin.")
  }
  const origin = new URL(env.TRIMLY_PREVIEW_BACKEND_ORIGIN)
  const prodOrigin = new URL(productionConfig.vars.BACKEND_ORIGIN)
  if (
    origin.protocol !== "https:" ||
    origin.username ||
    origin.password ||
    origin.pathname !== "/" ||
    origin.search ||
    origin.hash ||
    origin.hostname.endsWith(".") ||
    origin.hostname === prodOrigin.hostname ||
    origin.hostname === "trimly.s-ibrahim-devx.workers.dev"
  ) {
    throw new Error("Preview backend must be a separate, bare HTTPS origin.")
  }
  return {
    ...productionConfig,
    previews: { vars: { BACKEND_ORIGIN: origin.origin, ...(env.TRIMLY_SEO_PREVIEW === "true" ? { TRIMLY_SEO_PREVIEW: "true" } : {}) } },
  }
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const config = JSON.parse(
    readFileSync(new URL("../wrangler.jsonc", import.meta.url), "utf8"),
  )
  const preview = preparePreview(config, process.env)
  writeFileSync(
    new URL("../wrangler.preview.generated.json", import.meta.url),
    JSON.stringify(preview, null, 2) + "\n",
    { mode: 0o600 },
  )
}
