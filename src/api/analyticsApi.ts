import { apiFetch } from "@/api/apiClient"

import type { AnalyticsDashboardResponse, LinkAnalyticsResponse } from "@/types"

export async function getAnalytics(
  days = 30,
): Promise<AnalyticsDashboardResponse> {
  return apiFetch<AnalyticsDashboardResponse>(`/api/analytics?days=${days}`, {
    method: "GET",
  })
}
export async function getLinkAnalytics(
  shortCode: string,
  days = 30,
): Promise<LinkAnalyticsResponse> {
  return apiFetch<LinkAnalyticsResponse>(
    `/api/analytics/${encodeURIComponent(shortCode)}?days=${days}`,
    {
      method: "GET",
    },
  )
}
