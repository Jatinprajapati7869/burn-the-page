import { expect, type Locator, type Page } from "@playwright/test";

export async function waitForEasyMode(page: Page): Promise<Locator> {
  const host = page.locator("#burn-the-page-host");
  await expect(host).toBeVisible({ timeout: 25_000 });
  await expect(host).toHaveAttribute("data-streaming", "false", { timeout: 20_000 });
  return host;
}

export async function completeGovWizard(host: Locator): Promise<void> {
  await host.locator(".easy-pick", { hasText: "Domestic" }).click();
  await host.locator(".easy-next").click();
  await host.locator(".easy-input").fill("Anita Sharma");
  await host.locator(".easy-next").click();
  await host.locator(".easy-input").fill("9876543210");
  await host.locator(".easy-next").click();
  await host.locator(".easy-input").fill("anita.sharma@example.com");
  await host.locator(".easy-next").click();
  await host.locator(".easy-pick", { hasText: "Pune" }).click();
  await host.locator(".easy-next").click();
  await host.locator(".easy-toggle").click();
  await host.locator(".easy-apply").click();
}
