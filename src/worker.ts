import { keepAppShellOutOfSearch, publicSearchResponse } from "./seo.ts"

interface Env {
  ASSETS: {
    fetch(request: Request): Promise<Response>
  }
  BACKEND_ORIGIN: string
  TRIMLY_SEO_PREVIEW?: string
}

// These React routes previously returned an origin 404 on hard reload.
const SPA_ENTRY_ROUTES = new Set([
  "/sign-in", "/sign-up", "/analytics", "/settings",
  "/about", "/help", "/terms", "/privacy",
])

function proxyToBackend(
  request: Request,
  env: Env,
  pathname: string,
): Promise<Response> {
  const origin = env.BACKEND_ORIGIN.replace(/\/+$/, "")
  const upstream = `${origin}${pathname}${new URL(request.url).search}`

  const start = performance.now()

  return fetch(new Request(upstream, request), {
    redirect: "manual",
  }).then((response) => {
    const originDuration = performance.now() - start

    const headers = new Headers(response.headers)
    headers.set("Server-Timing", `origin;dur=${originDuration.toFixed(1)}`)
    headers.set("X-Trimly-Origin-Time", `${originDuration.toFixed(1)}ms`)

    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    })
  })
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const start = performance.now()
    const url = new URL(request.url)

    const search = publicSearchResponse(url, request.method, env.TRIMLY_SEO_PREVIEW === "true")
    if (search) return search

    let response: Response

    if (url.pathname.startsWith("/api/")) {
      response = await proxyToBackend(request, env, url.pathname)
    } else if (
      url.pathname !== "/" &&
      url.pathname.split("/").filter(Boolean).length === 1
    ) {
      response = await proxyToBackend(request, env, `/api/urls${url.pathname}`)
      // Keep existing short links (including legacy aliases and redirects).
      // An origin error must not be hidden behind a successful SPA response.
      if (
        response.status === 404 &&
        (request.method === "GET" || request.method === "HEAD") &&
        SPA_ENTRY_ROUTES.has(url.pathname.replace(/\/+$/, "").toLowerCase())
      ) {
        await response.body?.cancel()
        response = await env.ASSETS.fetch(new Request(new URL("/", url), request))
      }
    } else {
      response = await env.ASSETS.fetch(request)
    }

    const workerDuration = performance.now() - start
    const headers = new Headers(response.headers)

    keepAppShellOutOfSearch(url, headers, env.TRIMLY_SEO_PREVIEW === "true")
    if (response.status >= 300 && response.status < 400 &&
        url.pathname !== "/" && url.pathname.split("/").filter(Boolean).length === 1 &&
        response.headers.has("X-Trimly-Origin-Time")) {
      headers.set("X-Robots-Tag", "noindex")
    }

    const existingServerTiming = headers.get("Server-Timing")
    const workerTiming = `worker;dur=${workerDuration.toFixed(1)}`

    headers.set(
      "Server-Timing",
      existingServerTiming
        ? `${existingServerTiming}, ${workerTiming}`
        : workerTiming,
    )

    headers.set("X-Trimly-Worker-Time", `${workerDuration.toFixed(1)}ms`)

    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    })
  },
}
