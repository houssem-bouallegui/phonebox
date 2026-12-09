// The Hermes status card: the time it was checked, a busy gateway, a tap to check again, and one phone notice
// when the gateway goes down or comes back. The demo answers /api/hermes-status from localStorage 'pb-demo-hermes'.
const { test, expect } = require('@playwright/test');

const config = (widgets) => ({
  night: { enabled: false }, rules: [], shortcuts: [], display: { language: 'en' },
  pages: [{ id: 'one', title: 'One', widgets }],
});
const widget = [{ id: 'hs', type: 'hermes-status', x: 0, y: 0, w: 6, h: 4, options: {} }];

async function open(page, cfg, hermes = null) {
  await page.goto('/panel/');
  await page.evaluate(([c, h]) => {
    localStorage.clear();
    localStorage.setItem('pb-demo-config', JSON.stringify(c));
    if (h) localStorage.setItem('pb-demo-hermes', JSON.stringify(h));
  }, [cfg, hermes]);
  await page.reload();
}

test('the card shows when it was checked, and a tap checks again', async ({ page }) => {
  await open(page, config(widget));
  await expect(page.locator('.w-hermes-status .hs-checked')).toHaveText(/\d/);
  await expect(page.locator('.w-hermes-status .hs-row b').first()).toHaveText('1');
  await page.evaluate(() => localStorage.setItem('pb-demo-hermes', JSON.stringify({ activeAgents: 3 })));
  await page.locator('.w-hermes-status').click();
  await expect(page.locator('.w-hermes-status .hs-row b').first()).toHaveText('3');
});

test('a busy gateway shows that it is working', async ({ page }) => {
  await open(page, config(widget), { gatewayBusy: true });
  await expect(page.locator('.w-hermes-status .hs-busy')).toBeVisible();
  await expect(page.locator('.w-hermes-status .hs-state')).toHaveClass(/busy/);
});

test('an idle gateway does not show the working line', async ({ page }) => {
  await open(page, config(widget));
  await expect(page.locator('.w-hermes-status .hs-state')).toBeVisible();
  await expect(page.locator('.w-hermes-status .hs-busy')).toHaveCount(0);
});

test('a real gateway state change raises one phone notice; repeats and unreachable answers raise none', async ({ page }) => {
  await page.addInitScript(() => {
    window.__notices = [];
    window.Android = { hermesNotice: (key, title) => { window.__notices.push(title); return true; } };
  });
  await open(page, config(widget));
  await expect(page.locator('.w-hermes-status .hs-state')).toBeVisible();
  const set = (v) => page.evaluate((x) => localStorage.setItem('pb-demo-hermes', JSON.stringify(x)), v);
  const tap = () => page.locator('.w-hermes-status').click();
  // the agent cannot reach the gateway (it was running): not a gateway change, no notice
  await set({ available: false, reason: 'unreachable' });
  await tap();
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => window.__notices.length)).toBe(0);
  // the gateway itself stops: one notice
  await set({ available: true, gatewayState: 'stopped' });
  await tap();
  await expect.poll(() => page.evaluate(() => window.__notices.length)).toBe(1);
  // same state again: no notice
  await tap();
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => window.__notices.length)).toBe(1);
  // back to running: one notice
  await set({ gatewayState: 'running' });
  await tap();
  await expect.poll(() => page.evaluate(() => window.__notices.length)).toBe(2);
});
