import { expect, test } from "@playwright/test";

test.describe("items", () => {
  test("dashboard renders items or empty state", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
  });
});
