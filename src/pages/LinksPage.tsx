// src/pages/LinksPage.tsx

import { useCallback, useEffect, useRef, useState } from "react"

import { Check, Clock3, Link2, RefreshCw } from "lucide-react"

import { apiFetch } from "@/api/apiClient"

import { UrlShortener } from "@/components/links/UrlShortener"
import { RecentLinks } from "@/components/links/RecentLinks"

import { useTactile } from "@/hooks/useTactile"

import { ShortLink } from "@/types"

interface URLResponse {
  shortUrl: string
  shortCode: string
  longUrl: string
  expirationTime: string | null
  createdAt: string | null
  active: boolean
  clicks: number
}

// ================================================================
// BACKEND → FRONTEND MAPPING
// ================================================================

function mapBackendLink(data: URLResponse): ShortLink {
  const expired =
    !data.active ||
    (data.expirationTime !== null && new Date(data.expirationTime) < new Date())

  return {
    id: data.shortCode,

    alias: data.shortCode,

    destination: data.longUrl.replace(/^https?:\/\//, ""),

    clicks: data.clicks ?? 0,

    status: expired ? "expired" : "active",

    createdAt: data.createdAt
      ? new Date(data.createdAt).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        })
      : "—",

    title: data.shortCode,

    /*
     * Backend owns the generated short URL.
     * RecentLinks and UrlShortener consume
     * this value directly.
     */
    shortUrl: data.shortUrl,
  }
}

// ================================================================
// PAGE
// ================================================================

