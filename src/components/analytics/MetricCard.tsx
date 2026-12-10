import { useEffect, useRef, useState } from "react"

import { TrendingUp } from "lucide-react"

import { useTactile } from "@/hooks/useTactile"

interface MetricCardProps {
  label: string
  value: string
}

export function MetricCard({ label, value }: MetricCardProps) {
  const tactile = useTactile()

  const previousValue = useRef(value)
  const [changed, setChanged] = useState(false)

  useEffect(() => {
    if (previousValue.current !== value && value !== "—") {
      setChanged(true)
      tactile.light()

      const timer = window.setTimeout(() => {
        setChanged(false)
      }, 420)

      previousValue.current = value

      return () => {
        window.clearTimeout(timer)
      }
    }

    previousValue.current = value
  }, [value, tactile])

  const handlePointerDown = () => {
    tactile.light()
  }

  return (
    <article
      onPointerDown={handlePointerDown}
      className="
        group
        relative
        overflow-hidden
        rounded-[20px]
        border
        border-[#D2D2D7]
        bg-white
        px-5
        py-5

        shadow-[0_1px_2px_rgba(0,0,0,0.03)]

        transition-all
        duration-300
        ease-out

        hover:-translate-y-[2px]
        hover:border-[#C7C7CC]
        hover:shadow-[0_10px_30px_rgba(0,0,0,0.06)]

        active:translate-y-0
        active:scale-[0.995]
      "
    >
      {/* Soft hover light */}
      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          inset-x-0
          top-0
          h-px
          bg-black/[0.05]
          opacity-0
          transition-opacity
          duration-300
          group-hover:opacity-100
        "
      />

      {/* Value change pulse */}
      {changed && (
        <div
          aria-hidden="true"
          className="
            pointer-events-none
            absolute
            inset-0
            rounded-[20px]
            animate-[trimly-pulse-success_420ms_ease-out]
          "
        />
      )}

      <p
        className="
          relative
          text-[12px]
          font-medium
          tracking-[-0.005em]
          text-[#86868B]
        "
      >
        {label}
      </p>

      <div
        className="
          relative
          mt-2.5
          flex
          items-center
          justify-between
          gap-3
        "
      >
        <p
          key={value}
          className={[
            "text-[28px]",
            "font-semibold",
            "leading-none",
            "tracking-[-0.03em]",
            "tabular-nums",
            "text-[#1D1D1F]",
            changed ? "animate-[trimly-fade-up_240ms_ease-out]" : "",
          ].join(" ")}
        >
          {value}
        </p>

        {changed && (
          <span
            className="
              flex
              h-6
              w-6
              shrink-0
              items-center
              justify-center
              rounded-full
              bg-[#F1F8F4]
              text-[#167A45]
              animate-[trimly-scale-in_180ms_ease-out]
            "
            aria-label="Updated"
          >
            <TrendingUp size={12} strokeWidth={2} aria-hidden="true" />
          </span>
        )}
      </div>
    </article>
  )
}

export default MetricCard
