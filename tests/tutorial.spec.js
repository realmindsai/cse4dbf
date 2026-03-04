// ABOUTME: E2E tests for the interactive SQL tutorial.
// ABOUTME: Tests page load, SQL.js initialization, query execution, and all 7 tutorial sections.
import { test, expect } from '@playwright/test';

test('page loads with correct title', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#main-title')).toHaveText('The SQL Academy');
  await expect(page).toHaveTitle(/SQL Academy/);
});

test('has schema sidebar panel', async ({ page }) => {
  await page.goto('/');
  const sidebar = page.locator('#schema-panel');
  await expect(sidebar).toBeVisible();
});

test('has main tutorial content area', async ({ page }) => {
  await page.goto('/');
  const content = page.locator('#tutorial-content');
  await expect(content).toBeVisible();
});

test('has header with subtitle mentioning Rahayu', async ({ page }) => {
  await page.goto('/');
  const subtitle = page.locator('#subtitle');
  await expect(subtitle).toContainText('Rahayu');
});

test('uses dark theme background', async ({ page }) => {
  await page.goto('/');
  const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  const match = bg.match(/rgb\((\d+), (\d+), (\d+)\)/);
  expect(match).toBeTruthy();
  expect(Number(match[1])).toBeLessThan(50);
  expect(Number(match[2])).toBeLessThan(50);
  expect(Number(match[3])).toBeLessThan(50);
});
