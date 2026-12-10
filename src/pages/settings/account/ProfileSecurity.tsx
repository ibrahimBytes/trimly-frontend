import { useEffect, useRef, useState, type ChangeEvent } from "react"
import {
  AlertTriangle,
  Camera,
  Check,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Monitor,
  ShieldCheck,
  Trash2,
} from "lucide-react"
import { QRCodeSVG } from "qrcode.react"

import {
  changePassword,
  disableTwoFactor,
  getTwoFactorStatus,
  setupTwoFactor,
  verifyTwoFactorSetup,
} from "@/auth/authApi"
import { useAuth } from "@/auth/AuthContext"
import { apiFetch } from "@/api/apiClient"
import { Avatar } from "@/components/common/Avatar"
import { useTheme } from "@/theme/ThemeContext"

import {
  Button,
  Card,
  Field,
  PageTitle,
  SectionHeader,
  SettingRow,
  StatusBadge,
  Toggle,
} from "../shared/primitives"
import { Modal } from "../shared/Modal"

export function AccountSection({
  notify,
}: {
  notify: (message: string) => void
}) {
  const { preference, setPreference } = useTheme()

  const {
    user,
    updateProfile,
    uploadProfilePhoto,
    deleteProfilePhoto,
    deleteAccount,
    signOut,
  } = useAuth()

  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [photo, setPhoto] = useState<string | null>(null)
  const [selectedPhoto, setSelectedPhoto] = useState<File | null>(null)
  const [isPhotoSaving, setIsPhotoSaving] = useState(false)

  const [twoFactor, setTwoFactor] = useState(false)
  const [isTwoFactorLoading, setIsTwoFactorLoading] = useState(true)

  const [twoFactorModal, setTwoFactorModal] =
    useState<"setup" | "recovery" | "disable" | null>(null)

  const [twoFactorSetup, setTwoFactorSetup] = useState<{
    secret: string
    otpauthUri: string
  } | null>(null)

  const [twoFactorCode, setTwoFactorCode] = useState("")
  const [recoveryCodes, setRecoveryCodes] = useState<string[]>([])
  const [twoFactorError, setTwoFactorError] = useState("")
  const [deleteAccountOpen, setDeleteAccountOpen] = useState(false)
  const [isTwoFactorSubmitting, setIsTwoFactorSubmitting] = useState(false)
  const [sessionsOpen, setSessionsOpen] = useState(false)

  const [passwordModal, setPasswordModal] = useState(false)
  const [saved, setSaved] = useState(false)

  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!user) return

    setName(user.fullName ?? "")
    setEmail(user.email)
    setPhoto(user.profileImageUrl ?? null)
    setSelectedPhoto(null)
  }, [user])

  useEffect(() => {
    let cancelled = false

    async function loadTwoFactorStatus() {
      setIsTwoFactorLoading(true)

      try {
        const status = await getTwoFactorStatus()

        if (!cancelled) {
          setTwoFactor(status.enabled)
        }
      } catch {
        if (!cancelled) {
          notify("Unable to load two-factor authentication status.")
        }
      } finally {
        if (!cancelled) {
          setIsTwoFactorLoading(false)
        }
      }
    }

    void loadTwoFactorStatus()

    return () => {
      cancelled = true
    }
  }, [notify])

  const startTwoFactorSetup = async () => {
    if (isTwoFactorSubmitting || isTwoFactorLoading) return

    setTwoFactorError("")
    setTwoFactorCode("")
    setIsTwoFactorSubmitting(true)

    try {
      const setup = await setupTwoFactor()

      setTwoFactorSetup(setup)
      setTwoFactorModal("setup")
    } catch (error) {
      setTwoFactorError(
        error instanceof Error
          ? error.message
          : "Unable to start two-factor authentication setup.",
      )
    } finally {
      setIsTwoFactorSubmitting(false)
    }
  }

  const verifySetup = async () => {
    const normalizedCode = twoFactorCode.trim()

    if (!/^\d{6}$/.test(normalizedCode)) {
      setTwoFactorError("Enter the 6-digit authentication code.")
      return
    }

    setTwoFactorError("")
    setIsTwoFactorSubmitting(true)

    try {
      const response = await verifyTwoFactorSetup(normalizedCode)

      setTwoFactor(response.enabled)
      setTwoFactorSetup(null)
      setTwoFactorCode("")
      setRecoveryCodes(response.recoveryCodes)
      setTwoFactorModal("recovery")
    } catch (error) {
      setTwoFactorError(
        error instanceof Error
          ? error.message
          : "The authentication code is incorrect.",
      )

      setTwoFactorCode("")
    } finally {
      setIsTwoFactorSubmitting(false)
    }
  }

  const disableTwoFactorAuth = async (password: string) => {
    const normalizedCode = twoFactorCode.trim()

    if (!password) {
      setTwoFactorError("Enter your current password.")
      return
    }

    if (!/^\d{6}$/.test(normalizedCode)) {
      setTwoFactorError("Enter your current 6-digit authenticator code.")
      return
    }

    setTwoFactorError("")
    setIsTwoFactorSubmitting(true)

    try {
      await disableTwoFactor(password, normalizedCode)

      setTwoFactor(false)
      setTwoFactorModal(null)
      setTwoFactorCode("")

      notify("Two-factor authentication disabled. Please sign in again.")

      await signOut()
    } catch (error) {
      setTwoFactorError(
        error instanceof Error
          ? error.message
          : "Unable to disable two-factor authentication.",
      )

      setTwoFactorCode("")
    } finally {
      setIsTwoFactorSubmitting(false)
    }
  }

  const handlePhoto = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]

    if (!file) return

    const allowed = ["image/jpeg", "image/png", "image/gif"]

    if (!allowed.includes(file.type)) {
      notify("Please choose a JPG, PNG, or GIF image.")
      event.target.value = ""
      return
    }

    if (file.size > 2 * 1024 * 1024) {
      notify("Image must be smaller than 2MB.")
      event.target.value = ""
      return
    }

    const previewUrl = URL.createObjectURL(file)

    setPhoto((previous) => {
      if (previous?.startsWith("blob:")) {
        URL.revokeObjectURL(previous)
      }

      return previewUrl
    })

    setSelectedPhoto(file)

    notify("Profile photo selected. Save changes to keep it.")

    event.target.value = ""
  }

  const removeProfilePhoto = async () => {
    if (isPhotoSaving) return

    try {
      setIsPhotoSaving(true)

      const updatedUser = await deleteProfilePhoto()

      if (photo?.startsWith("blob:")) {
        URL.revokeObjectURL(photo)
      }

      setPhoto(updatedUser.profileImageUrl ?? null)
      setSelectedPhoto(null)

      notify("Profile photo removed.")
    } catch (error) {
      notify(
        error instanceof Error
          ? error.message
          : "Unable to remove your profile photo.",
      )
    } finally {
      setIsPhotoSaving(false)
    }
  }

  const saveProfile = async () => {
    const trimmedName = name.trim()

    if (!trimmedName) {
      notify("Please enter your name.")
      return
    }

    if (isPhotoSaving) return

    try {
      setIsPhotoSaving(true)

      let updatedUser = await updateProfile(trimmedName)

      if (selectedPhoto) {
        updatedUser = await uploadProfilePhoto(selectedPhoto)

        setPhoto(updatedUser.profileImageUrl ?? null)
        setSelectedPhoto(null)
      }

      setName(updatedUser.fullName ?? "")
      setEmail(updatedUser.email)
      setSaved(true)

      notify("Profile updated successfully.")

      window.setTimeout(() => {
        setSaved(false)
      }, 1800)
    } catch (error) {
      notify(
        error instanceof Error
          ? error.message
          : "Unable to update your profile.",
      )
    } finally {
      setIsPhotoSaving(false)
    }
  }

  return (
    <div className="space-y-16">
      <PageTitle
        eyebrow="Account"
        title="Profile & security"
        description="Manage your personal details and keep your Trimly account secure."
      />

      <Card>
        <div className="flex flex-col gap-6 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-5">
            <div className="relative shrink-0">
              <Avatar
                imageUrl={photo}
                name={name}
                alt="Profile photo"
                className="h-[72px] w-[72px] rounded-3xl bg-[#F5F5F7] text-xl font-semibold text-[#1D1D1F] ring-1 ring-[var(--color-border)]"
              />

              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="absolute -bottom-1.5 -right-1.5 flex h-8 w-8 items-center justify-center rounded-2xl border border-white bg-white text-[#6E6E73] shadow-md transition hover:text-[#167A45]"
                aria-label="Change profile photo"
              >
                <Camera size={14} />
              </button>
            </div>

            <div className="min-w-0">
              <p className="text-[16px] font-semibold text-[#1D1D1F] [overflow-wrap:anywhere]">
                {name || "Your account"}
              </p>

              <p className="mt-0.5 text-sm text-[#6E6E73] [overflow-wrap:anywhere]">{email}</p>

              <div className="mt-2.5">
                <StatusBadge tone="success">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Active
                </StatusBadge>
              </div>
            </div>
          </div>

          <Button
            variant="secondary"
            onClick={() => fileRef.current?.click()}
            className="self-start sm:self-center"
          >
            <Camera size={15} />
            Change photo
          </Button>

          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/gif"
            onChange={handlePhoto}
            className="hidden"
          />
        </div>
      </Card>

      <section>
        <SectionHeader
          title="Appearance"
          description="Choose how Trimly looks on this device."
        />

        <Card>
          <div className="p-5 sm:p-6">
            <div
              className="grid grid-cols-2 gap-4"
              role="radiogroup"
              aria-label="Appearance"
            >
              {(["light", "dark"] as const).map((value) => {
                const selected = preference === value

                return (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setPreference(value)}
                    className={[
                      "group flex min-w-0 flex-col items-center rounded-3xl border p-4 transition-all duration-200",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#167A45]/40",
                      selected
                        ? "border-[#167A45]/50 bg-[#167A45]/[0.08]"
                        : "border-black/[0.08] bg-[#F5F5F7] hover:border-[var(--color-text-muted)]",
                    ].join(" ")}
                  >
                    <span
                      aria-hidden="true"
                      className={[
                        "relative h-[132px] w-[76px] overflow-hidden rounded-[18px] border shadow-sm",
                        value === "light"
                          ? "border-zinc-300 bg-white"
                          : "border-zinc-700 bg-[#111111]",
                      ].join(" ")}
                    >
                      <span
                        className={[
                          "absolute inset-x-0 top-0 h-4",
                          value === "light" ? "bg-[#F5F5F7]" : "bg-[#1d1d1d]",
                        ].join(" ")}
                      />

                      <span
                        className={[
                          "absolute left-2 right-2 top-7 h-5 rounded-md",
                          value === "light" ? "bg-[#F5F5F7]" : "bg-[#292929]",
                        ].join(" ")}
                      />

                      <span
                        className={[
                          "absolute left-2 right-2 top-[51px] h-3 rounded",
                          value === "light" ? "bg-zinc-200" : "bg-[#343434]",
                        ].join(" ")}
                      />

                      <span
                        className={[
                          "absolute left-2 right-2 top-[69px] h-3 rounded",
                          value === "light" ? "bg-zinc-200" : "bg-[#343434]",
                        ].join(" ")}
                      />

                      <span
                        className={[
                          "absolute bottom-2 left-2 right-2 h-8 rounded-xl",
                          value === "light"
                            ? "bg-gradient-to-br from-orange-300 via-pink-300 to-violet-400"
                            : "bg-gradient-to-br from-rose-700 via-fuchsia-800 to-indigo-950",
                        ].join(" ")}
                      />
                    </span>

                    <span
                      className={[
                        "mt-3 text-[13px] font-medium",
                        selected ? "text-[#1D1D1F]" : "text-[#6E6E73]",
                      ].join(" ")}
                    >
                      {value === "light" ? "Light" : "Dark"}
                    </span>

                    <span
                      aria-hidden="true"
                      className={[
                        "mt-2 flex h-5 w-5 items-center justify-center rounded-full border-2",
                        selected
                          ? "border-[#167A45] bg-[#167A45]"
                          : "border-[var(--color-text-muted)] bg-transparent",
                      ].join(" ")}
                    >
                      {selected && (
                        <Check
                          size={12}
                          strokeWidth={3}
                          className="text-white"
                        />
                      )}
                    </span>
                  </button>
                )
              })}
            </div>

            <div className="mt-5 flex min-h-[58px] items-center justify-between border-t border-black/[0.08] pt-4">
              <div className="min-w-0 pr-4">
                <p className="text-[13px] font-medium text-[#1D1D1F]">
                  Automatic
                </p>

                <p className="mt-0.5 text-xs leading-relaxed text-[#6E6E73]">
                  Follow your device appearance setting.
                </p>
              </div>

              <Toggle
                checked={preference === "system"}
                onChange={(enabled) => {
                  if (enabled) {
                    setPreference("system")
                  } else {
                    setPreference(
                      preference === "system" ? "light" : preference,
                    )
                  }
                }}
                label="Automatic appearance"
              />
            </div>
          </div>
        </Card>
      </section>

      <section>
        <SectionHeader
          title="Personal information"
          description="This information is associated with your Trimly account."
        />

        <Card>
          <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-6">
            <Field
              label="Full name"
              value={name}
              onChange={setName}
              placeholder="Your name"
            />

            <Field
              label="Email address"
              value={email}
              onChange={setEmail}
              type="email"
              disabled
              hint="Email is managed by your account provider."
            />
          </div>

          <div className="flex flex-col gap-3 border-t border-black/[0.07] bg-[#F5F5F7] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p className="text-xs text-[#6E6E73]">
              {selectedPhoto
                ? "You have an unsaved profile photo."
                : "Changes are saved to your account immediately."}
            </p>

            <Button
              variant="primary"
              onClick={saveProfile}
              disabled={isPhotoSaving}
            >
              {isPhotoSaving ? (
                "Saving…"
              ) : saved ? (
                <>
                  <Check size={15} />
                  Saved
                </>
              ) : (
                "Save changes"
              )}
            </Button>
          </div>
        </Card>
      </section>

      <section>
        <SectionHeader
          title="Security"
          description="Protect your account and control how you sign in."
          action={
            <StatusBadge tone={twoFactor ? "success" : "neutral"}>
              <ShieldCheck size={12} />

              {isTwoFactorLoading
                ? "Checking…"
                : twoFactor
                  ? "2FA enabled"
                  : "2FA not enabled"}
            </StatusBadge>
          }
        />

        <Card>
          <SettingRow
            icon={KeyRound}
            title="Password"
            description="Update your password regularly and avoid reusing passwords."
            action={
              <Button onClick={() => setPasswordModal(true)}>
                Change password
              </Button>
            }
          />

          <SettingRow
            icon={ShieldCheck}
            title="Two-factor authentication"
            description={
              twoFactor
                ? "Your account requires an authenticator code when you sign in."
                : "Add an authenticator app for an extra layer of security."
            }
            action={
              isTwoFactorLoading ? (
                <div className="h-7 w-12 animate-pulse rounded-full bg-zinc-200" />
              ) : (
                <Toggle
                  checked={twoFactor}
                  disabled={isTwoFactorSubmitting}
                  onChange={(value) => {
                    if (value) {
                      void startTwoFactorSetup()
                    } else {
                      setTwoFactorError("")
                      setTwoFactorCode("")
                      setTwoFactorModal("disable")
                    }
                  }}
                  label="Two-factor authentication"
                />
              )
            }
          />

          <SettingRow
            icon={Monitor}
            title="Active sessions"
            description="Review devices currently signed in to your account."
            action={
              <Button onClick={() => setSessionsOpen(true)}>
                Manage devices
              </Button>
            }
          />
        </Card>
      </section>

      {photo && (
        <Card>
          <div className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div className="min-w-0">
              <p className="text-[13px] font-medium text-[#1D1D1F]">
                Remove profile photo
              </p>

              <p className="mt-0.5 text-sm text-[#6E6E73]">
                Your account will use your initials instead.
              </p>
            </div>

            <Button
              variant="danger"
              onClick={() => void removeProfilePhoto()}
              disabled={isPhotoSaving}
            >
              {isPhotoSaving ? "Removing…" : "Remove photo"}
            </Button>
          </div>
        </Card>
      )}

      <section>
        <SectionHeader
          title="Danger zone"
          description="Permanent account actions. Use with caution."
        />

        <Card className="border-red-100">
          <SettingRow
            icon={Trash2}
            title="Delete account"
            description="Permanently delete your account, short links, and all associated data."
            danger
            action={
              <Button
                variant="danger"
                onClick={() => setDeleteAccountOpen(true)}
              >
                Delete account
              </Button>
            }
          />
        </Card>
      </section>

      {passwordModal && (
        <PasswordDialog
          onClose={() => setPasswordModal(false)}
          onSuccess={() => {
            setPasswordModal(false)
            notify("Password updated successfully.")
          }}
        />
      )}

      {twoFactorModal === "setup" && twoFactorSetup && (
        <TwoFactorSetupDialog
          setup={twoFactorSetup}
          code={twoFactorCode}
          error={twoFactorError}
          isSubmitting={isTwoFactorSubmitting}
          onCodeChange={(value) => {
            setTwoFactorCode(value.replace(/\D/g, "").slice(0, 6))

            if (twoFactorError) {
              setTwoFactorError("")
            }
          }}
          onVerify={verifySetup}
          onClose={() => {
            if (isTwoFactorSubmitting) return

            setTwoFactorModal(null)
            setTwoFactorSetup(null)
            setTwoFactorCode("")
            setTwoFactorError("")
          }}
        />
      )}

      {twoFactorModal === "recovery" && (
        <TwoFactorRecoveryCodesDialog
          codes={recoveryCodes}
          onContinue={async () => {
            if (isTwoFactorSubmitting) return

            setTwoFactorModal(null)
            setRecoveryCodes([])

            notify("Two-factor authentication enabled. Please sign in again.")

            await signOut()
          }}
        />
      )}

      {twoFactorModal === "disable" && (
        <TwoFactorDisableDialog
          code={twoFactorCode}
          error={twoFactorError}
          isSubmitting={isTwoFactorSubmitting}
          onCodeChange={(value) => {
            setTwoFactorCode(value.replace(/\D/g, "").slice(0, 6))

            if (twoFactorError) {
              setTwoFactorError("")
            }
          }}
          onConfirm={disableTwoFactorAuth}
          onClose={() => {
            if (isTwoFactorSubmitting) return

            setTwoFactorModal(null)
            setTwoFactorCode("")
            setTwoFactorError("")
          }}
        />
      )}

      {deleteAccountOpen && (
        <DeleteAccountDialog
          hasPassword={Boolean(user?.hasPassword)}
          requiresTwoFactor={twoFactor}
          onClose={() => setDeleteAccountOpen(false)}
          onConfirm={async (input) => {
            await deleteAccount(input)
          }}
        />
      )}

      {sessionsOpen && (
        <SessionsDialog onClose={() => setSessionsOpen(false)} />
      )}
    </div>
  )
}

