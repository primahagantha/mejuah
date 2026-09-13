import { expect, test } from "@playwright/test";
import { routePresignToMemory } from "./fixtures/mock-upload";

test("uploader is not reachable anonymously and dashboard redirects to login", async ({ page }) => {
  await routePresignToMemory(page);
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login/);
  await expect(page.locator('input[type="file"]')).toHaveCount(0);
});
