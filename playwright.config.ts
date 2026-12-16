import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "tests",
  timeout: 90_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  workers: 1,
  reporter: [["list"]],
  use: {
    headless: false,
    ignoreHTTPSErrors: true,
    trace: "off",
  },
  webServer: [
    {
      command: "python3 -m http.server 4373 --directory tests/fixtures",
      port: 4373,
      reuseExistingServer: true,
    },
    {
      command: "MOCK_OPENAI_PORT=4380 node scripts/mock-openai.mjs",
      port: 4380,
      reuseExistingServer: true,
    },
  ],
});
