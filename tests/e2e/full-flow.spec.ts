import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("full authenticated SaaS flow", () => {
  test.skip(
    process.env.E2E_AUTH !== "1",
    "Set E2E_AUTH=1 with Postgres running and migrated to execute authenticated CRUD/upload/2FA/a11y flow",
  );

  test("signup -> dashboard -> items CRUD -> upload -> 2FA UI -> dashboard a11y", async ({
    page,
  }) => {
    const email = `e2e-${Date.now()}@example.com`;
    const password = "StrongPassword!123";

    // 1. Signup
    await page.goto("/signup");
    await page.getByLabel("Name").fill("E2E Tester");
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Password").fill(password);
    await page.getByRole("button", { name: /sign up|create/i }).click();

    // 2. Navigate to dashboard (after email verification or session login in test env)
    await page.goto("/login");
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Password").fill(password);
    await page.getByRole("button", { name: /login|sign in/i }).click();
    await page.waitForURL("**/dashboard");

    // 3. Create item
    await page.getByRole("button", { name: /new item/i }).click();
    await page.getByLabel("Title").fill("E2E Created Item");
    await page.getByRole("button", { name: "Create" }).click();
    await expect(page.getByText("E2E Created Item")).toBeVisible();

    // 4. Delete item
    const row = page.locator("li", { hasText: "E2E Created Item" });
    await row.getByRole("button", { name: /delete/i }).click();
    await expect(page.getByText("E2E Created Item")).not.toBeVisible();

    // 5. Upload flow (mock presign PUT destination)
    await page.route("**/mock-upload/**", (route) => route.fulfill({ status: 200 }));
    await page.getByLabel("Choose file to upload").setInputFiles({
      name: "e2e.png",
      mimeType: "image/png",
      buffer: Buffer.from("png-bytes"),
    });
    await page.getByRole("button", { name: "Upload" }).click();
    await expect(page.getByText("done")).toBeVisible();

    // 6. Two-factor UI section visible
    await expect(page.getByText(/two-factor|2fa/i).first()).toBeVisible();

    // 7. Accessibility audit on authenticated /dashboard
    const results = await new AxeBuilder({ page }).analyze();
    const serious = results.violations.filter((v) =>
      ["serious", "critical"].includes(v.impact ?? ""),
    );
    expect(serious).toEqual([]);
  });
});
