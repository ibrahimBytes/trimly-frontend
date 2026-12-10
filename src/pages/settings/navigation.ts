import type { ComponentType } from "react"
import {
  Bell,
  Code2,
  CreditCard,
  Link2,
  SlidersHorizontal,
  User,
} from "lucide-react"

export type Section = "account" | "link-defaults" | "branded-links" | "developer" | "notifications" | "billing"

export type NavItem = {
  id: Section
  label: string
  description: string
  icon: ComponentType<{ size?: number; className?: string }>
}

export const NAV_GROUPS: { label: string; items: NavItem[] }[] = [
  {
    label: "Account",
    items: [
      {
        id: "account",
        label: "Profile & security",
        description: "Personal info and account security",
        icon: User,
      },
    ],
  },
  {
    label: "Links",
    items: [
      {
        id: "link-defaults",
        label: "Link defaults",
        description: "Defaults for new short links",
        icon: SlidersHorizontal,
      },
      {
        id: "branded-links",
        label: "Branded links",
        description: "Custom domains and branding",
        icon: Link2,
      },
    ],
  },
  {
    label: "Workspace",
    items: [
      {
        id: "developer",
        label: "Developer",
        description: "API keys and integrations",
        icon: Code2,
      },
      {
        id: "notifications",
        label: "Notifications",
        description: "Email preferences",
        icon: Bell,
      },
      {
        id: "billing",
        label: "Plan & billing",
        description: "Plan, usage and billing",
        icon: CreditCard,
      },
    ],
  },
]
