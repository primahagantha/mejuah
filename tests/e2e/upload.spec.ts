import { expect, test } from "@playwright/test";
import { routePresignToMemory } from "./fixtures/mock-upload";

test("uploader is present on dashboard", async ({ page }) => {
  await routePresignToMemory(page);
  await page.goto("/dashboard");
  await expect(page.locator('input[type="file"]')).toBeVisible();
});
