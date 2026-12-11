import { WORKSPACE_HOME } from "./workspacePath"
import { TrimlyLogo } from "@/components/brand/TrimlyLogo"
import { lazy, Suspense, useState, type ReactNode } from "react"
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom"

import { ProtectedRoute } from "@/auth/ProtectedRoute"

import { AppHeader } from "@/components/layout/AppHeader"
import { Footer } from "@/components/layout/Footer"
import { MobileBottomNav } from "@/components/layout/MobileBottomNav"

import { LinksPage } from "@/pages/LinksPage"

const SignInPage = lazy(() =>
  import("@/pages/SignInPage").then((module) => ({
    default: module.SignInPage,
  })),
)

const SignUpPage = lazy(() =>
  import("@/pages/SignUpPage").then((module) => ({
    default: module.SignUpPage,
  })),
)

const AnalyticsPage = lazy(() =>
  import("@/pages/AnalyticsPage").then((module) => ({
    default: module.AnalyticsPage,
  })),
)

/*
 * ================================================================
 * SETTINGS
 *
 * Settings is responsibility-separated:
 *
 * /settings/profile-security
 * /settings/link-defaults
 * /settings/branded-links
 * /settings/developer
 * /settings/notifications
 * /settings/plan-billing
 * ================================================================
 */

const SettingsLayout = lazy(() =>
  import("@/pages/settings/layout/SettingsLayout").then((module) => ({
    default: module.SettingsLayout,
  })),
)

const ProfileSecurityPage = lazy(() =>
  import("@/pages/settings/account/ProfileSecurity").then((module) => ({
    default: module.AccountSection,
  })),
)

const LinkDefaultsPage = lazy(() =>
  import("@/pages/settings/links/LinkDefaults").then((module) => ({
    default: module.LinkDefaultsSection,
  })),
)

const BrandedLinksPage = lazy(() =>
  import("@/pages/settings/links/BrandedLinks").then((module) => ({
    default: module.BrandedLinksSection,
  })),
)

const DeveloperPage = lazy(() =>
  import("@/pages/settings/workspace/Developer").then((module) => ({
    default: module.DeveloperSection,
  })),
)

const NotificationsPage = lazy(() =>
  import("@/pages/settings/workspace/Notifications").then((module) => ({
    default: module.NotificationsSection,
  })),
)

const BillingPage = lazy(() =>
  import("@/pages/settings/workspace/Billing").then((module) => ({
    default: module.BillingSection,
  })),
)

const LinkDetailPage = lazy(() =>
  import("@/pages/LinkDetailPage").then((module) => ({
    default: module.LinkDetailPage,
  })),
)

const AboutPage = lazy(() =>
  import("@/pages/AboutPage").then((module) => ({
    default: module.AboutPage,
  })),
)

const HelpPage = lazy(() => import("@/pages/HelpPage"))

const TermsPage = lazy(() => import("@/pages/TermsPage"))

const PrivacyPage = lazy(() => import("@/pages/PrivacyPage"))

function PageFallback() {
  return (
    <div
      className="flex min-h-40 items-center justify-center"
      role="status"
      aria-label="Loading page"
    >
      <TrimlyLogo size={24} decorative className="motion-safe:animate-pulse" />
    </div>
  )
}

function ApplicationLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-full flex-col bg-white pb-[calc(78px+env(safe-area-inset-bottom))] md:pb-0">
      <AppHeader />

      <main className="flex-1">{children}</main>

      <Footer />

      <MobileBottomNav />
    </div>
  )
}

function ProfileSecurityWithFeedback() {
  const [message, setMessage] = useState("")
  return (
    <>
      <span role="status" className="sr-only">{message}</span>
      <ProfileSecurityPage notify={setMessage} />
    </>
  )
}

function ProtectedApplication() {
  return (
    <ProtectedRoute>
      <ApplicationLayout>
        <Suspense fallback={<PageFallback />}>
          <Routes>
            {/* ==================================================
                LINKS
            ================================================== */}

            <Route path="/" element={<Navigate to={WORKSPACE_HOME} replace />} />
            <Route path={WORKSPACE_HOME} element={<LinksPage />} />

            {/* ==================================================
                ANALYTICS
            ================================================== */}

            <Route path="/analytics" element={<AnalyticsPage />} />

            {/* ==================================================
                SETTINGS
            ================================================== */}

            <Route path="/settings" element={<SettingsLayout />}>
              {/* /settings → /settings/profile-security */}
              <Route
                index
                element={<Navigate to="profile-security" replace />}
              />

              <Route
                path="profile-security"
                element={<ProfileSecurityWithFeedback />}
              />

              <Route path="link-defaults" element={<LinkDefaultsPage />} />

              <Route path="branded-links" element={<BrandedLinksPage />} />

              <Route path="developer" element={<DeveloperPage />} />

              <Route path="notifications" element={<NotificationsPage />} />

              <Route path="plan-billing" element={<BillingPage />} />

              {/* Invalid Settings URL */}
              <Route
                path="*"
                element={<Navigate to="profile-security" replace />}
              />
            </Route>

            {/* ==================================================
                OTHER APPLICATION PAGES
            ================================================== */}

            <Route path="/about" element={<AboutPage />} />

            <Route path="/links/:alias" element={<LinkDetailPage />} />

            {/* Unknown protected route */}
            <Route path="*" element={<Navigate to={WORKSPACE_HOME} replace />} />
          </Routes>
        </Suspense>
      </ApplicationLayout>
    </ProtectedRoute>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageFallback />}>
        <Routes>
          {/* ==================================================
              PUBLIC AUTHENTICATION
          ================================================== */}

          <Route path="/sign-in" element={<SignInPage />} />

          <Route path="/sign-up" element={<SignUpPage />} />

          {/* ==================================================
              PUBLIC SUPPORT / LEGAL
          ================================================== */}

          <Route path="/help" element={<HelpPage />} />

          <Route path="/terms" element={<TermsPage />} />

          <Route path="/privacy" element={<PrivacyPage />} />

          {/* ==================================================
              PROTECTED APPLICATION
          ================================================== */}

          <Route path="/*" element={<ProtectedApplication />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}
