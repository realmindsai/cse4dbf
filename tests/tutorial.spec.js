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

test('planets table has data', async ({ page }) => {
  await page.goto('/');
  await page.waitForFunction(() => window.dbReady === true, null, { timeout: 15000 });
  const count = await page.evaluate(() => {
    return window.db.exec("SELECT COUNT(*) FROM planets")[0].values[0][0];
  });
  expect(count).toBeGreaterThanOrEqual(12);
});

test('characters table has data', async ({ page }) => {
  await page.goto('/');
  await page.waitForFunction(() => window.dbReady === true, null, { timeout: 15000 });
  const count = await page.evaluate(() => {
    return window.db.exec("SELECT COUNT(*) FROM characters")[0].values[0][0];
  });
  expect(count).toBeGreaterThanOrEqual(30);
});

test('Luke Skywalker exists and is force sensitive', async ({ page }) => {
  await page.goto('/');
  await page.waitForFunction(() => window.dbReady === true, null, { timeout: 15000 });
  const result = await page.evaluate(() => {
    const r = window.db.exec(
      "SELECT name, force_sensitive FROM characters WHERE name = 'Luke Skywalker'"
    );
    return r[0].values[0];
  });
  expect(result[0]).toBe('Luke Skywalker');
  expect(result[1]).toBe(1);
});

test('battle_participants links characters to battles', async ({ page }) => {
  await page.goto('/');
  await page.waitForFunction(() => window.dbReady === true, null, { timeout: 15000 });
  const count = await page.evaluate(() => {
    return window.db.exec("SELECT COUNT(*) FROM battle_participants")[0].values[0][0];
  });
  expect(count).toBeGreaterThanOrEqual(20);
});

test('character_starships has many-to-many data', async ({ page }) => {
  await page.goto('/');
  await page.waitForFunction(() => window.dbReady === true, null, { timeout: 15000 });
  const count = await page.evaluate(() => {
    return window.db.exec("SELECT COUNT(*) FROM character_starships")[0].values[0][0];
  });
  expect(count).toBeGreaterThanOrEqual(15);
});

// --- Query Execution Engine Tests ---

test('query editor textarea exists and is editable', async ({ page }) => {
  await page.goto('/');
  await page.waitForFunction(() => window.dbReady === true, null, { timeout: 15000 });
  const editor = page.locator('.sql-editor').first();
  await expect(editor).toBeVisible();
  await editor.fill('SELECT 1 AS test');
  await expect(editor).toHaveValue('SELECT 1 AS test');
});

test('run button executes query and shows results', async ({ page }) => {
  await page.goto('/');
  await page.waitForFunction(() => window.dbReady === true, null, { timeout: 15000 });
  const editor = page.locator('.sql-editor').first();
  await editor.fill('SELECT name FROM planets LIMIT 3');
  await page.locator('.run-btn').first().click();
  const resultsTable = page.locator('.results-table').first();
  await expect(resultsTable).toBeVisible();
  const rows = resultsTable.locator('tr');
  await expect(rows).toHaveCount(4);
});

test('invalid query shows error message', async ({ page }) => {
  await page.goto('/');
  await page.waitForFunction(() => window.dbReady === true, null, { timeout: 15000 });
  const editor = page.locator('.sql-editor').first();
  await editor.fill('SELECT * FROM nonexistent_table');
  await page.locator('.run-btn').first().click();
  const errorMsg = page.locator('.query-error').first();
  await expect(errorMsg).toBeVisible();
  await expect(errorMsg).toContainText('no such table');
});

test('tab key inserts spaces in editor', async ({ page }) => {
  await page.goto('/');
  await page.waitForFunction(() => window.dbReady === true, null, { timeout: 15000 });
  const editor = page.locator('.sql-editor').first();
  await editor.focus();
  await editor.fill('');
  await page.keyboard.type('SELECT');
  await page.keyboard.press('Tab');
  await page.keyboard.type('name');
  const value = await editor.inputValue();
  expect(value).toContain('SELECT  name');
});

// --- Schema Panel Tests ---

test('schema panel lists all 6 tables', async ({ page }) => {
  await page.goto('/');
  const tableNames = page.locator('#schema-panel .schema-table-name');
  await expect(tableNames).toHaveCount(6);
});

test('schema panel shows column names for characters table', async ({ page }) => {
  await page.goto('/');
  const charTable = page.locator('#schema-panel .schema-table').filter({
    has: page.locator('.schema-table-name', { hasText: /^characters$/ })
  });
  const charColumns = charTable.locator('.schema-column');
  await expect(charColumns).toHaveCount(7);
});

test('schema panel shows foreign key indicators', async ({ page }) => {
  await page.goto('/');
  const fkIndicators = page.locator('#schema-panel .fk-indicator');
  const count = await fkIndicators.count();
  expect(count).toBeGreaterThanOrEqual(4);
});

test('schema panel is sticky on scroll', async ({ page }) => {
  await page.goto('/');
  const panel = page.locator('#schema-panel');
  const position = await panel.evaluate(el => getComputedStyle(el).position);
  expect(position).toBe('sticky');
});

