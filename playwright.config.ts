import { defineConfig, devices } from '@playwright/test';
import { PORT } from './e2e/run';

// An English browser proves that Arabic is still the default.
const phone = { ...devices['Pixel 7'], locale: 'en-US' };

export default defineConfig({
  testDir: './e2e',
  // Uses the Google Chrome already on the computer, so no browser is downloaded.
  use: { baseURL: `http://localhost:${PORT}`, channel: 'chrome' },
  projects: [
    { name: 'phone', testIgnore: /staff\.spec/, use: phone },
    // These change the menu, so they run after the others have read it.
    { name: 'staff', testMatch: /staff\.spec/, dependencies: ['phone'], use: phone },
  ],
  webServer: {
    command: `npx tsx e2e/server.ts${process.env.E2E_NO_BUILD ? ' --no-build' : ''}`,
    url: `http://localhost:${PORT}`,
    timeout: 300_000,
  },
});
