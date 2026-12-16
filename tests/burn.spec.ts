import { expect, test } from "@playwright/test";
import { launchExtension, triggerBurn, waitForApi } from "./extension.ts";

test("page burn canvas runs about 1.5s then the chapter strip mounts", async () => {
  const context = await launchExtension();
  const page = await context.newPage();
  await page.goto("http://127.0.0.1:4373/ted-talk.html", { waitUntil: "domcontentloaded" });
  await waitForApi(page);
  const started = Date.now();
  await triggerBurn(page);
  const canvas = page.locator("#burn-the-page-canvas");
  await expect(canvas).toBeVisible({ timeout: 15_000 });
  expect(await canvas.getAttribute("data-burn-ms")).toBe("1600");
  await expect(page.locator("#burn-the-talk-host")).toBeVisible({ timeout: 25_000 });
  expect(Date.now() - started).toBeGreaterThanOrEqual(1400);
  await expect(canvas).toHaveCount(0);
  await expect(page.locator("#site-header")).toBeHidden();
  await expect(page.locator("#transcript")).toBeHidden();
  await expect(page.locator("#recommendations")).toBeHidden();
  await expect(page.locator("#talk-player")).toBeVisible();
  await expect(page.locator("#burn-the-talk-rail")).toBeVisible();
  await context.close();
});
