import { defineConfig } from '@playwright/test';

/* En local se usa el Chrome instalado (CHROME_CHANNEL=chrome); en CI, el Chromium de Playwright. */
const channel = process.env.CHROME_CHANNEL || undefined;

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 60_000,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: 'http://127.0.0.1:5391/MugenIA/',
    channel,
    headless: true,
    viewport: { width: 1280, height: 800 },
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: 'npm run build && npm run preview -- --host 127.0.0.1',
    url: 'http://127.0.0.1:5391/MugenIA/',
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
