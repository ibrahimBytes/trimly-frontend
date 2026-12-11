import { test, expect } from "@playwright/test"
import { signUp, signIn, signOut, uniqueEmail, E2E_PASSWORD } from "./helpers"

test.describe("authentication", () => {
  test("new user can sign up and receive an authenticated session", async ({
    page,
  }) => {
    const email = await signUp(page)

    const storedAuth = await page.evaluate(() =>
      localStorage.getItem("trimly.auth"),
    )
    expect(storedAuth).toBeTruthy()

    const auth = JSON.parse(storedAuth!)
    expect(auth.email).toBe(email)
    expect(auth.token).toEqual(expect.any(String))
    expect(auth.token.length).toBeGreaterThan(20)
    expect(auth.userId).toEqual(expect.any(Number))

    const meResponse = await page.request.get(
      "http://localhost:8080/api/auth/me",
      {
        headers: { Authorization: `Bearer ${auth.token}` },
      },
    )
    expect(meResponse.status()).toBe(200)

    const user = await meResponse.json()
    expect(user.email).toBe(email)
  })

  test("existing user can sign in and restore the session", async ({
    page,
  }) => {
    const email = uniqueEmail("signin")

    await page.goto("/sign-up")
    await page.getByLabel("Email").fill(email)
    await page.getByLabel("Password", { exact: true }).fill(E2E_PASSWORD)
    await page.getByLabel("Confirm password").fill(E2E_PASSWORD)
    await page.getByRole("button", { name: "Create account" }).click()
    await expect(page).toHaveURL(/\/workspace\/links$/)

    await signOut(page)
    await signIn(page, email)

    await page.reload()
    await expect(page).toHaveURL(/\/workspace\/links$/)
    await expect(
      page.getByRole("heading", { name: "Shorten a link" }),
    ).toBeVisible()
  })

  test("invalid credentials show an authentication error", async ({ page }) => {
    const email = uniqueEmail("invalid")
    await page.goto("/sign-in")
    await page.getByLabel("Email").fill(email)
    await page.getByLabel("Password").fill("WrongPassword2026!")
    await page.getByRole("button", { name: "Sign in" }).click()

    await expect(page.getByRole("alert")).toContainText(
      "The email or password is incorrect.",
    )
    await expect(page).toHaveURL(/\/sign-in$/)
  })

  test("logout clears the client session and protects application routes", async ({
    page,
  }) => {
    await signUp(page)
    await signOut(page)

    const storedAuth = await page.evaluate(() =>
      localStorage.getItem("trimly.auth"),
    )
    expect(storedAuth).toBeNull()

    await page.goto("/analytics")
    await expect(page).toHaveURL(/\/sign-in$/)

    await page.goto("/settings")
    await expect(page).toHaveURL(/\/sign-in$/)
  })
})
