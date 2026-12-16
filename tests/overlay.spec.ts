import { expect, test } from "@playwright/test";
import { completeGovWizard, waitForEasyMode } from "./easy-mode.ts";
import { launchExtension, trapSubmit, triggerBurn, waitForApi } from "./extension.ts";

test("wizard: one question, ApplyFill, handoff, unburn, never submit", async () => {
  const context = await launchExtension();
  const page = await context.newPage();
  await page.goto("http://127.0.0.1:4173/gov-utility.html", { waitUntil: "domcontentloaded" });
  await waitForApi(page);
  await trapSubmit(page);
  await triggerBurn(page);

  const host = await waitForEasyMode(page);
  await expect(host.locator(".easy-progress")).toContainText(/Question 1 of /);
  await expect(host.locator(".easy-apply")).toHaveCount(0);

  await completeGovWizard(host);

  await expect(host.locator(".easy-handoff")).toContainText(/Filled \d+ fields/);
  await expect(host.locator(".easy-handoff")).toContainText("OTP");
  await expect.poll(async () => page.locator("#applicantName").inputValue()).toBe("Anita Sharma");
  await expect(page.locator('input[name="connType"]:checked')).toHaveValue("DOM");
  expect(await page.locator("#otp").inputValue()).toBe("");
  expect(await page.evaluate(() => window.__BURN_SUBMIT_COUNT__ ?? 0)).toBe(0);

  await host.locator(".easy-chrome .easy-unburn").click();
  await expect(host).toHaveClass(/peek/);
  await expect(page.locator("#applicantName")).toHaveValue("Anita Sharma");
  await host.locator(".easy-peek-chip").click();
  await expect(host).not.toHaveClass(/peek/);

  await context.close();
});

test("Hindi toggle switches the current question label", async () => {
  const context = await launchExtension();
  const page = await context.newPage();
  await page.goto("http://127.0.0.1:4173/gov-utility.html", { waitUntil: "domcontentloaded" });
  await waitForApi(page);
  await triggerBurn(page);
  const host = await waitForEasyMode(page);
  await host.locator(".easy-pick", { hasText: "Domestic" }).click();
  await host.locator(".easy-next").click();
  await host.locator(".easy-lang").click();
  await expect(host).toHaveClass(/hindi/);
  await expect(host.locator(".easy-label")).toHaveText("नाम");
  await host.locator(".easy-speak").click();
  await expect(host).toHaveAttribute("data-speak-lang", /hi-IN|en-IN/);
  await context.close();
});
