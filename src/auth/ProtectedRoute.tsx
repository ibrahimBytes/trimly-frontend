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
            className="h-6 w-6 animate-spin rounded-full border-2 border-[var(--color-separator)] border-t-[var(--color-accent)]"
            role="status"
            aria-label="Loading"
          />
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
