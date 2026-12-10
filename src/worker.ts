interface Env {
  ASSETS: {
    fetch(request: Request): Promise<Response>
  }
  BACKEND_ORIGIN: string
}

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

    let response: Response

    if (url.pathname.startsWith("/api/")) {
      response = await proxyToBackend(request, env, url.pathname)
    } else if (
      url.pathname !== "/" &&
      url.pathname.split("/").filter(Boolean).length === 1
    ) {
      response = await proxyToBackend(request, env, `/api/urls${url.pathname}`)
    } else {
      response = await env.ASSETS.fetch(request)
    }

    const workerDuration = performance.now() - start
    const headers = new Headers(response.headers)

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
