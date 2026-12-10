import type { ComponentType } from "react"
import { Card, PageTitle } from "./primitives"

export function UnavailableSection({
  title,
  description,
  icon: Icon,
  message,
  detail,
}: {
  title: string
  description: string
  icon: ComponentType<{ size?: number; className?: string }>
  message: string
  detail?: string
}) {
  return (
    <div className="space-y-8">
      <PageTitle title={title} description={description} />

      <Card>
        <div className="flex flex-col items-start gap-6 p-8 sm:p-10">
          <div className="flex h-12 w-12 items-center justify-center rounded-3xl bg-[#F5F5F7] text-[#6E6E73]">
            <Icon size={22} />
          </div>

          <div className="max-w-lg">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-[16px] font-semibold text-[#1D1D1F]">
                {title}
              </h2>
            </div>
            <p className="mt-3 text-[15px] leading-relaxed text-[#6E6E73]">
              {message}
            </p>
            {detail && (
              <p className="mt-2 text-[13px] leading-6 text-[#86868B]">
                {detail}
              </p>
            )}
          </div>
        </div>
      </Card>
    </div>
  )
}
