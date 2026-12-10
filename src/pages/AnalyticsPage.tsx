import { useCallback, useEffect, useRef, useState } from "react"

import { Calendar, ChevronDown, RefreshCw } from "lucide-react"

import { apiFetch, ApiError } from "@/api/apiClient"

import { MetricCard } from "@/components/analytics/MetricCard"
import { ClicksChart } from "@/components/analytics/ClicksChart"
import { TopLinks } from "@/components/analytics/TopLinks"

import { useTactile } from "@/hooks/useTactile"

interface DailyClick {
  date: string
  clicks: number
}

interface TopLink {
  shortCode: string
  shortUrl: string
  longUrl: string
  clicks: number
}

interface AnalyticsDashboardResponse {
  totalClicks: number
  clicksToday: number
  linksCreated: number
  dailyClicks: DailyClick[]
  topLinks: TopLink[]
}

const ANALYTICS_RANGES = [
  { days: 7, label: "Last 7 days" },
  { days: 30, label: "Last 30 days" },
  { days: 90, label: "Last 90 days" },
] as const

type AnalyticsRange = typeof ANALYTICS_RANGES[number]["days"]

function getRangeLabel(days: AnalyticsRange) {
  return (
    ANALYTICS_RANGES.find((range) => range.days === days)?.label ??
    "Last 30 days"
  )
}

function isValidAnalyticsResponse(
  data: unknown,
): data is AnalyticsDashboardResponse {
  if (typeof data !== "object" || data === null) {
    return false
  }

  const value = data as Record<string, unknown>

  if (
    typeof value.totalClicks !== "number" ||
    typeof value.clicksToday !== "number" ||
    typeof value.linksCreated !== "number"
  ) {
    return false
  }

  if (!Array.isArray(value.dailyClicks) || !Array.isArray(value.topLinks)) {
    return false
  }

  const dailyClicksValid = value.dailyClicks.every((item) => {
    if (typeof item !== "object" || item === null) {
      return false
    }

    const daily = item as Record<string, unknown>

    return (
      typeof daily.date === "string" &&
      typeof daily.clicks === "number" &&
      daily.clicks >= 0
    )
  })

  if (!dailyClicksValid) {
    return false
  }

  return value.topLinks.every((item) => {
    if (typeof item !== "object" || item === null) {
      return false
    }

    const link = item as Record<string, unknown>

    return (
      typeof link.shortCode === "string" &&
      typeof link.shortUrl === "string" &&
      typeof link.longUrl === "string" &&
      typeof link.clicks === "number" &&
      link.clicks >= 0
    )
  })
}

function getAnalyticsErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    switch (error.status) {
      case 401:
        return "Your session has expired. Please sign in again."

      case 403:
        return "You are not allowed to view these analytics."

      case 429:
        return "Too many requests. Please wait a moment and try again."

      default:
        if (error.status >= 500) {
          return "The Trimly server encountered an error. Please try again."
        }

        return error.message || "Unable to load analytics."
    }
  }

  if (error instanceof TypeError) {
    return "Unable to connect to Trimly. Make sure the backend is running."
  }

  if (error instanceof Error) {
    return error.message
  }

  return "Failed to load analytics."
}

