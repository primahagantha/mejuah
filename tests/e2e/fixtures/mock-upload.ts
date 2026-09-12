export async function routePresignToMemory(page: import("@playwright/test").Page): Promise<void> {
  await page.route("**/api/storage/presign", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        uploadUrl: "https://mock.r2.local/put",
        fileId: "00000000-0000-0000-0000-000000000000",
        key: "k",
      }),
    });
  });
  await page.route("https://mock.r2.local/**", async (route) => {
    await route.fulfill({ status: 200 });
  });
}
