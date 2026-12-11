import { test, expect } from "@playwright/test"
import { signUp, signIn, uniqueEmail, E2E_PASSWORD } from "./helpers"

test.describe("security boundaries", () => {
  test("different users cannot access each other's private link details or analytics", async ({
    browser,
  }) => {
    const userA = await browser.newPage()
    const userB = await browser.newPage()

    const emailA = await signUp(userA)
    const destination = `http://localhost:8443/help?owner=e2e-${Date.now()}`
    await userA.getByLabel("Long URL to shorten").fill(destination)
    await userA.getByRole("button", { name: "Shorten URL" }).click()

    const detailsLink = userA.locator('a[href^="/links/"]').first()
    await expect(detailsLink).toBeVisible()
    const href = await detailsLink.getAttribute("href")
    expect(href).toMatch(/^\/links\/.+/)

    const alias = decodeURIComponent(href!.split("/").pop()!)
    const tokenA = await userA.evaluate(
      () => JSON.parse(localStorage.getItem("trimly.auth")!).token,
    )

    const emailB = uniqueEmail("owner-b")
    await userB.goto("/sign-up")
    await userB.getByLabel("Email").fill(emailB)
    await userB.getByLabel("Password", { exact: true }).fill(E2E_PASSWORD)
    await userB.getByLabel("Confirm password").fill(E2E_PASSWORD)
    await userB.getByRole("button", { name: "Create account" }).click()
    await expect(userB).toHaveURL(/\/workspace\/links$/)

    const tokenB = await userB.evaluate(
      () => JSON.parse(localStorage.getItem("trimly.auth")!).token,
    )

    const details = await userB.request.get(
      `http://localhost:8080/api/urls/${encodeURIComponent(alias)}/details`,
      {
        headers: { Authorization: `Bearer ${tokenB}` },
      },
    )
    expect(details.status()).toBe(404)

    const analytics = await userB.request.get(
      `http://localhost:8080/api/urls/${encodeURIComponent(alias)}/analytics`,
      {
        headers: { Authorization: `Bearer ${tokenB}` },
      },
    )
    expect(analytics.status()).toBe(404)

    const ownDetails = await userA.request.get(
      `http://localhost:8080/api/urls/${encodeURIComponent(alias)}/details`,
      {
        headers: { Authorization: `Bearer ${tokenA}` },
      },
    )
    expect(ownDetails.status()).toBe(200)

    await userA.close()
    await userB.close()
  })
})
