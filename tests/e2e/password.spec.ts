import { expect, test } from "@playwright/test"

const API_BASE = process.env.VITE_API_BASE_URL ?? "http://localhost:8080"

function uniqueEmail() {
  return `trimly.password.${Date.now()}@example.test`
}

async function registerUser(
  request: Parameters<typeof test>[0]["request"],
  email: string,
  password: string,
) {
  const response = await request.post(`${API_BASE}/api/auth/register`, {
    data: {
      email,
      password,
    },
  })

  expect(response.status()).toBe(201)

  const body = await response.json()

  expect(body.token).toBeTruthy()
  expect(body.userId).toBeTruthy()

  return {
    token: body.token as string,
    userId: body.userId as number,
  }
}

async function signInThroughUi(
  page: Parameters<typeof test>[0]["page"],
  email: string,
  password: string,
) {
  await page.goto("/sign-in")

  await expect(
    page.getByRole("heading", { name: "Welcome back" }),
  ).toBeVisible()

  await page.getByLabel("Email").fill(email)
  await page.getByLabel("Password", { exact: true }).fill(password)
  await page.getByRole("button", { name: "Sign in", exact: true }).click()

  await expect(page).toHaveURL(/\/workspace\/links$/)
  await expect(
    page.getByRole("heading", { name: "Shorten a link" }),
  ).toBeVisible()
}

test.describe("password change", () => {
  test("authenticated user can change password through Settings", async ({
    page,
    request,
  }) => {
    const email = uniqueEmail()

    const oldPassword = "TrimlyE2EOldPass_123Aa!"

    const newPassword = "TrimlyE2ENewPass_456Bb!"

    await registerUser(request, email, oldPassword)

    await signInThroughUi(page, email, oldPassword)

 const token = await page.evaluate(() => {
 const raw = localStorage.getItem("trimly.auth")
 if (!raw) throw new Error("trimly.auth was not found")
 return JSON.parse(raw).token as string
 })

    await page.goto("/settings")

    await expect(page).toHaveURL(/\/settings\/profile-security$/)
    await expect(
      page.getByRole("heading", {
        name: "Profile & security",
        exact: true,
      }),
    ).toBeVisible()

    await page
      .getByRole("button", {
        name: "Change password",
        exact: true,
      })
      .click()

    await expect(
      page.getByRole("heading", {
        name: "Change password",
      }),
    ).toBeVisible()

    const dialog = page.getByRole("dialog")

    const passwordInputs = dialog.locator('input[type="password"]')

    await expect(passwordInputs).toHaveCount(3)

    await passwordInputs.nth(0).fill(oldPassword)

    await passwordInputs.nth(1).fill(newPassword)

    await passwordInputs.nth(2).fill(newPassword)

    await dialog
      .getByRole("button", {
        name: "Update password",
      })
      .click()

    // Verify that the password dialog closes after a successful update.
    await expect(page.getByRole("dialog")).toBeHidden();

    /*
     * The backend increments tokenVersion on password
     * change. The original JWT therefore becomes invalid.
     */
    const oldTokenResponse = await request.get(`${API_BASE}/api/auth/me`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })

    expect(oldTokenResponse.status()).toBe(403)

    /*
     * Verify the new password actually works.
     */
    const loginResponse = await request.post(`${API_BASE}/api/auth/login`, {
      data: {
        email,
        password: newPassword,
      },
    })

    expect(loginResponse.status()).toBe(200)

    const loginBody = await loginResponse.json()

    expect(loginBody.token).toBeTruthy()

    const newTokenResponse = await request.get(`${API_BASE}/api/auth/me`, {
      headers: {
        Authorization: `Bearer ${loginBody.token}`,
      },
    })

    expect(newTokenResponse.status()).toBe(200)
  })

  test("frontend rejects mismatched confirmation before API call", async ({
    page,
    request,
  }) => {
    const email = uniqueEmail()

    const password = "TrimlyE2EConfirmPass_123Aa!"

    await registerUser(request, email, password)

    await signInThroughUi(page, email, password)

    await page.goto("/settings")

    await expect(page).toHaveURL(/\/settings\/profile-security$/)
    await expect(
      page.getByRole("heading", {
        name: "Profile & security",
        exact: true,
      }),
    ).toBeVisible()

    await page
      .getByRole("button", {
        name: "Change password",
        exact: true,
      })
      .click()

    const dialog = page.getByRole("dialog")

    const passwordInputs = dialog.locator('input[type="password"]')

    await passwordInputs.nth(0).fill(password)

    await passwordInputs.nth(1).fill("AnotherPassword_123Bb!")

    await passwordInputs.nth(2).fill("DifferentPassword_123Cc!")

    await dialog
      .getByRole("button", {
        name: "Update password",
      })
      .click()

    await expect(dialog.getByRole("alert")).toHaveText(
      "New passwords do not match.",
    )
  })
})
