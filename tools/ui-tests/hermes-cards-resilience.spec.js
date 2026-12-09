// The three Hermes cards, the second round: a failed refresh keeps the last good reading and says so, jobs are
// numbered and show their health, the sessions and jobs cards show when they were checked, and an unexpected
// gateway error shows its HTTP code. The demo answers /api/hermes-* from localStorage; 'pb-demo-fail-hermes' makes
// every Hermes answer a 500.
const { test, expect } = require('@playwright/test');

const config = (widgets) => ({
  night: { enabled: false }, rules: [], shortcuts: [], display: { language: 'en' },
  pages: [{ id: 'one', title: 'One', widgets }],
});
const status = [{ id: 'hs', type: 'hermes-status', x: 0, y: 0, w: 6, h: 4, options: {} }];
const jobs = [{ id: 'hj', type: 'hermes-jobs', x: 0, y: 0, w: 6, h: 4, options: {} }];
const sessions = [{ id: 'hn', type: 'hermes-sessions', x: 0, y: 0, w: 6, h: 4, options: {} }];

async function open(page, widgets, extra = {}) {
  await page.goto('/panel/');
  await page.evaluate(([c, x]) => {
    localStorage.clear();
    localStorage.setItem('pb-demo-config', JSON.stringify(c));
    for (const [k, v] of Object.entries(x)) localStorage.setItem(k, JSON.stringify(v));
  }, [config(widgets), extra]);
  await page.reload();
}

test('a failed refresh keeps the last good status and says it is stale', async ({ page }) => {
  await open(page, status);
  await expect(page.locator('.w-hermes-status .hs-state')).toHaveText('Gateway running');
  await page.evaluate(() => localStorage.setItem('pb-demo-fail-hermes', 'true'));
  await page.locator('.w-hermes-status').click();
  await expect(page.locator('.w-hermes-status .hs-stale')).toBeVisible();
  await expect(page.locator('.w-hermes-status .hs-state')).toHaveText('Gateway running');
});

test('a failed refresh keeps the last jobs and says they are stale', async ({ page }) => {
  await open(page, jobs);
  await expect(page.locator('.w-hermes-jobs .hjb-row')).toHaveCount(2);
  await page.evaluate(() => localStorage.setItem('pb-demo-fail-hermes', 'true'));
  await page.locator('.w-hermes-jobs').click();
  await expect(page.locator('.w-hermes-jobs .hjb-stale')).toBeVisible();
  await expect(page.locator('.w-hermes-jobs .hjb-row')).toHaveCount(2);
});

test('each job is numbered and shows when it last ran', async ({ page }) => {
  await open(page, jobs);
  await expect(page.locator('.w-hermes-jobs .hjb-row').first().locator('.hjb-num')).toHaveText('Job 1');
  await expect(page.locator('.w-hermes-jobs .hjb-row').nth(1).locator('.hjb-num')).toHaveText('Job 2');
  await expect(page.locator('.w-hermes-jobs .hjb-row').first()).toContainText('Last run');
});

test('a job with a failing last run is marked as a warning, a disabled job is dimmed', async ({ page }) => {
  await open(page, jobs);
  await expect(page.locator('.w-hermes-jobs .hjb-row.warn')).toHaveCount(1);
  await expect(page.locator('.w-hermes-jobs .hjb-row').nth(1)).toHaveClass(/warn/);
  await expect(page.locator('.w-hermes-jobs .hjb-row').nth(1)).toHaveClass(/off/);
  await expect(page.locator('.w-hermes-jobs .hjb-row').first()).not.toHaveClass(/warn|off/);
});

test('the jobs and sessions cards show when they were checked', async ({ page }) => {
  await open(page, jobs);
  await expect(page.locator('.w-hermes-jobs .hjb-checked')).toHaveText(/\d/);
  await page.evaluate(([c]) => localStorage.setItem('pb-demo-config', JSON.stringify(c)), [config(sessions)]);
  await page.reload();
  await expect(page.locator('.w-hermes-sessions .hsn-checked')).toHaveText(/\d/);
});

test('the sessions card says its token totals are approximate and cover the newest 100 sessions', async ({ page }) => {
  await open(page, sessions);
  await expect(page.locator('.w-hermes-sessions .hsn-note')).toHaveText(/newest 100/);
});

test('a gateway that does not answer in time says so, not that it is unavailable', async ({ page }) => {
  await open(page, status, { 'pb-demo-hang-hermes': true });
  await expect(page.locator('.w-hermes-status .empty')).toHaveText('The gateway did not answer in time', { timeout: 15000 });
});

test('an unexpected gateway error shows its HTTP code', async ({ page }) => {
  await open(page, status, { 'pb-demo-hermes': { available: false, reason: 'http_503' } });
  await expect(page.locator('.w-hermes-status .empty')).toHaveText(/503/);
});