export function SessionsDialog({ onClose }: { onClose: () => void }) {
  const [sessions, setSessions] = useState<Array<{
    id: string
    deviceName: string
    lastActiveAt: string
    current: boolean
  }>>([])

  const [error, setError] = useState("")

  const load = () => {
    return apiFetch<typeof sessions>("/api/auth/me/sessions")
      .then(setSessions)
      .catch(() => {
        setError("Unable to load signed-in devices.")
      })
  }

  useEffect(() => {
    void load()
  }, [])

  const revoke = async (id: string) => {
    try {
      await apiFetch<void>(`/api/auth/me/sessions/${id}`, {
        method: "DELETE",
      })

      await load()
    } catch {
      setError("Unable to sign out that device.")
    }
  }

  return (
    <Modal
      title="Devices where you’re signed in"
      description="Remove any device you don’t recognize."
      icon={Monitor}
      onClose={onClose}
      labelledBy="sessions-title"
    >
      <div className="mt-6 space-y-3">
        {error && (
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>
        )}

        {sessions.length === 0 && !error && (
          <p className="text-sm text-[#6E6E73]">Loading your devices…</p>
        )}

        {sessions.map((session) => (
          <div
            key={session.id}
            className="flex items-center justify-between gap-3 rounded-2xl border border-black/[0.08] p-3"
          >
            <div className="min-w-0">
              <p className="truncate text-[13px] font-medium text-[#1D1D1F]">
                {session.current ? "This device" : session.deviceName}
              </p>

              <p className="text-xs text-[#6E6E73]">
                {session.current
                  ? "Active now"
                  : `Last active ${new Date(
                      session.lastActiveAt,
                    ).toLocaleString()}`}
              </p>
            </div>

            {!session.current && (
              <Button variant="danger" onClick={() => void revoke(session.id)}>
                Sign out
              </Button>
            )}
          </div>
        ))}
      </div>
    </Modal>
  )
}

