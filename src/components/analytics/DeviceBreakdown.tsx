// src/components/analytics/DeviceBreakdown.tsx

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts"

import { mockDeviceData } from "@/data/mockData"

export function DeviceBreakdown() {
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
          border-b
          border-[#E8E8ED]
          bg-white
          px-5
          py-5
          sm:px-6
        "
      >
        <h3
          className="
            text-[15px]
            font-semibold
            tracking-[-0.015em]
            text-[#1D1D1F]
          "
        >
          Clicks by device
        </h3>

        <p
          className="
            mt-1
            text-[12px]
            leading-5
            text-[#86868B]
          "
        >
          Breakdown of clicks across devices
        </p>
      </div>

      <div className="px-5 py-6 sm:px-6">
        {/* Donut */}
        <div className="flex justify-center">
          <div className="relative h-[168px] w-[168px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={mockDeviceData}
                  cx="50%"
                  cy="50%"
                  innerRadius={54}
                  outerRadius={76}
                  dataKey="percentage"
                  strokeWidth={0}
                  startAngle={90}
                  endAngle={-270}
                  paddingAngle={1.5}
                >
                  {mockDeviceData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.color}
                      stroke="none"
                    />
                  ))}
                </Pie>

                <Tooltip
                  formatter={(value) => [`${value}%`, "Share"]}
                  contentStyle={{
                    fontSize: 11,
                    border: "1px solid var(--color-border)",
                    borderRadius: 12,
                    backgroundColor: "var(--color-surface-elevated)",
                    boxShadow: "0 8px 24px rgba(0,0,0,0.10)",
                    padding: "8px 10px",
                  }}
                  itemStyle={{
                    color: "var(--color-text-primary)",
                    fontWeight: 500,
                  }}
                  labelStyle={{
                    display: "none",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>

            {/* Center value */}
            <div
              className="
                pointer-events-none
                absolute
                inset-0
                flex
                flex-col
                items-center
                justify-center
              "
            >
              <span
                className="
                  text-[18px]
                  font-semibold
                  tracking-[-0.025em]
                  tabular-nums
                  text-[#1D1D1F]
                "
              >
                12,842
              </span>

              <span
                className="
                  mt-0.5
                  text-[10px]
                  font-medium
                  text-[#86868B]
                "
              >
                Total clicks
              </span>
            </div>
          </div>
        </div>

        {/* Device list */}
        <div
          className="
            mt-6
            overflow-hidden
            rounded-[14px]
            border
            border-[#E8E8ED]
            bg-white
          "
        >
          {mockDeviceData.map((item, index) => (
            <div
              key={item.device}
              className={[
                "flex items-center justify-between px-4 py-3",
                "transition-colors duration-150 hover:bg-[#F5F5F7]",
                index !== mockDeviceData.length - 1
                  ? "border-b border-[#E8E8ED]"
                  : "",
              ].join(" ")}
            >
              <div className="flex items-center gap-2.5">
                <span
                  className="h-2 w-2 flex-none rounded-full"
                  style={{ backgroundColor: item.color }}
                  aria-hidden="true"
                />

                <span
                  className="
                    text-[12px]
                    font-medium
                    tracking-[-0.005em]
                    text-[#424245]
                  "
                >
                  {item.device}
                </span>
              </div>

              <span
                className="
                  text-[12px]
                  font-semibold
                  tabular-nums
                  text-[#1D1D1F]
                "
              >
                {item.percentage}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default DeviceBreakdown
