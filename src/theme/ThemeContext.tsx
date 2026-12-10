import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react"

import { useTactile } from "@/hooks/useTactile"

export type ThemePreference = "light" | "dark" | "system"

const STORAGE_KEY = "trimly.theme"

type ThemeValue = {
  preference: ThemePreference
  setPreference: (value: ThemePreference) => void
}

const ThemeContext = createContext<ThemeValue | undefined>(undefined)

/* -------------------------------------------------------------------------- */
/* Preference                                                                  */
/* -------------------------------------------------------------------------- */

function isThemePreference(value: string | null): value is ThemePreference {
  return value === "light" || value === "dark" || value === "system"
}

function readPreference(): ThemePreference {
  if (typeof window === "undefined") {
    return "system"
  }

  try {
    const value = window.localStorage.getItem(STORAGE_KEY)

    return isThemePreference(value) ? value : "system"
  } catch {
    return "system"
  }
}

/* -------------------------------------------------------------------------- */
/* System preference                                                           */
/* -------------------------------------------------------------------------- */

function systemPrefersDark() {
  if (
    typeof window === "undefined" ||
    typeof window.matchMedia !== "function"
  ) {
    return false
  }

  return window.matchMedia("(prefers-color-scheme: dark)").matches
}

/* -------------------------------------------------------------------------- */
/* Resolve preference → actual appearance                                    */
/* -------------------------------------------------------------------------- */

function resolveDark(preference: ThemePreference) {
  return (
    preference === "dark" || (preference === "system" && systemPrefersDark())
  )
}

/* -------------------------------------------------------------------------- */
/* Apply theme                                                                 */
/* -------------------------------------------------------------------------- */

function applyTheme(preference: ThemePreference) {
  if (typeof document === "undefined") {
    return
  }

  const root = document.documentElement

  const dark = resolveDark(preference)

  root.classList.toggle("dark", dark)

  root.classList.toggle("light", !dark)

  root.dataset.theme = dark ? "dark" : "light"

  root.dataset.themePreference = preference

  root.style.colorScheme = dark ? "dark" : "light"
}

/* -------------------------------------------------------------------------- */
/* Provider                                                                    */
/* -------------------------------------------------------------------------- */

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [preference, setPreferenceState] =
    useState<ThemePreference>(readPreference)

  const tactile = useTactile()

  /*
   * Apply the user's explicit preference.
   *
   * The transition class is deliberately temporary.
   * This prevents every future interaction from carrying a
   * permanent transition cost.
   */
  useEffect(() => {
    applyTheme(preference)

    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(STORAGE_KEY, preference)
      } catch {
        // Storage can be unavailable in private/restricted contexts.
      }
    }
  }, [preference])

  /*
   * System mode listens to OS-level appearance changes.
   *
   * This effect is intentionally separate from preference persistence.
   * A system appearance change must NOT rewrite "system" into "light"
   * or "dark".
   */
  useEffect(() => {
    if (
      typeof window === "undefined" ||
      typeof window.matchMedia !== "function"
    ) {
      return
    }

    const media = window.matchMedia("(prefers-color-scheme: dark)")

    const handleChange = () => {
      if (preference !== "system") {
        return
      }

      applyTheme("system")
    }

    media.addEventListener("change", handleChange)

    return () => {
      media.removeEventListener("change", handleChange)
    }
  }, [preference])

  /*
   * Centralized setter.
   *
   * Theme changes are intentionally tactile but haptics remain
   * progressive enhancement — visual feedback is always present.
   */
  const setPreference = useCallback(
    (value: ThemePreference) => {
      if (value === preference) {
        return
      }

      tactile.light()
      setPreferenceState(value)
    },
    [preference, tactile],
  )

  const value = useMemo(
    () => ({
      preference,
      setPreference,
    }),
    [preference, setPreference],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

/* -------------------------------------------------------------------------- */
/* Hook                                                                        */
/* -------------------------------------------------------------------------- */

export function useTheme() {
  const value = useContext(ThemeContext)

  if (!value) {
    throw new Error("useTheme must be used within ThemeProvider")
  }

  return value
}
