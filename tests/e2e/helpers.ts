import { expect, type Page } from "@playwright/test"

export const E2E_PASSWORD = "TrimlyE2E2026!"

export function uniqueEmail(prefix = "e2e") {
  const timestamp = Date.now()
  const random = Math.random().toString(36).slice(2, 8)
  return `${prefix}.${timestamp}.${random}@example.com`
}

export async function signUp(page: Page, email = uniqueEmail()) {
  await page.goto("/sign-up")

  await page.getByLabel("Email", { exact: true }).fill(email)

  await page.getByLabel("Password", { exact: true }).fill(E2E_PASSWORD)

  await page.getByLabel("Confirm password", { exact: true }).fill(E2E_PASSWORD)

  await page
    .getByRole("button", { name: "Create account", exact: true })
    .click()

  await expect(page).toHaveURL(/\/workspace\/links$/)

  return email
}

export async function signIn(page: Page, email: string) {
  await page.goto("/sign-in")
  await expect(
    page.getByRole("heading", { name: "Welcome back" }),
  ).toBeVisible()

  await page.getByLabel("Email").fill(email)
  await page.getByLabel("Password", { exact: true }).fill(E2E_PASSWORD)
  await page.getByRole("button", { name: "Sign in" }).click()

  await expect(page).toHaveURL(/\/workspace\/links$/)
  await expect(
    page.getByRole("heading", { name: "Shorten a link" }),
  ).toBeVisible()
}

export async function openAccountMenu(page: Page) {
  const accountButton = page
    .getByRole("button", { name: /Open account menu|Account:/ })
    .first()
  await accountButton.click()
  await expect(page.getByRole("menuitem", { name: "Sign out" })).toBeVisible()
}

export async function signOut(page: Page) {
  await openAccountMenu(page)
  await page.getByRole("menuitem", { name: "Sign out" }).click()
  await expect(page).toHaveURL(/\/sign-in$/)
  await expect(
    page.getByRole("heading", { name: "Welcome back" }),
  ).toBeVisible()
}
