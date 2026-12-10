import { Navigate, Route, Routes } from "react-router-dom"

import { SettingsLayout } from "./layout/SettingsLayout"

import { AccountSection } from "./account/ProfileSecurity"
import { LinkDefaultsSection } from "./links/LinkDefaults"
import { BrandedLinksSection } from "./links/BrandedLinks"
import { DeveloperSection } from "./workspace/Developer"
import { NotificationsSection } from "./workspace/Notifications"
import { BillingSection } from "./workspace/Billing"

export function SettingsPage() {
  const notify = (message: string) => {
    console.info("[Trimly settings]", message)
  }

  return (
    <Routes>
      <Route element={<SettingsLayout />}>
        <Route index element={<Navigate to="profile-security" replace />} />

        <Route
          path="profile-security"
          element={<AccountSection notify={notify} />}
        />

        <Route path="link-defaults" element={<LinkDefaultsSection />} />

        <Route path="branded-links" element={<BrandedLinksSection />} />

        <Route path="developer" element={<DeveloperSection />} />

        <Route path="notifications" element={<NotificationsSection />} />

        <Route path="plan-billing" element={<BillingSection />} />

        <Route path="*" element={<Navigate to="profile-security" replace />} />
      </Route>
    </Routes>
  )
}