export function AnalyticsPage() {
  const tactile = useTactile()

  const [analytics, setAnalytics] = useState<AnalyticsDashboardResponse | null>(
    null,
  )

  const [loading, setLoading] = useState(true)

  const [refreshing, setRefreshing] = useState(false)

  const [error, setError] = useState<string | null>(null)

  const [days, setDays] = useState<AnalyticsRange>(30)

  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)

  const requestId = useRef(0)

  const fetchAnalytics = useCallback(
    async (
      selectedDays: AnalyticsRange,
      options?: {
        background?: boolean
      },
    ) => {
      const currentRequestId = ++requestId.current

      const isBackground = options?.background === true

      if (isBackground) {
        setRefreshing(true)
      } else {
        setLoading(true)
      }

      setError(null)

      try {
        const data = await apiFetch<AnalyticsDashboardResponse>(
          `/api/analytics?days=${selectedDays}`,
          {
            method: "GET",
          },
        )

        if (!isValidAnalyticsResponse(data)) {
          console.error("Invalid analytics response:", data)

          throw new Error("The analytics server returned an invalid response.")
        }

        if (
          data.totalClicks < 0 ||
          data.clicksToday < 0 ||
          data.linksCreated < 0
        ) {
          throw new Error(
            "The analytics server returned invalid metric values.",
          )
        }

        if (currentRequestId !== requestId.current) {
          return
        }

        setAnalytics(data)
        setLastUpdated(new Date())

        /*
         * Give tactile confirmation only after
         * a successful background refresh.
         */
        if (isBackground) {
          tactile.success()
        }
      } catch (err) {
        console.error("Failed to fetch analytics:", err)

        if (currentRequestId !== requestId.current) {
          return
        }

        /*
         * Keep existing analytics visible.
         * A failed refresh should not destroy
         * previously valid information.
         */
        setError(getAnalyticsErrorMessage(err))

        tactile.warning()
      } finally {
        if (currentRequestId === requestId.current) {
          setLoading(false)
          setRefreshing(false)
        }
      }
    },
    [tactile],
  )

  useEffect(() => {
    void fetchAnalytics(days)
  }, [days, fetchAnalytics])

  const handleRangeChange = (nextDays: AnalyticsRange) => {
    if (nextDays === days) {
      tactile.light()
      return
    }

    tactile.light()
    setDays(nextDays)
  }

  const handleRefresh = () => {
    if (refreshing) {
      return
    }

    tactile.medium()

    void fetchAnalytics(days, {
      background: true,
    })
  }

  const rangeLabel = getRangeLabel(days)

  const hasData = analytics !== null

  return (
    <main
      className="
        min-h-[calc(100vh-56px)]
        w-full flex-1
        bg-[#F5F5F7]
        text-[#1D1D1F]
      "
    >
      <div
        className="
          mx-auto w-full max-w-6xl
          px-5 pb-20 pt-8
          sm:px-6 sm:pb-24 sm:pt-12
          lg:px-8 lg:pt-16
        "
      >
        {/* =====================================================
            SCREEN READER STATUS
        ====================================================== */}

        <div className="sr-only" aria-live="polite" aria-atomic="true">
          {loading
            ? "Loading analytics"
            : refreshing
              ? "Refreshing analytics"
              : error
                ? error
                : "Analytics updated"}
        </div>

        {/* =====================================================
            HERO
        ====================================================== */}

        <header
          className="
            mb-8
            flex flex-col gap-6
            sm:mb-10
            sm:flex-row
            sm:items-end
            sm:justify-between
          "
        >
          <div className="min-w-0">
            <div
              className="
                mb-3
                flex items-center gap-2
                text-[11px]
                font-medium
                text-[#86868B]
              "
            >
              <span>Workspace</span>

              <span
                className="
                  h-1 w-1
                  rounded-full
                  bg-[#C7C7CC]
                "
                aria-hidden="true"
              />

              <span className="text-[#6E6E73]">Analytics</span>
            </div>

            <div className="flex items-center gap-3">
              <h1
                className="
                  text-[42px]
                  font-semibold
                  leading-[1.04]
                  tracking-[-0.045em]
                  text-[#1D1D1F]
                  sm:text-[50px]
                  lg:text-[56px]
                "
              >
                Analytics
              </h1>

              {refreshing && (
                <span
                  className="
                    mt-1
                    inline-flex
                    items-center gap-1.5
                    rounded-full
                    bg-white
                    px-2.5 py-1
                    text-[10px]
                    font-medium
                    text-[#6E6E73]
                    shadow-[0_1px_3px_rgba(0,0,0,0.06)]
                    animate-[trimly-fade-up_180ms_ease-out]
                  "
                >
                  <RefreshCw
                    size={11}
                    className="animate-spin"
                    aria-hidden="true"
                  />
                  Updating
                </span>
              )}
            </div>

            <p
              className="
                mt-3
                max-w-xl
                text-[15px]
                leading-7
                text-[#6E6E73]
                sm:text-[16px]
              "
            >
              Understand how your links perform and where your traffic is coming
              from.
            </p>

            {lastUpdated && !refreshing && (
              <p
                className="
                  mt-2
                  text-[11px]
                  text-[#A1A1A6]
                  animate-[trimly-fade-up_180ms_ease-out]
                "
              >
                Updated{" "}
                {lastUpdated.toLocaleTimeString([], {
                  hour: "numeric",
                  minute: "2-digit",
                })}
              </p>
            )}
          </div>

          {/* =================================================
              CONTROLS
          ================================================== */}

          <div
            className="
              flex
              w-full
              flex-col
              gap-2
              sm:w-auto
              sm:flex-row
              sm:items-center
            "
          >
            {/* Date range */}
            <div
              className="
                flex
                h-11
                w-full
                items-center
                rounded-full
                border
                border-black/[0.08]
                bg-white/90
                p-1
                shadow-[0_1px_2px_rgba(0,0,0,0.04)]
                backdrop-blur-xl
                transition-shadow
                duration-200
                hover:shadow-[0_4px_14px_rgba(0,0,0,0.06)]
                sm:w-auto
              "
              role="group"
              aria-label="Analytics date range"
            >
              <Calendar
                size={15}
                strokeWidth={1.8}
                className="
                  ml-2
                  shrink-0
                  text-[#6E6E73]
                "
                aria-hidden="true"
              />

              <div
                className="
                  relative
                  ml-1
                  flex
                  h-9
                  min-w-0
                  flex-1
                  rounded-full
                  bg-[#F5F5F7]
                  p-0.5
                  sm:flex-none
                "
              >
                {/* Sliding active background */}
                <div
                  aria-hidden="true"
                  className="
                    pointer-events-none
                    absolute
                    inset-y-0.5
                    rounded-full
                    bg-white
                    shadow-[0_1px_4px_rgba(0,0,0,0.10)]
                    transition-all
                    duration-300
                    ease-[cubic-bezier(.22,1,.36,1)]
                  "
                  style={{
                    width: "calc((100% - 4px) / 3)",
                    left:
                      days === 7
                        ? "2px"
                        : days === 30
                          ? "calc((100% - 4px) / 3 + 2px)"
                          : "calc(2 * ((100% - 4px) / 3) + 2px)",
                  }}
                />

                {ANALYTICS_RANGES.map((range) => {
                  const active = days === range.days

                  return (
                    <button
                      key={range.days}
                      type="button"
                      onClick={() => handleRangeChange(range.days)}
                      aria-pressed={active}
                      className={[
                        "relative z-10",
                        "h-8",
                        "flex-1",
                        "rounded-full",
                        "px-2.5",
                        "text-[11px]",
                        "font-medium",
                        "tracking-[-0.005em]",
                        "transition-all",
                        "duration-200",
                        "ease-out",
                        "active:scale-[0.94]",
                        "focus:outline-none",
                        "focus-visible:ring-2",
                        "focus-visible:ring-[#167A45]/25",
                        active
                          ? "text-[#1D1D1F]"
                          : "text-[#86868B] hover:text-[#1D1D1F]",
                      ].join(" ")}
                    >
                      {range.days}d
                    </button>
                  )
                })}
              </div>

              <ChevronDown
                size={14}
                strokeWidth={1.8}
                className="
                  mr-1.5
                  shrink-0
                  text-[#86868B]
                  sm:hidden
                "
                aria-hidden="true"
              />
            </div>

            {/* Refresh */}
            <button
              type="button"
              onClick={handleRefresh}
              disabled={refreshing}
              className="
                group
                relative
                inline-flex
                h-11
                w-full
                items-center
                justify-center
                gap-2
                overflow-hidden
                rounded-full
                border
                border-black/[0.08]
                bg-white/90
                px-4
                text-[12px]
                font-medium
                text-[#6E6E73]
                shadow-[0_1px_2px_rgba(0,0,0,0.04)]
                backdrop-blur-xl

                transition-all
                duration-200
                ease-out

                hover:-translate-y-px
                hover:bg-white
                hover:text-[#1D1D1F]
                hover:shadow-[0_4px_14px_rgba(0,0,0,0.07)]

                active:translate-y-0
                active:scale-[0.96]

                focus:outline-none
                focus-visible:ring-2
                focus-visible:ring-[#167A45]/25

                disabled:cursor-not-allowed
                disabled:opacity-60

                sm:w-11
                sm:px-0
              "
              aria-label={
                refreshing ? "Updating analytics" : "Refresh analytics"
              }
            >
              <span
                aria-hidden="true"
                className="
                  pointer-events-none
                  absolute
                  inset-0
                  rounded-full
                  bg-black/[0.02]
                  opacity-0
                  transition-opacity
                  duration-200
                  group-hover:opacity-100
                "
              />

              <RefreshCw
                size={15}
                strokeWidth={1.8}
                className={[
                  "relative z-10",
                  "transition-transform duration-300",
                  refreshing ? "animate-spin" : "group-active:rotate-[-35deg]",
                ].join(" ")}
                aria-hidden="true"
              />

              <span className="relative z-10 sm:hidden">
                {refreshing ? "Updating…" : "Refresh"}
              </span>
            </button>
          </div>
        </header>

        {/* =====================================================
            ERROR
        ====================================================== */}

        {error && (
          <div
            className="
              mb-6
              rounded-[18px]
              border
              border-[#E8C8C4]
              bg-[#FFF8F7]
              px-4 py-3.5
              animate-[trimly-fade-up_180ms_ease-out]
              sm:px-5
            "
            role="alert"
          >
            <div
              className="
                flex
                items-center
                justify-between
                gap-4
              "
            >
              <div className="min-w-0">
                <div
                  className="
                    flex
                    items-center
                    gap-2
                    text-[12px]
                    font-semibold
                    text-[#8E2118]
                  "
                >
                  <span
                    className="
                      h-1.5 w-1.5
                      shrink-0
                      rounded-full
                      bg-[#B42318]
                    "
                    aria-hidden="true"
                  />

                  {hasData ? "Refresh failed" : "Unable to load analytics"}
                </div>

                <p
                  className="
                    mt-1
                    break-words
                    text-[12px]
                    leading-5
                    text-[#A35E58]
                  "
                >
                  {error}
                </p>
              </div>

              <button
                type="button"
                onClick={handleRefresh}
                disabled={refreshing}
                className="
                  shrink-0
                  rounded-full
                  px-3
                  py-1.5
                  text-[12px]
                  font-semibold
                  text-[#8E2118]
                  transition-all
                  duration-200
                  hover:bg-[#FCEDEA]
                  active:scale-[0.96]
                  focus:outline-none
                  focus-visible:ring-2
                  focus-visible:ring-[#B42318]/25
                  disabled:opacity-50
                "
              >
                Retry
              </button>
            </div>
          </div>
        )}

        {/* =====================================================
            INITIAL LOADING
        ====================================================== */}

        {loading && !analytics ? (
          <AnalyticsSkeleton />
        ) : (
          <>
            {/* =================================================
                METRICS
            ================================================== */}

            <section
              aria-label="Analytics overview"
              aria-busy={refreshing}
              className="
                mb-6
                grid
                grid-cols-1
                gap-4
                sm:grid-cols-3
              "
            >
              <MetricCard
                label={`Clicks (${rangeLabel.toLowerCase()})`}
                value={analytics ? analytics.totalClicks.toLocaleString() : "—"}
              />

              <MetricCard
                label="Clicks today"
                value={analytics ? analytics.clicksToday.toLocaleString() : "—"}
              />

              <MetricCard
                label={`Links created (${rangeLabel.toLowerCase()})`}
                value={
                  analytics ? analytics.linksCreated.toLocaleString() : "—"
                }
              />
            </section>

            {/* =================================================
                PERFORMANCE
            ================================================== */}

            <section
              aria-label="Clicks over time"
              aria-busy={refreshing}
              className="
                relative
                mb-6
                overflow-hidden
                rounded-[24px]
                transition-all
                duration-300
              "
            >
              <ClicksChart
                data={analytics?.dailyClicks ?? []}
                loading={refreshing}
                rangeLabel={rangeLabel}
              />

              {refreshing && (
                <div
                  className="
                    pointer-events-none
                    absolute
                    inset-x-0
                    top-0
                    h-px
                    overflow-hidden
                    bg-black/[0.04]
                  "
                  aria-hidden="true"
                >
                  <div
                    className="
                      h-full
                      w-1/3
                      animate-[trimly-sweep_1200ms_ease-in-out_infinite]
                      bg-black/[0.10]
                    "
                  />
                </div>
              )}
            </section>

            {/* =================================================
                TOP LINKS
            ================================================== */}

            <section
              aria-label="Top performing links"
              aria-busy={refreshing}
              className="
                relative
                overflow-hidden
                rounded-[24px]
                transition-all
                duration-300
              "
            >
              <TopLinks
                links={analytics?.topLinks ?? []}
                loading={refreshing}
                rangeLabel={rangeLabel}
              />
            </section>
          </>
        )}
      </div>
    </main>
  )
}

/* =============================================================
   INITIAL PAGE SKELETON
============================================================= */

function AnalyticsSkeleton() {
  return (
    <div
      className="
        space-y-6
        animate-[trimly-fade-up_220ms_ease-out]
      "
      aria-hidden="true"
    >
      <div
        className="
          grid
          grid-cols-1
          gap-4
          sm:grid-cols-3
        "
      >
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="
              relative
              h-[128px]
              overflow-hidden
              rounded-[24px]
              bg-white
            "
          >
            <div
              className="
                absolute
                inset-y-0
                -left-1/2
                w-1/2
                animate-[trimly-shimmer_1400ms_ease-in-out_infinite]
                bg-gradient-to-r
                from-transparent
                via-black/[0.035]
                to-transparent
              "
            />
          </div>
        ))}
      </div>

      <div
        className="
          relative
          h-[380px]
          overflow-hidden
          rounded-[24px]
          bg-white
        "
      >
        <div
          className="
            absolute
            inset-y-0
            -left-1/2
            w-1/2
            animate-[trimly-shimmer_1400ms_ease-in-out_infinite]
            bg-gradient-to-r
            from-transparent
            via-black/[0.035]
            to-transparent
          "
        />
      </div>

      <div
        className="
          relative
          h-[300px]
          overflow-hidden
          rounded-[24px]
          bg-white
        "
      >
        <div
          className="
            absolute
            inset-y-0
            -left-1/2
            w-1/2
            animate-[trimly-shimmer_1400ms_ease-in-out_infinite]
            bg-gradient-to-r
            from-transparent
            via-black/[0.035]
            to-transparent
          "
        />
      </div>
    </div>
  )
}