// --- Tutorial Section Tests ---

test('section 1 has title and explanation', async ({ page }) => {
  await page.goto('/');
  const section = page.locator('#section-1');
  await expect(section).toBeVisible();
  await expect(section.locator('.section-title')).toContainText('The Galaxy Awaits');
  await expect(section.locator('.section-explanation')).toContainText('SELECT');
});

test('section 1 example query runs and returns results', async ({ page }) => {
  await page.goto('/');
  await page.waitForFunction(() => window.dbReady === true, null, { timeout: 15000 });
  const section = page.locator('#section-1');
  await section.locator('.run-btn').first().click();
  const rows = section.locator('.results-table tr');
  const count = await rows.count();
  expect(count).toBeGreaterThan(1);
});

test('section 2 has WHERE examples', async ({ page }) => {
  await page.goto('/');
  const section = page.locator('#section-2');
  await expect(section).toBeVisible();
  await expect(section.locator('.section-title')).toContainText('Filtering the Force');
});

test('section 2 WHERE query filters correctly', async ({ page }) => {
  await page.goto('/');
  await page.waitForFunction(() => window.dbReady === true, null, { timeout: 15000 });
  const section = page.locator('#section-2');
  await section.locator('.run-btn').first().click();
  const rows = section.locator('.results-table').first().locator('tr');
  const count = await rows.count();
  expect(count).toBeGreaterThan(1);
});

test('section 3 ORDER BY query sorts results', async ({ page }) => {
  await page.goto('/');
  await page.waitForFunction(() => window.dbReady === true, null, { timeout: 15000 });
  const section = page.locator('#section-3');
  await expect(section.locator('.section-title')).toContainText('Ordering the Council');
  await section.locator('.run-btn').first().click();
  const firstCell = section.locator('.results-table').first().locator('tbody tr').first().locator('td').first();
  await expect(firstCell).toBeVisible();
});

test('section 4 JOIN query returns combined data', async ({ page }) => {
  await page.goto('/');
  await page.waitForFunction(() => window.dbReady === true, null, { timeout: 15000 });
  const section = page.locator('#section-4');
  await expect(section.locator('.section-title')).toContainText('Joining the Alliance');
  await section.locator('.run-btn').first().click();
  const headers = section.locator('.results-table').first().locator('th');
  const headerTexts = await headers.allTextContents();
  expect(headerTexts.length).toBeGreaterThanOrEqual(2);
});

test('section 5 GROUP BY query aggregates data', async ({ page }) => {
  await page.goto('/');
  await page.waitForFunction(() => window.dbReady === true, null, { timeout: 15000 });
  const section = page.locator('#section-5');
  await expect(section.locator('.section-title')).toContainText('The Power of Aggregation');
  await section.locator('.run-btn').first().click();
  const headers = section.locator('.results-table').first().locator('th');
  const headerTexts = await headers.allTextContents();
  expect(headerTexts.some(h => h.toLowerCase().includes('count') || h.toLowerCase().includes('avg') || h.toLowerCase().includes('total'))).toBeTruthy();
});

test('section 6 subquery examples work', async ({ page }) => {
  await page.goto('/');
  await page.waitForFunction(() => window.dbReady === true, null, { timeout: 15000 });
  const section = page.locator('#section-6');
  await expect(section.locator('.section-title')).toContainText('Subqueries');
  await section.locator('.run-btn').first().click();
  const rows = section.locator('.results-table').first().locator('tr');
  const count = await rows.count();
  expect(count).toBeGreaterThan(1);
});

test('section 7 CTE examples execute', async ({ page }) => {
  await page.goto('/');
  await page.waitForFunction(() => window.dbReady === true, null, { timeout: 15000 });
  const section = page.locator('#section-7');
  await expect(section.locator('.section-title')).toContainText('CTEs');
  const buttons = section.locator('.run-btn');
  const count = await buttons.count();
  expect(count).toBeGreaterThanOrEqual(2);
  await buttons.first().click();
  const results = section.locator('.results-table').first();
  await expect(results).toBeVisible();
});

test('section 7 recursive CTE produces data', async ({ page }) => {
  await page.goto('/');
  await page.waitForFunction(() => window.dbReady === true, null, { timeout: 15000 });
  const section = page.locator('#section-7');
  const buttons = section.locator('.run-btn');
  await buttons.last().click();
  const results = section.locator('.results-table').last();
  await expect(results).toBeVisible();
});

// --- Mobile Tests ---

test('mobile: schema panel hidden by default on narrow viewport', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto('/');
  const panel = page.locator('#schema-panel');
  await expect(panel).not.toBeVisible();
});

test('mobile: schema toggle button visible on narrow viewport', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto('/');
  const toggle = page.locator('#schema-toggle');
  await expect(toggle).toBeVisible();
});

test('mobile: clicking toggle shows schema panel', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto('/');
  await page.locator('#schema-toggle').click();
  const panel = page.locator('#schema-panel');
  await expect(panel).toBeVisible();
});

test('desktop: schema toggle hidden on wide viewport', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  const toggle = page.locator('#schema-toggle');
  await expect(toggle).not.toBeVisible();
});
