import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig, devices } from '@playwright/test';

/**
 * Browser tests run against a real API and a real database, because the failures worth catching —
 * a redirect loop, a card that will not render, a composer that stays disabled — only exist when
 * the whole thing is assembled.
 *
 * The database is derived from the backend's own `.env` with the name swapped for `devhive_e2e`,
 * so no credentials live in this file. Set `E2E_DATABASE_URL` to override (CI does).
 */
const backendDir = resolve(process.cwd(), '../devhive-backend');

const readBackendDatabaseUrl = (): string => {
  if (process.env.E2E_DATABASE_URL) return process.env.E2E_DATABASE_URL;
  try {
    const contents = readFileSync(resolve(backendDir, '.env'), 'utf8');
    const match = /^DATABASE_URL=(.+)$/m.exec(contents);
    if (!match?.[1]) throw new Error('DATABASE_URL is missing from devhive-backend/.env');
    const url = new URL(match[1].trim());
    url.pathname = '/devhive_e2e';
    return url.toString();
  } catch (error) {
    throw new Error(
      `Could not work out the test database. Set E2E_DATABASE_URL, or create devhive-backend/.env. (${String(
        error,
      )})`,
    );
  }
};

export default defineConfig({
  testDir: './e2e',
  timeout: 45_000,
  expect: { timeout: 10_000 },
  // The journeys share one database, so they run in order rather than in parallel.
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chrome',
      use: { ...devices['Desktop Chrome'], channel: 'chrome' },
    },
  ],
  webServer: [
    {
      command: 'npm run e2e:serve',
      cwd: backendDir,
      url: 'http://localhost:4000/api/v1/health',
      timeout: 180_000,
      // Never reuse a running server: it would be pointed at the development database.
      reuseExistingServer: false,
      env: { DATABASE_URL: readBackendDatabaseUrl() },
    },
    {
      command: 'npm run dev',
      url: 'http://localhost:3000',
      timeout: 120_000,
      reuseExistingServer: false,
    },
  ],
});
