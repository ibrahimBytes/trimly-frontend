import { WORKSPACE_HOME } from "@/workspacePath"
import { TrimlyLogo } from "@/components/brand/TrimlyLogo"
import { FormEvent, useState } from "react"

import { Link, useNavigate } from "react-router-dom"

import { ArrowRight } from "lucide-react"

import { ApiError } from "@/api/apiClient"
import { GoogleSignInButton } from "@/components/auth/GoogleSignInButton"
import { useAuth } from "@/auth/AuthContext"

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

export function SignUpPage() {
  const navigate = useNavigate()

  const { signUp, signInWithGoogle } = useAuth()

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleGoogleCredential(credential: string) {
    if (isSubmitting) return

    setError(null)
    setIsSubmitting(true)

    try {
      const result = await signInWithGoogle(credential)

      if (result.requiresTwoFactor) {
        navigate("/sign-in", { replace: true })
        return
      }

      navigate(WORKSPACE_HOME, { replace: true })
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setError("Unable to continue with Google. Please try again.")
      } else if (err instanceof Error) {
        setError(err.message)
      } else {
        setError("Unable to continue with Google. Please try again.")
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (isSubmitting) return

    const normalizedEmail = email.trim().toLowerCase()

    if (!normalizedEmail) {
      setError("Enter your email address.")
      return
    }

    if (!password) {
      setError("Create a password.")
      return
    }

    if (password.length < 8) {
      setError("Your password must be at least 8 characters.")
      return
    }

    if (password !== confirmPassword) {
      setError("The passwords do not match.")
      return
    }

    setError(null)
    setIsSubmitting(true)

    try {
      await signUp(normalizedEmail, password)

      navigate(WORKSPACE_HOME, {
        replace: true,
      })
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setError("An account with this email already exists.")
      } else if (err instanceof Error) {
        setError(err.message)
      } else {
        setError("Unable to create your account. Please try again.")
      }
    } finally {
      setIsSubmitting(false)
    }
  }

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
        {/* Apple-inspired brand */}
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

        {/* Sign-up surface */}
        <section
          aria-labelledby="signup-title"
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
                id="signup-title"
                className="
                  text-[25px]
                  font-semibold
                  leading-[1.15]
                  tracking-[-0.028em]
                  text-[#1D1D1F]
                "
              >
                Create your account
              </h1>

              <p
                className="
                  mt-2
                  text-[14px]
                  leading-5
                  text-[#6E6E73]
                "
              >
                Start shortening and managing your links with Trimly.
              </p>
            </div>

            {/* Google sign-up */}
            <div className="mt-7">
              <GoogleSignInButton
                text="signup_with"
                onCredential={handleGoogleCredential}
              />
            </div>

            {/* Divider */}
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

              {/* Email */}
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

              {/* Password */}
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
                  autoComplete="new-password"
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value)
                    if (error) setError(null)
                  }}
                  disabled={isSubmitting}
                  placeholder="At least 8 characters"
                  className={inputClassName}
                />
              </div>

              {/* Confirm password */}
              <div>
                <label
                  htmlFor="confirm-password"
                  className="
                    mb-1.5
                    block
                    text-[13px]
                    font-medium
                    text-[#1D1D1F]
                  "
                >
                  Confirm password
                </label>

                <input
                  id="confirm-password"
                  name="confirm-password"
                  type="password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(event) => {
                    setConfirmPassword(event.target.value)
                    if (error) setError(null)
                  }}
                  disabled={isSubmitting}
                  placeholder="Repeat your password"
                  className={inputClassName}
                />
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={isSubmitting}
                className={primaryButtonClassName}
              >
                {isSubmitting ? "Creating account…" : "Create account"}

                {!isSubmitting && (
                  <ArrowRight
                    className="h-4 w-4"
                    strokeWidth={1.9}
                    aria-hidden="true"
                  />
                )}
              </button>
            </form>

            {/* Sign in */}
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
                Already have an account?{" "}
                <Link
                  to="/sign-in"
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
                  Sign in
                </Link>
              </p>
            </div>
          </div>
        </section>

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
      </div>
    </main>
  )
}

export default SignUpPage
