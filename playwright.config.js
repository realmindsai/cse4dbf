// ABOUTME: Playwright configuration for testing the SQL tutorial HTML file.
// ABOUTME: Serves index.html on localhost:8080 and runs browser tests against it.
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 30000,
  use: {
    baseURL: 'http://localhost:8080',
  },
  webServer: {
    command: 'python3 -m http.server 8080',
    port: 8080,
    reuseExistingServer: true,
  },
});
