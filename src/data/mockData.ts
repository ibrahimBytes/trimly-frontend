import { ShortLink, ClickDataPoint, DeviceData, ReferrerData } from "@/types"

export const mockLinks: ShortLink[] = [
  {
    id: "1",
    alias: "summer",
    destination: "example.com/products/summer-collection",
    clicks: 1284,
    status: "active",
    createdAt: "Aug 28, 2026",
    title: "Summer Campaign",
  },
  {
    id: "2",
    alias: "portfolio",
    destination: "myportfolio.dev",
    clicks: 892,
    status: "active",
    createdAt: "Aug 26, 2026",
  },
  {
    id: "3",
    alias: "blog",
    destination: "medium.com/@saipraneeth",
    clicks: 421,
    status: "active",
    createdAt: "Aug 24, 2026",
  },
  {
    id: "4",
    alias: "hiring",
    destination: "example.com/careers",
    clicks: 317,
    status: "active",
    createdAt: "Aug 20, 2026",
  },
  {
    id: "5",
    alias: "notes",
    destination: "notion.so/my-notes",
    clicks: 96,
    status: "expired",
    createdAt: "Aug 12, 2026",
  },
]

export const mockClicksDataDaily: ClickDataPoint[] = [
  { date: "Aug 1", clicks: 280 },
  { date: "Aug 2", clicks: 250 },
  { date: "Aug 3", clicks: 310 },
  { date: "Aug 4", clicks: 290 },
  { date: "Aug 5", clicks: 320 },
  { date: "Aug 6", clicks: 310 },
  { date: "Aug 7", clicks: 340 },
  { date: "Aug 8", clicks: 380 },
  { date: "Aug 9", clicks: 360 },
  { date: "Aug 10", clicks: 390 },
  { date: "Aug 11", clicks: 420 },
  { date: "Aug 12", clicks: 450 },
  { date: "Aug 13", clicks: 480 },
  { date: "Aug 14", clicks: 520 },
  { date: "Aug 15", clicks: 560 },
  { date: "Aug 16", clicks: 600 },
  { date: "Aug 17", clicks: 580 },
  { date: "Aug 18", clicks: 640 },
  { date: "Aug 19", clicks: 680 },
  { date: "Aug 20", clicks: 720 },
  { date: "Aug 21", clicks: 780 },
  { date: "Aug 22", clicks: 860 },
  { date: "Aug 23", clicks: 920 },
  { date: "Aug 24", clicks: 1842 },
  { date: "Aug 25", clicks: 1680 },
  { date: "Aug 26", clicks: 1200 },
  { date: "Aug 27", clicks: 980 },
  { date: "Aug 28", clicks: 860 },
  { date: "Aug 29", clicks: 720 },
  { date: "Aug 30", clicks: 680 },
  { date: "Aug 31", clicks: 1100 },
]

export const mockClicksDataWeekly: ClickDataPoint[] = [
  { date: "Week 1", clicks: 2100 },
  { date: "Week 2", clicks: 3240 },
  { date: "Week 3", clicks: 4820 },
  { date: "Week 4", clicks: 6580 },
]

export const mockClicksDataMonthly: ClickDataPoint[] = [
  { date: "May", clicks: 3200 },
  { date: "Jun", clicks: 4800 },
  { date: "Jul", clicks: 7100 },
  { date: "Aug", clicks: 12842 },
]

export const mockDeviceData: DeviceData[] = [
  { device: "Desktop", percentage: 52, color: "var(--color-accent)" },
  { device: "Mobile", percentage: 38, color: "var(--chart-green)" },
  { device: "Tablet", percentage: 8, color: "var(--chart-mint)" },
  { device: "Other", percentage: 2, color: "var(--chart-neutral)" },
]

export const mockReferrers: ReferrerData[] = [
  { source: "Direct", percentage: 42 },
  { source: "Google", percentage: 28 },
  { source: "Twitter", percentage: 12 },
  { source: "LinkedIn", percentage: 8 },
  { source: "Reddit", percentage: 5 },
  { source: "Other", percentage: 5 },
]
