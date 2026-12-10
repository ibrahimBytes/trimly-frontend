import { Download, X } from "lucide-react"

import { useEffect, useRef } from "react"

import { QRCodeCanvas } from "qrcode.react"

import { useTactile } from "@/hooks/useTactile"

interface QRCodeModalProps {
  open: boolean
  shortUrl: string
  onClose: () => void
}

export function QRCodeModal({ open, shortUrl, onClose }: QRCodeModalProps) {
  const tactile = useTactile()

  const canvasRef = useRef<HTMLDivElement>(null)

  const closeButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return

    const previousActiveElement = document.activeElement as HTMLElement | null

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault()
        onClose()
      }
    }

    document.addEventListener("keydown", handleEscape)

    closeButtonRef.current?.focus()

    return () => {
      document.removeEventListener("keydown", handleEscape)

      previousActiveElement?.focus()
    }
  }, [open, onClose])

  if (!open || !shortUrl) {
    return null
  }

  const handleBackdropClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
      onClose()
    }
  }

  const handleDownload = () => {
    const canvas = canvasRef.current?.querySelector("canvas")

    if (!canvas) {
      tactile.warning()
      return
    }

    try {
      const link = document.createElement("a")

      link.download = "trimly-qr-code.png"

      link.href = canvas.toDataURL("image/png")

      document.body.appendChild(link)
      link.click()
      link.remove()

      tactile.success()
    } catch (error) {
      console.error("Failed to download QR code:", error)

      tactile.warning()
    }
  }

  return (
    <div
      className="
        fixed
        inset-0
        z-50
        flex
        items-center
        justify-center
        bg-black/30
        p-4
        backdrop-blur-[2px]
      "
      role="presentation"
      onMouseDown={handleBackdropClick}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="qr-code-title"
        aria-describedby="qr-code-description"
        className="
          w-full
          max-w-sm
          overflow-hidden
          rounded-2xl
          border
          border-(--color-border)
          bg-(--color-surface-elevated)
          shadow-[0_20px_60px_var(--shadow-color)]
          animate-trimly-enter
        "
      >
        {/* HEADER */}

        <div
          className="
            flex
            items-center
            justify-between
            border-b
            border-(--color-border)
            px-5
            py-4
          "
        >
          <div>
            <h2
              id="qr-code-title"
              className="
                text-sm
                font-semibold
                text-(--color-text-primary)
              "
            >
              QR code
            </h2>

            <p
              id="qr-code-description"
              className="
                mt-0.5
                text-xs
                text-(--color-text-secondary)
              "
            >
              Scan to open your short link
            </p>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close QR code"
            title="Close"
            className="
              tactile-button
              flex
              h-8
              w-8
              items-center
              justify-center
              rounded-md
              text-(--color-text-secondary)
              transition-colors
              duration-150
              hover:bg-(--color-control-hover)
              hover:text-(--color-text-primary)
              focus-visible:outline-none
              focus-visible:ring-2
              focus-visible:ring-(--color-focus)
            "
          >
            <X size={17} strokeWidth={1.8} />
          </button>
        </div>

        {/* QR */}

        <div className="px-5 pb-5 pt-6">
          <div
            ref={canvasRef}
            className="
              mx-auto
              flex
              w-fit
              items-center
              justify-center
              rounded-xl
              bg-white
              p-5
            "
          >
            <QRCodeCanvas
              value={shortUrl}
              size={220}
              bgColor="#ffffff"
              fgColor="#000000"
              level="M"
              includeMargin
            />
          </div>

          {/* SHORT URL */}

          <p
            className="
              mt-4
              truncate
              text-center
              text-xs
              font-medium
              text-(--color-text-secondary)
            "
            title={shortUrl}
          >
            {shortUrl}
          </p>

          {/* DOWNLOAD */}

          <button
            type="button"
            onClick={() => {
              tactile.light()
              handleDownload()
            }}
            className="
              tactile-button
              mt-5
              flex
              h-10
              w-full
              items-center
              justify-center
              gap-2
              rounded-lg
              bg-(--color-accent)
              px-4
              text-xs
              font-semibold
              text-white
              transition-opacity
              duration-150
              hover:opacity-90
              focus-visible:outline-none
              focus-visible:ring-2
              focus-visible:ring-(--color-focus)
            "
          >
            <Download size={15} strokeWidth={1.9} />
            Download QR code
          </button>
        </div>
      </div>
    </div>
  )
}
