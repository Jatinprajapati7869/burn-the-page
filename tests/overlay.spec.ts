import { expect, test } from "@playwright/test";
import { launchExtension, triggerBurn, waitForApi, waitForTalk } from "./extension.ts";

test("Hindi toggle is on the chapter strip", async () => {
  const context = await launchExtension();
  const page = await context.newPage();
  await page.goto("http://127.0.0.1:4173/ted-talk.html", { waitUntil: "domcontentloaded" });
  await waitForApi(page);
  await triggerBurn(page);
  const host = await waitForTalk(page);
  await host.locator(".talk-lang").click();
  await expect(host).toHaveClass(/hindi/);
  await expect(host.locator(".talk-kicker")).toHaveText("टॉक जलाओ");
  await host.locator(".talk-speak").click();
  await context.close();
});
