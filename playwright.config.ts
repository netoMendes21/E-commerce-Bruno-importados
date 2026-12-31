import { defineConfig } from "@playwright/test";
import { baseURL } from "./tests/preview";

export default defineConfig({
  testDir: "./tests",
  globalSetup: "./tests/preview.ts",
  workers: 2,
  use: {
    baseURL,
    channel: process.env.PLAYWRIGHT_CHANNEL ?? "chrome",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "desktop", use: { viewport: { width: 1366, height: 900 } } },
    { name: "celular", use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
  ],
});
