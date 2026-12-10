import { useState, type ComponentType, type ReactNode } from "react"

import { Check, Eye, EyeOff } from "lucide-react"

import { useTactile } from "@/hooks/useTactile"

/* -------------------------------------------------------------------------- */
/* Utility                                                                    */
/* -------------------------------------------------------------------------- */

export function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ")
}

/* -------------------------------------------------------------------------- */
/* Card                                                                       */
/* -------------------------------------------------------------------------- */

export function Card({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <div
      className={cx(
        `
          trimly-settings-card
          overflow-hidden
          rounded-[22px]
          border
          border-[var(--color-border-subtle)]
          bg-[var(--color-surface-elevated)]
          shadow-[0_1px_2px_var(--shadow-color)]
          transition-[background-color,border-color,box-shadow]
          duration-200
        `,
        className,
      )}
    >
      {children}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Button                                                                     */
/* -------------------------------------------------------------------------- */

export function Button({
  children,
  onClick,
  variant = "secondary",
  type = "button",
  disabled = false,
  className,
}: {
  children: ReactNode
  onClick?: () => void
  variant?: "primary" | "secondary" | "danger" | "ghost"
  type?: "button" | "submit"
  disabled?: boolean
  className?: string
}) {
  const tactile = useTactile()

  const styles = {
    primary: `
      trimly-button
      trimly-button-primary
    `,

    secondary: `
      trimly-button
      trimly-button-secondary
    `,

    danger: `
      trimly-button
      trimly-button-danger
    `,

    ghost: `
      trimly-button
      trimly-button-ghost
    `,
  }

  return (
    <button
      type={type}
      onClick={() => {
        if (!disabled) {
          tactile.light()
        }

        onClick?.()
      }}
      disabled={disabled}
      className={cx(
        `
          tactile-button
          inline-flex
          min-h-9
          items-center
          justify-center
          gap-2
          rounded-full
          border
          px-4
          text-[12px]
          font-medium
          transition-[background-color,border-color,color,box-shadow,transform]
          duration-150
          focus-visible:outline-none
          focus-visible:ring-2
          focus-visible:ring-[var(--color-focus)]/35
          focus-visible:ring-offset-2
          disabled:cursor-not-allowed
          disabled:opacity-50
        `,
        styles[variant],
        className,
      )}
    >
      {children}
    </button>
  )
}

/* -------------------------------------------------------------------------- */
/* Status Badge                                                               */
/* -------------------------------------------------------------------------- */

export function StatusBadge({
  children,
  tone = "neutral",
}: {
  children: ReactNode
  tone?: "neutral" | "success" | "danger"
}) {
  return (
    <span
      className={cx(
        `
          inline-flex
          items-center
          gap-1.5
          rounded-full
          border
          px-2.5
          py-0.5
          text-[11px]
          font-medium
          tracking-wide
        `,

        tone === "success" &&
          `
            border-[var(--color-success-border)]
            bg-[var(--color-success-subtle)]
            text-[var(--color-success)]
          `,

        tone === "danger" &&
          `
            border-[var(--color-danger-border)]
            bg-[var(--color-danger-subtle)]
            text-[var(--color-danger)]
          `,

        tone === "neutral" &&
          `
            border-[var(--color-border-subtle)]
            bg-[var(--color-surface-secondary)]
            text-[var(--color-text-secondary)]
          `,
      )}
    >
      {children}
    </span>
  )
}

/* -------------------------------------------------------------------------- */
/* Toast                                                                      */
/* -------------------------------------------------------------------------- */

export function Toast({ message }: { message: string }) {
  if (!message) {
    return null
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="
        animate-trimly-settings-toast
        fixed
        bottom-5
        left-1/2
        z-[120]
        flex
        -translate-x-1/2
        items-center
        gap-2.5
        rounded-full
        border
        border-white/10
        bg-[#1D1D1F]
        px-5
        py-3.5
        text-[13px]
        font-medium
        text-white
        shadow-[0_14px_45px_rgba(0,0,0,0.20)]
        backdrop-blur-xl
      "
    >
      <span
        className="
          flex
          h-5
          w-5
          items-center
          justify-center
          rounded-full
          bg-[var(--color-success)]
        "
      >
        <Check size={12} strokeWidth={3} aria-hidden="true" />
      </span>

      {message}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Page Title                                                                 */
/* -------------------------------------------------------------------------- */

export function PageTitle({
  eyebrow,
  title,
  description,
}: {
  eyebrow?: string
  title: string
  description: string
}) {
  return (
    <div className="animate-trimly-settings-enter">
      {eyebrow && (
        <p
          className="
            mb-2
            text-[11px]
            font-semibold
            uppercase
            tracking-[0.14em]
            text-[var(--color-text-tertiary)]
          "
        >
          {eyebrow}
        </p>
      )}

      <h1
        className="
          text-[34px]
          font-semibold
          leading-[1.08]
          tracking-[-0.04em]
          text-[var(--color-text-primary)]
          sm:text-[40px]
        "
      >
        {title}
      </h1>

      <p
        className="
          mt-3
          max-w-2xl
          text-[15px]
          leading-6
          text-[var(--color-text-secondary)]
        "
      >
        {description}
      </p>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Section Header                                                             */
/* -------------------------------------------------------------------------- */

export function SectionHeader({
  title,
  description,
  action,
}: {
  title: string
  description?: string
  action?: ReactNode
}) {
  return (
    <div
      className="
        mb-5
        flex
        flex-col
        gap-3
        sm:flex-row
        sm:items-end
        sm:justify-between
      "
    >
      <div>
        <h2
          className="
            text-base
            font-semibold
            tracking-[-0.015em]
            text-[var(--color-text-primary)]
          "
        >
          {title}
        </h2>

        {description && (
          <p
            className="
              mt-1
              text-sm
              leading-5
              text-[var(--color-text-secondary)]
            "
          >
            {description}
          </p>
        )}
      </div>

      {action}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Field                                                                      */
/* -------------------------------------------------------------------------- */

export function Field({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  disabled = false,
  hint,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  type?: string
  disabled?: boolean
  hint?: string
}) {
  return (
    <div>
      <label
        className="
          mb-1.5
          block
          text-[13px]
          font-medium
          text-[var(--color-text-primary)]
        "
      >
        {label}
      </label>

      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        className="
          h-12
          w-full
          rounded-2xl
          border
          border-[var(--color-border)]
          bg-[var(--color-control-background)]
          px-4
          text-[13px]
          text-[var(--color-control-text)]
          outline-none
          transition-[background-color,border-color,color,box-shadow]
          duration-150
          placeholder:text-[var(--color-text-placeholder)]
          focus:border-[var(--color-focus)]
          focus:ring-2
          focus:ring-[var(--color-focus)]/20
          disabled:cursor-not-allowed
          disabled:bg-[var(--color-control-disabled)]
          disabled:text-[var(--color-control-text-disabled)]
        "
      />

      {hint && (
        <p
          className="
            mt-1.5
            text-xs
            leading-5
            text-[var(--color-text-tertiary)]
          "
        >
          {hint}
        </p>
      )}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Setting Row                                                                */
/* -------------------------------------------------------------------------- */

export function SettingRow({
  icon: Icon,
  title,
  description,
  action,
  danger = false,
}: {
  icon: ComponentType<{
    size?: number
    className?: string
  }>
  title: string
  description: string
  action?: ReactNode
  danger?: boolean
}) {
  return (
    <div
      className="
        group
        flex
        flex-col
        gap-4
        border-t
        border-[var(--color-border-subtle)]
        px-5
        py-4
        first:border-t-0
        transition-colors
        duration-150
        hover:bg-[var(--color-surface-secondary)]
        sm:flex-row
        sm:items-center
        sm:justify-between
        sm:px-6
      "
    >
      <div className="flex min-w-0 items-start gap-3.5">
        <div
          className={cx(
            `
              flex
              h-10
              w-10
              shrink-0
              items-center
              justify-center
              rounded-2xl
              transition-transform
              duration-200
              group-hover:scale-[1.03]
            `,
            danger
              ? `
                  bg-[var(--color-danger-subtle)]
                  text-[var(--color-danger)]
                `
              : `
                  bg-[var(--color-surface-secondary)]
                  text-[var(--color-text-secondary)]
                `,
          )}
        >
          <Icon size={18} aria-hidden="true" />
        </div>

        <div className="min-w-0">
          <p
            className={cx(
              "text-[13px] font-medium",
              danger
                ? "text-[var(--color-danger)]"
                : "text-[var(--color-text-primary)]",
            )}
          >
            {title}
          </p>

          <p
            className="
              mt-0.5
              max-w-md
              text-[13px]
              leading-6
              text-[var(--color-text-secondary)]
            "
          >
            {description}
          </p>
        </div>
      </div>

      {action && (
        <div
          className="
            shrink-0
            sm:ml-6
          "
        >
          {action}
        </div>
      )}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Toggle                                                                     */
/* -------------------------------------------------------------------------- */

export function Toggle({
  checked,
  onChange,
  label,
  disabled = false,
}: {
  checked: boolean
  onChange: (value: boolean) => void
  label: string
  disabled?: boolean
}) {
  const tactile = useTactile()

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => {
        if (!disabled) {
          tactile.light()
          onChange(!checked)
        }
      }}
      className={cx(
        `
          tactile-button
          relative
          inline-flex
          h-7
          w-12
          shrink-0
          items-center
          rounded-full
          transition-[background-color,box-shadow,transform]
          duration-200
          focus-visible:outline-none
          focus-visible:ring-2
          focus-visible:ring-[var(--color-focus)]/30
          focus-visible:ring-offset-2
          disabled:cursor-not-allowed
        `,
        checked
          ? `
              bg-[var(--color-accent)]
              shadow-[0_2px_8px_var(--color-accent-subtle)]
            `
          : `
              bg-[var(--color-border)]
            `,
        disabled && "opacity-50",
      )}
    >
      <span
        className={cx(
          `
            h-5
            w-5
            rounded-full
            bg-white
            shadow-[0_1px_4px_rgba(0,0,0,0.16)]
            transition-transform
            duration-200
          `,
          checked ? "translate-x-6" : "translate-x-1",
        )}
      />
    </button>
  )
}

/* -------------------------------------------------------------------------- */
/* Password Input                                                             */
/* -------------------------------------------------------------------------- */

export function PasswordInput({
  label,
  value,
  onChange,
}: {
  label: string
  value: string
  onChange: (value: string) => void
}) {
  const tactile = useTactile()

  const [visible, setVisible] = useState(false)

  return (
    <div>
      <label
        className="
          mb-1.5
          block
          text-[13px]
          font-medium
          text-[var(--color-text-primary)]
        "
      >
        {label}
      </label>

      <div className="relative">
        <input
          type={visible ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="
            h-11
            w-full
            rounded-2xl
            border
            border-[var(--color-border)]
            bg-[var(--color-control-background)]
            px-3.5
            pr-11
            text-sm
            text-[var(--color-control-text)]
            outline-none
            transition-[background-color,border-color,color,box-shadow]
            duration-150
            placeholder:text-[var(--color-text-placeholder)]
            focus:border-[var(--color-focus)]
            focus:ring-2
            focus:ring-[var(--color-focus)]/20
          "
        />

        <button
          type="button"
          onClick={() => {
            tactile.light()

            setVisible((current) => !current)
          }}
          className="
            tactile-button
            absolute
            right-2
            top-1/2
            -translate-y-1/2
            rounded-xl
            p-1.5
            text-[var(--color-text-tertiary)]
            transition-[background-color,color]
            duration-150
            hover:bg-[var(--color-control-hover)]
            hover:text-[var(--color-text-primary)]
            focus-visible:outline-none
            focus-visible:ring-2
            focus-visible:ring-[var(--color-focus)]/30
          "
          aria-label={visible ? "Hide password" : "Show password"}
        >
          {visible ? (
            <EyeOff size={16} aria-hidden="true" />
          ) : (
            <Eye size={16} aria-hidden="true" />
          )}
        </button>
      </div>
    </div>
  )
}
