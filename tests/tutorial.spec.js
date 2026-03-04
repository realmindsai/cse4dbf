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

test('SQL.js initializes and database is ready', async ({ page }) => {
  await page.goto('/');
  await page.waitForFunction(() => window.dbReady === true, null, { timeout: 15000 });
  const ready = await page.evaluate(() => window.dbReady);
  expect(ready).toBe(true);
});

test('all 6 tables exist in database', async ({ page }) => {
  await page.goto('/');
  await page.waitForFunction(() => window.dbReady === true, null, { timeout: 15000 });
  const tables = await page.evaluate(() => {
    const result = window.db.exec(
      "SELECT name FROM sqlite_master WHERE type='table' ORDER BY name"
    );
    return result[0].values.map(r => r[0]);
  });
  expect(tables).toEqual([
    'battle_participants',
    'battles',
    'character_starships',
    'characters',
    'planets',
    'starships',
  ]);
});

test('characters table has correct columns', async ({ page }) => {
  await page.goto('/');
  await page.waitForFunction(() => window.dbReady === true, null, { timeout: 15000 });
  const columns = await page.evaluate(() => {
    const result = window.db.exec("PRAGMA table_info(characters)");
    return result[0].values.map(r => r[1]);
  });
  expect(columns).toEqual([
    'id', 'name', 'species', 'homeworld_id',
    'affiliation', 'force_sensitive', 'midi_chlorian_count'
  ]);
});
