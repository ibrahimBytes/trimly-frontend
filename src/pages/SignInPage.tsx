import { WORKSPACE_HOME } from "@/workspacePath"
import { TrimlyLogo } from "@/components/brand/TrimlyLogo"
import { FormEvent, useEffect, useRef, useState } from "react"

import { Link, useLocation, useNavigate } from "react-router-dom"

import { ArrowLeft, ArrowRight, ShieldCheck } from "lucide-react"

import { ApiError } from "@/api/apiClient"
import { GoogleSignInButton } from "@/components/auth/GoogleSignInButton"
import { useAuth } from "@/auth/AuthContext"

interface LocationState {
  from?: string
}

type TwoFactorMode = "totp" | "recovery"

const inputClassName = `
  h-11
  w-full
  rounded-[10px]
  border
  border-[#D2D2D7]
  bg-white
  px-3.5
  text-[15px]
  tracking-[-0.01em]
  text-[#1D1D1F]
  outline-none
  placeholder:text-[#A1A1A6]
  transition-[border-color,box-shadow,background-color]
  duration-150
  focus:border-[#167A45]
  focus:ring-2
  focus:ring-[#167A45]/10
  disabled:cursor-not-allowed
  disabled:bg-[#F5F5F7]
  disabled:text-[#86868B]
`

const primaryButtonClassName = `
  flex
  h-11
  w-full
  items-center
  justify-center
  gap-2
  rounded-[10px]
  bg-[#167A45]
  px-4
  text-[15px]
  font-semibold
  tracking-[-0.01em]
  text-white
  shadow-[0_1px_2px_rgba(0,0,0,0.08)]
  transition-[background-color,transform,box-shadow,opacity]
  duration-150
  hover:bg-[#12683B]
  active:bg-[#0F5A32]
  active:scale-[0.99]
  focus:outline-none
  focus-visible:ring-2
  focus-visible:ring-[#167A45]/35
  focus-visible:ring-offset-2
  disabled:cursor-not-allowed
  disabled:opacity-55
`

