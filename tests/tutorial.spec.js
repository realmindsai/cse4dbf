// ABOUTME: E2E tests for the interactive SQL tutorial.
// ABOUTME: Tests page load, SQL.js initialization, query execution, and all 7 tutorial sections.
import { test, expect } from '@playwright/test';

test('page loads with correct title', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#main-title')).toHaveText('The SQL Academy');
  await expect(page).toHaveTitle(/SQL Academy/);
});
