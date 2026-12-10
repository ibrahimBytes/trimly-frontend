import { BarChart3, Clock3, MousePointerClick, RefreshCw } from "lucide-react"

import type { LinkAnalyticsResponse } from "@/types"

interface Props {
  analytics: LinkAnalyticsResponse | null
  loading: boolean
  error: string
  days: 7 | 30 | 90
  onDaysChange: (days: 7 | 30 | 90) => void
  onRetry: () => void
}

function formatChartDate(value: string): string {
  const date = new Date(`${value}T00:00:00`)

  if (Number.isNaN(date.getTime())) {
    return value
  }

  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
  }).format(date)
}

function formatClickCount(value: number): string {
  return value.toLocaleString()
}

function AnalyticsSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="grid gap-3 sm:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="
                h-28
                rounded-[16px]
                bg-[#F5F5F7]
              "
          />
        ))}
      </div>

      <div
        className="
          mt-5
          h-[320px]
          rounded-[20px]
          bg-[#F5F5F7]
        "
      />
    </div>
  )
}

function EmptyAnalytics({ message }: { message: string }) {
  return (
    <div
      className="
        rounded-[20px]
        border
        border-dashed
        border-[#D2D2D7]
        bg-[#FAFAFA]
        px-6
        py-16
        text-center
      "
    >
      <BarChart3
        size={22}
        strokeWidth={1.7}
        className="mx-auto text-[#86868B]"
      />

      <p className="mt-4 text-[14px] font-medium text-[#1D1D1F]">
        No analytics yet
      </p>

      <p className="mx-auto mt-1.5 max-w-sm text-[12px] leading-5 text-[#86868B]">
        {message}
      </p>
    </div>
  )
}

export function LinkAnalyticsPanel({
  analytics,
  loading,
  error,
  days,
  onDaysChange,
  onRetry,
}: Props) {
  if (loading) {
    return (
      <section
        aria-busy="true"
        className="
          mx-auto
          mt-7
          max-w-3xl
        "
      >
        <AnalyticsSkeleton />
      </section>
    )
  }

  if (error) {
    return (
      <section
        role="alert"
        className="
          mx-auto
          mt-7
          max-w-3xl
          rounded-[20px]
          border
          border-[#E5E5E7]
          bg-[#FAFAFA]
          px-6
          py-16
          text-center
        "
      >
        <BarChart3
          size={22}
          strokeWidth={1.7}
          className="mx-auto text-[#86868B]"
        />

        <p className="mt-4 text-[14px] font-medium text-[#1D1D1F]">
          Analytics couldn't be loaded
        </p>

        <p className="mt-1.5 text-[12px] leading-5 text-[#86868B]">{error}</p>

        <button
          type="button"
          onClick={onRetry}
          className="
            mt-5
            inline-flex
            min-h-9
            items-center
            gap-2
            rounded-[9px]
            bg-[#1D1D1F]
            px-3.5
            text-[12px]
            font-medium
            text-white
            transition
            hover:bg-[#333336]
          "
        >
          <RefreshCw size={13} strokeWidth={1.8} />
          Try again
        </button>
      </section>
    )
  }

  if (!analytics) {
    return null
  }

  const dailyClicks = analytics.dailyClicks ?? []

  const peak = dailyClicks.length
    ? Math.max(...dailyClicks.map((item) => item.clicks))
    : 0

  const average = dailyClicks.length
    ? analytics.dailyClicks.reduce((sum, item) => sum + item.clicks, 0) /
      dailyClicks.length
    : 0

  return (
    <section
      aria-label="Link analytics"
      className="
        mx-auto
        mt-7
        max-w-3xl
      "
    >
      {/* RANGE */}

      <div
        className="
          flex
          items-center
          justify-between
          gap-4
        "
      >
        <div>
          <h2
            className="
              text-[17px]
              font-semibold
              tracking-[-0.02em]
              text-[#1D1D1F]
            "
          >
            Analytics
          </h2>

          <p className="mt-1 text-[12px] text-[#86868B]">
            Real click activity for this short link.
          </p>
        </div>

        <div
          className="
            flex
            shrink-0
            rounded-lg
            border
            border-[#D2D2D7]
            bg-white
            p-0.5
          "
          role="group"
          aria-label="Analytics range"
        >
          {[7, 30, 90].map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => onDaysChange(value as 7 | 30 | 90)}
              className={`
                  rounded-md
                  px-2.5
                  py-1.5
                  text-[11px]
                  font-medium
                  transition
                  ${
                    days === value
                      ? "bg-[#1D1D1F] text-white"
                      : "text-[#6E6E73] hover:bg-[#F5F5F7]"
                  }
                `}
            >
              {value}d
            </button>
          ))}
        </div>
      </div>

      {/* METRICS */}

      <div
        className="
          mt-5
          grid
          gap-3
          sm:grid-cols-3
        "
      >
        <div
          className="
            rounded-[16px]
            border
            border-[#E5E5E7]
            bg-white
            p-4
          "
        >
          <div
            className="
              flex
              h-8
              w-8
              items-center
              justify-center
              rounded-lg
              bg-[#F5F5F7]
              text-[#6E6E73]
            "
          >
            <MousePointerClick size={15} strokeWidth={1.7} />
          </div>

          <p className="mt-3 text-[11px] text-[#86868B]">Total clicks</p>

          <p
            className="
              mt-1
              text-[24px]
              font-semibold
              tracking-[-0.035em]
              tabular-nums
              text-[#1D1D1F]
            "
          >
            {formatClickCount(analytics.totalClicks)}
          </p>
        </div>

        <div
          className="
            rounded-[16px]
            border
            border-[#E5E5E7]
            bg-white
            p-4
          "
        >
          <div
            className="
              flex
              h-8
              w-8
              items-center
              justify-center
              rounded-lg
              bg-[#F5F5F7]
              text-[#6E6E73]
            "
          >
            <Clock3 size={15} strokeWidth={1.7} />
          </div>

          <p className="mt-3 text-[11px] text-[#86868B]">Today</p>

          <p
            className="
              mt-1
              text-[24px]
              font-semibold
              tracking-[-0.035em]
              tabular-nums
              text-[#1D1D1F]
            "
          >
            {formatClickCount(analytics.clicksToday)}
          </p>
        </div>

        <div
          className="
            rounded-[16px]
            border
            border-[#E5E5E7]
            bg-white
            p-4
          "
        >
          <div
            className="
              flex
              h-8
              w-8
              items-center
              justify-center
              rounded-lg
              bg-[#F5F5F7]
              text-[#6E6E73]
            "
          >
            <BarChart3 size={15} strokeWidth={1.7} />
          </div>

          <p className="mt-3 text-[11px] text-[#86868B]">Daily average</p>

          <p
            className="
              mt-1
              text-[24px]
              font-semibold
              tracking-[-0.035em]
              tabular-nums
              text-[#1D1D1F]
            "
          >
            {average.toFixed(1)}
          </p>
        </div>
      </div>

      {/* CHART */}

      {dailyClicks.length === 0 ? (
        <div className="mt-5">
          <EmptyAnalytics message="Click activity will appear here once visitors use your short link." />
        </div>
      ) : (
        <div
          className="
            mt-5
            rounded-[20px]
            border
            border-[#E5E5E7]
            bg-white
            p-5
          "
        >
          <div className="flex items-baseline justify-between gap-4">
            <div>
              <h3 className="text-[14px] font-semibold text-[#1D1D1F]">
                Clicks over time
              </h3>

              <p className="mt-1 text-[11px] text-[#86868B]">
                {days}-day activity
              </p>
            </div>

            <span className="text-[11px] text-[#86868B]">
              Peak {formatClickCount(peak)}
            </span>
          </div>

          <div
            className="
              mt-6
              flex
              h-[240px]
              items-end
              gap-[3px]
              overflow-hidden
            "
            aria-label={`Clicks over the last ${days} days`}
          >
            {dailyClicks.map((item) => {
              const height =
                peak > 0 ? Math.max(4, (item.clicks / peak) * 100) : 4

              return (
                <div
                  key={item.date}
                  className="
                      group
                      flex
                      h-full
                      min-w-0
                      flex-1
                      flex-col
                      justify-end
                    "
                  title={`${formatChartDate(item.date)}: ${item.clicks} clicks`}
                >
                  <div
                    className="
                        w-full
                        rounded-t-[4px]
                        bg-[#1D1D1F]
                        opacity-80
                        transition
                        group-hover:opacity-100
                      "
                    style={{
                      height: `${height}%`,
                    }}
                  />
                </div>
              )
            })}
          </div>

          <div className="mt-3 flex justify-between text-[10px] text-[#A1A1A6]">
            <span>{formatChartDate(dailyClicks[0].date)}</span>

            <span>
              {formatChartDate(dailyClicks[dailyClicks.length - 1].date)}
            </span>
          </div>
        </div>
      )}

      {/* RECENT CLICKS */}

      <div
        className="
          mt-5
          rounded-[20px]
          border
          border-[#E5E5E7]
          bg-white
        "
      >
        <div className="border-b border-[#E5E5E7] px-5 py-4">
          <h3 className="text-[14px] font-semibold text-[#1D1D1F]">
            Recent activity
          </h3>

          <p className="mt-1 text-[11px] text-[#86868B]">
            Latest recorded clicks.
          </p>
        </div>

        {analytics.recentClicks.length === 0 ? (
          <div className="px-5 py-10 text-center text-[12px] text-[#86868B]">
            No clicks recorded yet.
          </div>
        ) : (
          <div className="divide-y divide-[#E5E5E7]">
            {analytics.recentClicks.map((click, index) => (
              <div
                key={`${click.clickedAt}-${index}`}
                className="
                    flex
                    items-center
                    justify-between
                    gap-4
                    px-5
                    py-3.5
                  "
              >
                <div className="min-w-0">
                  <p className="truncate text-[12px] font-medium text-[#1D1D1F]">
                    {click.userAgent || "Unknown browser"}
                  </p>

                  <p className="mt-0.5 text-[10px] text-[#86868B]">
                    {click.ipAddress || "Unknown IP"}
                  </p>
                </div>

                <span className="shrink-0 text-[10px] text-[#86868B]">
                  {click.clickedAt}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
