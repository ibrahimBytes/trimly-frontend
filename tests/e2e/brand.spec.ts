import { expect, test } from "@playwright/test"
import { signUp } from "./helpers"

for (const { name, width, height, colorScheme } of [
  { name: "desktop light", width: 1440, height: 900, colorScheme: "light" },
  { name: "mobile dark", width: 390, height: 844, colorScheme: "dark" },
] as const) {
  test(`official brand loads on authentication and the dashboard in ${name}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height })
    await page.emulateMedia({ colorScheme })
    // Google Identity's cross-origin widget is not part of this local visual check.
    await page.route("https://accounts.google.com/**", (route) => route.abort())

    const logo = page.getByRole("link", { name: "Trimly home" }).locator("img")
    await page.goto("/sign-in")
    await expect(logo).toBeVisible()
    await expect(logo).toHaveAttribute("width", "32")
    await expect(logo).toHaveJSProperty("complete", true)
    expect(
      await logo.evaluate((image: HTMLImageElement) => image.naturalWidth),
    ).toBeGreaterThan(0)

    for (const rel of ["icon", "apple-touch-icon", "manifest"]) {
      const href = await page.locator(`link[rel="${rel}"]`).getAttribute("href")
      expect(href).toMatch(/^\/brand\//)
      const asset = await page.request.get(href!)
      expect(asset.ok()).toBe(true)
      expect(asset.headers()["content-type"]).not.toContain("text/html")
    }

    await signUp(page)
    await expect(logo).toBeVisible()
    await expect(logo).toHaveAttribute("width", "24")
    await expect(page.locator("footer img.trimly-logo__symbol")).toBeVisible()
    const hasOverflow = () =>
      page.evaluate(() => document.documentElement.scrollWidth > innerWidth)
    await expect.poll(hasOverflow).toBe(false)

    await page.goto("/settings/profile-security")
    await expect(
      page.getByRole("heading", { name: "Profile & security" }),
    ).toBeVisible()
    if (width >= 1024)
      await expect(page.locator("aside .trimly-logo")).toBeVisible()
    await expect.poll(hasOverflow).toBe(false)
  })
}
