import { useEffect, useState } from "react"

import { Check, Clock3 } from "lucide-react"

import { Button, Card, PageTitle, cx } from "../shared/primitives"

import { getLinkDefaults, updateLinkDefaults } from "@/auth/authApi"

import { useTactile } from "@/hooks/useTactile"

export function LinkDefaultsSection() {
  const tactile = useTactile()

  const [value, setValue] = useState("never")

  const [saving, setSaving] = useState(false)

  const [message, setMessage] = useState("")

  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    let cancelled = false

    void getLinkDefaults()
      .then((result) => {
        if (cancelled) {
          return
        }

        setValue(result.defaultLinkExpiration)

        setLoaded(true)
      })
      .catch(() => {
        if (cancelled) {
          return
        }

        setLoaded(true)
        setMessage("Unable to load link defaults.")

        tactile.warning()
      })

    return () => {
      cancelled = true
    }
  }, [tactile])

  const save = async () => {
    if (saving) {
      return
    }

    setSaving(true)
    setMessage("")

    tactile.medium()

    try {
      await updateLinkDefaults(value as "never" | "7d" | "30d" | "90d" | "1y")

      setMessage("Link defaults saved.")

      tactile.success()
    } catch {
      setMessage("Unable to save link defaults. Your selection is still here.")

      tactile.warning()
    } finally {
      setSaving(false)
    }
  }

  const options = [
    ["never", "Never", "Keep new links active indefinitely"],
    ["7d", "7 days", "Useful for temporary links"],
    ["30d", "30 days", "A balanced default"],
    ["90d", "90 days", "For longer campaigns"],
    ["1y", "1 year", "Long-lived links"],
  ] as const

  return (
    <div className="space-y-8">
      <PageTitle
        eyebrow="Links"
        title="Link defaults"
        description="Choose sensible defaults for new short links. Individual links can still use their own expiration."
      />

      <Card>
        <div className="p-5 sm:p-6">
          <div className="flex items-start gap-3.5">
            <div
              className="
                flex
                h-10
                w-10
                shrink-0
                items-center
                justify-center
                rounded-2xl
                bg-[#F5F5F7]
                text-[#6E6E73]
              "
            >
              <Clock3 size={18} />
            </div>

            <div>
              <h2
                className="
                  text-[14px]
                  font-semibold
                  text-[#1D1D1F]
                "
              >
                Default expiration
              </h2>

              <p
                className="
                  mt-1
                  max-w-xl
                  text-[13px]
                  leading-6
                  text-[#6E6E73]
                "
              >
                This is applied automatically when you create a new link.
              </p>
            </div>
          </div>

          {!loaded ? (
            <div
              className="
                mt-6
                grid
                grid-cols-1
                gap-2
                sm:grid-cols-2
                lg:grid-cols-3
              "
            >
              {[1, 2, 3, 4, 5].map((item) => (
                <div
                  key={item}
                  className="
                    h-[78px]
                    animate-pulse
                    rounded-2xl
                    bg-[#F5F5F7]
                  "
                />
              ))}
            </div>
          ) : (
            <div
              className="
                mt-6
                grid
                grid-cols-1
                gap-2
                sm:grid-cols-2
                lg:grid-cols-3
              "
              role="radiogroup"
              aria-label="Default link expiration"
            >
              {options.map(([id, label, description]) => {
                const selected = value === id

                return (
                  <button
                    key={id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => {
                      if (value !== id) {
                        tactile.light()
                      }

                      setValue(id)
                      setMessage("")
                    }}
                    className={cx(
                      `
                          tactile-button
                          relative
                          min-h-[78px]
                          rounded-2xl
                          border
                          p-4
                          text-left
                          transition-all
                          duration-150
                          focus-visible:outline-none
                          focus-visible:ring-2
                          focus-visible:ring-[#167A45]/40
                        `,
                      selected
                        ? `
                              border-[#167A45]
                              bg-[#F3FAF6]
                              shadow-[0_4px_14px_rgba(22,122,69,0.08)]
                            `
                        : `
                              border-black/[0.08]
                              bg-white
                              hover:border-black/[0.14]
                              hover:bg-[#FAFAFA]
                            `,
                    )}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span
                        className={cx(
                          "text-[13px] font-semibold",
                          selected ? "text-[#167A45]" : "text-[#1D1D1F]",
                        )}
                      >
                        {label}
                      </span>

                      <span
                        className={cx(
                          `
                              flex
                              h-5
                              w-5
                              shrink-0
                              items-center
                              justify-center
                              rounded-full
                              border
                              transition-all
                              duration-150
                            `,
                          selected
                            ? `
                                  border-[#167A45]
                                  bg-[#167A45]
                                  text-white
                                `
                            : `
                                  border-black/[0.14]
                                  bg-white
                                  text-transparent
                                `,
                        )}
                      >
                        <Check size={11} strokeWidth={3} />
                      </span>
                    </div>

                    <p
                      className="
                          mt-1.5
                          text-[11px]
                          leading-5
                          text-[#86868B]
                        "
                    >
                      {description}
                    </p>
                  </button>
                )
              })}
            </div>
          )}

          {message && (
            <div
              role={message.includes("saved") ? "status" : "alert"}
              className={cx(
                `
                  animate-trimly-settings-feedback
                  mt-5
                  rounded-xl
                  px-4
                  py-3
                  text-xs
                  font-medium
                `,
                message.includes("saved")
                  ? `
                      border
                      border-emerald-100
                      bg-emerald-50
                      text-emerald-700
                    `
                  : `
                      border
                      border-red-100
                      bg-red-50
                      text-red-700
                    `,
              )}
            >
              {message}
            </div>
          )}

          <div className="mt-6 flex justify-end">
            <Button
              variant="primary"
              onClick={() => void save()}
              disabled={saving || !loaded}
            >
              {saving ? "Saving…" : "Save defaults"}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}
