import { useMemo, useRef, useState } from "react"

import { Activity, Crosshair } from "lucide-react"

import { useTactile } from "@/hooks/useTactile"

interface DailyClick {
  date: string
  clicks: number
}

interface ClicksChartProps {
  data: DailyClick[]
  loading?: boolean
  rangeLabel?: string
}

const CHART_WIDTH = 900
const CHART_HEIGHT = 320

const PADDING_LEFT = 52
const PADDING_RIGHT = 24
const PADDING_TOP = 28
const PADDING_BOTTOM = 48

const MIN_CHART_HEIGHT = 1

function parseDate(value: string): Date | null {
  const normalized = value.trim()

  if (!normalized) {
    return null
  }

  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(normalized)

  if (isoMatch) {
    const [, year, month, day] = isoMatch

    const date = new Date(Number(year), Number(month) - 1, Number(day))

    return Number.isNaN(date.getTime()) ? null : date
  }

  const shortDateMatch = /^([A-Za-z]{3})\s+(\d{1,2})$/.exec(normalized)

  if (shortDateMatch) {
    const [, monthName, day] = shortDateMatch

    const currentYear = new Date().getFullYear()

    const date = new Date(`${monthName} ${day}, ${currentYear}`)

    return Number.isNaN(date.getTime()) ? null : date
  }

  const parsed = new Date(normalized)

  return Number.isNaN(parsed.getTime()) ? null : parsed
}

function formatDate(value: string): string {
  const date = parseDate(value)

  if (!date) {
    return "—"
  }

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  })
}

function getNiceMaxValue(value: number): number {
  if (value <= 1) return 1
  if (value <= 5) return 5
  if (value <= 10) return 10
  if (value <= 20) return 20
  if (value <= 50) {
    return Math.ceil(value / 10) * 10
  }
  if (value <= 100) {
    return Math.ceil(value / 20) * 20
  }
  if (value <= 500) {
    return Math.ceil(value / 50) * 50
  }

  return Math.ceil(value / 100) * 100
}

function buildGridValues(maxValue: number): number[] {
  const step = maxValue / 4

  return [
    maxValue,
    Math.round(step * 3),
    Math.round(step * 2),
    Math.round(step),
    0,
  ]
}

