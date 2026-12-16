import { expect, test } from "@playwright/test";
import { launchExtension, trapSubmit, waitForApi } from "./extension.ts";

test("hotkey path: burn, OpenUI panel, apply fill, never submit", async () => {
  const context = await launchExtension();
  const page = await context.newPage();
  await page.goto("http://127.0.0.1:4173/gov-utility.html", { waitUntil: "domcontentloaded" });
  await waitForApi(page);
  await trapSubmit(page);

  await page.evaluate(() => {
    window.postMessage({ source: "burn-the-page", id: "demo", type: "BURN" }, "*");
  });

  const host = page.locator("#burn-the-page-host");
  await expect(host).toBeVisible({ timeout: 15_000 });
  const apply = host.locator(".easy-apply");
  await expect(apply).toBeVisible({ timeout: 15_000 });

  await host.locator(".easy-input").first().fill("Anita Sharma");
  await host.locator(".easy-pick", { hasText: "Domestic" }).click();
  await apply.click();

  await expect.poll(async () => page.locator("#applicantName").inputValue()).toBe("Anita Sharma");
  await expect(page.locator('input[name="connType"]:checked')).toHaveValue("DOM");
  expect(await page.locator("#otp").inputValue()).toBe("");
  expect(await page.evaluate(() => window.__BURN_SUBMIT_COUNT__ ?? 0)).toBe(0);

  await context.close();
});
