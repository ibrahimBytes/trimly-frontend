import { test, expect } from "@playwright/test"
import { signUp } from "./helpers"

test.describe("application navigation", () => {
  test("authenticated navigation reaches analytics and settings", async ({
    page,
  }) => {
    await signUp(page)

    await page
      .getByRole("link", { name: /Analytics/ })
      .first()
      .click()
    await expect(page).toHaveURL(/\/analytics$/)
    await expect(
      page.getByRole("heading", { name: /Analytics/i }).first(),
    ).toBeVisible()

    await page
      .getByRole("link", { name: /Settings/ })
      .first()
      .click()
    await expect(page).toHaveURL(/\/settings\/profile-security$/)
    await expect(
      page.getByRole("heading", {
        name: "Profile & security",
        exact: true,
      }),
    ).toBeVisible()

    await page
      .getByRole("link", { name: /Links|Trimly home/i })
      .first()
      .click()
    await expect(page).toHaveURL(/\/workspace\/links$/)
  })
})
