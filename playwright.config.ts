import { defineConfig, devices } from '@playwright/test';

const ci = !!process.env.CI;

const siteServer = ci
  ? 'npm run preview -- --host 127.0.0.1 --port 4321'
  : 'npm run build && npm run preview -- --host 127.0.0.1 --port 4321';

const formServer = ci
  ? 'npm run preview:form -- --host 127.0.0.1 --port 4322 --ignore-lock'
  : 'npm run build:form && npm run preview:form -- --host 127.0.0.1 --port 4322 --ignore-lock';

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: ci,
  retries: ci ? 1 : 0,
  reporter: 'list',
  use: {
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'site',
      testIgnore: /contact-form\.spec\.ts/,
      use: { ...devices['Desktop Chrome'], baseURL: 'http://127.0.0.1:4321' },
    },
    {
      name: 'contact-form',
      testMatch: /contact-form\.spec\.ts/,
      use: { ...devices['Desktop Chrome'], baseURL: 'http://127.0.0.1:4322' },
    },
  ],
  webServer: [
    {
      command: siteServer,
      url: 'http://127.0.0.1:4321',
      reuseExistingServer: !ci,
      timeout: 180_000,
    },
    {
      command: formServer,
      url: 'http://127.0.0.1:4322',
      reuseExistingServer: !ci,
      timeout: 180_000,
    },
  ],
});
