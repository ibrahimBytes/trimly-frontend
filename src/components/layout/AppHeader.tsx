import { WORKSPACE_HOME } from "@/workspacePath"
import { TrimlyLogo } from "@/components/brand/TrimlyLogo"
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react"

import { Link, NavLink, useLocation } from "react-router-dom"

import {
  BarChart3,
  ChevronDown,
  FileText,
  HelpCircle,
  Link2,
  LogOut,
  Settings,
  Shield,
  User,
  type LucideIcon,
} from "lucide-react"

import { useAuth } from "@/auth/AuthContext"
import { Avatar } from "@/components/common/Avatar"
import { useTactile } from "@/hooks/useTactile"

type NavItem = {
  label: string
  href: string
  icon: LucideIcon
}

type AccountMenuItem = {
  label: string
  href: string
  icon: LucideIcon
}

const NAV_LINKS: readonly NavItem[] = [
  {
    label: "Links",
    href: WORKSPACE_HOME,
    icon: Link2,
  },
  {
    label: "Analytics",
    href: "/analytics",
    icon: BarChart3,
  },
  {
    label: "Settings",
    href: "/settings",
    icon: Settings,
  },
] as const

const ACCOUNT_LINKS: readonly AccountMenuItem[] = [
  {
    label: "Account settings",
    href: "/settings",
    icon: User,
  },
  {
    label: "Help & support",
    href: "/help",
    icon: HelpCircle,
  },
] as const

const NAV_BASE_CLASS = [
  "group relative inline-flex h-9 items-center gap-2",
  "rounded-full px-3",
  "text-[13px] font-medium",
  "tracking-[-0.01em]",
  "outline-none",
  "transition-[background-color,color,transform]",
  "duration-150 ease-out",
  "focus-visible:ring-2",
  "focus-visible:ring-[#167A45]/30",
  "focus-visible:ring-offset-2",
  "active:scale-[0.97]",
].join(" ")

const MENU_ITEM_CLASS = [
  "group/menu flex min-h-[44px] w-full",
  "items-center gap-3",
  "rounded-[13px] px-3",
  "text-left text-[14px] font-normal",
  "tracking-[-0.01em]",
  "outline-none",
  "transition-[background-color,color,transform]",
  "duration-150 ease-out",
  "focus-visible:ring-2",
  "focus-visible:ring-[#167A45]/25",
  "focus-visible:ring-inset",
  "active:scale-[0.985]",
].join(" ")

const ICON_CONTAINER_CLASS = [
  "flex h-8 w-8 shrink-0",
  "items-center justify-center",
  "rounded-[10px]",
  "bg-[#F5F5F7]",
  "text-[#6E6E73]",
  "transition-[background-color,color,transform]",
  "duration-150",
  "group-hover/menu:bg-white",
  "group-hover/menu:text-[#1D1D1F]",
  "group-hover/menu:scale-[1.02]",
  "dark:bg-[#2C2C2E]",
  "dark:text-[#98989D]",
  "dark:group-hover/menu:bg-[#3A3A3C]",
  "dark:group-hover/menu:text-[#F5F5F7]",
].join(" ")

function getNavClassName(isActive: boolean): string {
  return [
    NAV_BASE_CLASS,
    isActive
      ? [
          "bg-[#F1F8F3]",
          "text-[#167A45]",
          "shadow-[inset_0_0_0_1px_rgba(22,122,69,0.055)]",
          "dark:bg-[#173524]",
          "dark:text-[#62D391]",
          "dark:shadow-[inset_0_0_0_1px_rgba(98,211,145,0.08)]",
        ].join(" ")
      : [
          "text-[#6E6E73]",
          "hover:bg-[#F5F5F7]",
          "hover:text-[#1D1D1F]",
          "dark:text-[#98989D]",
          "dark:hover:bg-[#2C2C2E]",
          "dark:hover:text-[#F5F5F7]",
        ].join(" "),
  ].join(" ")
}

function getMenuItems(menu: HTMLDivElement): HTMLElement[] {
  return Array.from(
    menu.querySelectorAll<HTMLElement>(
      '[role="menuitem"]:not([aria-disabled="true"]):not(:disabled)',
    ),
  )
}