export function TwoFactorSetupDialog({
  setup,
  code,
  error,
  isSubmitting,
  onCodeChange,
  onVerify,
  onClose,
}: {
  setup: {
    secret: string
    otpauthUri: string
  }
  code: string
  error: string
  isSubmitting: boolean
  onCodeChange: (value: string) => void
  onVerify: () => void
  onClose: () => void
}) {
  const [copied, setCopied] = useState(false)

  const copySecret = async () => {
    try {
      await navigator.clipboard.writeText(setup.secret)

      setCopied(true)

      window.setTimeout(() => {
        setCopied(false)
      }, 1600)
    } catch {
      setCopied(false)
    }
  }

  return (
    <Modal
      title="Set up two-factor authentication"
      description="Connect an authenticator app, then confirm the 6-digit code it generates."
      icon={ShieldCheck}
      onClose={onClose}
      closeDisabled={isSubmitting}
      labelledBy="two-factor-setup-title"
    >
      <div className="mt-6 space-y-5">
        <div className="rounded-2xl border border-black/[0.07] bg-[#F5F5F7] p-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#167A45] text-xs font-semibold text-white">
              1
            </span>

            <p className="text-[13px] font-medium text-[#1D1D1F]">
              Scan the QR code
            </p>
          </div>

          <div className="mt-4 flex justify-center rounded-2xl border border-black/[0.07] bg-white p-5">
            <QRCodeSVG
              value={setup.otpauthUri}
              size={180}
              level="M"
              includeMargin
              aria-label="Trimly two-factor authentication setup QR code"
            />
          </div>

          <div className="mt-4">
            <p className="text-xs font-medium text-[#6E6E73]">
              Can&apos;t scan? Enter this setup key manually.
            </p>

            <div className="mt-2 flex items-center gap-2">
              <code className="min-w-0 flex-1 break-all rounded-2xl border border-black/[0.08] bg-white px-3 py-2.5 font-mono text-[11px] text-[#1D1D1F]">
                {setup.secret}
              </code>

              <button
                type="button"
                onClick={copySecret}
                className="flex h-10 shrink-0 items-center gap-1.5 rounded-2xl border border-black/[0.08] bg-white px-3 text-xs font-medium text-[#1D1D1F] transition hover:bg-[#F5F5F7]"
                aria-label="Copy setup key"
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}

                <span className="hidden sm:inline">
                  {copied ? "Copied" : "Copy"}
                </span>
              </button>
            </div>
          </div>
        </div>

        <div>
          <div className="flex items-center gap-2.5">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#167A45] text-xs font-semibold text-white">
              2
            </span>

            <label
              htmlFor="two-factor-setup-code"
              className="text-[13px] font-medium text-[#1D1D1F]"
            >
              Enter verification code
            </label>
          </div>

          <input
            id="two-factor-setup-code"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={code}
            onChange={(event) => onCodeChange(event.target.value)}
            disabled={isSubmitting}
            placeholder="000000"
            className="mt-3 h-12 w-full rounded-2xl border border-black/[0.08] px-3 text-center text-[18px] font-semibold tracking-[0.35em] text-[#1D1D1F] outline-none focus:border-[#167A45] focus:ring-2 focus:ring-[#167A45]/20"
          />
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-2xl bg-red-50 px-4 py-3 text-[13px] font-medium text-red-700"
          >
            {error}
          </div>
        )}

        <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <Button onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>

          <Button
            variant="primary"
            onClick={onVerify}
            disabled={isSubmitting || code.length !== 6}
          >
            {isSubmitting ? "Verifying…" : "Enable 2FA"}
          </Button>
        </div>
      </div>
    </Modal>
  )
}

