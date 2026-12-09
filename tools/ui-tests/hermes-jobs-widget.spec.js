// The Hermes scheduled-jobs card: each job's name, state, schedule and run times. Status only, no prompt or script.
// The demo answers /api/hermes-jobs from localStorage 'pb-demo-jobs'.
const { test, expect } = require('@playwright/test');

const config = {
  night: { enabled: false }, rules: [], shortcuts: [], display: { language: 'en' },
  pages: [{ id: 'one', title: 'One', widgets: [{ id: 'hj', type: 'hermes-jobs', x: 0, y: 0, w: 6, h: 4, options: {} }] }],
};

async function open(page, jobs = null) {
  await page.goto('/panel/');
  await page.evaluate(([c, j]) => {
    localStorage.clear();
    localStorage.setItem('pb-demo-config', JSON.stringify(c));
    if (j) localStorage.setItem('pb-demo-jobs', JSON.stringify(j));
  }, [config, jobs]);
  await page.reload();
}

test('the card title is not clipped at the left edge', async ({ page }) => {
  await open(page);
  const pad = await page.locator('.w-hermes-jobs').evaluate((el) => parseFloat(getComputedStyle(el).paddingLeft));
  expect(pad).toBeGreaterThanOrEqual(8);
});

test('the card lists each job with its state and schedule', async ({ page }) => {
  await open(page);
  await expect(page.locator('.w-hermes-jobs .hjb-row')).toHaveCount(2);
  await expect(page.locator('.w-hermes-jobs .hjb-row').first()).toContainText('scheduled');
  await expect(page.locator('.w-hermes-jobs .hjb-row').first()).toContainText('daily 09:00');
});

test('a paused job with failures shows its failure count', async ({ page }) => {
  await open(page);
  await expect(page.locator('.w-hermes-jobs .hjb-row').nth(1)).toContainText('paused');
  await expect(page.locator('.w-hermes-jobs .hjb-row').nth(1)).toContainText('3');
});

test('no jobs shows a plain empty line', async ({ page }) => {
  await open(page, { available: true, reason: null, jobs: [] });
  await expect(page.locator('.w-hermes-jobs .hjb-row')).toHaveCount(0);
  await expect(page.locator('.w-hermes-jobs .empty')).toHaveText(/./);
});

test('an unreachable gateway shows a plain state, not a list', async ({ page }) => {
  await open(page, { available: false, reason: 'unreachable', jobs: [] });
  await expect(page.locator('.w-hermes-jobs .empty')).toHaveText(/./);
  await expect(page.locator('.w-hermes-jobs .hjb-row')).toHaveCount(0);
});
