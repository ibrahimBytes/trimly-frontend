export type LinkStatus = "active" | "expired"

export interface ShortLink {
  id: string
  alias: string
  destination: string
  clicks: number
  status: LinkStatus
  createdAt: string
  title?: string
  shortUrl?: string
}

export interface AnalyticsSummary {
  totalClicks: number
  clicksToday: number
  linksCreated: number
}

export interface ClickDataPoint {
  date: string
  clicks: number
}

export interface AnalyticsDashboardResponse {
  totalClicks: number
  clicksToday: number
  linksCreated: number
  dailyClicks: ClickDataPoint[]
  topLinks: AnalyticsTopLink[]
}

export interface AnalyticsTopLink {
  shortCode: string
  shortUrl: string
  longUrl: string
  clicks: number
}

export interface LinkAnalyticsResponse {
  shortUrl: string
  totalClicks: number
  clicksToday: number
  dailyClicks: ClickDataPoint[]
  recentClicks: AnalyticsClick[]
}

export interface AnalyticsClick {
  ipAddress: string | null
  userAgent: string | null
  clickedAt: string
}

export interface DeviceData {
  device: string
  percentage: number
  color: string
}

export interface ReferrerData {
  source: string
  percentage: number
}
