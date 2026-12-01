import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './e2e',
  timeout: 45000,
  workers: 1,
  use: {
    baseURL: process.env.DAISU_DEMO_TEST_URL || 'http://127.0.0.1:3092',
    viewport: { width: 430, height: 900 },
    launchOptions: { executablePath: process.env.DAISU_DOCS_CHROME_EXECUTABLE || '/usr/bin/google-chrome' },
    screenshot: 'only-on-failure',
  },
  outputDir: '../../artifacts/demo-browser-results',
  webServer: process.env.DAISU_DEMO_TEST_URL ? undefined : {
    command: 'npm run dev -- --host 127.0.0.1 --port 3092',
    url: 'http://127.0.0.1:3092',
    reuseExistingServer: !process.env.CI,
  },
});
