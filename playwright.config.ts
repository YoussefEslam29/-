import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  // Uses the Google Chrome already on the computer, so no browser is downloaded.
  use: { baseURL: 'http://localhost:3100', channel: 'chrome' },
  // An English browser proves that Arabic is still the default.
  projects: [{ name: 'phone', use: { ...devices['Pixel 7'], locale: 'en-US' } }],
  webServer: {
    command: 'npm run build && npm run start -- -p 3100',
    url: 'http://localhost:3100',
    env: { CATALOG_SOURCE: 'sample', DEALS_SOURCE: 'test' },
    timeout: 180_000,
  },
});
