import type { CSSProperties } from "react"
import "./TrimlyLogo.css"

export type TrimlyLogoProps = {
  size?: number
  variant?: "symbol" | "symbol-with-wordmark"
  decorative?: boolean
  className?: string
}

const small = "/brand/trimly-symbol-192-v1.webp"
const large = "/brand/trimly-symbol-384-v1.webp"

export function TrimlyLogo({
  size = 32,
  variant = "symbol",
  decorative = false,
  className,
}: TrimlyLogoProps) {
  const dimension =
    Number.isFinite(size) && size > 0 ? Math.max(1, Math.round(size)) : 32
  const showWordmark = variant === "symbol-with-wordmark"
  const style = { "--trimly-mark-size": `${dimension}px` } as CSSProperties

  return (
    <span
      className={["trimly-logo", className].filter(Boolean).join(" ")}
      style={style}
      aria-hidden={decorative || undefined}
    >
      <img
        className="trimly-logo__symbol"
        src={small}
        srcSet={dimension > 64 ? `${small} 192w, ${large} 384w` : undefined}
        sizes={dimension > 64 ? `${dimension}px` : undefined}
        width={dimension}
        height={dimension}
        decoding="async"
        alt={decorative || showWordmark ? "" : "Trimly"}
        draggable={false}
      />
      {showWordmark && <span className="trimly-logo__wordmark">Trimly</span>}
    </span>
  )
}
