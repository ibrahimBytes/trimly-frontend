import { Check, CreditCard, Sparkles } from "lucide-react"

import { Card, PageTitle, StatusBadge } from "../shared/primitives"

export function BillingSection() {
  const details = [
    ["Plan", "Free", "Your current Trimly plan"],
    ["Billing", "Not enabled", "Billing management is not active yet"],
    ["Payments", "Not enabled", "Payment processing is not active yet"],
  ]

  return (
    <div className="space-y-8">
      <PageTitle
        eyebrow="Workspace"
        title="Plan & billing"
        description="Manage your Trimly plan, usage and billing."
      />

      <Card className="border-emerald-100">
        <div className="relative overflow-hidden p-6 sm:p-8">
          <div
            className="
              pointer-events-none
              absolute
              -right-20
              -top-20
              h-52
              w-52
              rounded-full
              bg-emerald-100/50
              blur-3xl
            "
          />

          <div className="relative">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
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
                    bg-emerald-50
                    text-emerald-700
                    shadow-[0_3px_12px_rgba(16,185,129,0.08)]
                  "
                >
                  <CreditCard size={22} />
                </div>

                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="text-[16px] font-semibold text-[#1D1D1F]">
                      Free plan
                    </h2>

                    <StatusBadge tone="success">
                      <Check size={11} />
                      Current
                    </StatusBadge>
                  </div>

                  <p className="mt-2 max-w-xl text-[13px] leading-6 text-[#6E6E73]">
                    Trimly is currently free to use. Billing management will
                    appear here when paid plans become available.
                  </p>
                </div>
              </div>

              <span
                className="
                  inline-flex
                  w-fit
                  items-center
                  gap-1.5
                  rounded-full
                  border
                  border-black/[0.07]
                  bg-white
                  px-3
                  py-1.5
                  text-[11px]
                  font-medium
                  text-[#6E6E73]
                "
              >
                <Sparkles size={12} />
                Current release
              </span>
            </div>

            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              {details.map(([label, value, description]) => (
                <div
                  key={label}
                  className="
                      group
                      rounded-2xl
                      border
                      border-black/[0.07]
                      bg-[#F5F5F7]
                      p-4
                      transition-all
                      duration-150
                      hover:-translate-y-px
                      hover:bg-[#EEEEF0]
                    "
                >
                  <p className="text-xs font-medium text-[#86868B]">{label}</p>

                  <p className="mt-1 text-[13px] font-semibold text-[#1D1D1F]">
                    {value}
                  </p>

                  <p className="mt-1.5 text-[11px] leading-5 text-[#86868B]">
                    {description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Card>
    </div>
  )
}