function ErrorMessage({ children }: { children: string }) {
  return (
    <div
      role="alert"
      className="
        rounded-[12px]
        border
        border-[#F0C7C7]
        bg-[#FFF5F5]
        px-3.5
        py-3
        text-[13px]
        leading-5
        text-[#A33A3A]
      "
    >
      {children}
    </div>
  )
}

function AuthShell({
  children,
  footer = true,
}: {
  children: React.ReactNode
  footer?: boolean
}) {
  return (
    <main
      className="
        min-h-screen
        bg-[#F5F5F7]
        px-4
        py-8
        sm:px-6
      "
    >
      <div
        className="
          mx-auto
          flex
          min-h-[calc(100vh-4rem)]
          w-full
          max-w-[430px]
          flex-col
          justify-center
        "
      >
        <div className="mb-7 text-center">
          <a
            href="/"
            aria-label="Trimly home"
            className="
              inline-block
              rounded-md
              text-[22px]
              font-semibold
              tracking-[-0.04em]
              text-[#1D1D1F]
              transition-opacity
              hover:opacity-70
              focus:outline-none
              focus-visible:ring-2
              focus-visible:ring-[#167A45]/30
              focus-visible:ring-offset-2
            "
          >
            <TrimlyLogo size={32} variant="symbol-with-wordmark" decorative />
          </a>
        </div>

        {children}

        {footer && (
          <p
            className="
              mt-6
              text-center
              text-[11px]
              leading-4
              text-[#A1A1A6]
            "
          >
            Simple links. Clear analytics.
          </p>
        )}
      </div>
    </main>
  )
}

export function SignInPage() {
  const navigate = useNavigate()
  const location = useLocation()

  const {
    signIn,
    signInWithGoogle,
    verifyTwoFactor,
    cancelTwoFactor,
    requiresTwoFactor,
  } = useAuth()

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [code, setCode] = useState("")
  const [twoFactorMode, setTwoFactorMode] = useState<TwoFactorMode>("totp")
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const codeInputRef = useRef<HTMLInputElement>(null)

  const state = location.state as LocationState | null

  useEffect(() => {
    if (requiresTwoFactor && !isSubmitting) {
      codeInputRef.current?.focus()
    }
  }, [requiresTwoFactor, isSubmitting])

  function getDestination(): string {
    return state?.from && state.from !== "/sign-in" ? state.from : WORKSPACE_HOME
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (isSubmitting) return

    if (requiresTwoFactor) {
      await handleTwoFactorSubmit(event)
      return
    }

    const normalizedEmail = email.trim().toLowerCase()

    if (!normalizedEmail) {
      setError("Enter your email address.")
      return
    }

    if (!password) {
      setError("Enter your password.")
      return
    }

    setError(null)
    setIsSubmitting(true)

    try {
      const result = await signIn(normalizedEmail, password)

      if (result.requiresTwoFactor) {
        return
      }

      navigate(getDestination(), { replace: true })
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setError("The email or password is incorrect.")
      } else if (err instanceof Error) {
        setError(err.message)
      } else {
        setError("Unable to sign in. Please try again.")
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleGoogleCredential(credential: string) {
    if (isSubmitting) return

    setError(null)
    setIsSubmitting(true)

    try {
      const result = await signInWithGoogle(credential)

      if (result.requiresTwoFactor) {
        return
      }

      navigate(getDestination(), { replace: true })
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setError("Unable to sign in with Google. Please try again.")
      } else if (err instanceof Error) {
        setError(err.message)
      } else {
        setError("Unable to sign in with Google. Please try again.")
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleTwoFactorSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (isSubmitting) return

    const normalizedCode = code.trim()

    if (!normalizedCode) {
      setError(
        twoFactorMode === "totp"
          ? "Enter your authentication code."
          : "Enter a recovery code.",
      )
      return
    }

    if (twoFactorMode === "totp" && !/^\d{6}$/.test(normalizedCode)) {
      setError("Enter the 6-digit authentication code.")
      return
    }

    setError(null)
    setIsSubmitting(true)

    try {
      await verifyTwoFactor(normalizedCode)
      navigate(getDestination(), { replace: true })
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setError(
          twoFactorMode === "totp"
            ? "The authentication code is incorrect or has expired."
            : "The recovery code is invalid or has already been used.",
        )
      } else if (err instanceof ApiError && err.status === 400) {
        setError(err.message)
      } else if (err instanceof Error) {
        setError(err.message)
      } else {
        setError("Unable to verify your code. Please try again.")
      }

      setCode("")
    } finally {
      setIsSubmitting(false)
    }
  }

  function handleBackToSignIn() {
    if (isSubmitting) return

    cancelTwoFactor()
    setCode("")
    setError(null)
    setTwoFactorMode("totp")
  }

  if (requiresTwoFactor) {
    return (
      <AuthShell>
        <section
          aria-labelledby="verify-title"
          className="
            overflow-hidden
            rounded-[18px]
            border
            border-[#D2D2D7]
            bg-white
            shadow-[0_4px_18px_rgba(0,0,0,0.045)]
          "
        >
          <div className="px-6 py-7 sm:px-8 sm:py-8">
            <div
              className="
                mb-5
                flex
                h-10
                w-10
                items-center
                justify-center
                rounded-[11px]
                bg-[#F2FAF5]
                text-[#167A45]
              "
              aria-hidden="true"
            >
              <ShieldCheck className="h-5 w-5" strokeWidth={1.9} />
            </div>

            <div>
              <h1
                id="verify-title"
                className="
                  text-[25px]
                  font-semibold
                  leading-[1.15]
                  tracking-[-0.028em]
                  text-[#1D1D1F]
                "
              >
                Verify your identity
              </h1>

              <p
                className="
                  mt-2
                  text-[14px]
                  leading-5
                  text-[#6E6E73]
                "
              >
                {twoFactorMode === "totp"
                  ? "Enter the 6-digit code from your authenticator app."
                  : "Enter one of your unused recovery codes."}
              </p>
            </div>

            <div
              className="
                mt-5
                rounded-[12px]
                bg-[#F5F5F7]
                px-3.5
                py-3
              "
            >
              <p
                className="
                  text-[11px]
                  font-medium
                  text-[#86868B]
                "
              >
                Signing in as
              </p>

              <p
                className="
                  mt-0.5
                  truncate
                  text-[13px]
                  text-[#1D1D1F]
                "
              >
                {email.trim().toLowerCase()}
              </p>
            </div>

            <form
              onSubmit={handleTwoFactorSubmit}
              noValidate
              className="mt-6 space-y-5"
            >
              {error && <ErrorMessage>{error}</ErrorMessage>}

              <div>
                <label
                  htmlFor="two-factor-code"
                  className="
                    mb-1.5
                    block
                    text-[13px]
                    font-medium
                    text-[#1D1D1F]
                  "
                >
                  {twoFactorMode === "totp"
                    ? "Authentication code"
                    : "Recovery code"}
                </label>

                <input
                  ref={codeInputRef}
                  id="two-factor-code"
                  name="twoFactorCode"
                  type="text"
                  inputMode={twoFactorMode === "totp" ? "numeric" : "text"}
                  autoComplete="one-time-code"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  maxLength={twoFactorMode === "totp" ? 6 : 64}
                  value={code}
                  onChange={(event) => {
                    const value = event.target.value

                    if (twoFactorMode === "totp") {
                      setCode(value.replace(/\D/g, "").slice(0, 6))
                    } else {
                      setCode(value.trim().toUpperCase())
                    }

                    if (error) setError(null)
                  }}
                  disabled={isSubmitting}
                  placeholder={
                    twoFactorMode === "totp" ? "000000" : "XXXX-XXXX-XXXX"
                  }
                  className={`
                    ${inputClassName}
                    text-center
                    font-medium
                    tracking-[0.18em]
                    placeholder:tracking-[0.18em]
                  `}
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting || !code.trim()}
                className={primaryButtonClassName}
              >
                {isSubmitting ? "Verifying…" : "Verify and sign in"}

                {!isSubmitting && (
                  <ArrowRight
                    className="h-4 w-4"
                    strokeWidth={1.9}
                    aria-hidden="true"
                  />
                )}
              </button>
            </form>

            <div className="mt-5 text-center">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => {
                  setTwoFactorMode((current) =>
                    current === "totp" ? "recovery" : "totp",
                  )
                  setCode("")
                  setError(null)
                }}
                className="
                  min-h-8
                  rounded-md
                  px-2
                  text-[13px]
                  font-medium
                  text-[#167A45]
                  transition-colors
                  hover:text-[#12683B]
                  hover:underline
                  underline-offset-2
                  focus:outline-none
                  focus-visible:ring-2
                  focus-visible:ring-[#167A45]/30
                  disabled:cursor-not-allowed
                  disabled:opacity-50
                "
              >
                {twoFactorMode === "totp"
                  ? "Use a recovery code instead"
                  : "Use authenticator code instead"}
              </button>
            </div>

            <div className="mt-5 border-t border-[#E8E8ED] pt-5">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleBackToSignIn}
                className="
                  mx-auto
                  flex
                  min-h-9
                  items-center
                  gap-1.5
                  rounded-md
                  px-2
                  text-[13px]
                  font-medium
                  text-[#6E6E73]
                  transition-colors
                  hover:text-[#1D1D1F]
                  focus:outline-none
                  focus-visible:ring-2
                  focus-visible:ring-[#167A45]/30
                  disabled:cursor-not-allowed
                  disabled:opacity-50
                "
              >
                <ArrowLeft
                  className="h-4 w-4"
                  strokeWidth={1.9}
                  aria-hidden="true"
                />
                Back to sign in
              </button>
            </div>
          </div>
        </section>
      </AuthShell>
    )
  }

  return (
    <AuthShell>
      <section
        aria-labelledby="signin-title"
        className="
          overflow-hidden
          rounded-[18px]
          border
          border-[#D2D2D7]
          bg-white
          shadow-[0_4px_18px_rgba(0,0,0,0.045)]
        "
      >
        <div className="px-6 py-7 sm:px-8 sm:py-8">
          <div>
            <h1
              id="signin-title"
              className="
                text-[25px]
                font-semibold
                leading-[1.15]
                tracking-[-0.028em]
                text-[#1D1D1F]
              "
            >
              Welcome back
            </h1>

            <p
              className="
                mt-2
                text-[14px]
                leading-5
                text-[#6E6E73]
              "
            >
              Sign in to manage your links and view analytics.
            </p>
          </div>

          <div className="mt-7">
            <GoogleSignInButton
              text="continue_with"
              onCredential={handleGoogleCredential}
            />
          </div>

          <div className="my-6 flex items-center gap-3" aria-hidden="true">
            <div className="h-px flex-1 bg-[#E8E8ED]" />
            <span
              className="
                text-[11px]
                font-medium
                uppercase
                tracking-[0.08em]
                text-[#A1A1A6]
              "
            >
              or
            </span>
            <div className="h-px flex-1 bg-[#E8E8ED]" />
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            {error && <ErrorMessage>{error}</ErrorMessage>}

            <div>
              <label
                htmlFor="email"
                className="
                  mb-1.5
                  block
                  text-[13px]
                  font-medium
                  text-[#1D1D1F]
                "
              >
                Email
              </label>

              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value)
                  if (error) setError(null)
                }}
                disabled={isSubmitting}
                placeholder="you@example.com"
                className={inputClassName}
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="
                  mb-1.5
                  block
                  text-[13px]
                  font-medium
                  text-[#1D1D1F]
                "
              >
                Password
              </label>

              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value)
                  if (error) setError(null)
                }}
                disabled={isSubmitting}
                placeholder="Enter your password"
                className={inputClassName}
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className={primaryButtonClassName}
            >
              {isSubmitting ? "Signing in…" : "Sign in"}

              {!isSubmitting && (
                <ArrowRight
                  className="h-4 w-4"
                  strokeWidth={1.9}
                  aria-hidden="true"
                />
              )}
            </button>
          </form>

          <div
            className="
              mt-6
              border-t
              border-[#E8E8ED]
              pt-5
              text-center
            "
          >
            <p className="text-[13px] text-[#6E6E73]">
              Don't have an account?{" "}
              <Link
                to="/sign-up"
                className="
                  font-medium
                  text-[#167A45]
                  transition-colors
                  hover:text-[#12683B]
                  hover:underline
                  underline-offset-2
                  focus:outline-none
                  focus-visible:ring-2
                  focus-visible:ring-[#167A45]/30
                "
              >
                Create one
              </Link>
            </p>
          </div>
        </div>
      </section>
    </AuthShell>
  )
}

export default SignInPage
