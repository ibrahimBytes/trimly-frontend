import { useEffect } from "react"

import { X } from "lucide-react"

import type { ComponentType, ReactNode } from "react"

import { cx } from "./primitives"
import { useTactile } from "@/hooks/useTactile"

export function Modal({
  title,
  description,
  icon: Icon,
  iconTone = "green",
  children,
  onClose,
  closeDisabled = false,
  labelledBy,
}: {
  title: string
  description: string
  icon: ComponentType<{
    size?: number
    className?: string
  }>
  iconTone?: "green" | "red"
  children: ReactNode
  onClose: () => void
  closeDisabled?: boolean
  labelledBy: string
}) {
  const tactile = useTactile()

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !closeDisabled) {
        tactile.light()
        onClose()
      }
    }

    document.addEventListener("keydown", handleEscape)

    return () => {
      document.removeEventListener("keydown", handleEscape)
    }
  }, [closeDisabled, onClose, tactile])

  return (
    <div
      className="
        animate-trimly-settings-modal-backdrop
        fixed
        inset-0
        z-[90]
        flex
        items-end
        justify-center
        bg-black/40
        p-0
        backdrop-blur-md
        sm:items-center
        sm:p-4
      "
      role="dialog"
      aria-modal="true"
      aria-labelledby={labelledBy}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !closeDisabled) {
          tactile.light()
          onClose()
        }
      }}
    >
      <div
        className="
          animate-trimly-settings-modal
          max-h-[92vh]
          w-full
          overflow-y-auto
          rounded-t-[32px]
          border
          border-black/[0.06]
          bg-white
          shadow-[0_24px_80px_rgba(0,0,0,0.18)]
          sm:max-w-md
          sm:rounded-[32px]
        "
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div
                className={cx(
                  `
                    flex
                    h-11
                    w-11
                    items-center
                    justify-center
                    rounded-2xl
                  `,
                  iconTone === "red"
                    ? "bg-red-50 text-red-600"
                    : "bg-[#F5F5F7] text-[#6E6E73]",
                )}
              >
                <Icon size={20} />
              </div>

              <h2
                id={labelledBy}
                className="
                  mt-4
                  text-[18px]
                  font-semibold
                  tracking-[-0.02em]
                  text-[#1D1D1F]
                "
              >
                {title}
              </h2>

              <p
                className="
                  mt-1.5
                  text-[13px]
                  leading-6
                  text-[#6E6E73]
                "
              >
                {description}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                if (!closeDisabled) {
                  tactile.light()
                  onClose()
                }
              }}
              disabled={closeDisabled}
              className="
                tactile-button
                rounded-full
                p-2
                text-[#86868B]
                transition-all
                hover:bg-[#F5F5F7]
                hover:text-[#424245]
                disabled:opacity-50
              "
              aria-label="Close"
            >
              <X size={18} />
            </button>
          </div>

          {children}
        </div>
      </div>
    </div>
  )
}
