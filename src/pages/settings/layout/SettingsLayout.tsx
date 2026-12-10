import { TrimlyLogo } from "@/components/brand/TrimlyLogo"
import {
  Bell,
  Code2,
  CreditCard,
  Link2,
  ShieldCheck,
  Sparkles,
} from "lucide-react"

import { NavLink, Outlet } from "react-router-dom"

import { useTactile } from "@/hooks/useTactile"

const NAV_GROUPS = [
  {
    title: "Account",
    items: [
      {
        label: "Profile & security",
        path: "/settings/profile-security",
        icon: ShieldCheck,
      },
    ],
  },
  {
    title: "Links",
    items: [
      {
        label: "Link defaults",
        path: "/settings/link-defaults",
        icon: Link2,
      },
      {
        label: "Branded links",
        path: "/settings/branded-links",
        icon: Sparkles,
      },
    ],
  },
  {
    title: "Workspace",
    items: [
      {
        label: "Developer",
        path: "/settings/developer",
        icon: Code2,
      },
      {
        label: "Notifications",
        path: "/settings/notifications",
        icon: Bell,
      },
      {
        label: "Plan & billing",
        path: "/settings/plan-billing",
        icon: CreditCard,
      },
    ],
  },
]

export function SettingsLayout() {
  const tactile = useTactile()

  return (
    <div className="min-h-full bg-[var(--color-background)] text-[var(--color-text-primary)]">
      <div
        className="
          mx-auto
          max-w-6xl
          px-4
          py-6
          sm:px-6
          sm:py-8
          lg:px-8
        "
      >
        {/* ============================================================
            MOBILE SETTINGS NAVIGATION
            ============================================================ */}

        <div className="mb-6 lg:hidden">
          <div
            className="
              overflow-x-auto
              rounded-2xl
              border
              border-[var(--color-border-subtle)]
              bg-[var(--color-surface-elevated)]
              p-2
              shadow-[0_1px_2px_var(--shadow-color)]
            "
          >
            <nav
              aria-label="Settings navigation"
              className="flex min-w-max gap-1"
            >
              {NAV_GROUPS.flatMap((group) => group.items).map((item) => {
                const Icon = item.icon

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={() => tactile.light()}
                    className={({ isActive }) =>
                      [
                        "trimly-settings-nav-link",
                        "tactile-button",
                        "relative",
                        "flex",
                        "min-h-10",
                        "items-center",
                        "gap-2",
                        "rounded-xl",
                        "px-3",
                        "text-[12px]",
                        "font-medium",
                        "transition-[background-color,color,box-shadow]",
                        "duration-150",
                      ].join(" ")
                    }
                    data-settings-nav="mobile"
                  >
                    {({ isActive }) => (
                      <>
                        <Icon size={15} strokeWidth={1.8} aria-hidden="true" />

                        <span>{item.label}</span>

                        <span className="sr-only" aria-live="polite">
                          {isActive ? "Selected" : ""}
                        </span>
                      </>
                    )}
                  </NavLink>
                )
              })}
            </nav>
          </div>
        </div>

        {/* ============================================================
            DESKTOP SIDEBAR + CONTENT
            ============================================================ */}

        <div
          className="
            grid
            gap-8
            lg:grid-cols-[205px_minmax(0,1fr)]
          "
        >
          {/* ----------------------------------------------------------
              DESKTOP NAVIGATION
              ---------------------------------------------------------- */}

          <aside className="hidden lg:block">
            <nav aria-label="Settings navigation" className="sticky top-6">
              <div className="mb-6 px-2">
                <TrimlyLogo size={24} variant="symbol-with-wordmark" className="mb-2 text-[13px] font-semibold" />
                <p
                  className="
                    text-[11px]
                    font-semibold
                    uppercase
                    tracking-widest
                    text-[var(--color-text-tertiary)]
                  "
                >
                  Settings
                </p>

                <p
                  className="
                    mt-1
                    text-[11px]
                    leading-5
                    text-[var(--color-text-quaternary)]
                  "
                >
                  Control how Trimly works for you.
                </p>
              </div>

              <div className="space-y-6">
                {NAV_GROUPS.map((group) => (
                  <div key={group.title}>
                    <p
                      className="
                        mb-2
                        px-2
                        text-[10px]
                        font-semibold
                        uppercase
                        tracking-widest
                        text-[var(--color-text-quaternary)]
                      "
                    >
                      {group.title}
                    </p>

                    <div className="space-y-1">
                      {group.items.map((item) => {
                        const Icon = item.icon

                        return (
                          <NavLink
                            key={item.path}
                            to={item.path}
                            onClick={() => tactile.light()}
                            className="
                              trimly-settings-nav-link
                              tactile-button
                              group
                              relative
                              flex
                              min-h-10
                              items-center
                              gap-2.5
                              rounded-xl
                              px-2.5
                              text-[13px]
                              font-medium
                              transition-[background-color,color,box-shadow,transform]
                              duration-150
                              focus-visible:outline-none
                            "
                            data-settings-nav="desktop"
                          >
                            {({ isActive }) => (
                              <>
                                <span
                                  className="
                                    trimly-settings-nav-icon
                                    flex
                                    h-7
                                    w-7
                                    shrink-0
                                    items-center
                                    justify-center
                                    rounded-lg
                                    transition-colors
                                    duration-150
                                  "
                                >
                                  <Icon
                                    size={15}
                                    strokeWidth={1.8}
                                    aria-hidden="true"
                                  />
                                </span>

                                <span className="min-w-0 truncate">
                                  {item.label}
                                </span>

                                {isActive && (
                                  <span
                                    className="
                                      trimly-settings-nav-indicator
                                      ml-auto
                                      h-1.5
                                      w-1.5
                                      shrink-0
                                      rounded-full
                                    "
                                    aria-hidden="true"
                                  />
                                )}

                                <span className="sr-only">
                                  {isActive ? "Selected" : ""}
                                </span>
                              </>
                            )}
                          </NavLink>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </nav>
          </aside>

          {/* ----------------------------------------------------------
              PAGE CONTENT
              ---------------------------------------------------------- */}

          <main
            className="
              min-w-0
              animate-trimly-settings-enter
            "
          >
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  )
}