export function ClicksChart({
  data,
  loading = false,
  rangeLabel = "Last 30 days",
}: ClicksChartProps) {
  const tactile = useTactile()

  const chartData = data.slice(-30)

  const [activeIndex, setActiveIndex] = useState<number | null>(null)

  const previousActiveIndex = useRef<number | null>(null)

  const chartContainerRef = useRef<HTMLDivElement>(null)

  const plotWidth = CHART_WIDTH - PADDING_LEFT - PADDING_RIGHT

  const plotHeight = CHART_HEIGHT - PADDING_TOP - PADDING_BOTTOM

  const highestClickCount = Math.max(
    ...chartData.map((item) => item.clicks),
    MIN_CHART_HEIGHT,
  )

  const maxClicks = getNiceMaxValue(highestClickCount)

  const getX = (index: number): number => {
    if (chartData.length <= 1) {
      return PADDING_LEFT + plotWidth / 2
    }

    return PADDING_LEFT + (index / (chartData.length - 1)) * plotWidth
  }

  const getY = (clicks: number): number =>
    PADDING_TOP + plotHeight - (clicks / maxClicks) * plotHeight

  const pointCoordinates = useMemo(
    () =>
      chartData.map((item, index) => ({
        x: getX(index),
        y: getY(item.clicks),
      })),
    [chartData, maxClicks, plotHeight, plotWidth],
  )

  const points = pointCoordinates
    .map((point) => `${point.x},${point.y}`)
    .join(" ")

  const areaPoints =
    chartData.length > 0
      ? [
          `${getX(0)},${PADDING_TOP + plotHeight}`,
          points,
          `${getX(chartData.length - 1)},${PADDING_TOP + plotHeight}`,
        ].join(" ")
      : ""

  const gridValues = buildGridValues(maxClicks)

  const handleChartPointerMove = (event: React.PointerEvent<SVGSVGElement>) => {
    if (chartData.length === 0) {
      return
    }

    const svg = event.currentTarget

    const rect = svg.getBoundingClientRect()

    if (rect.width <= 0) {
      return
    }

    const normalizedX = ((event.clientX - rect.left) / rect.width) * CHART_WIDTH

    const chartX = normalizedX - PADDING_LEFT

    const ratio = chartX / plotWidth

    const index = Math.max(
      0,
      Math.min(
        chartData.length - 1,
        Math.round(ratio * (chartData.length - 1)),
      ),
    )

    if (previousActiveIndex.current !== index) {
      tactile.light()

      previousActiveIndex.current = index
    }

    setActiveIndex(index)
  }

  const handlePointerLeave = () => {
    setActiveIndex(null)
    previousActiveIndex.current = null
  }

  const activePoint = activeIndex !== null ? chartData[activeIndex] : null

  const activeCoordinates =
    activeIndex !== null ? pointCoordinates[activeIndex] : null

  return (
    <section
      className="
        overflow-hidden
        rounded-[20px]
        border
        border-[#D2D2D7]
        bg-white
        shadow-[0_1px_2px_rgba(0,0,0,0.03)]
      "
    >
      {/* Header */}
      <div
        className="
          flex
          items-center
          justify-between
          border-b
          border-[#E8E8ED]
          bg-white
          px-5
          py-5
          sm:px-6
        "
      >
        <div>
          <div className="flex items-center gap-2">
            <h2
              className="
                text-[15px]
                font-semibold
                tracking-[-0.015em]
                text-[#1D1D1F]
              "
            >
              Clicks
            </h2>

            <span
              className="
                hidden
                rounded-full
                bg-[#F5F5F7]
                px-2
                py-0.5
                text-[9px]
                font-medium
                uppercase
                tracking-[0.04em]
                text-[#86868B]
                sm:inline-flex
              "
            >
              Interactive
            </span>
          </div>

          <p
            className="
              mt-1
              text-[12px]
              leading-5
              text-[#86868B]
            "
          >
            Daily clicks for {rangeLabel.toLowerCase()}
          </p>
        </div>

        <div
          className="
            hidden
            items-center
            gap-2
            rounded-full
            bg-[#F5F5F7]
            px-2.5
            py-1.5
            sm:flex
          "
        >
          <span
            className="
              h-1.5
              w-1.5
              rounded-full
              bg-[#167A45]
            "
            aria-hidden="true"
          />

          <span
            className="
              text-[11px]
              font-medium
              text-[#6E6E73]
            "
          >
            Clicks
          </span>
        </div>
      </div>

      {/* Chart */}
      <div
        ref={chartContainerRef}
        className="
          relative
          px-3
          py-5
          sm:px-5
          sm:py-6
        "
      >
        {loading && (
          <div
            className="
              relative
              flex
              h-[320px]
              items-center
              justify-center
              overflow-hidden
              rounded-[14px]
            "
          >
            <div
              className="
                absolute
                inset-0
                animate-[trimly-shimmer_1400ms_ease-in-out_infinite]
                bg-gradient-to-r
                from-transparent
                via-black/[0.025]
                to-transparent
              "
              aria-hidden="true"
            />

            <div className="relative flex flex-col items-center gap-3">
              <div
                className="
                  h-5
                  w-5
                  animate-spin
                  rounded-full
                  border-2
                  border-[#D2D2D7]
                  border-t-[#167A45]
                "
                aria-hidden="true"
              />

              <span
                className="
                  text-[12px]
                  text-[#86868B]
                "
              >
                Updating analytics…
              </span>
            </div>
          </div>
        )}

        {!loading && chartData.length === 0 && (
          <div
            className="
                flex
                h-[320px]
                flex-col
                items-center
                justify-center
                animate-[trimly-fade-up_180ms_ease-out]
              "
          >
            <div
              className="
                  mb-4
                  flex
                  h-10
                  w-10
                  items-center
                  justify-center
                  rounded-full
                  bg-[#F5F5F7]
                "
              aria-hidden="true"
            >
              <Activity size={16} className="text-[#A1A1A6]" />
            </div>

            <p
              className="
                  text-[14px]
                  font-medium
                  tracking-[-0.01em]
                  text-[#424245]
                "
            >
              No click data yet
            </p>

            <p
              className="
                  mt-1
                  max-w-sm
                  text-center
                  text-[12px]
                  leading-5
                  text-[#86868B]
                "
            >
              Analytics will appear here once your links receive clicks.
            </p>
          </div>
        )}

        {!loading && chartData.length > 0 && (
          <div className="w-full overflow-x-auto overflow-y-hidden">
            <svg
              viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
              className="
                  h-[320px]
                  w-full
                  min-w-[650px]
                  touch-none
                  select-none
                "
              role="img"
              aria-label="Daily clicks over the selected analytics period"
              onPointerMove={handleChartPointerMove}
              onPointerDown={handleChartPointerMove}
              onPointerLeave={handlePointerLeave}
            >
              <defs>
                <linearGradient
                  id="clicks-area-gradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor="var(--color-accent)"
                    stopOpacity="0.06"
                  />

                  <stop
                    offset="100%"
                    stopColor="var(--color-accent)"
                    stopOpacity="0"
                  />
                </linearGradient>
              </defs>

              {/* Grid */}
              {gridValues.map((value, index) => {
                const y = getY(value)

                return (
                  <g key={`grid-${value}-${index}`}>
                    <line
                      x1={PADDING_LEFT}
                      x2={CHART_WIDTH - PADDING_RIGHT}
                      y1={y}
                      y2={y}
                      stroke="var(--color-separator-subtle)"
                      strokeWidth="1"
                    />

                    <text
                      x={PADDING_LEFT - 12}
                      y={y + 4}
                      textAnchor="end"
                      fontSize="10"
                      fontWeight="500"
                      fill="var(--color-text-tertiary)"
                    >
                      {value.toLocaleString()}
                    </text>
                  </g>
                )
              })}

              {/* Area */}
              {areaPoints && (
                <polygon
                  points={areaPoints}
                  fill="url(#clicks-area-gradient)"
                />
              )}

              {/* Soft line */}
              {points && (
                <polyline
                  points={points}
                  fill="none"
                  stroke="var(--color-accent)"
                  strokeOpacity="0.08"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {/* Main line */}
              {points && (
                <polyline
                  points={points}
                  fill="none"
                  stroke="var(--color-accent)"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {/* Interactive crosshair */}
              {activeCoordinates && (
                <>
                  <line
                    x1={activeCoordinates.x}
                    x2={activeCoordinates.x}
                    y1={PADDING_TOP}
                    y2={PADDING_TOP + plotHeight}
                    stroke="var(--color-accent)"
                    strokeOpacity="0.16"
                    strokeWidth="1"
                    strokeDasharray="3 4"
                  />

                  <circle
                    cx={activeCoordinates.x}
                    cy={activeCoordinates.y}
                    r="8"
                    fill="var(--color-accent)"
                    fillOpacity="0.08"
                    className="
                        animate-[trimly-scale-in_120ms_ease-out]
                      "
                  />

                  <circle
                    cx={activeCoordinates.x}
                    cy={activeCoordinates.y}
                    r="4"
                    fill="var(--color-accent)"
                    stroke="var(--color-surface)"
                    strokeWidth="2"
                  />
                </>
              )}

              {/* Data points */}
              {chartData.map((item, index) => {
                const x = getX(index)

                const y = getY(item.clicks)

                const selected = activeIndex === index

                return (
                  <g
                    key={`${item.date}-${index}`}
                    className="
                          transition-opacity
                          duration-150
                        "
                    opacity={activeIndex !== null && !selected ? 0.45 : 1}
                  >
                    <circle cx={x} cy={y} r="13" fill="transparent" />

                    <circle
                      cx={x}
                      cy={y}
                      r={selected ? 4 : 2.5}
                      fill="var(--color-surface)"
                      stroke="var(--color-accent)"
                      strokeWidth={selected ? 2.2 : 1.8}
                    />
                  </g>
                )
              })}

              {/* Tooltip */}
              {activeCoordinates && activePoint && (
                <g
                  pointerEvents="none"
                  className="
                        animate-[trimly-fade-up_120ms_ease-out]
                      "
                >
                  {(() => {
                    const tooltipWidth = 124

                    const tooltipHeight = 54

                    const rawX = activeCoordinates.x - tooltipWidth / 2

                    const tooltipX = Math.max(
                      PADDING_LEFT,
                      Math.min(
                        CHART_WIDTH - PADDING_RIGHT - tooltipWidth,
                        rawX,
                      ),
                    )

                    const tooltipY = Math.max(
                      6,
                      activeCoordinates.y - tooltipHeight - 14,
                    )

                    return (
                      <>
                        <rect
                          x={tooltipX}
                          y={tooltipY}
                          width={tooltipWidth}
                          height={tooltipHeight}
                          rx="10"
                          fill="var(--color-surface)"
                          stroke="var(--color-separator)"
                          strokeWidth="1"
                          filter="drop-shadow(0 5px 14px rgba(0,0,0,0.10))"
                        />

                        <text
                          x={tooltipX + 12}
                          y={tooltipY + 19}
                          fontSize="10"
                          fontWeight="500"
                          fill="var(--color-text-tertiary)"
                        >
                          {formatDate(activePoint.date)}
                        </text>

                        <text
                          x={tooltipX + 12}
                          y={tooltipY + 39}
                          fontSize="14"
                          fontWeight="600"
                          fill="var(--color-text-primary)"
                        >
                          {activePoint.clicks.toLocaleString()}{" "}
                          {activePoint.clicks === 1 ? "click" : "clicks"}
                        </text>
                      </>
                    )
                  })()}
                </g>
              )}

              {/* X labels */}
              {chartData.map((item, index) => {
                const shouldShow =
                  chartData.length <= 7 ||
                  index === 0 ||
                  index === chartData.length - 1 ||
                  index % 5 === 0

                if (!shouldShow) {
                  return null
                }

                return (
                  <text
                    key={`label-${item.date}-${index}`}
                    x={getX(index)}
                    y={CHART_HEIGHT - 14}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="500"
                    fill="var(--color-text-tertiary)"
                  >
                    {formatDate(item.date)}
                  </text>
                )
              })}
            </svg>
          </div>
        )}

        {/* Mobile interaction hint */}
        {!loading && chartData.length > 0 && (
          <div
            className="
                mt-1
                flex
                items-center
                justify-center
                gap-1.5
                text-[10px]
                text-[#A1A1A6]
                sm:hidden
              "
          >
            <Crosshair size={11} aria-hidden="true" />
            Drag across the chart to explore
          </div>
        )}
      </div>
    </section>
  )
}

export default ClicksChart