export function TwoFactorDisableDialog({
  code,
  error,
  isSubmitting,
  onCodeChange,
  onConfirm,
  onClose,
}: {
  code: string
  error: string
  isSubmitting: boolean
  onCodeChange: (value: string) => void
  onConfirm: (password: string) => void
  onClose: () => void
}) {
  const [password, setPassword] = useState("")

  return (
    <Modal
      title="Turn off two-factor authentication?"
      description="You'll need your current password and authenticator code to confirm."
      icon={AlertTriangle}
      iconTone="red"
      onClose={onClose}
      closeDisabled={isSubmitting}
      labelledBy="two-factor-disable-title"
    >
      <div className="mt-6 space-y-4">
        <PasswordInput
          label="Current password"
          value={password}
          onChange={setPassword}
        />

        <div>
          <label
            htmlFor="two-factor-disable-code"
            className="mb-1.5 block text-[13px] font-medium text-[#1D1D1F]"
          >
            Authentication code
          </label>

          <input
            id="two-factor-disable-code"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={code}
            onChange={(event) => onCodeChange(event.target.value)}
            disabled={isSubmitting}
            placeholder="000000"
            className="h-12 w-full rounded-2xl border border-black/[0.08] px-3 text-center text-[18px] font-semibold tracking-[0.35em] text-[#1D1D1F] outline-none focus:border-[#167A45] focus:ring-2 focus:ring-[#167A45]/20"
          />
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-2xl bg-red-50 px-4 py-3 text-[13px] font-medium text-red-700"
          >
            {error}
          </div>
        )}

        <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <Button onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>

          <Button
            variant="danger"
            onClick={() => onConfirm(password)}
            disabled={
              isSubmitting || password.length === 0 || code.length !== 6
            }
          >
            {isSubmitting ? "Turning off…" : "Turn off 2FA"}
          </Button>
        </div>
      </div>
    </Modal>
  )
}

