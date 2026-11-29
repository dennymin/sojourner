import { defineConfig } from "@playwright/test";

const origin = "http://127.0.0.1:4311";
const url = `${origin}${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/`;

// Uses the installed Google Chrome. Run `npm run build` first.
export default defineConfig({
  testDir: "e2e",
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 2,
  reporter: "list",
  use: {
    baseURL: url,
    channel: "chrome",
    viewport: { width: 1280, height: 800 },
    colorScheme: "light",
    contextOptions: { reducedMotion: "reduce" },
    launchOptions: { args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] },
  },
  webServer: { command: "node scripts/serve-out.mts", url, reuseExistingServer: false },
});