function AccountMenu() {
  const location = useLocation()
  const { user, signOut } = useAuth()
  const tactile = useTactile()

  const [open, setOpen] = useState(false)
  const [isSigningOut, setIsSigningOut] = useState(false)

  const menuId = useId()

  const rootRef = useRef<HTMLDivElement>(null)

  const triggerRef = useRef<HTMLButtonElement>(null)

  const menuRef = useRef<HTMLDivElement>(null)

  const restoreFocusRef = useRef(false)

  const displayName = user?.fullName?.trim() || user?.email || "User"

  const closeMenu = useCallback((restoreFocus = false) => {
    restoreFocusRef.current = restoreFocus

    setOpen(false)
  }, [])

  const focusMenuItem = useCallback((index: number) => {
    const menu = menuRef.current

    if (!menu) return

    const items = getMenuItems(menu)

    if (items.length === 0) return

    const safeIndex = ((index % items.length) + items.length) % items.length

    items[safeIndex]?.focus()
  }, [])

  const openMenu = useCallback(
    (focusIndex?: number) => {
      if (isSigningOut) return

      setOpen(true)

      if (typeof focusIndex !== "number") {
        return
      }

      requestAnimationFrame(() => {
        focusMenuItem(focusIndex)
      })
    },
    [focusMenuItem, isSigningOut],
  )

  const toggleMenu = useCallback(() => {
    if (isSigningOut) return

    if (open) {
      closeMenu()
      return
    }

    openMenu()
  }, [closeMenu, isSigningOut, open, openMenu])

  useEffect(() => {
    if (open) return

    if (!restoreFocusRef.current) {
      return
    }

    restoreFocusRef.current = false

    requestAnimationFrame(() => {
      triggerRef.current?.focus()
    })
  }, [open])

  useEffect(() => {
    if (!open) return

    const handlePointerDown = (event: globalThis.PointerEvent) => {
      const target = event.target

      if (
        target instanceof Node &&
        rootRef.current &&
        !rootRef.current.contains(target)
      ) {
        closeMenu()
      }
    }

    document.addEventListener("pointerdown", handlePointerDown)

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown)
    }
  }, [closeMenu, open])

  useEffect(() => {
    setOpen(false)
  }, [location.pathname])

  const handleTriggerKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLButtonElement>) => {
      if (isSigningOut) return

      switch (event.key) {
        case "ArrowDown":
          event.preventDefault()
          tactile.light()
          openMenu(0)
          break

        case "ArrowUp":
          event.preventDefault()
          tactile.light()

          setOpen(true)

          requestAnimationFrame(() => {
            const menu = menuRef.current

            if (!menu) return

            const items = getMenuItems(menu)

            items[items.length - 1]?.focus()
          })

          break

        case "Escape":
          if (!open) return

          event.preventDefault()
          tactile.light()
          closeMenu(true)
          break

        default:
          break
      }
    },
    [closeMenu, isSigningOut, open, openMenu, tactile],
  )

  const handleMenuKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLDivElement>) => {
      const menu = menuRef.current

      if (!menu) return

      const items = getMenuItems(menu)

      if (items.length === 0) return

      const currentIndex = items.indexOf(document.activeElement as HTMLElement)

      switch (event.key) {
        case "ArrowDown": {
          event.preventDefault()

          const nextIndex =
            currentIndex < 0 ? 0 : (currentIndex + 1) % items.length

          items[nextIndex]?.focus()
          break
        }

        case "ArrowUp": {
          event.preventDefault()

          const previousIndex =
            currentIndex < 0
              ? items.length - 1
              : (currentIndex - 1 + items.length) % items.length

          items[previousIndex]?.focus()
          break
        }

        case "Home":
          event.preventDefault()
          items[0]?.focus()
          break

        case "End":
          event.preventDefault()
          items[items.length - 1]?.focus()
          break

        case "Escape":
          event.preventDefault()
          tactile.light()
          closeMenu(true)
          break

        case "Tab":
          closeMenu()
          break

        default:
          break
      }
    },
    [closeMenu, tactile],
  )

  const handleSignOut = useCallback(async () => {
    if (isSigningOut) return

    tactile.warning()

    setIsSigningOut(true)
    closeMenu()

    try {
      await signOut()
    } catch (error) {
      console.error("Failed to sign out:", error)

      tactile.warning()
    } finally {
      setIsSigningOut(false)
    }
  }, [closeMenu, isSigningOut, signOut, tactile])

  if (!user) {
    return null
  }

  return (
    <div ref={rootRef} className="relative ml-auto">
      <button
        ref={triggerRef}
        type="button"
        onPointerDown={(event: ReactPointerEvent<HTMLButtonElement>) => {
          if (isSigningOut) return

          if (event.pointerType !== "mouse") {
            tactile.light()
          }
        }}
        onClick={() => {
          tactile.light()
          toggleMenu()
        }}
        onKeyDown={handleTriggerKeyDown}
        aria-label={`Open account menu for ${displayName}`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        disabled={isSigningOut}
        className={[
          "group flex h-10 items-center gap-2",
          "rounded-full border px-1.5",
          "outline-none",
          "transition-[background-color,border-color,box-shadow,transform]",
          "duration-150 ease-out",
          "focus-visible:ring-2",
          "focus-visible:ring-[#167A45]/30",
          "focus-visible:ring-offset-2",
          "active:scale-[0.975]",
          "disabled:cursor-not-allowed",
          "disabled:opacity-60",
          open
            ? [
                "border-black/[0.10]",
                "bg-[#F5F5F7]",
                "shadow-[0_3px_12px_rgba(0,0,0,0.08)]",
                "dark:border-white/[0.13]",
                "dark:bg-[#2C2C2E]",
              ].join(" ")
            : [
                "border-black/[0.07]",
                "bg-white/70",
                "hover:border-black/[0.11]",
                "hover:bg-[#F5F5F7]",
                "hover:shadow-[0_4px_14px_rgba(0,0,0,0.07)]",
                "dark:border-white/[0.09]",
                "dark:bg-[#1C1C1E]/70",
                "dark:hover:border-white/[0.14]",
                "dark:hover:bg-[#2C2C2E]",
              ].join(" "),
        ].join(" ")}
      >
        <Avatar
          imageUrl={user.profileImageUrl}
          name={displayName}
          className="
            flex h-8 w-8 shrink-0
            items-center justify-center
            overflow-hidden
            rounded-full
            border border-black/[0.06]
            bg-[#F5F5F7]
            text-[12px]
            font-semibold
            text-[#374151]
            dark:border-white/[0.08]
            dark:bg-[#3A3A3C]
            dark:text-[#F5F5F7]
          "
        />

        <div className="hidden min-w-0 text-left lg:block">
          <p
            className="
              max-w-[160px]
              truncate
              text-[12px]
              font-medium
              leading-4
              tracking-[-0.005em]
              text-[#1D1D1F]
              dark:text-[#F5F5F7]
            "
          >
            {displayName}
          </p>

          <p
            className="
              max-w-[160px]
              truncate
              text-[10px]
              leading-4
              tracking-[0.005em]
              text-[#86868B]
            "
          >
            {user.email || "Signed-in account"}
          </p>
        </div>

        <ChevronDown
          size={14}
          aria-hidden="true"
          className={[
            "hidden lg:block",
            "text-[#86868B]",
            "transition-transform duration-200 ease-out",
            open ? "rotate-180" : "",
          ].join(" ")}
        />
      </button>

      <div
        id={menuId}
        ref={menuRef}
        role="menu"
        aria-label="Account menu"
        aria-hidden={!open}
        inert={!open}
        onKeyDown={handleMenuKeyDown}
        className={[
          "absolute right-0 top-[calc(100%+9px)]",
          "z-50 origin-[top_right]",
          "w-[calc(100vw-2rem)] max-w-[320px]",
          "overflow-hidden rounded-[20px]",
          "border border-black/[0.07]",
          "bg-white/90",
          "backdrop-blur-2xl",
          "backdrop-saturate-150",
          "shadow-[0_22px_55px_rgba(0,0,0,0.13),0_4px_14px_rgba(0,0,0,0.055)]",
          "dark:border-white/[0.09]",
          "dark:bg-[#1C1C1E]/90",
          "dark:shadow-[0_22px_55px_rgba(0,0,0,0.45)]",
          "transition-[opacity,transform,visibility]",
          "duration-150 ease-out",
          "will-change-[opacity,transform]",
          "motion-reduce:transition-none",
          "motion-reduce:transform-none",
          open
            ? [
                "pointer-events-auto",
                "visible",
                "translate-y-0",
                "scale-100",
                "opacity-100",
              ].join(" ")
            : [
                "pointer-events-none",
                "invisible",
                "-translate-y-1",
                "scale-[0.97]",
                "opacity-0",
              ].join(" "),
        ].join(" ")}
      >
        <div className="p-2.5">
          <div
            className="
              flex items-center gap-3
              rounded-[15px]
              bg-[#F5F5F7]
              px-3.5 py-3.5
              dark:bg-[#2C2C2E]
            "
          >
            <Avatar
              imageUrl={user.profileImageUrl}
              name={displayName}
              className="
                flex h-11 w-11 shrink-0
                items-center justify-center
                overflow-hidden
                rounded-full
                border border-black/[0.06]
                bg-white
                text-sm
                font-semibold
                text-[#374151]
                dark:border-white/[0.08]
                dark:bg-[#3A3A3C]
                dark:text-[#F5F5F7]
              "
            />

            <div className="min-w-0">
              <p
                className="
                  truncate
                  text-[14px]
                  font-semibold
                  leading-5
                  tracking-[-0.015em]
                  text-[#1D1D1F]
                  dark:text-[#F5F5F7]
                "
              >
                {displayName}
              </p>

              <p
                className="
                  mt-0.5
                  truncate
                  text-[12px]
                  leading-4
                  text-[#86868B]
                "
              >
                {user.email || "Signed-in account"}
              </p>
            </div>
          </div>
        </div>

        <div
          className="
            h-px
            bg-black/[0.055]
            dark:bg-white/[0.07]
          "
          aria-hidden="true"
        />

        <div className="p-2">
          {ACCOUNT_LINKS.map((item) => {
            const Icon = item.icon

            return (
              <Link
                key={item.href}
                to={item.href}
                role="menuitem"
                tabIndex={open ? 0 : -1}
                onPointerDown={() => tactile.light()}
                onClick={() => closeMenu()}
                className={[
                  MENU_ITEM_CLASS,
                  "text-[#1D1D1F]",
                  "hover:bg-[#F5F5F7]",
                  "dark:text-[#F5F5F7]",
                  "dark:hover:bg-[#2C2C2E]",
                ].join(" ")}
              >
                <span className={ICON_CONTAINER_CLASS}>
                  <Icon size={15} strokeWidth={1.8} aria-hidden="true" />
                </span>

                <span>{item.label}</span>
              </Link>
            )
          })}
        </div>

        <div
          className="
            h-px
            bg-black/[0.055]
            dark:bg-white/[0.07]
          "
          aria-hidden="true"
        />

        <div className="px-4 py-3">
          <div className="flex items-center gap-5">
            <Link
              to="/terms"
              role="menuitem"
              tabIndex={open ? 0 : -1}
              onPointerDown={() => tactile.light()}
              onClick={() => closeMenu()}
              className="
                inline-flex min-h-8
                items-center gap-1.5
                rounded-md
                text-[12px]
                font-normal
                tracking-[-0.005em]
                text-[#6E6E73]
                outline-none
                transition-colors duration-150
                hover:text-[#1D1D1F]
                focus-visible:ring-2
                focus-visible:ring-[#167A45]/25
                dark:hover:text-[#F5F5F7]
              "
            >
              <FileText size={13} strokeWidth={1.8} aria-hidden="true" />
              Terms
            </Link>

            <Link
              to="/privacy"
              role="menuitem"
              tabIndex={open ? 0 : -1}
              onPointerDown={() => tactile.light()}
              onClick={() => closeMenu()}
              className="
                inline-flex min-h-8
                items-center gap-1.5
                rounded-md
                text-[12px]
                font-normal
                tracking-[-0.005em]
                text-[#6E6E73]
                outline-none
                transition-colors duration-150
                hover:text-[#1D1D1F]
                focus-visible:ring-2
                focus-visible:ring-[#167A45]/25
                dark:hover:text-[#F5F5F7]
              "
            >
              <Shield size={13} strokeWidth={1.8} aria-hidden="true" />
              Privacy
            </Link>
          </div>
        </div>

        <div
          className="
            h-px
            bg-black/[0.055]
            dark:bg-white/[0.07]
          "
          aria-hidden="true"
        />

        <div className="p-2">
          <button
            type="button"
            role="menuitem"
            tabIndex={open ? 0 : -1}
            onPointerDown={() => tactile.warning()}
            onClick={() => void handleSignOut()}
            disabled={isSigningOut}
            aria-busy={isSigningOut}
            className={[
              MENU_ITEM_CLASS,
              "text-[#D70015]",
              "hover:bg-[#FFF2F2]",
              "focus-visible:ring-[#D70015]/20",
              "dark:text-[#FF6961]",
              "dark:hover:bg-[#3A1F20]",
              "disabled:cursor-not-allowed",
              "disabled:opacity-60",
            ].join(" ")}
          >
            <span
              className="
                flex h-8 w-8 shrink-0
                items-center justify-center
                rounded-[10px]
                bg-[#FFF2F2]
                text-[#D70015]
                dark:bg-[#3A1F20]
                dark:text-[#FF6961]
              "
            >
              <LogOut size={15} strokeWidth={1.9} aria-hidden="true" />
            </span>

            <span>{isSigningOut ? "Signing out…" : "Sign out"}</span>
          </button>
        </div>
      </div>
    </div>
  )
}

export function AppHeader() {
  const { user } = useAuth()
  const tactile = useTactile()

  if (!user) {
    return null
  }

  return (
    <header
      className="
        sticky top-0 z-40
        border-b border-black/[0.045]
        bg-white/72
        backdrop-blur-2xl
        backdrop-saturate-150
        supports-[backdrop-filter]:bg-white/58
        dark:border-white/[0.06]
        dark:bg-black/72
        dark:supports-[backdrop-filter]:bg-black/58
      "
    >
      <div
        className="
          mx-auto flex h-[58px] max-w-7xl
          items-center
          px-4 sm:px-6
        "
      >
        <Link
          to={WORKSPACE_HOME}
          aria-label="Trimly home"
          className="
            shrink-0
            rounded-md
            text-[17px]
            font-semibold
            leading-none
            tracking-[-0.035em]
            text-[#1D1D1F]
            outline-none
            transition-[opacity,transform]
            duration-150
            ease-out
            hover:opacity-70
            active:scale-[0.98]
            focus-visible:ring-2
            focus-visible:ring-[#167A45]/30
            focus-visible:ring-offset-2
            dark:text-[#F5F5F7]
          "
        >
          <TrimlyLogo size={24} variant="symbol-with-wordmark" decorative />
        </Link>

        <nav
          aria-label="Primary navigation"
          className="
            ml-7
            hidden
            items-center
            gap-0.5
            md:flex
          "
        >
          {NAV_LINKS.map((item) => {
            const Icon = item.icon

            return (
              <NavLink
                key={item.href}
                to={item.href}
                end={item.href === WORKSPACE_HOME}
                onPointerDown={() => tactile.light()}
                className={({ isActive }) => getNavClassName(isActive)}
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      size={15}
                      strokeWidth={isActive ? 2 : 1.75}
                      aria-hidden="true"
                      className="
                        transition-transform
                        duration-150
                        ease-out
                        group-hover:scale-[1.03]
                      "
                    />

                    <span>{item.label}</span>
                  </>
                )}
              </NavLink>
            )
          })}
        </nav>

        <AccountMenu />
      </div>
    </header>
  )
}

export default AppHeader; 