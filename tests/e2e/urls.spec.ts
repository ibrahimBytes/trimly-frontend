import { test, expect } from "@playwright/test"
import { signUp } from "./helpers"

test.describe("URL lifecycle", () => {
  test("authenticated user can create, list, inspect, and publicly redirect a short URL", async ({
    page,
  }) => {
    await signUp(page)

    const destination = `http://localhost:8443/help?e2e=${Date.now()}`

    await page.getByLabel("Long URL to shorten").fill(destination)
    await page.getByRole("button", { name: "Shorten URL" }).click()

    const shortLink = page.locator('a[href^="/links/"]').first()
    await expect(shortLink).toBeVisible()

    const shortUrl = await shortLink.getAttribute("title")
    expect(shortUrl).toMatch(/^http:\/\/localhost:8080\/.+/)

    const href = await shortLink.getAttribute("href")
    expect(href).toMatch(/^\/links\/.+/)

    await expect(
      page.getByRole("heading", { name: "Recent links", exact: true }),
    ).toBeVisible()
    await expect(
      page
        .getByText(destination.replace(/^https?:\/\//, ""), { exact: false })
        .first(),
    ).toBeVisible()

    await shortLink.click()
    await expect(page).toHaveURL(/\/links\/.+/)
    await expect(page.getByText(/Link details|Details/).first()).toBeVisible()

    const shortUrlValue = shortUrl!.replace("View details for ", "")
    expect(shortUrlValue).not.toContain("/api/urls/")
    await page.getByRole("button", { name: "Analytics", exact: true }).click()
    await expect(page.getByText("No click activity yet", { exact: true })).toBeVisible()
    const redirectResponse = await page.request.get(
      `http://localhost:8080/api/urls/${shortUrlValue.split("/").pop()}`,
      { maxRedirects: 0 },
    )
    expect(redirectResponse.status()).toBe(302)
    expect(redirectResponse.headers()["location"]).toBe(destination)

    await page.reload()
    await page.getByRole("button", { name: "Analytics", exact: true }).click()
    const activity = page.getByText("Click activity", { exact: true })
    await expect(activity).toBeVisible()
    await expect(page.getByText("No click activity yet", { exact: true })).toHaveCount(0)
    await expect(page.getByText("Analytics unavailable", { exact: true })).toHaveCount(0)
  })

  test("empty dashboard shows the empty state for a new account", async ({
    page,
  }) => {
    await signUp(page)
    await expect(
      page.getByText("Paste a long URL above to get started."),
    ).toBeVisible()
  })
})
