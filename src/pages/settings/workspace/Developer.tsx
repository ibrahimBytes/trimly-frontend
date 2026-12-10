import { Braces, Check, Copy, Terminal } from "lucide-react"

import { useEffect, useRef, useState } from "react"

import { Card, PageTitle } from "../shared/primitives"

import { useTactile } from "@/hooks/useTactile"

export function DeveloperSection() {
  return (
    <div className="space-y-8">
      <PageTitle
        eyebrow="Workspace"
        title="Developer tools"
        description="A practical reference for Trimly's existing authenticated API. Keep your sign-in token private."
      />

      <Card>
        <div className="p-5 sm:p-6">
          {/* ============================================================
              CREATE SHORT LINK
              ============================================================ */}

          <div className="flex items-start gap-3.5">
            <div
              className="
                flex
                h-10
                w-10
                shrink-0
                items-center
                justify-center
                rounded-2xl
                bg-[var(--color-surface-tertiary)]
                text-[var(--color-text-secondary)]
              "
              aria-hidden="true"
            >
              <Terminal size={18} />
            </div>

            <div className="min-w-0">
              <h2
                className="
                  text-[16px]
                  font-semibold
                  text-[var(--color-text-primary)]
                "
              >
                Create a short link
              </h2>

              <p
                className="
                  mt-1
                  text-[13px]
                  leading-6
                  text-[var(--color-text-secondary)]
                "
              >
                Use the same authenticated session as the Trimly app.
              </p>
            </div>
          </div>

          <CodeBlock
            value={`POST /api/urls
Authorization: Bearer <your-token>
Content-Type: application/json

{"longUrl":"https://example.com","customAlias":"hello"}`}
          />

          {/* ============================================================
              DIVIDER
              ============================================================ */}

          <div
            className="
              my-8
              border-t
              border-[var(--color-separator-subtle)]
            "
          />

          {/* ============================================================
              VIEW LINKS / ANALYTICS
              ============================================================ */}

          <div className="flex items-start gap-3.5">
            <div
              className="
                flex
                h-10
                w-10
                shrink-0
                items-center
                justify-center
                rounded-2xl
                bg-[var(--color-surface-tertiary)]
                text-[var(--color-text-secondary)]
              "
              aria-hidden="true"
            >
              <Braces size={18} />
            </div>

            <div className="min-w-0">
              <h2
                className="
                  text-[16px]
                  font-semibold
                  text-[var(--color-text-primary)]
                "
              >
                View links and analytics
              </h2>

              <p
                className="
                  mt-1
                  text-[13px]
                  leading-6
                  text-[var(--color-text-secondary)]
                "
              >
                Retrieve links, individual link details, and analytics.
              </p>
            </div>
          </div>

          <CodeBlock
            value={`GET /api/urls
GET /api/urls/{shortCode}/details
GET /api/analytics?days=30

Authorization: Bearer <your-token>`}
          />

          {/* ============================================================
              SECURITY NOTICE
              ============================================================ */}

          <div
            className="
              mt-6
              rounded-2xl
              border
              border-[var(--color-warning)]
              bg-[var(--color-warning-subtle)]
              px-4
              py-3.5
            "
          >
            <p
              className="
                text-xs
                leading-5
                text-[var(--color-warning)]
              "
            >
              API keys are not available in this release. These examples use the
              same secure sign-in session as the app. Never expose private
              credentials in public code.
            </p>
          </div>
        </div>
      </Card>
    </div>
  )
}

/* ==========================================================================
   CODE BLOCK
   ========================================================================== */

function CodeBlock({ value }: { value: string }) {
  const tactile = useTactile()

  const [copied, setCopied] = useState(false)

  const timeoutRef = useRef<number | null>(null)

  /* ------------------------------------------------------------------------
     Cleanup
     ------------------------------------------------------------------------ */

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current)
      }
    }
  }, [])

  /* ------------------------------------------------------------------------
     Copy
     ------------------------------------------------------------------------ */

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)

      setCopied(true)
      tactile.success()

      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current)
      }

      timeoutRef.current = window.setTimeout(() => {
        setCopied(false)
        timeoutRef.current = null
      }, 1800)
    } catch {
      tactile.warning()
    }
  }

  return (
    <div className="relative mt-5">
      {/* ================================================================
          CODE SURFACE

          This surface intentionally stays dark in BOTH appearances.
          It is a code-reading surface, not a normal page surface.
          ================================================================ */}

      <pre
        className="
          overflow-x-auto
          rounded-2xl
          border
          border-white/[0.06]
          bg-[#1D1D1F]
          p-5
          pr-14
          text-xs
          leading-6
          text-[#F5F5F7]
          shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]
        "
      >
        {value}
      </pre>

      {/* ================================================================
          COPY CONTROL

          IMPORTANT:
          Do NOT use bg-white/5 here.

          The project's global semantic bridge intentionally rewrites
          bg-white/* utilities. That is correct for normal surfaces but
          incorrect for this dark code surface.

          This dedicated class guarantees:
            Light → dark control + white icon
            Dark  → dark elevated control + white icon
          ================================================================ */}

      <button
        type="button"
        onClick={() => {
          void copy()
        }}
        className="
          trimly-code-copy
          tactile-button
          absolute
          right-3
          top-3
          flex
          h-8
          w-8
          items-center
          justify-center
          rounded-lg
          border
          border-white/[0.10]
          text-white
          transition-all
          duration-150
          ease-out
          focus-visible:outline-2
          focus-visible:outline-offset-2
          focus-visible:outline-[var(--color-accent)]
        "
        aria-label={copied ? "Code copied" : "Copy code example"}
        title={copied ? "Copied" : "Copy code"}
      >
        {copied ? (
          <Check size={14} strokeWidth={2.5} aria-hidden="true" />
        ) : (
          <Copy size={14} strokeWidth={2} aria-hidden="true" />
        )}
      </button>

      {/* ================================================================
          SCREEN READER FEEDBACK
          ================================================================ */}

      <span className="sr-only" aria-live="polite">
        {copied ? "Code copied to clipboard." : ""}
      </span>
    </div>
  )
}
