import { WORKSPACE_HOME } from "@/workspacePath"
// src/pages/LinkDetailPage.tsx

import { useCallback, useEffect, useState, type ReactNode } from "react"

import {
  AlertCircle,
  ArrowLeft,
  BarChart3,
  Check,
  Clock3,
  Copy,
  ExternalLink,
  Link2,
  MousePointerClick,
  QrCode,
  RefreshCw,
  Share2,
} from "lucide-react"

import { useNavigate, useParams, useSearchParams } from "react-router-dom"

import { apiFetch, ApiError } from "@/api/apiClient"

import { QRCodeModal } from "@/components/common/QRCodeModal"

import { useTactile } from "@/hooks/useTactile"

// ================================================================
// TYPES
// ================================================================

interface URLResponse {
  shortUrl: string
  shortCode: string
  longUrl: string
  expirationTime: string | null
  createdAt: string | null
  active: boolean
  clicks: number
}

interface AnalyticsPoint {
  date: string
  clicks: number
}

interface LinkAnalyticsResponse {
  shortUrl: string
  totalClicks: number
  clicksToday: number
  dailyClicks: AnalyticsPoint[]
  recentClicks: unknown[]
}

// ================================================================
// HELPERS
// ================================================================

function formatDateTime(value: string | null): string {
  if (!value) {
    return "—"
  }

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return "—"
  }

  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  })
}

function formatExpiration(value: string | null): string {
  if (!value) {
    return "Never"
  }

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return "—"
  }

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

function formatAnalyticsDate(value: string): string {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return value
  }

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  })
}

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    switch (error.status) {
      case 401:
        return "Your session has expired. Please sign in again."

      case 403:
        return "You are not allowed to view this link."

      case 404:
        return "This short link does not exist or does not belong to your account."

      case 429:
        return "Too many requests. Please wait a moment and try again."

      default:
        if (error.status >= 500) {
          return "The Trimly server encountered an error. Please try again."
        }

        return error.message || "Unable to load link details."
    }
  }

  if (error instanceof TypeError) {
    return "Unable to connect to Trimly. Make sure the backend is running."
  }

  if (error instanceof Error) {
    return error.message
  }

  return "Unable to load link details."
}

function isValidURLResponse(data: unknown): data is URLResponse {
  if (typeof data !== "object" || data === null) {
    return false
  }

  const value = data as Record<string, unknown>

  return (
    typeof value.shortUrl === "string" &&
    typeof value.shortCode === "string" &&
    typeof value.longUrl === "string" &&
    (value.expirationTime === null ||
      typeof value.expirationTime === "string") &&
    (value.createdAt === null || typeof value.createdAt === "string") &&
    typeof value.active === "boolean" &&
    typeof value.clicks === "number"
  )
}

function isValidAnalyticsResponse(
  data: unknown,
): data is LinkAnalyticsResponse {
  if (typeof data !== "object" || data === null) {
    return false
  }

  const value = data as Record<string, unknown>

  if (
    typeof value.shortUrl !== "string" ||
    typeof value.totalClicks !== "number" ||
    typeof value.clicksToday !== "number"
  ) {
    return false
  }

  if (!Array.isArray(value.dailyClicks)) {
    return false
  }

  if (!Array.isArray(value.recentClicks)) {
    return false
  }

  return value.dailyClicks.every((point) => {
    if (typeof point !== "object" || point === null) {
      return false
    }

    const item = point as Record<string, unknown>

    return typeof item.date === "string" && typeof item.clicks === "number"
  })
}

function isExpired(link: URLResponse): boolean {
  return (
    !link.active ||
    (link.expirationTime !== null && new Date(link.expirationTime) < new Date())
  )
}

// ================================================================
// STYLES
// ================================================================

const primaryButtonClassName = `
  inline-flex
  min-h-10
  items-center
  justify-center
  gap-2
  rounded-[10px]
  bg-[#1D1D1F]
  px-4
  text-[13px]
  font-medium
  text-white
  transition
  duration-150
  hover:bg-[#333336]
  active:scale-[0.985]
  focus:outline-none
  focus-visible:ring-2
  focus-visible:ring-[#1D1D1F]/25
  focus-visible:ring-offset-2
  disabled:pointer-events-none
  disabled:opacity-50
`

const secondaryButtonClassName = `
  inline-flex
  min-h-10
  items-center
  justify-center
  gap-2
  rounded-[10px]
  border
  border-[#D2D2D7]
  bg-white
  px-4
  text-[13px]
  font-medium
  text-[#1D1D1F]
  transition
  duration-150
  hover:border-[#C7C7CC]
  hover:bg-[#F5F5F7]
  active:scale-[0.985]
  focus:outline-none
  focus-visible:ring-2
  focus-visible:ring-[#1D1D1F]/20
  focus-visible:ring-offset-2
  disabled:pointer-events-none
  disabled:opacity-50
`

