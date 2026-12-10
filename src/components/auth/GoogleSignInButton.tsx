import { useEffect, useRef } from "react"

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (options: {
            client_id: string
            callback: (response: { credential: string }) => void
            auto_select?: boolean
            cancel_on_tap_outside?: boolean
          }) => void
          renderButton: (
            parent: HTMLElement,
            options: Record<string, unknown>,
          ) => void
        }
      }
    }
  }
}

const SCRIPT_ID = "google-identity-services"
const SCRIPT_SRC = "https://accounts.google.com/gsi/client"

function loadGoogleScript(): Promise<void> {
  if (window.google?.accounts?.id) {
    return Promise.resolve()
  }

  return new Promise((resolve, reject) => {
    const existing = document.getElementById(SCRIPT_ID)

    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true })
      existing.addEventListener(
        "error",
        () => reject(new Error("Unable to load Google Sign-In.")),
        { once: true },
      )
      return
    }

    const script = document.createElement("script")
    script.id = SCRIPT_ID
    script.src = SCRIPT_SRC
    script.async = true
    script.defer = true
    script.onload = () => resolve()
    script.onerror = () => reject(new Error("Unable to load Google Sign-In."))
    document.head.appendChild(script)
  })
}

export function GoogleSignInButton({
  onCredential,
  text = "continue_with",
}: {
  onCredential: (credential: string) => Promise<void> | void
  text?: "signin_with" | "signup_with" | "continue_with"
}) {
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined

  const containerRef = useRef<HTMLDivElement>(null)
  const callbackRef = useRef(onCredential)

  useEffect(() => {
    callbackRef.current = onCredential
  }, [onCredential])

  useEffect(() => {
    if (!clientId || !containerRef.current) {
      return
    }

    let cancelled = false

    void loadGoogleScript()
      .then(() => {
        if (
          cancelled ||
          !containerRef.current ||
          !window.google?.accounts?.id
        ) {
          return
        }

        containerRef.current.innerHTML = ""

        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: ({ credential }) => void callbackRef.current(credential),
          auto_select: false,
          cancel_on_tap_outside: true,
        })

        window.google.accounts.id.renderButton(containerRef.current, {
          type: "standard",
          theme: "outline",
          size: "large",
          text,
          shape: "rectangular",
          width: "100%",
          logo_alignment: "left",
        })
      })
      .catch(() => {
        if (!cancelled && containerRef.current) {
          containerRef.current.innerHTML = ""
        }
      })

    return () => {
      cancelled = true
    }
  }, [clientId, text])

  if (!clientId) {
    return null
  }

  return (
    <div
      ref={containerRef}
      className="w-full"
      aria-label="Continue with Google"
    />
  )
}
