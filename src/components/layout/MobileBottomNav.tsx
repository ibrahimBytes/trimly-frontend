import { useMemo, type ComponentType } from "react"

import { NavLink, useLocation } from "react-router-dom"

import { BarChart2, Link2, Settings, type LucideProps } from "lucide-react"

import { useTactile } from "@/hooks/useTactile"

type MobileNavItem = {
  label: string
  href: string
  icon: ComponentType<LucideProps>
}

const NAV_ITEMS: readonly MobileNavItem[] = [
  {
    label: "Links",
    href: "/",
    icon: Link2,
  },
  {
    label: "Analytics",
    href: "/analytics",
    icon: BarChart2,
  },
  {
    label: "Settings",
    href: "/settings",
    icon: Settings,
  },
] as const

function isNavItemActive(pathname: string, href: string): boolean {
  if (href === "/") {
    return pathname === "/" || pathname.startsWith("/links/")
  }

  return pathname === href || pathname.startsWith(`${href}/`)
}

type MobileNavItemProps = {
  item: MobileNavItem
  active: boolean
  onActivate: () => void
}

function MobileNavItem({ item, active, onActivate }: MobileNavItemProps) {
  const Icon = item.icon

  return (
    <NavLink
      to={item.href}
      end={item.href === "/"}
      aria-current={active ? "page" : undefined}
      aria-label={item.label}
      onPointerDown={onActivate}
      className="
        group relative
        flex h-[56px] w-[82px]
        flex-col items-center justify-center
        rounded-[18px]
        outline-none
        transition-transform duration-200
        ease-out
        active:scale-[0.94]
        focus-visible:ring-2
        focus-visible:ring-[#167A45]/30
        focus-visible:ring-inset
        motion-reduce:transition-none
      "
    >
      <span
        aria-hidden="true"
        className={[
          "absolute inset-x-2 top-1/2",
          "h-[38px]",
          "-translate-y-1/2",
          "rounded-[14px]",
          "transition-[background-color,opacity,transform]",
          "duration-200 ease-out",
          "motion-reduce:transition-none",
          active
            ? [
                "scale-100",
                "bg-[#F1F8F3]",
                "opacity-100",
                "dark:bg-[#173524]",
              ].join(" ")
            : [
                "scale-90",
                "bg-transparent",
                "opacity-0",
                "group-hover:scale-100",
                "group-hover:bg-[#F5F5F7]",
                "group-hover:opacity-100",
                "dark:group-hover:bg-[#2C2C2E]",
              ].join(" "),
        ].join(" ")}
      />

      <Icon
        size={21}
        strokeWidth={active ? 2.2 : 1.8}
        aria-hidden="true"
        className={[
          "relative z-10",
          "transition-[color,transform]",
          "duration-200 ease-out",
          "motion-reduce:transition-none",
          active
            ? [
                "-translate-y-[1px]",
                "text-[#167A45]",
                "dark:text-[#62D391]",
              ].join(" ")
            : [
                "text-[#6E6E73]",
                "group-hover:text-[#1D1D1F]",
                "dark:text-[#98989D]",
                "dark:group-hover:text-[#F5F5F7]",
              ].join(" "),
        ].join(" ")}
      />

      <span
        className={[
          "relative z-10 mt-0.5",
          "text-[10px] leading-[12px]",
          "tracking-[-0.01em]",
          "transition-[color,font-weight]",
          "duration-200 ease-out",
          "motion-reduce:transition-none",
          active
            ? ["font-semibold", "text-[#167A45]", "dark:text-[#62D391]"].join(
                " ",
              )
            : ["font-medium", "text-[#6E6E73]", "dark:text-[#98989D]"].join(
                " ",
              ),
        ].join(" ")}
      >
        {item.label}
      </span>
    </NavLink>
  )
}

export function MobileBottomNav() {
  const location = useLocation()
  const tactile = useTactile()

  const activeHref = useMemo(() => {
    const activeItem = NAV_ITEMS.find((item) =>
      isNavItemActive(location.pathname, item.href),
    )

    return activeItem?.href ?? "/"
  }, [location.pathname])

  return (
    <nav
      aria-label="Mobile navigation"
      className="
        pointer-events-none
        fixed inset-x-0 bottom-0 z-50
        px-3
        pb-[calc(env(safe-area-inset-bottom)+10px)]
        md:hidden
      "
    >
      <div
        className="
          pointer-events-auto
          mx-auto
          flex h-[68px] w-full max-w-md
          items-center justify-around
          rounded-[24px]
          border border-black/[0.07]
          bg-white/85
          px-3
          shadow-[0_16px_40px_rgba(0,0,0,0.12),0_3px_10px_rgba(0,0,0,0.05)]
          backdrop-blur-2xl
          backdrop-saturate-150
          dark:border-white/[0.08]
          dark:bg-[#1C1C1E]/88
          dark:shadow-[0_16px_40px_rgba(0,0,0,0.38)]
        "
      >
        {NAV_ITEMS.map((item) => (
          <MobileNavItem
            key={item.href}
            item={item}
            active={activeHref === item.href}
            onActivate={() => tactile.light()}
          />
        ))}
      </div>
    </nav>
  )
}

export default MobileBottomNav