const backButtonClassName = `
  inline-flex
  min-h-9
  items-center
  gap-2
  rounded-lg
  px-1
  text-[13px]
  font-medium
  text-[#6E6E73]
  transition-colors
  duration-150
  hover:text-[#1D1D1F]
  focus:outline-none
  focus-visible:ring-2
  focus-visible:ring-[#1D1D1F]/20
  focus-visible:ring-offset-2
`

// ================================================================
// ANALYTICS PANEL
// ================================================================

interface LinkAnalyticsPanelProps {
  analytics: LinkAnalyticsResponse | null
  loading: boolean
  error: string
  onRetry: () => void
}

function LinkAnalyticsPanel({
  analytics,
  loading,
  error,
  onRetry,
}: LinkAnalyticsPanelProps) {
  if (loading) {
    return (
      <section
        aria-busy="true"
        aria-label="Loading analytics"
        className="
          mx-auto
          mt-8
          max-w-3xl
          border-y
          border-[#E5E5E7]
          py-20
        "
      >
        <div className="flex flex-col items-center text-center">
          <div
            className="
              h-5
              w-5
              animate-spin
              rounded-full
              border-2
              border-[#D2D2D7]
              border-t-[#1D1D1F]
            "
            aria-hidden="true"
          />

          <p className="mt-5 text-[14px] font-medium text-[#1D1D1F]">
            Loading analytics…
          </p>

          <p className="mt-1.5 text-[13px] text-[#86868B]">
            Preparing your click activity.
          </p>
        </div>
      </section>
    )
  }

  if (error) {
    return (
      <section
        role="alert"
        className="
          mx-auto
          mt-8
          max-w-3xl
          rounded-[20px]
          border
          border-[#E5E5E7]
          bg-[#FAFAFA]
          px-5
          py-16
          text-center
          sm:py-20
        "
      >
        <div
          className="
            mx-auto
            flex
            h-11
            w-11
            items-center
            justify-center
            rounded-full
            bg-white
            text-[#6E6E73]
            ring-1
            ring-[#E5E5E7]
          "
          aria-hidden="true"
        >
          <AlertCircle size={18} strokeWidth={1.8} />
        </div>

        <h2
          className="
            mt-5
            text-[20px]
            font-semibold
            tracking-[-0.03em]
            text-[#1D1D1F]
          "
        >
          Analytics unavailable
        </h2>

        <p
          className="
            mx-auto
            mt-2
            max-w-md
            text-[14px]
            leading-6
            text-[#6E6E73]
          "
        >
          {error}
        </p>

        <button
          type="button"
          onClick={onRetry}
          className={`${primaryButtonClassName} mx-auto mt-6`}
        >
          <RefreshCw size={14} strokeWidth={1.8} aria-hidden="true" />
          Try again
        </button>
      </section>
    )
  }

  if (!analytics) {
    return (
      <section
        className="
          mx-auto
          mt-8
          max-w-3xl
          rounded-[20px]
          border
          border-[#E5E5E7]
          bg-[#FAFAFA]
          px-5
          py-16
          text-center
        "
      >
        <BarChart3
          size={24}
          strokeWidth={1.5}
          className="mx-auto text-[#D2D2D7]"
        />

        <p className="mt-3 text-[13px] font-medium text-[#6E6E73]">
          No analytics available.
        </p>
      </section>
    )
  }

  const points = analytics.dailyClicks

  const maxClicks = Math.max(...points.map((point) => point.clicks), 1)

  return (
    <section
      aria-label="Link analytics"
      className="
        mx-auto
        mt-8
        max-w-3xl
      "
    >
      {/* ========================================================
          ANALYTICS HEADER
          ======================================================== */}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <BarChart3
              size={18}
              strokeWidth={1.8}
              className="text-[#6E6E73]"
              aria-hidden="true"
            />

            <h2
              className="
                text-[20px]
                font-semibold
                tracking-[-0.03em]
                text-[#1D1D1F]
              "
            >
              Analytics
            </h2>
          </div>

          <p className="mt-1 text-[13px] text-[#86868B]">
            Click activity for this short link.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              onRetry()
            }}
            className="
              inline-flex
              h-9
              w-9
              items-center
              justify-center
              rounded-[9px]
              border
              border-[#D2D2D7]
              bg-white
              text-[#6E6E73]
              transition
              hover:bg-[#F5F5F7]
              hover:text-[#1D1D1F]
              focus:outline-none
              focus-visible:ring-2
              focus-visible:ring-[#1D1D1F]/20
            "
            aria-label="Refresh analytics"
            title="Refresh analytics"
          >
            <RefreshCw size={14} strokeWidth={1.8} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* ========================================================
          METRICS
          ======================================================== */}

      <div
        className="
          mt-6
          grid
          grid-cols-1
          gap-3
          sm:grid-cols-2
        "
      >
        {/* TOTAL CLICKS */}

        <div
          className="
            rounded-[16px]
            border
            border-[#E5E5E7]
            bg-white
            p-5
          "
        >
          <div
            className="
              flex
              h-9
              w-9
              items-center
              justify-center
              rounded-[10px]
              bg-[#F5F5F7]
              text-[#6E6E73]
            "
          >
            <MousePointerClick size={16} strokeWidth={1.7} aria-hidden="true" />
          </div>

          <p className="mt-4 text-[11px] font-medium text-[#86868B]">
            Total clicks
          </p>

          <p
            className="
              mt-1
              text-[28px]
              font-semibold
              leading-none
              tracking-[-0.04em]
              tabular-nums
              text-[#1D1D1F]
            "
          >
            {analytics.totalClicks.toLocaleString()}
          </p>

          <p className="mt-2 text-[11px] text-[#86868B]">
            All recorded activity
          </p>
        </div>

        {/* CLICKS TODAY */}

        <div
          className="
            rounded-[16px]
            border
            border-[#E5E5E7]
            bg-white
            p-5
          "
        >
          <div
            className="
              flex
              h-9
              w-9
              items-center
              justify-center
              rounded-[10px]
              bg-[#F5F5F7]
              text-[#6E6E73]
            "
          >
            <MousePointerClick size={16} strokeWidth={1.7} aria-hidden="true" />
          </div>

          <p className="mt-4 text-[11px] font-medium text-[#86868B]">
            Clicks today
          </p>

          <p
            className="
              mt-1
              text-[28px]
              font-semibold
              leading-none
              tracking-[-0.04em]
              tabular-nums
              text-[#1D1D1F]
            "
          >
            {analytics.clicksToday.toLocaleString()}
          </p>

          <p className="mt-2 text-[11px] text-[#86868B]">
            Activity recorded today
          </p>
        </div>
      </div>

      {/* ========================================================
          CLICK ACTIVITY
          ======================================================== */}

      <div
        className="
          mt-3
          rounded-[16px]
          border
          border-[#E5E5E7]
          bg-white
          p-5
        "
      >
        <div>
          <h3
            className="
              text-[14px]
              font-semibold
              text-[#1D1D1F]
            "
          >
            Click activity
          </h3>

          <p className="mt-1 text-[11px] text-[#86868B]">Daily clicks</p>
        </div>

        {points.every((point) => point.clicks === 0) ? (
          <div
            className="
              flex
              min-h-64
              items-center
              justify-center
              text-center
            "
          >
            <div>
              <BarChart3
                size={24}
                strokeWidth={1.5}
                className="mx-auto text-[#D2D2D7]"
                aria-hidden="true"
              />

              <p className="mt-3 text-[13px] font-medium text-[#6E6E73]">
                No click activity yet
              </p>

              <p className="mt-1 text-[11px] text-[#86868B]">
                Analytics will appear when visitors use this link.
              </p>
            </div>
          </div>
        ) : (
          <div className="mt-6">
            <div
              className="
                flex
                h-64
                items-end
                gap-1
                overflow-x-auto
                pb-8
              "
            >
              {points.map((point, index) => {
                const height = Math.max(
                  (point.clicks / maxClicks) * 100,
                  point.clicks > 0 ? 4 : 1,
                )

                return (
                  <div
                    key={`${point.date}-${index}`}
                    className="
                        group
                        flex
                        h-full
                        min-w-[24px]
                        flex-1
                        flex-col
                        justify-end
                      "
                    title={`${formatAnalyticsDate(
                      point.date,
                    )}: ${point.clicks.toLocaleString()} clicks`}
                  >
                    <div className="relative flex h-full items-end">
                      <div
                        className="
                            w-full
                            rounded-t-[5px]
                            bg-[#1D1D1F]
                            opacity-85
                            transition
                            duration-150
                            group-hover:opacity-100
                          "
                        style={{
                          height: `${height}%`,
                        }}
                      />
                    </div>

                    <span
                      className="
                          mt-2
                          truncate
                          text-center
                          text-[9px]
                          text-[#86868B]
                        "
                    >
                      {formatAnalyticsDate(point.date)}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

// ================================================================
// COMPONENT
// ================================================================

export function LinkDetailPage() {
  const navigate = useNavigate()

  const { alias } = useParams<{
    alias: string
  }>()

  const [searchParams] = useSearchParams()

  const tactile = useTactile()

  const activeTab =
    searchParams.get("tab") === "analytics" ? "analytics" : "details"

  const shortCode = alias ? decodeURIComponent(alias) : ""

  const [link, setLink] = useState<URLResponse | null>(null)

  const [loading, setLoading] = useState(true)

  const [refreshing, setRefreshing] = useState(false)

  const [error, setError] = useState("")

  const [copied, setCopied] = useState(false)

  const [shareFeedback, setShareFeedback] = useState(false)

  const [qrOpen, setQrOpen] = useState(false)

  const [analytics, setAnalytics] = useState<LinkAnalyticsResponse | null>(null)

  const [analyticsLoading, setAnalyticsLoading] = useState(false)

  const [analyticsError, setAnalyticsError] = useState("")

  // ============================================================
  // LOAD LINK DETAILS
  // ============================================================

  const loadLinkDetails = useCallback(
    async (isRefresh = false) => {
      if (!shortCode) {
        setError("Link not found.")

        setLoading(false)
        return
      }

      if (isRefresh) {
        setRefreshing(true)
      } else {
        setLoading(true)
      }

      setError("")

      try {
        const data = await apiFetch<URLResponse>(
          `/api/urls/${encodeURIComponent(shortCode)}/details`,
          {
            method: "GET",
          },
        )

        if (!isValidURLResponse(data)) {
          console.error("Invalid link details response:", data)

          throw new Error("The server returned an invalid link response.")
        }

        setLink(data)
      } catch (err) {
        console.error("Failed to load link details:", err)

        setLink(null)
        setError(getErrorMessage(err))
      } finally {
        setLoading(false)
        setRefreshing(false)
      }
    },
    [shortCode],
  )

  useEffect(() => {
    void loadLinkDetails()
  }, [loadLinkDetails])

  // ============================================================
  // LOAD ANALYTICS
  // ============================================================

  const loadAnalytics = useCallback(async () => {
    if (!shortCode) {
      return
    }

    setAnalyticsLoading(true)
    setAnalyticsError("")

    try {
      const data = await apiFetch<LinkAnalyticsResponse>(
        `/api/urls/${encodeURIComponent(shortCode)}/analytics`,
        {
          method: "GET",
        },
      )

      if (!isValidAnalyticsResponse(data)) {
        console.error("Invalid analytics response:", data)

        throw new Error("The server returned an invalid analytics response.")
      }

      setAnalytics(data)
    } catch (err) {
      console.error("Failed to load link analytics:", err)

      if (err instanceof ApiError) {
        if (err.status === 401) {
          setAnalyticsError("Your session has expired. Please sign in again.")
        } else if (err.status === 403) {
          setAnalyticsError(
            "You are not allowed to view analytics for this link.",
          )
        } else if (err.status === 404) {
          setAnalyticsError(
            "This short link does not exist or does not belong to your account.",
          )
        } else if (err.status === 429) {
          setAnalyticsError(
            "Too many requests. Please wait a moment and try again.",
          )
        } else if (err.status >= 500) {
          setAnalyticsError(
            "The Trimly server encountered an error. Please try again.",
          )
        } else {
          setAnalyticsError(err.message || "Unable to load analytics.")
        }
      } else if (err instanceof TypeError) {
        setAnalyticsError(
          "Unable to connect to Trimly. Make sure the backend is running.",
        )
      } else if (err instanceof Error) {
        setAnalyticsError(err.message)
      } else {
        setAnalyticsError("Unable to load analytics.")
      }
    } finally {
      setAnalyticsLoading(false)
    }
  }, [shortCode])

  useEffect(() => {
    if (activeTab === "analytics") {
      void loadAnalytics()
    }
  }, [activeTab, loadAnalytics])

  // ============================================================
  // COPY
  // ============================================================

  async function handleCopy() {
    if (!link?.shortUrl) {
      return
    }

    try {
      if (!navigator.clipboard) {
        throw new Error("Clipboard unavailable")
      }

      await navigator.clipboard.writeText(link.shortUrl)

      tactile.success()

      setCopied(true)
      setError("")

      window.setTimeout(() => {
        setCopied(false)
      }, 2200)
    } catch (err) {
      tactile.warning()

      console.error("Failed to copy short URL:", err)

      setError("Unable to copy the short URL.")
    }
  }

  // ============================================================
  // SHARE
  // ============================================================

  async function handleShare() {
    if (!link?.shortUrl) {
      return
    }

    if (navigator.share) {
      try {
        await navigator.share({
          title: "Trimly short link",
          text: "Here is a shortened link from Trimly.",
          url: link.shortUrl,
        })

        tactile.success()

        setShareFeedback(true)

        window.setTimeout(() => {
          setShareFeedback(false)
        }, 2200)

        return
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return
        }

        tactile.warning()

        console.error("Failed to share short URL:", err)
      }
    }

    await handleCopy()
  }

  // ============================================================
  // NAVIGATION
  // ============================================================

  function handleBackToLinks() {
    tactile.light()
    setQrOpen(false)
    navigate(WORKSPACE_HOME)
  }

  function handleTabChange(tab: "details" | "analytics") {
    tactile.light()

    setQrOpen(false)

    const encodedShortCode = encodeURIComponent(shortCode)

    if (tab === "analytics") {
      navigate(`/links/${encodedShortCode}?tab=analytics`)
    } else {
      navigate(`/links/${encodedShortCode}`)
    }
  }

  const expired = link ? isExpired(link) : false

  // ============================================================
  // PAGE SHELL
  // ============================================================

  const pageShell = (children: ReactNode) => (
    <main className="min-h-[calc(100vh-56px)] w-full bg-white text-[#1D1D1F]">
      <div
        className="
          mx-auto
          w-full
          max-w-5xl
          px-4
          py-5
          sm:px-6
          sm:py-8
          lg:px-8
          lg:py-10
        "
      >
        {children}
      </div>
    </main>
  )

  // ============================================================
  // LOADING
  // ============================================================

  if (loading) {
    return pageShell(
      <>
        <button
          type="button"
          onClick={handleBackToLinks}
          className={backButtonClassName}
        >
          <ArrowLeft size={15} strokeWidth={1.8} aria-hidden="true" />
          Back to links
        </button>

        <section
          aria-busy="true"
          aria-label="Loading link details"
          className="
            mx-auto
            mt-8
            max-w-3xl
            border-y
            border-[#E5E5E7]
            py-20
            sm:mt-12
          "
        >
          <div className="flex flex-col items-center text-center">
            <div
              className="
                h-5
                w-5
                animate-spin
                rounded-full
                border-2
                border-[#D2D2D7]
                border-t-[#1D1D1F]
              "
              aria-hidden="true"
            />

            <p className="mt-5 text-[14px] font-medium text-[#1D1D1F]">
              Loading link details…
            </p>

            <p className="mt-1.5 text-[13px] text-[#86868B]">
              Preparing your short link information.
            </p>
          </div>
        </section>
      </>,
    )
  }

  // ============================================================
  // ERROR
  // ============================================================

  if (error || !link) {
    return pageShell(
      <>
        <button
          type="button"
          onClick={handleBackToLinks}
          className={backButtonClassName}
        >
          <ArrowLeft size={15} strokeWidth={1.8} aria-hidden="true" />
          Back to links
        </button>

        <section
          role="alert"
          className="
            mx-auto
            mt-8
            max-w-3xl
            rounded-[20px]
            border
            border-[#E5E5E7]
            bg-[#FAFAFA]
            px-5
            py-16
            text-center
            sm:mt-12
            sm:py-20
          "
        >
          <div
            className="
              mx-auto
              flex
              h-11
              w-11
              items-center
              justify-center
              rounded-full
              bg-white
              text-[#6E6E73]
              ring-1
              ring-[#E5E5E7]
            "
            aria-hidden="true"
          >
            <AlertCircle size={18} strokeWidth={1.8} />
          </div>

          <h1
            className="
              mt-5
              text-[23px]
              font-semibold
              tracking-[-0.03em]
              text-[#1D1D1F]
            "
          >
            We couldn't load this link
          </h1>

          <p
            className="
              mx-auto
              mt-2
              max-w-md
              text-[14px]
              leading-6
              text-[#6E6E73]
            "
          >
            {error || "We could not find this short link."}
          </p>

          <div className="mt-6 flex flex-col justify-center gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={() => {
                tactile.light()
                void loadLinkDetails()
              }}
              className={primaryButtonClassName}
            >
              <RefreshCw size={14} strokeWidth={1.8} />
              Try again
            </button>

            <button
              type="button"
              onClick={handleBackToLinks}
              className={secondaryButtonClassName}
            >
              Back to links
            </button>
          </div>
        </section>
      </>,
    )
  }

  // ============================================================
  // SUCCESS
  // ============================================================

  return pageShell(
    <>
      {/* ========================================================
          TOP NAVIGATION
          ======================================================== */}

      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={handleBackToLinks}
          className={backButtonClassName}
        >
          <ArrowLeft size={15} strokeWidth={1.8} aria-hidden="true" />
          Back to links
        </button>

        <button
          type="button"
          onClick={() => {
            tactile.light()
            setQrOpen(false)
            void loadLinkDetails(true)
          }}
          disabled={refreshing}
          className="
            inline-flex
            min-h-9
            items-center
            gap-1.5
            rounded-lg
            px-2.5
            text-[12px]
            font-medium
            text-[#86868B]
            transition
            hover:bg-[#F5F5F7]
            hover:text-[#1D1D1F]
            focus:outline-none
            focus-visible:ring-2
            focus-visible:ring-[#1D1D1F]/20
            focus-visible:ring-offset-2
            disabled:opacity-50
          "
          aria-label="Refresh link details"
        >
          <RefreshCw
            size={13}
            strokeWidth={1.8}
            className={refreshing ? "animate-spin" : ""}
            aria-hidden="true"
          />

          <span className="hidden sm:inline">
            {refreshing ? "Refreshing…" : "Refresh"}
          </span>
        </button>
      </div>

      {/* ========================================================
          HEADER
          ======================================================== */}

      <header className="mx-auto mt-8 max-w-3xl sm:mt-10">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`
              inline-flex
              items-center
              gap-1.5
              rounded-full
              px-2.5
              py-1
              text-[11px]
              font-medium
              ${
                expired
                  ? "bg-[#F5F5F7] text-[#6E6E73]"
                  : "bg-[#EAF6EF] text-[#26734D]"
              }
            `}
          >
            <span
              className={`
                h-1.5
                w-1.5
                rounded-full
                ${expired ? "bg-[#86868B]" : "bg-[#2D8A5B]"}
              `}
              aria-hidden="true"
            />

            {expired ? "Expired" : "Active"}
          </span>

          {link.expirationTime && !expired && (
            <span
              className="
                  inline-flex
                  items-center
                  gap-1.5
                  rounded-full
                  bg-[#F5F5F7]
                  px-2.5
                  py-1
                  text-[11px]
                  font-medium
                  text-[#6E6E73]
                "
            >
              <Clock3 size={11} strokeWidth={1.8} aria-hidden="true" />
              Expires {formatExpiration(link.expirationTime)}
            </span>
          )}
        </div>

        <h1
          className="
            mt-4
            break-all
            text-[34px]
            font-semibold
            leading-[1.05]
            tracking-[-0.045em]
            text-[#1D1D1F]
            sm:text-[44px]
          "
        >
          {link.shortCode}
        </h1>

        <p
          className="
            mt-3
            break-all
            text-[14px]
            leading-6
            text-[#6E6E73]
            sm:text-[15px]
          "
        >
          {link.longUrl}
        </p>
      </header>

      {/* ========================================================
          TAB CONTROL
          ======================================================== */}

      <div
        className="
          mx-auto
          mt-8
          flex
          max-w-3xl
          border-b
          border-[#E5E5E7]
        "
      >
        <button
          type="button"
          onClick={() => handleTabChange("details")}
          className={`
            -mb-px
            inline-flex
            min-h-10
            items-center
            gap-2
            border-b-2
            px-3
            text-[13px]
            font-medium
            transition-colors
            ${
              activeTab === "details"
                ? "border-[#1D1D1F] text-[#1D1D1F]"
                : "border-transparent text-[#86868B] hover:text-[#1D1D1F]"
            }
          `}
          aria-current={activeTab === "details" ? "page" : undefined}
        >
          <Link2 size={14} strokeWidth={1.8} aria-hidden="true" />
          Details
        </button>

        <button
          type="button"
          onClick={() => handleTabChange("analytics")}
          className={`
            -mb-px
            inline-flex
            min-h-10
            items-center
            gap-2
            border-b-2
            px-3
            text-[13px]
            font-medium
            transition-colors
            ${
              activeTab === "analytics"
                ? "border-[#1D1D1F] text-[#1D1D1F]"
                : "border-transparent text-[#86868B] hover:text-[#1D1D1F]"
            }
          `}
          aria-current={activeTab === "analytics" ? "page" : undefined}
        >
          <BarChart3 size={14} strokeWidth={1.8} aria-hidden="true" />
          Analytics
        </button>
      </div>

      {/* ========================================================
          TAB CONTENT
          ======================================================== */}

      {activeTab === "analytics" ? (
        <LinkAnalyticsPanel
          analytics={analytics}
          loading={analyticsLoading}
          error={analyticsError}
          onRetry={() => {
            tactile.light()
            void loadAnalytics()
          }}
        />
      ) : (
        <>
          {/* ======================================================
              EXPIRED NOTICE
              ====================================================== */}

          {expired && (
            <div
              className="
                mx-auto
                mt-6
                flex
                max-w-3xl
                gap-3
                rounded-[14px]
                border
                border-[#E5E5E7]
                bg-[#FAFAFA]
                px-4
                py-3.5
              "
            >
              <AlertCircle
                size={16}
                strokeWidth={1.8}
                className="mt-0.5 shrink-0 text-[#6E6E73]"
                aria-hidden="true"
              />

              <div>
                <p className="text-[13px] font-medium text-[#1D1D1F]">
                  This link is no longer active
                </p>

                <p className="mt-0.5 text-[12px] leading-5 text-[#6E6E73]">
                  The short URL may no longer redirect visitors to its
                  destination.
                </p>
              </div>
            </div>
          )}

          {/* ======================================================
              PRIMARY SHORT LINK
              ====================================================== */}

          <section
            aria-label="Short link"
            className="
              mx-auto
              mt-7
              max-w-3xl
              rounded-[20px]
              border
              border-[#E5E5E7]
              bg-[#FAFAFA]
              p-4
              sm:mt-8
              sm:p-5
            "
          >
            <div className="flex items-center justify-between gap-3">
              <p
                className="
                  text-[11px]
                  font-semibold
                  uppercase
                  tracking-[0.07em]
                  text-[#86868B]
                "
              >
                Short link
              </p>

              {copied && (
                <span
                  className="
                    flex
                    items-center
                    gap-1.5
                    text-[12px]
                    font-medium
                    text-[#2D6A4F]
                  "
                  aria-live="polite"
                >
                  <Check size={13} strokeWidth={2.2} aria-hidden="true" />
                  Copied to clipboard
                </span>
              )}
            </div>

            <div className="mt-2.5 flex flex-col gap-2.5">
              <div
                className="
                  flex
                  min-h-11
                  min-w-0
                  items-center
                  gap-2.5
                  rounded-[10px]
                  border
                  border-[#D2D2D7]
                  bg-white
                  px-3.5
                "
              >
                <Link2
                  size={15}
                  strokeWidth={1.8}
                  className="flex-none text-[#1D1D1F]"
                  aria-hidden="true"
                />

                <span
                  className="
                    min-w-0
                    truncate
                    font-mono
                    text-[13px]
                    font-medium
                    text-[#1D1D1F]
                  "
                  title={link.shortUrl}
                >
                  {link.shortUrl}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                <button
                  type="button"
                  onClick={() => void handleCopy()}
                  className={`${primaryButtonClassName} w-full`}
                >
                  {copied ? (
                    <Check size={14} strokeWidth={2.3} aria-hidden="true" />
                  ) : (
                    <Copy size={14} strokeWidth={1.9} aria-hidden="true" />
                  )}

                  {copied ? "Copied" : "Copy link"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    tactile.light()
                    setQrOpen(true)
                  }}
                  className={`${secondaryButtonClassName} w-full`}
                  aria-label="Show QR code"
                >
                  <QrCode size={14} strokeWidth={1.8} aria-hidden="true" />
                  QR Code
                </button>

                <a
                  href={link.shortUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    tactile.light()
                  }}
                  className={`${secondaryButtonClassName} w-full`}
                >
                  <ExternalLink
                    size={14}
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                  Open link
                </a>
              </div>
            </div>
          </section>

          {/* ======================================================
              QUICK STATS
              ====================================================== */}

          <section
            aria-label="Link statistics"
            className="
              mx-auto
              mt-5
              max-w-3xl
              rounded-[16px]
              border
              border-[#E5E5E7]
              bg-white
            "
          >
            <div className="grid grid-cols-1 sm:grid-cols-3">
              {/* CLICK COUNT */}

              <div className="flex items-center gap-3 px-4 py-4 sm:block sm:px-5 sm:py-5">
                <div
                  className="
                    flex
                    h-9
                    w-9
                    shrink-0
                    items-center
                    justify-center
                    rounded-[10px]
                    bg-[#F5F5F7]
                    text-[#6E6E73]
                    sm:mb-3
                  "
                >
                  <MousePointerClick
                    size={16}
                    strokeWidth={1.7}
                    aria-hidden="true"
                  />
                </div>

                <div>
                  <p className="text-[11px] font-medium text-[#86868B]">
                    Total clicks
                  </p>

                  <p
                    className="
                      mt-1
                      text-[22px]
                      font-semibold
                      leading-none
                      tracking-[-0.03em]
                      tabular-nums
                      text-[#1D1D1F]
                    "
                  >
                    {link.clicks.toLocaleString()}
                  </p>
                </div>
              </div>

              {/* CREATED */}

              <div
                className="
                  flex
                  items-center
                  gap-3
                  border-t
                  border-[#E5E5E7]
                  px-4
                  py-4
                  sm:block
                  sm:border-l
                  sm:border-t-0
                  sm:px-5
                  sm:py-5
                "
              >
                <div
                  className="
                    flex
                    h-9
                    w-9
                    shrink-0
                    items-center
                    justify-center
                    rounded-[10px]
                    bg-[#F5F5F7]
                    text-[#6E6E73]
                    sm:mb-3
                  "
                >
                  <Clock3 size={16} strokeWidth={1.7} aria-hidden="true" />
                </div>

                <div>
                  <p className="text-[11px] font-medium text-[#86868B]">
                    Created
                  </p>

                  <p className="mt-1 text-[13px] font-medium text-[#1D1D1F]">
                    {formatDateTime(link.createdAt)}
                  </p>
                </div>
              </div>

              {/* EXPIRATION */}

              <div
                className="
                  flex
                  items-center
                  gap-3
                  border-t
                  border-[#E5E5E7]
                  px-4
                  py-4
                  sm:block
                  sm:border-l
                  sm:border-t-0
                  sm:px-5
                  sm:py-5
                "
              >
                <div
                  className="
                    flex
                    h-9
                    w-9
                    shrink-0
                    items-center
                    justify-center
                    rounded-[10px]
                    bg-[#F5F5F7]
                    text-[#6E6E73]
                    sm:mb-3
                  "
                >
                  <Clock3 size={16} strokeWidth={1.7} aria-hidden="true" />
                </div>

                <div>
                  <p className="text-[11px] font-medium text-[#86868B]">
                    Expires
                  </p>

                  <p className="mt-1 text-[13px] font-medium text-[#1D1D1F]">
                    {formatExpiration(link.expirationTime)}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* ======================================================
              DESTINATION
              ====================================================== */}

          <section
            aria-label="Destination"
            className="
              mx-auto
              mt-8
              max-w-3xl
            "
          >
            <div className="flex items-baseline justify-between gap-4">
              <div>
                <h2
                  className="
                    text-[17px]
                    font-semibold
                    tracking-[-0.02em]
                    text-[#1D1D1F]
                  "
                >
                  Destination
                </h2>

                <p className="mt-1 text-[12px] text-[#86868B]">
                  The URL visitors reach when they use your short link.
                </p>
              </div>

              <a
                href={link.longUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  tactile.light()
                }}
                className="
                  inline-flex
                  shrink-0
                  items-center
                  gap-1
                  rounded-lg
                  px-2
                  py-1.5
                  text-[12px]
                  font-medium
                  text-[#6E6E73]
                  transition
                  hover:bg-[#F5F5F7]
                  hover:text-[#1D1D1F]
                  focus:outline-none
                  focus-visible:ring-2
                  focus-visible:ring-[#1D1D1F]/20
                  focus-visible:ring-offset-2
                "
              >
                Open
                <ExternalLink size={12} strokeWidth={1.8} aria-hidden="true" />
              </a>
            </div>

            <div
              className="
                mt-3
                rounded-[14px]
                bg-[#F5F5F7]
                px-4
                py-3.5
              "
            >
              <p
                className="
                  break-all
                  text-[13px]
                  leading-6
                  text-[#6E6E73]
                "
              >
                {link.longUrl}
              </p>
            </div>
          </section>

          {/* ======================================================
              BOTTOM ACTIONS
              ====================================================== */}

          <div
            className="
              mx-auto
              mt-8
              flex
              max-w-3xl
              flex-col-reverse
              gap-2.5
              border-t
              border-[#E5E5E7]
              pt-5
              sm:flex-row
              sm:justify-between
            "
          >
            <button
              type="button"
              onClick={handleBackToLinks}
              className={`${secondaryButtonClassName} w-full sm:w-auto`}
            >
              <ArrowLeft size={14} strokeWidth={1.8} aria-hidden="true" />
              All links
            </button>

            <button
              type="button"
              onClick={() => void handleShare()}
              className={`${secondaryButtonClassName} w-full sm:w-auto`}
            >
              {shareFeedback ? (
                <Check size={14} strokeWidth={2.2} aria-hidden="true" />
              ) : (
                <Share2 size={14} strokeWidth={1.8} aria-hidden="true" />
              )}

              {shareFeedback ? "Shared" : "Share"}
            </button>
          </div>
        </>
      )}

      {/* ========================================================
          QR CODE MODAL
          ======================================================== */}

      <QRCodeModal
        open={qrOpen}
        shortUrl={link.shortUrl}
        onClose={() => {
          setQrOpen(false)
        }}
      />
    </>,
  )
}

export default LinkDetailPage