export function LinksPage() {
  const tactile = useTactile()

  const [links, setLinks] = useState<ShortLink[]>([])

  const [loadingLinks, setLoadingLinks] = useState(true)

  const [refreshing, setRefreshing] = useState(false)

  const [loadError, setLoadError] = useState("")

  const [justCreated, setJustCreated] = useState(false)

  const [showAll, setShowAll] = useState(false)

  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)

  const requestIdRef = useRef(0)

  const createdTimeoutRef = useRef<number | null>(null)

  // ============================================================
  // LOAD LINKS
  // ============================================================

  const loadRecentLinks = useCallback(
    async (isRefresh = false) => {
      const requestId = ++requestIdRef.current

      if (isRefresh) {
        setRefreshing(true)
        tactile.light()
      } else {
        setLoadingLinks(true)
      }

      setLoadError("")

      try {
        const data = await apiFetch<URLResponse[]>("/api/urls")

        /*
         * Ignore stale responses.
         */
        if (requestId !== requestIdRef.current) {
          return
        }

        setLinks(data.map(mapBackendLink))

        setLastUpdated(new Date())

        if (isRefresh) {
          tactile.success()
        }
      } catch (error) {
        console.error("Failed to load recent links:", error)

        if (requestId !== requestIdRef.current) {
          return
        }

        if (error instanceof Error) {
          setLoadError(error.message)
        } else {
          setLoadError("Unable to load recent links.")
        }

        if (isRefresh) {
          tactile.warning()
        }
      } finally {
        if (requestId === requestIdRef.current) {
          setLoadingLinks(false)
          setRefreshing(false)
        }
      }
    },
    [tactile],
  )

  // ============================================================
  // INITIAL LOAD
  // ============================================================

  useEffect(() => {
    void loadRecentLinks()

    return () => {
      requestIdRef.current += 1

      if (createdTimeoutRef.current !== null) {
        window.clearTimeout(createdTimeoutRef.current)
      }
    }
  }, [loadRecentLinks])

  // ============================================================
  // LINK CREATED
  // ============================================================

  const handleLinkCreated = useCallback(
    (link: ShortLink) => {
      setLinks((previous) => [
        {
          ...link,
          clicks: 0,
        },

        ...previous.filter((existing) => existing.id !== link.id),
      ])

      /*
       * Keep the newly-created link
       * visible in the recent list.
       */
      setShowAll(false)

      setJustCreated(true)

      setLoadError("")

      setLastUpdated(new Date())

      tactile.success()

      if (createdTimeoutRef.current !== null) {
        window.clearTimeout(createdTimeoutRef.current)
      }

      createdTimeoutRef.current = window.setTimeout(() => {
        setJustCreated(false)

        createdTimeoutRef.current = null
      }, 3500)
    },
    [tactile],
  )

  // ============================================================
  // VIEW ALL
  // ============================================================

  const handleViewAll = useCallback(() => {
    tactile.light()

    setShowAll((current) => !current)
  }, [tactile])

  // ============================================================
  // VISIBLE LINKS
  // ============================================================

  const hasMoreLinks = links.length > 5

  const visibleLinks = showAll ? links : links.slice(0, 5)

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <main
      className="
        min-h-[calc(100vh-56px)]
        bg-white
        text-[#1D1D1F]
      "
    >
      <div
        className="
          mx-auto
          w-full
          max-w-6xl
          px-5
          py-10
          sm:px-8
          sm:py-12
        "
      >
        {/* ======================================================
            PAGE HEADER
        ====================================================== */}

        <header
          className="
            mb-8
            flex
            flex-col
            gap-5
            sm:mb-10
            sm:flex-row
            sm:items-end
            sm:justify-between
          "
        >
          <div>
            <div
              className="
                mb-3
                inline-flex
                items-center
                gap-2
                rounded-full
                border
                border-[#E5E5E7]
                bg-[#FAFAFA]
                px-2.5
                py-1
                text-[10px]
                font-semibold
                uppercase
                tracking-[0.08em]
                text-[#6E6E73]
              "
            >
              <Link2 size={11} strokeWidth={2} />
              Link workspace
            </div>

            <h1
              className="
                text-[28px]
                font-semibold
                tracking-[-0.035em]
                text-[#1D1D1F]
                sm:text-[32px]
              "
            >
              Shorten a link
            </h1>

            <p
              className="
                mt-2
                max-w-xl
                text-sm
                leading-6
                text-[#6E6E73]
              "
            >
              Create, manage, and share your short links from one simple
              workspace.
            </p>
          </div>

          <div
            className="
              flex
              items-center
              gap-2
              self-start
              sm:self-auto
            "
          >
            <Clock3 size={13} className="text-[#A1A1A6]" />

            <span
              className="
                text-[11px]
                text-[#86868B]
              "
            >
              {lastUpdated
                ? `Updated ${lastUpdated.toLocaleTimeString("en-US", {
                    hour: "numeric",
                    minute: "2-digit",
                  })}`
                : "Ready"}
            </span>
          </div>
        </header>

        {/* ======================================================
            CREATE
        ====================================================== */}

        <section
          className="
            rounded-2xl
            border
            border-[#E5E5E7]
            bg-[#FAFAFA]
            p-4
            shadow-[0_4px_20px_rgba(0,0,0,0.035)]
            sm:p-6
          "
          aria-labelledby="create-link-heading"
        >
          <div className="mb-4">
            <h2
              id="create-link-heading"
              className="
                text-sm
                font-semibold
                tracking-[-0.01em]
                text-[#1D1D1F]
              "
            >
              Create a short link
            </h2>

            <p
              className="
                mt-1
                text-xs
                text-[#86868B]
              "
            >
              Paste a destination URL and Trimly will create a shareable short
              link.
            </p>
          </div>

          <UrlShortener onLinkCreated={handleLinkCreated} />
        </section>

        {/* ======================================================
            CREATED FEEDBACK
        ====================================================== */}

        <div
          aria-live="polite"
          className="
            min-h-[52px]
            pt-4
          "
        >
          {justCreated && (
            <div
              className="
                animate-trimly-success
                flex
                items-center
                gap-2.5
                rounded-xl
                border
                border-[#B7DEC9]
                bg-[#F3FAF6]
                px-4
                py-3
                text-xs
                font-medium
                text-[#256B48]
              "
            >
              <span
                className="
                  flex
                  h-5
                  w-5
                  shrink-0
                  items-center
                  justify-center
                  rounded-full
                  bg-[#147A4A]
                "
              >
                <Check size={11} strokeWidth={3} className="text-white" />
              </span>
              Link created successfully
              <span
                className="
                  ml-auto
                  hidden
                  text-[10px]
                  font-normal
                  text-[#5E8D73]
                  sm:inline
                "
              >
                Added to recent links
              </span>
            </div>
          )}
        </div>

        {/* ======================================================
            RECENT LINKS
        ====================================================== */}

        <section
          className="
            mt-8
            sm:mt-10
          "
          aria-labelledby="recent-links-heading"
        >
          <div
            className="
              mb-5
              flex
              items-end
              justify-between
              gap-4
            "
          >
            <div>
              <h2
                id="recent-links-heading"
                className="
                  text-base
                  font-semibold
                  tracking-[-0.02em]
                  text-[#1D1D1F]
                "
              >
                Recent links
              </h2>

              <p
                className="
                  mt-1
                  text-xs
                  text-[#86868B]
                "
              >
                Your latest shortened URLs.
              </p>
            </div>

            <button
              type="button"
              onClick={() => void loadRecentLinks(true)}
              disabled={refreshing || loadingLinks}
              className="
                tactile-button
                flex
                h-8
                items-center
                gap-1.5
                rounded-lg
                border
                border-[#D2D2D7]
                bg-white
                px-3
                text-[11px]
                font-medium
                text-[#424245]
                shadow-[0_1px_2px_rgba(0,0,0,0.025)]
                transition-all
                duration-150
                hover:border-[#B8B8BD]
                hover:bg-[#FAFAFA]
                hover:text-[#1D1D1F]
                disabled:cursor-not-allowed
                disabled:opacity-60
              "
              aria-label="Refresh recent links"
            >
              <RefreshCw
                size={12}
                className={refreshing ? "animate-spin" : ""}
              />

              <span className="hidden sm:inline">
                {refreshing ? "Refreshing…" : "Refresh"}
              </span>
            </button>
          </div>

          {/* ====================================================
              BACKGROUND REFRESH ERROR
          ==================================================== */}

          {loadError && links.length > 0 && (
            <div
              className="
                  mb-4
                  flex
                  items-center
                  justify-between
                  gap-3
                  rounded-lg
                  border
                  border-[#F0D5D5]
                  bg-[#FFF8F8]
                  px-3
                  py-2.5
                  text-xs
                  text-[#9B3D3D]
                "
              role="status"
            >
              <span>Couldn’t refresh your recent links.</span>

              <button
                type="button"
                onClick={() => void loadRecentLinks(true)}
                className="
                    font-semibold
                    underline
                    underline-offset-2
                  "
              >
                Try again
              </button>
            </div>
          )}

          {/* ====================================================
              INITIAL LOADING
          ==================================================== */}

          {loadingLinks ? (
            <div
              className="
                overflow-hidden
                rounded-xl
                border
                border-[#E5E5E7]
                bg-white
              "
            >
              {[1, 2, 3, 4, 5].map((item) => (
                <div
                  key={item}
                  className="
                      trimly-shimmer-row
                      h-[62px]
                      border-b
                      border-[#E5E5E7]
                      last:border-b-0
                    "
                />
              ))}
            </div>
          ) : (
            <div
              key={showAll ? "all" : "recent"}
              className="
                animate-trimly-enter
              "
            >
              <RecentLinks links={visibleLinks} />
            </div>
          )}

          {/* ====================================================
              VIEW ALL / COLLAPSE
          ==================================================== */}

          {hasMoreLinks && (
            <div
              className="
                mt-4
                flex
                justify-center
              "
            >
              <button
                type="button"
                onClick={handleViewAll}
                className="
                  tactile-button
                  rounded-lg
                  px-3
                  py-2
                  text-xs
                  font-medium
                  text-[#6E6E73]
                  transition-all
                  duration-150
                  hover:bg-[#F5F5F7]
                  hover:text-[#1D1D1F]
                "
              >
                {showAll ? "Show recent" : `View all ${links.length}`}
              </button>
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
