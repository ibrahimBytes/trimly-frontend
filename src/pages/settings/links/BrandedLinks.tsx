import { ArrowUpRight, Globe, Sparkles } from "lucide-react"

import { Card, PageTitle } from "../shared/primitives"

import { useTactile } from "@/hooks/useTactile"

export function BrandedLinksSection() {
  const tactile = useTactile()

  return (
    <div className="space-y-8">
      <PageTitle
        eyebrow="Links"
        title="Branded links"
        description="Create memorable short-link endings while keeping Trimly's existing domain."
      />

      <Card>
        <div className="relative overflow-hidden p-6 sm:p-8">
          <div
            aria-hidden="true"
            className="
              pointer-events-none
              absolute
              -right-20
              -top-20
              h-52
              w-52
              rounded-full
              bg-(--color-accent)
              opacity-[0.06]
              blur-3xl
            "
          />

          <div className="relative">
            <div className="flex items-start gap-4">
              <div
                className="
                  flex
                  h-12
                  w-12
                  shrink-0
                  items-center
                  justify-center
                  rounded-2xl
                  bg-(--color-accent-soft)
                  text-(--color-accent)
                "
              >
                <Globe size={22} strokeWidth={1.8} aria-hidden="true" />
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2
                    className="
                      text-[16px]
                      font-semibold
                      tracking-[-0.01em]
                      text-(--color-text-primary)
                    "
                  >
                    Make links easier to remember
                  </h2>

                  <span
                    className="
                      inline-flex
                      items-center
                      gap-1
                      rounded-full
                      border
                      border-[var(--color-success-border)]
                      bg-[var(--color-success-soft)]
                      px-2
                      py-0.5
                      text-[10px]
                      font-semibold
                      text-[var(--color-success)]
                    "
                  >
                    <Sparkles size={10} aria-hidden="true" />
                    Available
                  </span>
                </div>

                <p
                  className="
                    mt-2
                    max-w-2xl
                    text-[13px]
                    leading-6
                    text-[var(--color-text-secondary)]
                  "
                >
                  Use Custom options when creating a link to choose a memorable
                  ending.
                </p>
              </div>
            </div>

            {/* Custom ending */}
            <div className="mt-7">
              <label
                htmlFor="branded-link-ending"
                className="
                  block
                  text-[12px]
                  font-medium
                  text-[var(--color-text-primary)]
                "
              >
                Custom ending
              </label>

              <div
                className="
                  mt-2
                  flex
                  min-h-11
                  items-center
                  overflow-hidden
                  rounded-xl
                  border
                  border-[var(--color-border)]
                  bg-[var(--color-surface-subtle)]
                  transition-[border-color,box-shadow,background-color]
                  duration-150
                  focus-within:border-[var(--color-accent)]
                  focus-within:ring-2
                  focus-within:ring-[var(--color-accent)]
                  focus-within:ring-opacity-15
                "
              >
                <span
                  className="
                    shrink-0
                    pl-4
                    font-mono
                    text-[13px]
                    text-[var(--color-text-secondary)]
                  "
                >
                  trimly.app/
                </span>

                <input
                  id="branded-link-ending"
                  name="branded-link-ending"
                  type="text"
                  placeholder="your-name"
                  autoComplete="off"
                  spellCheck={false}
                  className="
                    min-w-0
                    flex-1
                    bg-transparent
                    px-1
                    py-2.5
                    pr-4
                    font-mono
                    text-[13px]
                    font-medium
                    text-[var(--color-text-primary)]
                    outline-none
                    placeholder:text-[var(--color-text-tertiary)]
                  "
                />
              </div>

              <p
                className="
                  mt-2
                  text-[11px]
                  leading-5
                  text-[var(--color-text-tertiary)]
                "
              >
                Choose a short, memorable ending for your link.
              </p>
            </div>

            {/* Preview */}
            <div
              className="
                mt-6
                rounded-2xl
                border
                border-[var(--color-border)]
                bg-[var(--color-surface-subtle)]
                p-4
              "
            >
              <p
                className="
                  text-[10px]
                  font-semibold
                  uppercase
                  tracking-widest
                  text-[var(--color-text-tertiary)]
                "
              >
                Preview
              </p>

              <p
                className="
                  mt-2
                  break-all
                  font-mono
                  text-sm
                  font-medium
                  text-[var(--color-text-primary)]
                "
              >
                trimly.app/
                <span className="text-[var(--color-accent)]">your-name</span>
              </p>
            </div>

            <a
              href="/"
              onClick={() => tactile.light()}
              className="
    tactile-button
    trimly-button-primary
    mt-6
    inline-flex
    min-h-10
    items-center
    justify-center
    gap-2
    rounded-full
    px-5
    text-[13px]
    font-semibold
    shadow-[0_4px_14px_rgba(22,122,69,0.16)]
    transition-[background-color,transform,box-shadow]
    duration-150
    ease-out
    hover:-translate-y-px
    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-[var(--color-accent)]
    focus-visible:ring-offset-2
    focus-visible:ring-offset-[var(--color-background)]
    active:translate-y-0
  "
            >
              Create a memorable link
              <ArrowUpRight size={14} strokeWidth={2} aria-hidden="true" />
            </a>
          </div>
        </div>
      </Card>
    </div>
  )
}
