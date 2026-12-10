//src/components/analytics/Referrers.tsx
import { mockReferrers } from "@/data/mockData"

export function Referrers() {
  const max = Math.max(...mockReferrers.map((referrer) => referrer.percentage))

  return (
    <section
      className="
        overflow-hidden
        rounded-xl
        border
        border-[#D2D2D7]
        bg-white
        shadow-[0_1px_3px_rgba(0,0,0,0.035)]
      "
    >
      {/* Header */}
      <div
        className="
          border-b
          border-[#E8E8ED]
          bg-[#FAFAFA]
          px-5
          py-4
        "
      >
        <h3
          className="
            text-[13px]
            font-semibold
            tracking-[-0.01em]
            text-[#1D1D1F]
          "
        >
          Top referrers
        </h3>

        <p
          className="
            mt-1
            text-[11px]
            text-[#86868B]
          "
        >
          Where your clicks are coming from
        </p>
      </div>

      {/* Referrer list */}
      <div className="px-5 py-5">
        <div className="space-y-4">
          {mockReferrers.map((item) => {
            const width = max > 0 ? (item.percentage / max) * 100 : 0

            return (
              <div key={item.source} className="space-y-1.5">
                <div className="flex items-center justify-between gap-4">
                  <span
                    className="
                      min-w-0
                      truncate
                      text-[12px]
                      font-medium
                      text-[#424245]
                    "
                  >
                    {item.source}
                  </span>

                  <span
                    className="
                      flex-none
                      text-[12px]
                      font-semibold
                      tabular-nums
                      text-[#1D1D1F]
                    "
                  >
                    {item.percentage}%
                  </span>
                </div>

                <div
                  className="
                    h-1.5
                    w-full
                    overflow-hidden
                    rounded-full
                    bg-[#F0F0F2]
                  "
                  aria-hidden="true"
                >
                  <div
                    className="
                      h-full
                      rounded-full
                      bg-[#167A45]
                      transition-[width]
                      duration-300
                      ease-out
                    "
                    style={{
                      width: `${width}%`,
                    }}
                  />
                </div>

                <span className="sr-only">
                  {item.source}: {item.percentage}%
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
