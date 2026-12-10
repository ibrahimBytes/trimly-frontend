// src/components/links/UrlShortener.tsx

import { useEffect, useRef, useState } from "react"

import {
  Check,
  ChevronDown,
  ChevronUp,
  Clock3,
  Copy,
  ExternalLink,
  Link2,
  QrCode,
  Share2,
} from "lucide-react"

import { apiFetch, ApiError } from "@/api/apiClient"

import { ShortLink } from "@/types"
import { useAuth } from "@/auth/AuthContext"
import { useTactile } from "@/hooks/useTactile"
import { QRCodeModal } from "@/components/common/QRCodeModal"

interface Props {
  onLinkCreated: (link: ShortLink) => void
}

interface URLResponse {
  shortUrl: string
  shortCode: string
  longUrl: string
  expirationTime: string | null
  createdAt?: string | null
  active?: boolean
  clicks?: number
}

export function UrlShortener({ onLinkCreated }: Props) {
  const { user } = useAuth()
  const tactile = useTactile()

  const [url, setUrl] = useState("")

  const [error, setError] = useState("")

  const [loading, setLoading] = useState(false)

  const [result, setResult] = useState<ShortLink | null>(null)

  const [qrOpen, setQrOpen] = useState(false)

  const [copied, setCopied] = useState(false)

  const [shared, setShared] = useState(false)

  const [customOpen, setCustomOpen] = useState(false)

  const [customAlias, setCustomAlias] = useState("")

  const [expirationDate, setExpirationDate] = useState("")

  const inputRef = useRef<HTMLInputElement>(null)

  const resultRef = useRef<HTMLDivElement>(null)

  const defaultExpirationAppliedRef = useRef(false)

  const copyTimeoutRef = useRef<number | null>(null)

  const shareTimeoutRef = useRef<number | null>(null)

  // ============================================================
  // DATE HELPERS
  // ============================================================

  function dateAfterDays(days: number): string {
    const date = new Date()

    date.setHours(12, 0, 0, 0)

    date.setDate(date.getDate() + days)

    const year = date.getFullYear()

    const month = String(date.getMonth() + 1).padStart(2, "0")

    const day = String(date.getDate()).padStart(2, "0")

    return `${year}-${month}-${day}`
  }

  function formatExpirationDate(value: string): string {
    if (!value) {
      return ""
    }

    const date = new Date(`${value}T23:59:59`)

    if (Number.isNaN(date.getTime())) {
      return ""
    }

    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })
  }

  /*
   * Expiration must be in the future.
   * Tomorrow is therefore the earliest valid date.
   */
  const tomorrow = dateAfterDays(1)

  // ============================================================
  // DEFAULT EXPIRATION
  // ============================================================

  useEffect(() => {
    if (defaultExpirationAppliedRef.current || !user) {
      return
    }

    const defaultExpiration = user.defaultLinkExpiration

    if (!defaultExpiration) {
      return
    }

    switch (defaultExpiration) {
      case "7d":
        setExpirationDate(dateAfterDays(7))
        break

      case "30d":
        setExpirationDate(dateAfterDays(30))
        break

      case "90d":
        setExpirationDate(dateAfterDays(90))
        break

      case "1y":
        setExpirationDate(dateAfterDays(365))
        break

      case "never":
      default:
        setExpirationDate("")
        break
    }

    defaultExpirationAppliedRef.current = true
  }, [user])

  // ============================================================
  // CLEANUP
  // ============================================================

  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current !== null) {
        window.clearTimeout(copyTimeoutRef.current)
      }

      if (shareTimeoutRef.current !== null) {
        window.clearTimeout(shareTimeoutRef.current)
      }
    }
  }, [])

  // ============================================================
  // CLEAR RESULT
  // ============================================================

  function clearResultState() {
    if (result) {
      setResult(null)
    }

    if (copied) {
      setCopied(false)
    }

    if (shared) {
      setShared(false)
    }

    if (error) {
      setError("")
    }

    if (qrOpen) {
      setQrOpen(false)
    }
  }

  // ============================================================
  // URL VALIDATION
  // ============================================================

  function isValidUrl(value: string): boolean {
    try {
      const normalized =
        value.startsWith("http://") || value.startsWith("https://")
          ? value
          : `https://${value}`

      const parsed = new URL(normalized)

      return parsed.protocol === "http:" || parsed.protocol === "https:"
    } catch {
      return false
    }
  }

  function normalizeUrl(value: string): string {
    const trimmed = value.trim()

    if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
      return trimmed
    }

    return `https://${trimmed}`
  }

  // ============================================================
  // CUSTOM ALIAS VALIDATION
  // ============================================================

  function isValidCustomAlias(value: string): boolean {
    if (!value) {
      return true
    }

    return /^[a-zA-Z0-9_-]{1,8}$/.test(value)
  }

  // ============================================================
  // CREATE SHORT URL
  // ============================================================

  async function handleShorten() {
    const trimmedUrl = url.trim()

    const trimmedAlias = customAlias.trim()

    // ----------------------------------------------------------
    // URL
    // ----------------------------------------------------------

    if (!trimmedUrl) {
      setError("Paste a URL to continue.")

      tactile.warning()

      inputRef.current?.focus()

      return
    }

    if (!isValidUrl(trimmedUrl)) {
      setError("That doesn’t look like a valid URL.")

      tactile.warning()

      inputRef.current?.focus()

      return
    }

    // ----------------------------------------------------------
    // ALIAS
    // ----------------------------------------------------------

    if (!isValidCustomAlias(trimmedAlias)) {
      setError(
        "Use up to 8 letters, numbers, dashes, or underscores for your custom alias.",
      )

      tactile.warning()

      return
    }

    // ----------------------------------------------------------
    // EXPIRATION
    // ----------------------------------------------------------

    if (expirationDate) {
      const selectedDate = new Date(`${expirationDate}T23:59:59`)

      const now = new Date()

      if (Number.isNaN(selectedDate.getTime()) || selectedDate <= now) {
        setError("Choose a future expiration date.")

        tactile.warning()

        return
      }
    }

    const longUrl = normalizeUrl(trimmedUrl)

    setError("")
    setResult(null)
    setCopied(false)
    setShared(false)
    setQrOpen(false)
    setLoading(true)

    tactile.medium()

    try {
      const expirationTime = expirationDate
        ? `${expirationDate}T23:59:59`
        : null

      const requestBody = {
        longUrl,
        customAlias: trimmedAlias || null,
        expirationTime,
      }

      const data = await apiFetch<URLResponse>("/api/urls", {
        method: "POST",
        body: JSON.stringify(requestBody),
      })

      // --------------------------------------------------------
      // RESPONSE VALIDATION
      // --------------------------------------------------------

      if (!data || !data.shortCode || !data.shortUrl) {
        console.error("Invalid URL shortening response:", data)

        setError("Trimly received an invalid response from the server.")

        tactile.warning()

        return
      }

      // --------------------------------------------------------
      // CREATED DATE
      // --------------------------------------------------------

      const createdAt = data.createdAt
        ? new Date(data.createdAt).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })
        : new Date().toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })

      // --------------------------------------------------------
      // STATUS
      // --------------------------------------------------------

      const isExpired =
        !data.active ||
        (data.expirationTime !== null &&
          new Date(data.expirationTime) < new Date())

      // --------------------------------------------------------
      // BACKEND → FRONTEND
      // --------------------------------------------------------

      const shortLink: ShortLink = {
        id: data.shortCode,

        alias: data.shortCode,

        destination: data.longUrl.replace(/^https?:\/\//, ""),

        clicks: data.clicks ?? 0,

        status: isExpired ? "expired" : "active",

        createdAt,

        title: trimmedAlias || data.shortCode,

        /*
         * Backend owns the generated short URL.
         * Never reconstruct it here.
         */
        shortUrl: data.shortUrl,
      }

      // --------------------------------------------------------
      // SUCCESS
      // --------------------------------------------------------

      setResult(shortLink)

      onLinkCreated(shortLink)

      tactile.success()

      // --------------------------------------------------------
      // RESET FORM
      // --------------------------------------------------------

      setUrl("")
      setCustomAlias("")
      setExpirationDate("")
      setCustomOpen(false)

      // --------------------------------------------------------
      // SCROLL RESULT INTO VIEW
      // --------------------------------------------------------

      window.setTimeout(() => {
        resultRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "nearest",
        })
      }, 60)
    } catch (err) {
      console.error("Failed to create short URL:", err)

      // --------------------------------------------------------
      // AUTH
      // --------------------------------------------------------

      if (err instanceof ApiError && err.status === 401) {
        setError("Your session has expired. Please sign in again.")

        tactile.warning()

        return
      }

      // --------------------------------------------------------
      // BAD REQUEST
      // --------------------------------------------------------

      if (err instanceof ApiError && err.status === 400) {
        setError(err.message || "The URL or custom options are invalid.")

        tactile.warning()

        return
      }

      // --------------------------------------------------------
      // ALIAS CONFLICT
      // --------------------------------------------------------

      if (err instanceof ApiError && err.status === 409) {
        setError("That alias is already in use. Try another one.")

        tactile.warning()

        return
      }

      // --------------------------------------------------------
      // RATE LIMIT
      // --------------------------------------------------------

      if (err instanceof ApiError && err.status === 429) {
        setError("Too many requests. Please wait a moment and try again.")

        tactile.warning()

        return
      }

      // --------------------------------------------------------
      // SERVER ERROR
      // --------------------------------------------------------

      if (err instanceof ApiError && err.status >= 500) {
        setError("Trimly encountered a server error. Please try again.")

        tactile.warning()

        return
      }

      // --------------------------------------------------------
      // NETWORK / UNKNOWN
      // --------------------------------------------------------

      setError("Unable to connect to Trimly. Make sure the backend is running.")

      tactile.warning()
    } finally {
      setLoading(false)
    }
  }

  // ============================================================
  // COPY
  // ============================================================

  async function handleCopy() {
    if (!result) {
      return
    }

    const shortUrl = resultUrl(result)

    if (!shortUrl) {
      setError("Short URL is unavailable.")

      tactile.warning()

      return
    }

    try {
      if (typeof navigator.clipboard?.writeText !== "function") {
        throw new Error("Clipboard API unavailable")
      }

      await navigator.clipboard.writeText(shortUrl)

      setCopied(true)
      setShared(false)
      setError("")

      tactile.success()

      if (copyTimeoutRef.current !== null) {
        window.clearTimeout(copyTimeoutRef.current)
      }

      copyTimeoutRef.current = window.setTimeout(() => {
        setCopied(false)

        copyTimeoutRef.current = null
      }, 2000)
    } catch (err) {
      console.error("Failed to copy short URL:", err)

      setError("Unable to copy the short URL.")

      tactile.warning()
    }
  }

  // ============================================================
  // SHARE
  // ============================================================

  async function handleShare() {
    if (!result) {
      return
    }

    const shortUrl = resultUrl(result)

    if (!shortUrl) {
      setError("Short URL is unavailable.")

      tactile.warning()

      return
    }

    if (typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: "Trimly short link",
          text: "Here is a shortened link from Trimly.",
          url: shortUrl,
        })

        setShared(true)
        setCopied(false)
        setError("")

        tactile.success()

        if (shareTimeoutRef.current !== null) {
          window.clearTimeout(shareTimeoutRef.current)
        }

        shareTimeoutRef.current = window.setTimeout(() => {
          setShared(false)

          shareTimeoutRef.current = null
        }, 1800)

        return
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return
        }

        console.error("Failed to share short URL:", err)
      }
    }

    // Clipboard fallback.
    await handleCopy()
  }

  // ============================================================
  // EXPIRATION
  // ============================================================

  function selectExpiration(days: number | null) {
    tactile.light()

    if (days === null) {
      setExpirationDate("")
    } else {
      setExpirationDate(dateAfterDays(days))
    }

    if (result) {
      setResult(null)
    }

    if (qrOpen) {
      setQrOpen(false)
    }

    if (error) {
      setError("")
    }
  }

  function clearExpiration() {
    tactile.light()

    setExpirationDate("")

    if (result) {
      setResult(null)
    }

    if (qrOpen) {
      setQrOpen(false)
    }

    if (error) {
      setError("")
    }
  }

  // ============================================================
  // RESULT URL
  // ============================================================

  const shortUrl = result ? resultUrl(result) : ""

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <div className="w-full">
      {/* ======================================================
          PRIMARY URL INPUT
      ====================================================== */}

      <div
        className="
          overflow-hidden
          rounded-xl
          border
          border-[#D2D2D7]
          bg-white
          shadow-[0_2px_8px_rgba(0,0,0,0.035)]
          transition-all
          duration-200
          focus-within:border-[#B8B8BD]
          focus-within:shadow-[0_4px_18px_rgba(0,0,0,0.06)]
        "
      >
        <div
          className="
            flex
            flex-col
            sm:flex-row
          "
        >
          {/* URL */}

          <div className="relative flex-1">
            <input
              ref={inputRef}
              type="url"
              value={url}
              onChange={(event) => {
                setUrl(event.target.value)

                clearResultState()
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !loading) {
                  void handleShorten()
                }
              }}
              placeholder="Paste a long URL"
              className="
                h-[54px]
                w-full
                bg-white
                px-4
                text-[15px]
                tracking-[-0.01em]
                text-[#1D1D1F]
                outline-none
                placeholder:text-[#A1A1A6]
              "
              aria-label="Long URL to shorten"
              aria-describedby={error ? "url-error" : undefined}
              aria-invalid={!!error}
              autoComplete="url"
              autoCorrect="off"
              spellCheck={false}
              inputMode="url"
              disabled={loading}
            />
          </div>

          {/* ACTION */}

          <button
            type="button"
            onClick={() => void handleShorten()}
            disabled={loading}
            className="
              tactile-button
              relative
              h-[54px]
              shrink-0
              border-t
              border-[#D2D2D7]
              bg-[#147A4A]
              px-7
              text-[14px]
              font-semibold
              tracking-[-0.01em]
              text-white
              transition-all
              duration-150
              hover:bg-[#126C42]
              active:bg-[#0F5D39]
              disabled:cursor-not-allowed
              disabled:opacity-60
              sm:border-l
              sm:border-t-0
            "
          >
            {loading ? (
              <span
                className="
                  flex
                  items-center
                  justify-center
                  gap-2
                "
              >
                <span
                  className="
                    h-3
                    w-3
                    animate-spin
                    rounded-full
                    border
                    border-white/40
                    border-t-white
                  "
                />
                Shortening…
              </span>
            ) : (
              "Shorten URL"
            )}
          </button>
        </div>
      </div>

      {/* ======================================================
          ERROR
      ====================================================== */}

      {error && (
        <p
          id="url-error"
          className="
            animate-trimly-enter
            mt-2.5
            text-left
            text-xs
            font-medium
            text-red-500
          "
          role="alert"
        >
          {error}
        </p>
      )}

      {/* ======================================================
          CUSTOMIZE TOGGLE
      ====================================================== */}

      <button
        type="button"
        onClick={() => {
          tactile.light()

          setCustomOpen((current) => !current)
        }}
        className="
          tactile-button
          mx-auto
          mt-4
          flex
          items-center
          gap-1.5
          text-[11px]
          font-medium
          text-[#6E6E73]
          transition-colors
          hover:text-[#1D1D1F]
        "
        aria-expanded={customOpen}
        aria-controls="custom-options-panel"
      >
        <span
          className="
            flex
            h-5
            w-5
            items-center
            justify-center
            rounded-full
            bg-[#F5F5F7]
            text-[#86868B]
          "
        >
          {customOpen ? <ChevronUp size={11} /> : <ChevronDown size={11} />}
        </span>

        <span>{customOpen ? "Hide options" : "Customize"}</span>

        {!customOpen && (
          <span
            className="
              text-[10px]
              text-[#A1A1A6]
            "
          >
            Alias · Expiration
          </span>
        )}
      </button>

      {/* ======================================================
          CUSTOM OPTIONS
      ====================================================== */}

      {customOpen && (
        <div
          id="custom-options-panel"
          className="
            animate-trimly-panel
            mt-3
            overflow-hidden
            rounded-2xl
            border
            border-[#E5E5E7]
            bg-[#FAFAFA]
          "
        >
          {/* --------------------------------------------------
              HEADER
          -------------------------------------------------- */}

          <div
            className="
              px-5
              pb-4
              pt-5
              sm:px-6
            "
          >
            <div
              className="
                flex
                items-center
                justify-between
              "
            >
              <div>
                <h3
                  className="
                    text-[13px]
                    font-semibold
                    tracking-[-0.01em]
                    text-[#1D1D1F]
                  "
                >
                  Customize
                </h3>

                <p
                  className="
                    mt-1
                    text-[11px]
                    text-[#86868B]
                  "
                >
                  Optional link settings
                </p>
              </div>

              <Link2 size={15} strokeWidth={1.7} className="text-[#A1A1A6]" />
            </div>
          </div>

          {/* --------------------------------------------------
              SETTINGS
          -------------------------------------------------- */}

          <div
            className="
              border-t
              border-[#E5E5E7]
              bg-white
            "
          >
            {/* ==================================================
                CUSTOM ALIAS
            ================================================== */}

            <div
              className="
                px-5
                py-5
                sm:px-6
              "
            >
              <div
                className="
                  mb-3
                  flex
                  items-center
                  justify-between
                "
              >
                <label
                  htmlFor="custom-alias"
                  className="
                    text-[12px]
                    font-medium
                    text-[#1D1D1F]
                  "
                >
                  Custom alias
                </label>

                <span
                  className="
                    text-[10px]
                    tabular-nums
                    text-[#A1A1A6]
                  "
                >
                  {customAlias.length}/8
                </span>
              </div>

              {/* Minimal URL field */}

              <div
                className="
                  flex
                  h-11
                  items-center
                  border-b
                  border-[#D2D2D7]
                  transition-colors
                  focus-within:border-[#1D1D1F]
                "
              >
                <span
                  className="
                    shrink-0
                    font-mono
                    text-[12px]
                    text-[#A1A1A6]
                  "
                >
                  trimly.app/
                </span>

                <input
                  id="custom-alias"
                  type="text"
                  value={customAlias}
                  maxLength={8}
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  onChange={(event) => {
                    const value = event.target.value

                    if (value === "" || /^[a-zA-Z0-9_-]{0,8}$/.test(value)) {
                      setCustomAlias(value)

                      if (result) {
                        setResult(null)
                      }

                      if (qrOpen) {
                        setQrOpen(false)
                      }

                      if (error) {
                        setError("")
                      }
                    }
                  }}
                  placeholder="your-link"
                  disabled={loading}
                  className="
                    min-w-0
                    flex-1
                    bg-transparent
                    px-2
                    font-mono
                    text-[13px]
                    font-medium
                    tracking-[-0.01em]
                    text-[#1D1D1F]
                    outline-none
                    placeholder:text-[#B8B8BD]
                  "
                />

                {customAlias && (
                  <button
                    type="button"
                    onClick={() => {
                      tactile.light()

                      setCustomAlias("")

                      if (result) {
                        setResult(null)
                      }

                      if (qrOpen) {
                        setQrOpen(false)
                      }

                      if (error) {
                        setError("")
                      }
                    }}
                    className="
                      tactile-button
                      flex
                      h-6
                      w-6
                      shrink-0
                      items-center
                      justify-center
                      rounded-full
                      text-[#A1A1A6]
                      transition-colors
                      hover:bg-[#F5F5F7]
                      hover:text-[#424245]
                    "
                    aria-label="Clear custom alias"
                  >
                    ×
                  </button>
                )}
              </div>

              <p
                className="
                  mt-2
                  text-[10px]
                  text-[#A1A1A6]
                "
              >
                Letters, numbers, dashes and underscores
              </p>
            </div>

            {/* ==================================================
                DIVIDER
            ================================================== */}

            <div
              className="
                mx-5
                border-t
                border-[#EDEDEF]
                sm:mx-6
              "
            />

            {/* ==================================================
                EXPIRATION
            ================================================== */}

            <div
              className="
                px-5
                py-5
                sm:px-6
              "
            >
              <div
                className="
                  mb-3
                  flex
                  items-center
                  justify-between
                "
              >
                <div>
                  <label
                    htmlFor="expiration-date"
                    className="
                      text-[12px]
                      font-medium
                      text-[#1D1D1F]
                    "
                  >
                    Expiration
                  </label>

                  <p
                    className="
                      mt-1
                      text-[10px]
                      text-[#A1A1A6]
                    "
                  >
                    {expirationDate
                      ? `Expires ${formatExpirationDate(expirationDate)}`
                      : "Never expires"}
                  </p>
                </div>
              </div>

              {/* =================================================
                  EXPIRATION SEGMENT
              ================================================= */}

              <div
                className="
                  flex
                  h-9
                  items-center
                  rounded-lg
                  bg-[#F5F5F7]
                  p-0.5
                "
              >
                {[
                  {
                    label: "Never",
                    days: null,
                  },
                  {
                    label: "7 days",
                    days: 7,
                  },
                  {
                    label: "30 days",
                    days: 30,
                  },
                  {
                    label: "90 days",
                    days: 90,
                  },
                ].map((option) => {
                  const optionDate =
                    option.days === null ? "" : dateAfterDays(option.days)

                  const selected =
                    option.days === null
                      ? !expirationDate
                      : expirationDate === optionDate

                  return (
                    <button
                      key={option.label}
                      type="button"
                      disabled={loading}
                      onClick={() => selectExpiration(option.days)}
                      className={[
                        `
                          tactile-button
                          h-full
                          flex-1
                          rounded-md
                          px-1.5
                          text-[10px]
                          font-medium
                          transition-all
                          duration-150
                        `,
                        selected
                          ? `
                            bg-white
                            text-[#1D1D1F]
                            shadow-[0_1px_3px_rgba(0,0,0,0.08)]
                          `
                          : `
                            text-[#86868B]
                            hover:text-[#424245]
                          `,
                      ].join(" ")}
                    >
                      {option.label}
                    </button>
                  )
                })}
              </div>

              {/* =================================================
                  DATE FIELD
              ================================================= */}

              <div
                className="
                  mt-4
                  flex
                  h-10
                  items-center
                  border-b
                  border-[#D2D2D7]
                  transition-colors
                  focus-within:border-[#1D1D1F]
                "
              >
                <Clock3
                  size={14}
                  strokeWidth={1.6}
                  className="
                    mr-2.5
                    shrink-0
                    text-[#A1A1A6]
                  "
                />

                <input
                  id="expiration-date"
                  type="date"
                  value={expirationDate}
                  min={tomorrow}
                  onChange={(event) => {
                    tactile.light()

                    setExpirationDate(event.target.value)

                    if (result) {
                      setResult(null)
                    }

                    if (qrOpen) {
                      setQrOpen(false)
                    }

                    if (error) {
                      setError("")
                    }
                  }}
                  disabled={loading}
                  className="
                    h-full
                    min-w-0
                    flex-1
                    bg-transparent
                    text-[12px]
                    font-medium
                    text-[#1D1D1F]
                    outline-none
                  "
                />

                {expirationDate && (
                  <button
                    type="button"
                    onClick={clearExpiration}
                    className="
                      tactile-button
                      flex
                      h-6
                      w-6
                      items-center
                      justify-center
                      rounded-full
                      text-[#A1A1A6]
                      transition-colors
                      hover:bg-[#F5F5F7]
                      hover:text-[#424245]
                    "
                    aria-label="Clear expiration date"
                  >
                    ×
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================
          SUCCESS RESULT
      ====================================================== */}

      {result && !loading && (
        <div
          ref={resultRef}
          className="
            animate-trimly-success
            mt-5
            overflow-hidden
            rounded-xl
            border
            border-[#E5E5E7]
            bg-white
            shadow-[0_4px_18px_rgba(0,0,0,0.045)]
          "
        >
          {/* SUCCESS HEADER */}

          <div
            className="
              flex
              items-center
              gap-2.5
              border-b
              border-[#EDEDEF]
              px-4
              py-3
            "
          >
            <span
              className="
                flex
                h-5
                w-5
                shrink-0
                items-center
                justify-center
                rounded-full
                bg-[#147A4A]
              "
            >
              <Check size={11} strokeWidth={3} className="text-white" />
            </span>

            <span
              className="
                text-[12px]
                font-semibold
                text-[#1D1D1F]
              "
            >
              Short link created
            </span>
          </div>

          {/* URL */}

          <div
            className="
              flex
              min-w-0
              items-center
              gap-3
              px-4
              py-4
            "
          >
            <span
              className="
                min-w-0
                flex-1
                truncate
                font-mono-url
                text-[13px]
                font-medium
                text-[#1D1D1F]
              "
              title={shortUrl}
            >
              {shortUrl}
            </span>

            <button
              type="button"
              onClick={() => void handleCopy()}
              className="
                tactile-button
                flex
                h-7
                w-7
                shrink-0
                items-center
                justify-center
                rounded-full
                text-[#86868B]
                transition-all
                hover:bg-[#F5F5F7]
                hover:text-[#1D1D1F]
              "
              aria-label="Copy short URL"
            >
              {copied ? (
                <Check size={14} strokeWidth={2.5} className="text-[#147A4A]" />
              ) : (
                <Copy size={14} />
              )}
            </button>
          </div>

          {/* ACTIONS */}

          <div
            className="
              grid
              grid-cols-4
              border-t
              border-[#EDEDEF]
            "
          >
            {/* COPY */}

            <button
              type="button"
              onClick={() => void handleCopy()}
              className="
                tactile-button
                flex
                items-center
                justify-center
                gap-2
                border-r
                border-[#EDEDEF]
                py-3
                text-[12px]
                font-medium
                text-[#424245]
                transition-colors
                hover:bg-[#FAFAFA]
              "
            >
              {copied ? (
                <Check size={13} strokeWidth={2.5} className="text-[#147A4A]" />
              ) : (
                <Copy size={13} />
              )}

              {copied ? "Copied" : "Copy"}
            </button>

            {/* OPEN */}

            <a
              href={shortUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => tactile.light()}
              className="
                tactile-button
                flex
                items-center
                justify-center
                gap-2
                border-r
                border-[#EDEDEF]
                py-3
                text-[12px]
                font-medium
                text-[#424245]
                transition-colors
                hover:bg-[#FAFAFA]
              "
            >
              <ExternalLink size={13} />
              Open
            </a>

            {/* QR CODE */}

            <button
              type="button"
              onClick={() => {
                tactile.light()
                setQrOpen(true)
              }}
              className="
                tactile-button
                flex
                items-center
                justify-center
                gap-2
                border-r
                border-[#EDEDEF]
                py-3
                text-[12px]
                font-medium
                text-[#424245]
                transition-colors
                hover:bg-[#FAFAFA]
              "
              aria-label="Show QR code"
            >
              <QrCode size={13} strokeWidth={1.8} />
              QR Code
            </button>

            {/* SHARE */}

            <button
              type="button"
              onClick={() => void handleShare()}
              className="
                tactile-button
                flex
                items-center
                justify-center
                gap-2
                py-3
                text-[12px]
                font-medium
                text-[#424245]
                transition-colors
                hover:bg-[#FAFAFA]
              "
            >
              {shared ? (
                <Check size={13} strokeWidth={2.5} className="text-[#147A4A]" />
              ) : (
                <Share2 size={13} />
              )}

              {shared ? "Shared" : "Share"}
            </button>
          </div>
        </div>
      )}

      {/* ======================================================
          QR CODE MODAL
      ====================================================== */}

      <QRCodeModal
        open={qrOpen}
        shortUrl={shortUrl}
        onClose={() => {
          setQrOpen(false)
        }}
      />
    </div>
  )
}

// ================================================================
// HELPERS
// ================================================================

function resultUrl(link: ShortLink): string {
  /*
   * Backend is the source of truth.
   * Never reconstruct the short URL on the frontend.
   */
  return link.shortUrl ?? ""
}
