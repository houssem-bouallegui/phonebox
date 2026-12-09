// The Hermes sessions card: the newest sessions (model, source, start time) and the active model, with metadata only.
// The demo answers /api/hermes-sessions from localStorage 'pb-demo-sessions'.
const { test, expect } = require('@playwright/test');

const config = {
  night: { enabled: false }, rules: [], shortcuts: [], display: { language: 'en' },
  pages: [{ id: 'one', title: 'One', widgets: [{ id: 'hx', type: 'hermes-sessions', x: 0, y: 0, w: 6, h: 4, options: {} }] }],
};

async function open(page, hermes = null) {
  await page.goto('/panel/');
  await page.evaluate(([c, h]) => {
    localStorage.clear();
    localStorage.setItem('pb-demo-config', JSON.stringify(c));
    if (h) localStorage.setItem('pb-demo-sessions', JSON.stringify(h));
  }, [config, hermes]);
  await page.reload();
}

test('the card lists the newest sessions and the active model', async ({ page }) => {
  await open(page);
  await expect(page.locator('.w-hermes-sessions .hsn-row')).toHaveCount(2);
  await expect(page.locator('.w-hermes-sessions .hsn-model').first()).toHaveText('model-x');
  await expect(page.locator('.w-hermes-sessions .hsn-active')).toHaveText(/model-x/);
});

test('an unreachable gateway shows a plain state, not a list', async ({ page }) => {
  await open(page, { available: false, reason: 'unreachable', recent: [] });
  await expect(page.locator('.w-hermes-sessions .empty')).toHaveText(/./);
  await expect(page.locator('.w-hermes-sessions .hsn-row')).toHaveCount(0);
});

test('the card shows approximate tokens today and yesterday, and a dash when unknown', async ({ page }) => {
  await open(page);
  await expect(page.locator('.w-hermes-sessions .hsn-tok')).toHaveCount(2);
  await expect(page.locator('.w-hermes-sessions .hsn-tok').first()).toHaveText(/1\D?234/);
  await expect(page.locator('.w-hermes-sessions .hsn-tok').nth(1)).toHaveText(/^\D*560$/);
  await open(page, { available: true, reason: null, activeModel: 'model-x', tokensToday: null, tokensYesterday: null, recent: [] });
  await expect(page.locator('.w-hermes-sessions .hsn-tok').first()).toHaveText(/—/);
});