export function TwoFactorRecoveryCodesDialog({
  codes,
  onContinue,
}: {
  codes: string[]
  onContinue: () => void | Promise<void>
}) {
  const [copied, setCopied] = useState(false)

  const copyCodes = async () => {
    try {
      await navigator.clipboard.writeText(codes.join("\n"))

      setCopied(true)

      window.setTimeout(() => {
        setCopied(false)
      }, 1800)
    } catch {
      setCopied(false)
    }
  }

  return (
    <Modal
      title="Save your recovery codes"
      description="Keep these somewhere safe. They won't be shown again after you leave this screen."
      icon={ShieldCheck}
      onClose={onContinue}
      labelledBy="two-factor-recovery-title"
    >
      <div className="mt-6 space-y-4">
        <div className="rounded-2xl border border-black/[0.08] bg-[#F5F5F7] p-4">
          <div className="grid grid-cols-2 gap-2">
            {codes.map((code) => (
              <code
                key={code}
                className="rounded-2xl border border-black/[0.08] bg-white px-3 py-2.5 text-center font-mono text-xs font-semibold text-[#1D1D1F]"
              >
                {code}
              </code>
            ))}
          </div>

          <button
            type="button"
            onClick={copyCodes}
            className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-2xl border border-black/[0.08] bg-white text-[13px] font-medium text-[#1D1D1F] transition hover:bg-[#F5F5F7]"
          >
            {copied ? <Check size={15} /> : <Copy size={15} />}

            {copied ? "Copied recovery codes" : "Copy recovery codes"}
          </button>
        </div>

        <div className="rounded-2xl border border-red-100 bg-red-50/60 px-4 py-3">
          <p className="text-xs leading-relaxed text-red-700">
            Each recovery code can be used only once. Store them securely before
            continuing.
          </p>
        </div>

        <Button
          variant="primary"
          onClick={onContinue}
          disabled={codes.length === 0}
          className="w-full"
        >
          I saved my recovery codes
        </Button>
      </div>
    </Modal>
  )
}

export function PasswordDialog({
  onClose,
  onSuccess,
}: {
  onClose: () => void
  onSuccess: () => void
}) {
  const [current, setCurrent] = useState("")
  const [next, setNext] = useState("")
  const [confirm, setConfirm] = useState("")
  const [error, setError] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  const submit = async () => {
    if (isSubmitting) return

    setError("")

    if (!current) {
      setError("Enter your current password.")
      return
    }

    if (next.length < 8) {
      setError("New password must be at least 8 characters.")
      return
    }

    if (next.length > 72) {
      setError("New password must be at most 72 characters.")
      return
    }

    if (next !== confirm) {
      setError("New passwords do not match.")
      return
    }

    setIsSubmitting(true)

    try {
      await changePassword(current, next)
      onSuccess()
    } catch (error) {
      if (
        error instanceof Error &&
        "status" in error &&
        typeof (error as { status?: unknown }).status === "number"
      ) {
        const status = (error as { status: number }).status

        if (status === 401) {
          setError("Your current password is incorrect.")
        } else if (status === 400) {
          const message = error.message.trim()

          setError(
            message && message !== "The request is invalid."
              ? message
              : "The password change request is invalid.",
          )
        } else if (status === 403) {
          setError("You are not allowed to change the password.")
        } else {
          setError("Unable to change your password. Please try again.")
        }
      } else if (error instanceof Error) {
        setError(
          error.message || "Unable to change your password. Please try again.",
        )
      } else {
        setError("Unable to change your password. Please try again.")
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Modal
      title="Change password"
      description="Choose a strong password that you don't use anywhere else."
      icon={KeyRound}
      onClose={onClose}
      closeDisabled={isSubmitting}
      labelledBy="change-password-title"
    >
      <div className="mt-6 space-y-4">
        <PasswordInput
          label="Current password"
          value={current}
          onChange={setCurrent}
        />

        <PasswordInput label="New password" value={next} onChange={setNext} />

        <PasswordInput
          label="Confirm new password"
          value={confirm}
          onChange={setConfirm}
        />

        <p className="rounded-2xl bg-[#F5F5F7] px-4 py-3 text-xs leading-relaxed text-[#6E6E73]">
          Use at least 8 characters. Avoid passwords you&apos;ve used on other
          sites.
        </p>

        {error && (
          <div
            role="alert"
            className="rounded-2xl bg-red-50 px-4 py-3 text-[13px] font-medium text-red-700"
          >
            {error}
          </div>
        )}

        <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <Button onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>

          <Button variant="primary" onClick={submit} disabled={isSubmitting}>
            {isSubmitting ? "Updating…" : "Update password"}
          </Button>
        </div>
      </div>
    </Modal>
  )
}

export function DeleteAccountDialog({
  hasPassword,
  requiresTwoFactor,
  onClose,
  onConfirm,
}: {
  hasPassword: boolean
  requiresTwoFactor: boolean
  onClose: () => void
  onConfirm: (input: {
    confirmation: string
    currentPassword?: string
    twoFactorCode?: string
  }) => Promise<void>
}) {
  const [confirmation, setConfirmation] = useState("")
  const [currentPassword, setCurrentPassword] = useState("")
  const [twoFactorCode, setTwoFactorCode] = useState("")
  const [error, setError] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  const submit = async () => {
    if (isSubmitting) return

    if (confirmation !== "DELETE") {
      setError("Type DELETE exactly to confirm.")
      return
    }

    if (hasPassword && !currentPassword) {
      setError("Enter your current password to continue.")
      return
    }

    if (requiresTwoFactor && !twoFactorCode.trim()) {
      setError("Enter a code from your authenticator or a recovery code.")
      return
    }

    setError("")
    setIsSubmitting(true)

    try {
      await onConfirm({
        confirmation,
        currentPassword: hasPassword ? currentPassword : undefined,
        twoFactorCode: requiresTwoFactor ? twoFactorCode.trim() : undefined,
      })
    } catch (cause) {
      if (
        cause instanceof Error &&
        "status" in cause &&
        (cause as { status?: number }).status === 401
      ) {
        setError("Your password or verification code is incorrect.")
      } else {
        setError("We could not delete your account. Please try again.")
      }

      setIsSubmitting(false)
    }
  }

  return (
    <Modal
      title="Delete your account?"
      description="This permanently deletes your profile, short links, click history, and security data. It cannot be undone."
      icon={AlertTriangle}
      iconTone="red"
      onClose={onClose}
      closeDisabled={isSubmitting}
      labelledBy="delete-account-title"
    >
      <div className="mt-6 space-y-4">
        <Field
          label="Type DELETE to confirm"
          value={confirmation}
          onChange={setConfirmation}
          placeholder="DELETE"
        />

        {hasPassword && (
          <PasswordInput
            label="Current password"
            value={currentPassword}
            onChange={setCurrentPassword}
          />
        )}

        {requiresTwoFactor && (
          <Field
            label="Authenticator or recovery code"
            value={twoFactorCode}
            onChange={setTwoFactorCode}
            placeholder="Enter your code"
          />
        )}

        {error && (
          <div
            role="alert"
            className="rounded-2xl bg-red-50 px-4 py-3 text-[13px] font-medium text-red-700"
          >
            {error}
          </div>
        )}

        <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <Button onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>

          <Button
            variant="danger"
            onClick={() => void submit()}
            disabled={isSubmitting}
          >
            {isSubmitting ? "Deleting account…" : "Permanently delete account"}
          </Button>
        </div>
      </div>
    </Modal>
  )
}

export function PasswordInput({
  label,
  value,
  onChange,
}: {
  label: string
  value: string
  onChange: (value: string) => void
}) {
  const [visible, setVisible] = useState(false)

  return (
    <div>
      <label className="mb-1.5 block text-[13px] font-medium text-[#1D1D1F]">
        {label}
      </label>

      <div className="relative">
        <input
          type={visible ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="h-11 w-full rounded-2xl border border-black/[0.08] px-3.5 pr-11 text-sm text-[#1D1D1F] outline-none focus:border-[#167A45] focus:ring-2 focus:ring-[#167A45]/20"
        />

        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-xl p-1.5 text-[#86868B] transition hover:bg-[#F5F5F7] hover:text-[#424245]"
          aria-label={visible ? "Hide password" : "Show password"}
        >
          {visible ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
    </div>
  )
}
