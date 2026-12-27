import { defineConfig, devices } from '@playwright/test';

// Dev server must already be running (npm run dev); no webServer on purpose.
export default defineConfig({
  testDir: './e2e',
  use: { baseURL: process.env.BASE || 'http://localhost:5173' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
