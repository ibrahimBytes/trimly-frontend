import { Check, Copy, ExternalLink, Link as LinkIcon } from "lucide-react"

import { useState } from "react"

import { Link } from "react-router-dom"

import { useTactile } from "@/hooks/useTactile"

interface TopLink {
  shortCode: string
  shortUrl: string
  longUrl: string
  clicks: number
}

interface TopLinksProps {
  links: TopLink[]
  loading?: boolean
  rangeLabel?: string
}

function getHostname(url: string): string {
  try {
    const parsedUrl = new URL(url)

    return parsedUrl.hostname
  } catch {
    return url
  }
}

export function TopLinks({
  links,
  loading = false,
  rangeLabel = "Last 30 days",
}: TopLinksProps) {
  const tactile = useTactile()

  const [copiedCode, setCopiedCode] = useState<string | null>(null)

  const handleCopy = async (event: React.MouseEvent, link: TopLink) => {
    event.preventDefault()
    event.stopPropagation()

    try {
      await navigator.clipboard.writeText(link.shortUrl)

      tactile.success()

      setCopiedCode(link.shortCode)

      window.setTimeout(() => {
        setCopiedCode((current) =>
          current === link.shortCode ? null : current,
        )
      }, 1600)
    } catch {
      tactile.warning()
    }
  }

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
          <h2
            className="
              text-[15px]
              font-semibold
              tracking-[-0.015em]
              text-[#1D1D1F]
            "
          >
            Top links
          </h2>

          <p
            className="
              mt-1
              text-[12px]
              leading-5
              text-[#86868B]
            "
          >
            Your most clicked links in {rangeLabel.toLowerCase()}
          </p>
        </div>

        {!loading && links.length > 0 && (
          <span
            className="
                hidden
                rounded-full
                bg-[#F5F5F7]
                px-2.5
                py-1
                text-[10px]
                font-medium
                text-[#86868B]
                sm:inline-flex
              "
          >
            {links.length} {links.length === 1 ? "link" : "links"}
          </span>
        )}
      </div>

      {/* Loading */}
      {loading && (
        <div
          className="
            divide-y
            divide-[#E8E8ED]
          "
          aria-label="Loading top links"
          aria-busy="true"
        >
          {[1, 2, 3, 4, 5].map((item) => (
            <div
              key={item}
              className="
                  relative
                  overflow-hidden
                  px-5
                  py-4
                  sm:px-6
                "
            >
              <div className="animate-pulse">
                <div
                  className="
                      mb-2
                      h-3.5
                      w-32
                      rounded-md
                      bg-[#E8E8ED]
                    "
                />

                <div
                  className="
                      h-2.5
                      w-52
                      rounded-md
                      bg-[#F5F5F7]
                    "
                />
              </div>

              <div
                className="
                    pointer-events-none
                    absolute
                    inset-y-0
                    -left-1/2
                    w-1/2
                    animate-[trimly-shimmer_1400ms_ease-in-out_infinite]
                    bg-gradient-to-r
                    from-transparent
                    via-black/[0.025]
                    to-transparent
                  "
              />
            </div>
          ))}
        </div>
      )}

      {/* Empty */}
      {!loading && links.length === 0 && (
        <div
          className="
              flex
              flex-col
              items-center
              px-5
              py-14
              text-center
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
                transition-transform
                duration-300
                hover:scale-105
              "
            aria-hidden="true"
          >
            <LinkIcon size={16} className="text-[#A1A1A6]" />
          </div>

          <p
            className="
                text-[14px]
                font-medium
                tracking-[-0.01em]
                text-[#424245]
              "
          >
            No links yet
          </p>

          <p
            className="
                mt-1
                max-w-[280px]
                text-[12px]
                leading-5
                text-[#86868B]
              "
          >
            Create a shortened URL to start seeing analytics.
          </p>
        </div>
      )}

      {/* Links */}
      {!loading && links.length > 0 && (
        <div
          className="
              divide-y
              divide-[#E8E8ED]
            "
        >
          {links.map((link) => {
            const hostname = getHostname(link.longUrl)

            const copied = copiedCode === link.shortCode

            return (
              <Link
                key={link.shortCode}
                to={`/links/${encodeURIComponent(link.shortCode)}`}
                className="
                    group
                    relative
                    flex
                    items-center
                    justify-between
                    gap-4
                    px-5
                    py-4
                    sm:px-6

                    transition-all
                    duration-200
                    ease-out

                    hover:bg-[#F8F8FA]

                    active:scale-[0.995]

                    focus:outline-none
                    focus-visible:bg-[#F5F5F7]
                    focus-visible:ring-2
                    focus-visible:ring-inset
                    focus-visible:ring-[#167A45]/25
                  "
              >
                {/* Link information */}
                <div className="min-w-0 flex-1">
                  <div
                    className="
                        flex
                        min-w-0
                        items-center
                        gap-2.5
                      "
                  >
                    <span
                      className="
                          flex
                          h-8
                          w-8
                          shrink-0
                          items-center
                          justify-center
                          rounded-full
                          bg-[#F5F5F7]
                          text-[#6E6E73]

                          transition-all
                          duration-200

                          group-hover:bg-white
                          group-hover:text-[#167A45]
                          group-hover:shadow-[0_2px_8px_rgba(0,0,0,0.05)]

                          group-active:scale-95
                        "
                      aria-hidden="true"
                    >
                      <LinkIcon size={13} strokeWidth={1.8} />
                    </span>

                    <span
                      className="
                          truncate
                          text-[13px]
                          font-medium
                          tracking-[-0.005em]
                          text-[#1D1D1F]
                        "
                    >
                      {link.shortCode}
                    </span>
                  </div>

                  <div
                    className="
                        ml-[40px]
                        mt-1
                        flex
                        min-w-0
                        items-center
                        gap-1.5
                      "
                  >
                    <span
                      className="
                          truncate
                          text-[11px]
                          text-[#86868B]
                        "
                    >
                      {hostname}
                    </span>

                    <ExternalLink
                      size={10}
                      strokeWidth={1.8}
                      className="
                          flex-none
                          text-[#C7C7CC]
                          transition-all
                          duration-200
                          group-hover:translate-x-px
                          group-hover:text-[#6E6E73]
                        "
                      aria-hidden="true"
                    />
                  </div>
                </div>

                {/* Actions / clicks */}
                <div
                  className="
                      flex
                      shrink-0
                      items-center
                      gap-3
                    "
                >
                  <div className="text-right">
                    <p
                      className="
                          text-[14px]
                          font-semibold
                          tabular-nums
                          tracking-[-0.015em]
                          text-[#1D1D1F]
                        "
                    >
                      {link.clicks.toLocaleString()}
                    </p>

                    <p
                      className="
                          mt-0.5
                          text-[10px]
                          text-[#86868B]
                        "
                    >
                      {link.clicks === 1 ? "click" : "clicks"}
                    </p>
                  </div>

                  {/* Copy */}
                  <button
                    type="button"
                    onClick={(event) => void handleCopy(event, link)}
                    className="
                        flex
                        h-9
                        w-9
                        shrink-0
                        items-center
                        justify-center
                        rounded-full
                        border
                        border-transparent
                        text-[#A1A1A6]

                        transition-all
                        duration-200

                        hover:border-black/[0.06]
                        hover:bg-white
                        hover:text-[#424245]
                        hover:shadow-[0_2px_8px_rgba(0,0,0,0.05)]

                        active:scale-[0.90]

                        focus:outline-none
                        focus-visible:ring-2
                        focus-visible:ring-[#167A45]/25
                      "
                    aria-label={copied ? "Copied short URL" : "Copy short URL"}
                    title={copied ? "Copied" : "Copy short URL"}
                  >
                    {copied ? (
                      <Check
                        size={14}
                        strokeWidth={2}
                        className="
                            text-[#167A45]
                            animate-[trimly-scale-in_180ms_ease-out]
                          "
                        aria-hidden="true"
                      />
                    ) : (
                      <Copy size={14} strokeWidth={1.8} aria-hidden="true" />
                    )}
                  </button>
                </div>

                {/* Success indicator */}
                {copied && (
                  <span
                    className="
                        pointer-events-none
                        absolute
                        right-5
                        top-1/2
                        -translate-y-1/2
                        rounded-full
                        bg-[#F1F8F4]
                        px-2
                        py-1
                        text-[9px]
                        font-semibold
                        text-[#167A45]
                        animate-[trimly-fade-up_180ms_ease-out]
                        sm:right-6
                      "
                  >
                    Copied
                  </span>
                )}
              </Link>
            )
          })}
        </div>
      )}
    </section>
  )
}

export default TopLinks
