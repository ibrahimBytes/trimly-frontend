import { useCallback, useMemo } from "react"

type HapticIntensity = "light" | "medium" | "success" | "warning"

const patterns: Record<HapticIntensity, number | number[]> = {
  light: 8,
  medium: 14,
  success: [8, 35, 10],
  warning: [14, 45, 14],
}

export function useTactile() {
  const vibrate = useCallback((intensity: HapticIntensity = "light") => {
    if (
      typeof navigator === "undefined" ||
      typeof navigator.vibrate !== "function"
    ) {
      return
    }

    try {
      navigator.vibrate(patterns[intensity])
    } catch {
      // Haptics are progressive enhancement.
    }
  }, [])

  const light = useCallback(() => vibrate("light"), [vibrate])

  const medium = useCallback(() => vibrate("medium"), [vibrate])

  const success = useCallback(() => vibrate("success"), [vibrate])

  const warning = useCallback(() => vibrate("warning"), [vibrate])

  return useMemo(
    () => ({
      light,
      medium,
      success,
      warning,
    }),
    [light, medium, success, warning],
  )
}
