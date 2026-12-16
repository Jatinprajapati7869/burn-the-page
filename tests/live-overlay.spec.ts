import { expect, test } from "@playwright/test";
import { launchExtension, triggerBurn, waitForApi } from "./extension.ts";

test.describe.skip("live overlay smoke after polish", () => {
  test("Protean PAN shows Easy Mode after the burn", async () => {
    const context = await launchExtension();
    const page = await context.newPage();
    const url = "https://www.onlineservices.proteantech.in/paam/endUserRegisterContact.html";
    const nav = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 45_000 }).catch((err: unknown) => err);
    test.skip(nav instanceof Error, `PAN page unreachable: ${String(nav)}`);
    await waitForApi(page);
    await page.waitForSelector("#f_name_end", { timeout: 20_000 });
    await triggerBurn(page);
    const host = page.locator("#burn-the-page-host");
    await expect(host).toBeVisible({ timeout: 30_000 });
    await expect(host.locator(".easy-progress")).toBeVisible({ timeout: 20_000 });
    await expect(page.locator("#burn-the-page-canvas")).toHaveCount(0);
    await context.close();
  });

  test("SRM IST shows Easy Mode after the burn", async () => {
    const context = await launchExtension();
    const page = await context.newPage();
    const url = "https://applications.srmist.edu.in/";
    const nav = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 45_000 }).catch((err: unknown) => err);
    test.skip(nav instanceof Error, `SRM page unreachable: ${String(nav)}`);
    await waitForApi(page);
    await page.waitForSelector("#Name", { timeout: 20_000 });
    await triggerBurn(page);
    const host = page.locator("#burn-the-page-host");
    await expect(host).toBeVisible({ timeout: 30_000 });
    await expect(host.locator(".easy-progress")).toBeVisible({ timeout: 20_000 });
    await context.close();
  });
});
