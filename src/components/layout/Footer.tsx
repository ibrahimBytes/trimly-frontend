import { TrimlyLogo } from "@/components/brand/TrimlyLogo"
import { Link } from "react-router-dom"

import { useTactile } from "@/hooks/useTactile"

export function Footer() {
  const tactile = useTactile()

  return (
    <footer
      className="
        trimly-footer
        relative
        mt-auto
        overflow-hidden
        bg-[var(--color-background)]
        text-white
        selection:bg-white/20
      "
    >
      {/* ------------------------------------------------------------------
          Atmospheric transition

          The footer does not start with a hard image boundary.
          The page gradually transitions into the atmosphere/space layer.
          ------------------------------------------------------------------ */}
      <div
        className="
          trimly-footer-transition
          pointer-events-none
          absolute
          inset-x-0
          top-0
          z-0
          h-36
        "
        aria-hidden="true"
      />

      {/* ------------------------------------------------------------------
          Earth / space background

          The image is masked so its upper edge fades into the page instead
          of appearing as a rectangular photograph.
          ------------------------------------------------------------------ */}
      <div
        className="
          trimly-footer-bg
          pointer-events-none
          absolute
          inset-0
          z-0
          bg-cover
          bg-center
          bg-no-repeat
        "
        style={{
          backgroundImage: "url('/footer-bg.png')",
        }}
        aria-hidden="true"
      />

      {/* Atmospheric color treatment */}
      <div
        className="
          trimly-footer-atmosphere
          pointer-events-none
          absolute
          inset-0
          z-[1]
        "
        aria-hidden="true"
      />

      {/* Content */}
      <div
        className="
          trimly-footer-content
          relative
          z-10
          mx-auto
          flex
          min-h-37.5
          max-w-7xl
          flex-col
          items-center
          justify-center
          px-6
          py-6
          text-center
        "
      >
        <p
          className="
            mb-1
            text-[9px]
            font-medium
            uppercase
            tracking-[0.28em]
            text-white/65
          "
        >
          A MORE OPEN WEB
        </p>

        <h2
          className="
            text-[22px]
            font-semibold
            leading-tight
            tracking-[-0.035em]
            text-white
            sm:text-[24px]
          "
        >
          Small links. A bigger tomorrow.
        </h2>

        <p
          className="
            mt-1
            text-[12px]
            tracking-[-0.01em]
            text-white/75
          "
        >
          <span className="inline-flex items-center gap-1.5">
            <TrimlyLogo size={16} decorative />
            Built by Trimly. For what&apos;s next.
          </span>
        </p>

        {/* Footer navigation */}
        <nav
          className="
            trimly-footer-nav
            mt-4
            flex
            items-center
            gap-5
          "
          aria-label="Footer navigation"
        >
          <FooterLink to="/about" onPress={tactile.light}>
            About
          </FooterLink>

          <FooterLink to="/terms" onPress={tactile.light}>
            Terms
          </FooterLink>

          <FooterLink to="/privacy" onPress={tactile.light}>
            Privacy
          </FooterLink>

          <FooterLink to="/help" onPress={tactile.light}>
            Help
          </FooterLink>
        </nav>
      </div>
    </footer>
  )
}

type FooterLinkProps = {
  to: string
  children: React.ReactNode
  onPress?: () => void
}

function FooterLink({ to, children, onPress }: FooterLinkProps) {
  return (
    <Link
      to={to}
      onClick={onPress}
      className="
        trimly-footer-link
        group/footer-link
        relative
        inline-flex
        min-h-8
        items-center
        rounded-md
        px-1
        !text-white
        text-[11px]
        font-medium
        transition-[transform,opacity]
        duration-150
        hover:!text-white
        hover:opacity-100
        focus:outline-none
        focus-visible:rounded-sm
        focus-visible:ring-2
        focus-visible:ring-white/40
        focus-visible:ring-offset-2
        focus-visible:ring-offset-[#020711]
        active:scale-[0.94]
      "
    >
      <span className="relative">
        {children}

        <span
          aria-hidden="true"
          className="
            absolute
            -bottom-0.5
            left-0
            right-0
            h-px
            origin-left
            scale-x-0
            bg-white/80
            transition-transform
            duration-200
            group-hover/footer-link:scale-x-100
          "
        />
      </span>
    </Link>
  )
}

export default Footer
