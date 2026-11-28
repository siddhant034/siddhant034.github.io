import { defineConfig } from '@playwright/test';

const publishedUrl = process.env.STORAGE_INSPECTOR_URL;
const baseURL = publishedUrl ? new URL(publishedUrl).origin : 'http://127.0.0.1:4173';

export default defineConfig({
  testDir: '.',
  testMatch: 'playwright.spec.js',
  reporter: [['list'], ['html', { outputFolder: 'playwright-report', open: 'never' }]],
  use: {
    baseURL,
    browserName: 'chromium',
    headless: true,
    trace: 'retain-on-failure',
  },
  webServer: publishedUrl ? undefined : {
    command: 'python3 -m http.server 4173 --directory ..',
    url: 'http://127.0.0.1:4173/storage-inspector/index.html',
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
});
