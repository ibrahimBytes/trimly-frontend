import {
  Signal,
  Check,
  Copy,
  MoreHorizontal,
  QrCode,
  ExternalLink,
  Pencil,
  Trash2,
  Globe,
} from "lucide-react"

import {
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from "react"

import { Link, useNavigate } from "react-router-dom"

import { ShortLink } from "@/types"
import { useTactile } from "@/hooks/useTactile"
import { QRCodeModal } from "@/components/common/QRCodeModal"

interface Props {
  links: ShortLink[]
}

// ================================================================
// HELPERS
// ================================================================

function getShortUrl(link: ShortLink): string {
  return link.shortUrl ?? ""
}

function getDetailsPath(link: ShortLink): string {
  return `/links/${encodeURIComponent(link.alias)}`
}

function getFaviconUrl(destination: string): string | null {
  try {
    const url = new URL(destination)

    return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(
      url.hostname,
    )}&sz=64`
  } catch {
    return null
  }
}

// ================================================================
// WEBSITE ICON
// ================================================================

function WebsiteIcon({ destination }: { destination: string }) {
  const favicon = getFaviconUrl(destination)

  const [failed, setFailed] = useState(false)

  if (!favicon || failed) {
    return (
      <span
        className="
          flex
          h-6
          w-6
          shrink-0
          items-center
          justify-center
          text-[var(--color-text-primary)]
        "
      >
        <Globe size={19} strokeWidth={1.8} />
      </span>
    )
  }

  return (
    <span
      className="
        flex
        h-6
        w-6
        shrink-0
        items-center
        justify-center
      "
    >
      <img
        src={favicon}
        alt=""
        className="
          h-5
          w-5
          rounded-[4px]
          object-contain
        "
        loading="lazy"
        onError={() => setFailed(true)}
      />
    </span>
  )
}

// ================================================================
// COPY BUTTON
// ================================================================

function CopyButton({ text }: { text: string }) {
  const tactile = useTactile()

  const [copied, setCopied] = useState(false)

  const timeoutRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current)
      }
    }
  }, [])

  const handleCopy = async (event: ReactMouseEvent<HTMLButtonElement>) => {
    event.preventDefault()
    event.stopPropagation()

    if (!text) {
      tactile.warning()
      return
    }

    try {
      if (!navigator.clipboard) {
        throw new Error("Clipboard unavailable")
      }

      await navigator.clipboard.writeText(text)

      setCopied(true)
      tactile.success()

      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current)
      }

      timeoutRef.current = window.setTimeout(() => {
        setCopied(false)
        timeoutRef.current = null
      }, 1500)
    } catch (error) {
      console.error("Failed to copy link:", error)

      tactile.warning()
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="
        tactile-button
        flex
        h-7
        w-7
        shrink-0
        items-center
        justify-center
        rounded-md
        text-[var(--color-text-tertiary)]
        transition-colors
        duration-150
        hover:bg-[var(--color-control-hover)]
        hover:text-[var(--color-text-primary)]
        focus-visible:outline-none
        focus-visible:ring-2
        focus-visible:ring-[var(--color-focus)]
      "
      aria-label={copied ? "Copied" : `Copy ${text}`}
      title={copied ? "Copied" : "Copy link"}
    >
      {copied ? (
        <Check
          size={14}
          strokeWidth={2.5}
          className="text-[var(--color-accent)]"
        />
      ) : (
        <Copy size={14} strokeWidth={1.8} />
      )}
    </button>
  )
}

// ================================================================
// ANALYTICS ICON
// ================================================================

function AnalyticsIcon({ clicks }: { clicks: number }) {
  const level =
    clicks <= 0 ? 0 : clicks < 10 ? 1 : clicks < 50 ? 2 : clicks < 100 ? 3 : 4

  return (
    <span
      className="
        relative
        flex
        h-[17px]
        w-[17px]
        items-end
        justify-center
        gap-[2px]
      "
      aria-hidden="true"
    >
      {[0, 1, 2, 3].map((bar) => (
        <span
          key={bar}
          className={`
            w-[2.5px]
            rounded-full
            transition-all
            duration-200
            ${bar < level ? "bg-current" : "bg-[var(--color-text-tertiary)]"}
          `}
          style={{
            height: `${5 + bar * 3}px`,
            opacity: bar < level ? 1 : 0.35,
          }}
        />
      ))}
    </span>
  )
}

// ================================================================
// TABLE ACTION BUTTON
// ================================================================

function TableActionButton({
  label,
  children,
  onClick,
}: {
  label: string
  children: ReactNode
  onClick?: () => void
}) {
  const tactile = useTactile()

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={() => {
        tactile.light()
        onClick?.()
      }}
      className="
        tactile-button
        flex
        h-8
        w-8
        shrink-0
        items-center
        justify-center
        rounded-md
        text-[var(--color-text-secondary)]
        transition-colors
        duration-150
        hover:bg-[var(--color-control-hover)]
        hover:text-[var(--color-text-primary)]
        focus-visible:outline-none
        focus-visible:ring-2
        focus-visible:ring-[var(--color-focus)]
      "
    >
      {children}
    </button>
  )
}

// ================================================================
// MORE MENU
// ================================================================

interface MoreMenuProps {
  alias: string
  shortUrl: string
}

function MoreMenu({ alias, shortUrl }: MoreMenuProps) {
  const tactile = useTactile()

  const [open, setOpen] = useState(false)

  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false)
      }
    }

    document.addEventListener("mousedown", handleOutsideClick)

    document.addEventListener("keydown", handleEscape)

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick)

      document.removeEventListener("keydown", handleEscape)
    }
  }, [])

  const handleToggle = () => {
    tactile.light()

    setOpen((current) => !current)
  }

  const handleOpen = () => {
    tactile.light()
    setOpen(false)
  }

  const handleCopy = async () => {
    if (!shortUrl) {
      tactile.warning()
      setOpen(false)
      return
    }

    try {
      if (!navigator.clipboard) {
        throw new Error("Clipboard unavailable")
      }

      await navigator.clipboard.writeText(shortUrl)

      tactile.success()
    } catch (error) {
      console.error("Failed to copy link:", error)

      tactile.warning()
    }

    setOpen(false)
  }

  const handleEdit = () => {
    console.info("Edit requested for short URL:", alias)

    tactile.light()
    setOpen(false)
  }

  const handleDelete = () => {
    console.info("Delete requested for short URL:", alias)

    tactile.warning()
    setOpen(false)
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={handleToggle}
        className="
          tactile-button
          flex
          h-8
          w-8
          items-center
          justify-center
          rounded-md
          text-[var(--color-text-secondary)]
          transition-colors
          duration-150
          hover:bg-[var(--color-control-hover)]
          hover:text-[var(--color-text-primary)]
          focus-visible:outline-none
          focus-visible:ring-2
          focus-visible:ring-[var(--color-focus)]
        "
        aria-label="More options"
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <MoreHorizontal size={17} strokeWidth={1.8} />
      </button>

      {open && (
        <div
          role="menu"
          className="
            animate-trimly-menu
            absolute
            right-0
            top-full
            z-30
            mt-1.5
            w-48
            overflow-hidden
            rounded-xl
            border
            border-[var(--color-border)]
            bg-[var(--color-surface-elevated)]
            py-1
            shadow-[0_8px_24px_var(--shadow-color)]
          "
        >
          <a
            href={shortUrl}
            target="_blank"
            rel="noopener noreferrer"
            role="menuitem"
            onClick={handleOpen}
            className="
              tactile-menu-item
              flex
              w-full
              items-center
              gap-3
              px-3
              py-2
              text-xs
              font-medium
              text-[var(--color-text-primary)]
              transition-colors
              hover:bg-[var(--color-control-hover)]
            "
          >
            <ExternalLink
              size={14}
              className="text-[var(--color-text-secondary)]"
            />
            Open link
          </a>

          <button
            type="button"
            role="menuitem"
            onClick={() => void handleCopy()}
            className="
              tactile-menu-item
              flex
              w-full
              items-center
              gap-3
              px-3
              py-2
              text-xs
              font-medium
              text-[var(--color-text-primary)]
              transition-colors
              hover:bg-[var(--color-control-hover)]
            "
          >
            <Copy size={14} className="text-[var(--color-text-secondary)]" />
            Copy link
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={handleEdit}
            className="
              tactile-menu-item
              flex
              w-full
              items-center
              gap-3
              px-3
              py-2
              text-xs
              font-medium
              text-[var(--color-text-primary)]
              transition-colors
              hover:bg-[var(--color-control-hover)]
            "
          >
            <Pencil size={14} className="text-[var(--color-text-secondary)]" />
            Edit
          </button>

          <div
            className="
              my-1
              border-t
              border-[var(--color-border)]
            "
          />

          <button
            type="button"
            role="menuitem"
            onClick={handleDelete}
            className="
              tactile-menu-item
              flex
              w-full
              items-center
              gap-3
              px-3
              py-2
              text-xs
              font-medium
              text-[var(--color-danger)]
              transition-colors
              hover:bg-[var(--color-danger-subtle)]
            "
          >
            <Trash2 size={14} />
            Delete
          </button>
        </div>
      )}
    </div>
  )
}

// ================================================================
// EMPTY STATE
// ================================================================

function EmptyState() {
  return (
    <div
      className="
        animate-trimly-enter
        border
        border-dashed
        border-[var(--color-border)]
        bg-[var(--color-surface-subtle)]
        px-6
        py-16
        text-center
      "
    >
      <div
        className="
          mx-auto
          mb-3
          flex
          h-10
          w-10
          items-center
          justify-center
          rounded-xl
          border
          border-[var(--color-border)]
          bg-[var(--color-control-background)]
        "
      >
        <Copy size={16} className="text-[var(--color-text-tertiary)]" />
      </div>

      <p
        className="
          mb-1
          text-sm
          font-semibold
          tracking-[-0.01em]
          text-[var(--color-text-primary)]
        "
      >
        Create your first short link
      </p>

      <p
        className="
          text-xs
          text-[var(--color-text-secondary)]
        "
      >
        Paste a long URL above to get started.
      </p>
    </div>
  )
}

// ================================================================
// RECENT LINKS
// ================================================================

export function RecentLinks({ links }: Props) {
  const tactile = useTactile()

  const navigate = useNavigate()

  const [qrLink, setQrLink] = useState<ShortLink | null>(null)

  if (links.length === 0) {
    return <EmptyState />
  }

  return (
    <div className="w-full">
      {/* ==========================================================
          DESKTOP
          ========================================================== */}

      <div className="hidden sm:block">
        {/* Header */}

        <div
          className="
            grid
            grid-cols-[minmax(280px,1.8fr)_minmax(170px,0.9fr)_80px_110px_150px]
            items-center
            gap-4
            border-b
            border-[var(--color-border)]
            px-3
            pb-3
          "
        >
          <span className="table-heading">Original URL</span>

          <span className="table-heading">Short link</span>

          <span className="table-heading">Clicks</span>

          <span className="table-heading">Created</span>

          <span className="table-heading text-right">Actions</span>
        </div>

        {/* Rows */}

        <div>
          {links.map((link, index) => {
            const shortUrl = getShortUrl(link)

            const detailsPath = getDetailsPath(link)

            return (
              <div
                key={link.id}
                className="
                    animate-trimly-row
                    group
                    grid
                    grid-cols-[minmax(280px,1.8fr)_minmax(170px,0.9fr)_80px_110px_150px]
                    items-center
                    gap-4
                    border-b
                    border-[var(--color-border)]
                    px-3
                    py-3
                    transition-colors
                    duration-150
                    hover:bg-[var(--color-control-hover)]
                  "
                style={{
                  animationDelay: `${Math.min(index * 35, 210)}ms`,
                }}
              >
                {/* ORIGINAL URL */}

                <div
                  className="
                      flex
                      min-w-0
                      items-center
                      gap-3
                    "
                >
                  <WebsiteIcon destination={link.destination} />

                  <span
                    className="
                        min-w-0
                        truncate
                        text-[13px]
                        font-medium
                        text-[var(--color-text-primary)]
                      "
                    title={link.destination}
                  >
                    {link.destination}
                  </span>
                </div>

                {/* SHORT LINK */}

                <div
                  className="
                      flex
                      min-w-0
                      items-center
                      gap-1
                    "
                >
                  <Link
                    to={detailsPath}
                    onClick={() => tactile.light()}
                    className="
                        min-w-0
                        truncate
                        text-[13px]
                        font-medium
                        text-[var(--color-text-link)]
                        transition-colors
                        duration-150
                        hover:text-[var(--color-accent)]
                      "
                    title={shortUrl}
                  >
                    {shortUrl || "Unavailable"}
                  </Link>

                  {shortUrl && <CopyButton text={shortUrl} />}
                </div>

                {/* CLICKS */}

                <span
                  className="
                      text-[13px]
                      font-medium
                      tabular-nums
                      text-[var(--color-text-primary)]
                    "
                >
                  {link.clicks.toLocaleString()}
                </span>

                {/* CREATED */}

                <span
                  className="
                      whitespace-nowrap
                      text-[12px]
                      text-[var(--color-text-secondary)]
                    "
                >
                  {link.createdAt}
                </span>

                {/* ACTIONS */}

                <div
                  className="
                      flex
                      items-center
                      justify-end
                      gap-1
                    "
                >
                  {/* ANALYTICS */}

                  <TableActionButton
                    label="View analytics"
                    onClick={() => {
                      navigate(
                        `/links/${encodeURIComponent(
                          link.alias,
                        )}?tab=analytics`,
                      )
                    }}
                  >
                    <AnalyticsIcon clicks={link.clicks} />
                  </TableActionButton>

                  {/* COPY */}

                  <TableActionButton
                    label="Copy short link"
                    onClick={async () => {
                      if (!shortUrl) {
                        tactile.warning()
                        return
                      }

                      try {
                        if (!navigator.clipboard) {
                          throw new Error("Clipboard unavailable")
                        }

                        await navigator.clipboard.writeText(shortUrl)

                        tactile.success()
                      } catch (error) {
                        console.error("Failed to copy link:", error)

                        tactile.warning()
                      }
                    }}
                  >
                    <Copy size={17} strokeWidth={1.8} />
                  </TableActionButton>

                  {/* QR CODE */}

                  <TableActionButton
                    label="Show QR code"
                    onClick={() => {
                      setQrLink(link)
                    }}
                  >
                    <QrCode size={17} strokeWidth={1.8} />
                  </TableActionButton>

                  {/* MORE */}

                  <MoreMenu alias={link.alias} shortUrl={shortUrl} />
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* ==========================================================
          MOBILE
          ========================================================== */}

      <div
        className="
          divide-y
          divide-[var(--color-border)]
          border-y
          border-[var(--color-border)]
          sm:hidden
        "
      >
        {links.map((link, index) => {
          const shortUrl = getShortUrl(link)

          const detailsPath = getDetailsPath(link)

          return (
            <div
              key={link.id}
              className="
                  animate-trimly-row
                  py-4
                "
              style={{
                animationDelay: `${Math.min(index * 35, 210)}ms`,
              }}
            >
              <div className="flex items-start gap-3">
                <WebsiteIcon destination={link.destination} />

                <div className="min-w-0 flex-1">
                  {/* DESTINATION */}

                  <p
                    className="
                        truncate
                        text-[13px]
                        font-medium
                        text-[var(--color-text-primary)]
                      "
                    title={link.destination}
                  >
                    {link.destination}
                  </p>

                  {/* SHORT LINK */}

                  <div
                    className="
                        mt-1
                        flex
                        min-w-0
                        items-center
                        gap-1
                      "
                  >
                    <Link
                      to={detailsPath}
                      onClick={() => tactile.light()}
                      className="
                          min-w-0
                          truncate
                          text-[13px]
                          font-medium
                          text-[var(--color-text-link)]
                        "
                    >
                      {shortUrl || "Unavailable"}
                    </Link>

                    {shortUrl && <CopyButton text={shortUrl} />}
                  </div>

                  {/* METADATA */}

                  <div
                    className="
                        mt-2
                        flex
                        items-center
                        gap-3
                      "
                  >
                    <span
                      className="
                          text-[11px]
                          font-medium
                          tabular-nums
                          text-[var(--color-text-primary)]
                        "
                    >
                      {link.clicks.toLocaleString()} clicks
                    </span>

                    <span
                      className="
                          text-[10px]
                          text-[var(--color-text-tertiary)]
                        "
                    >
                      {link.createdAt}
                    </span>
                  </div>
                </div>

                {/* MOBILE MORE MENU */}

                <MoreMenu alias={link.alias} shortUrl={shortUrl} />
              </div>
            </div>
          )
        })}
      </div>

      {/* ==========================================================
          QR CODE MODAL
          ========================================================== */}
      <QRCodeModal
        open={qrLink !== null}
        shortUrl={qrLink ? getShortUrl(qrLink) : ""}
        onClose={() => {
          setQrLink(null)
        }}
      />
    </div>
  )
}
