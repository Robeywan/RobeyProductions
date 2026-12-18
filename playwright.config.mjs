import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:4173";

export default defineConfig({
  testDir: "./tests",
  workers: 2,
  use: {
    baseURL,
    channel: process.env.PLAYWRIGHT_CHANNEL
  },
  webServer: {
    command: "bundle exec ruby -run -e httpd _site -p 4173 -b 127.0.0.1",
    url: baseURL,
    stderr: "ignore"
  }
});
