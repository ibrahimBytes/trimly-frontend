import { TrimlyLogo } from "@/components/brand/TrimlyLogo"
import type { ReactNode } from "react"
import { Navigate, useLocation } from "react-router-dom"

import { useAuth } from "@/auth/AuthContext"

interface ProtectedRouteProps {
  children: ReactNode
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const location = useLocation()

  const { isAuthenticated, isLoading } = useAuth()

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white">
        <div className="flex min-h-screen items-center justify-center">
          <div
            role="status" aria-label="Loading">
            <TrimlyLogo size={24} decorative className="motion-safe:animate-pulse" />
          </div>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    const redirect = `${location.pathname}${location.search}`

    return (
      <Navigate
        to="/sign-in"
        replace
        state={{
          from: redirect,
        }}
      />
    )
  }

  return <>{children}</>
}
