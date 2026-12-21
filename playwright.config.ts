import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:3141";
export default defineConfig({
  testDir: "./tests",
  outputDir: ".next/test-results",
  use: { baseURL, channel: process.env.PLAYWRIGHT_CHANNEL },
  webServer: [
    {
      command: "npm run server -- --test-bots",
      url: `http://127.0.0.1:${process.env.ROOM_PORT || 3001}/health`,
    },
    {
      command: "npx --no-install next start -H 127.0.0.1 -p 3141",
      url: baseURL,
    },
  ],
});
