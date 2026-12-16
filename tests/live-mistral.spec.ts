import { expect, test } from "@playwright/test";
import { launchExtension, setExtensionSettings, trapSubmit, waitForApi } from "./extension.ts";

// Opt-in live check against Mistral. Skipped unless MISTRAL_API_KEY is set.
// The key goes straight into chrome.storage.local and is never logged.
const key = process.env.MISTRAL_API_KEY ?? "";

test("live DeepSeek V4.1 Flash on Mistral streams Easy Mode for the PAN form", async () => {
  test.skip(!key, "MISTRAL_API_KEY not set");
  test.setTimeout(150_000);
  const context = await launchExtension();
  const page = await context.newPage();
  const sources: string[] = [];
  page.on("console", (msg) => {
    const text = msg.text();
    if (text.includes("Lang source:")) sources.push(text);
  });
  const url = "https://www.onlineservices.proteantech.in/paam/endUserRegisterContact.html";
  const nav = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 45_000 }).catch((err: unknown) => err);
  test.skip(nav instanceof Error, `PAN page unreachable: ${String(nav)}`);
  await waitForApi(page);
  await page.waitForSelector("#f_name_end", { timeout: 20_000 });
  await trapSubmit(page);
  await setExtensionSettings(context, {
    apiKey: key,
    baseUrl: "https://api.mistral.ai/v1",
    model: process.env.BURN_LIVE_MODEL ?? "deepseek-v4-1-flash-1017",
    reasoningEffort: process.env.BURN_LIVE_REASONING ?? "high",
  });
  await page.keyboard.press("Alt+Shift+B");
  const host = page.locator("#burn-the-page-host");
  await expect(host).toBeVisible({ timeout: 30_000 });
  await expect(host).toHaveAttribute("data-streaming", "false", { timeout: 60_000 });
  await expect(host).toHaveAttribute("data-lang-source", "model");
  await expect(host.locator(".easy-progress")).toContainText(/Question 1 of \d+/);

  for (let i = 0; i < 20; i++) {
    const body = host.locator(".easy-body");
    const label = ((await body.locator(".easy-label").first().textContent().catch(() => "")) ?? "").toLowerCase();
    const onLast = (await host.locator(".easy-apply").count()) > 0;
    if (await body.locator("input.easy-input, textarea.easy-input").count()) {
      const value = /first/.test(label) ? "Anita" : /middle/.test(label) ? "Devi" : /last|surname/.test(label) ? "Sharma"
        : /birth/.test(label) ? "01/01/1990" : /mail/.test(label) ? "anita.sharma.burntest@example.com"
        : /mobile/.test(label) ? "9876543210" : "Test";
      await body.locator("input.easy-input, textarea.easy-input").first().fill(value);
    } else if (await body.locator("select").count()) {
      const sel = body.locator("select").first();
      const options = await sel.locator("option").evaluateAll((os) =>
        os.map((o) => ({ value: (o as HTMLOptionElement).value, text: o.textContent ?? "" })),
      );
      const want =
        options.find((o) => o.value && /individual|form no\. 93|english/i.test(o.text)) ?? options.find((o) => o.value);
      if (want) await sel.selectOption(want.value);
    } else if (await body.locator(".easy-pick").count()) {
      const picks = body.locator(".easy-pick");
      const texts = await picks.allTextContents();
      const idx = Math.max(0, texts.findIndex((t) => /individual|form no\. 93|english|yes/i.test(t)));
      await picks.nth(idx).click();
    } else if (await body.locator(".easy-toggle").count()) {
      await body.locator(".easy-toggle").first().click();
    }
    if (onLast) break;
    await host.locator(".easy-next").click();
  }
  await host.locator(".easy-apply").click();
  await expect(host.locator(".easy-handoff")).toContainText(/Filled \d+ fields/);
  await expect(page.locator("#f_name_end")).toHaveValue("Anita");
  await expect(page.locator("#l_name_end")).toHaveValue("Sharma");
  await expect(page.locator("#cat_applicant1")).toHaveValue("P");
  expect(await page.evaluate(() => window.__BURN_SUBMIT_COUNT__ ?? 0)).toBe(0);
  expect(sources.some((s) => s.includes("Lang source: model"))).toBe(true);
  await context.close();
});
