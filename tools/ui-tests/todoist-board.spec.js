// Todoist as a source of the Task board widget (docs/TODOIST.md): demo tasks, opt-in completion, opt-in open on PC, and Settings card.
const { test, expect } = require('@playwright/test');

const config = (options = {}, language = 'en') => ({
  night: { enabled: false }, rules: [], shortcuts: [], display: { language },
  pages: [{ id: 'one', title: 'One', widgets: [{ id: 'tb', type: 'trello', x: 0, y: 0, w: 6, h: 5, options: { source: 'todoist', ...options } }] }],
});

async function show(page, cfg, answer) {
  await page.goto('/panel/');
  await page.evaluate((c) => { localStorage.clear(); localStorage.setItem('pb-demo-config', JSON.stringify(c)); }, cfg);
  await page.addInitScript((a) => {
    window.todoistCalls = [];
    let real = window.fetch;
    Object.defineProperty(window, 'fetch', {
      configurable: true,
      get: () => (url, opts) => {
        const u = String(url && url.url || url);
        if (/\/todoist(\/(complete|open))?\?/.test(u)) {
          window.todoistCalls.push((opts && opts.method || 'GET') + ' ' + u.slice(u.search(/\/todoist/)));
          if (a) return Promise.resolve(new Response(JSON.stringify(window.nextAnswer || a), { headers: { 'Content-Type': 'application/json' } }));
        }
        return real(url, opts);
      },
      set: (f) => { real = f; },
    });
  }, answer || null);
  await page.reload();
  return page.locator('.w-trello');
}

test('Todoist defaults to read-only Inbox view with overdue, today and urgent priority', async ({ page }) => {
  const box = await show(page, config());
  await expect(box.locator('.tb-heading')).toHaveText('Inbox');
  const rows = box.locator('.tb-row');
  await expect(rows).toHaveCount(3);
  await expect(rows.nth(0)).toHaveClass(/tb-overdue/);
  await expect(rows.nth(0).locator('.tb-name')).toHaveText('★ Send project proposal');
  await expect(rows.nth(1)).toHaveClass(/tb-today/);
  await expect(rows.nth(2)).toHaveClass(/tb-none/);
  await expect(box.locator('.tb-check')).toHaveCount(0);
  await expect(box.locator('.tb-open-app')).toBeHidden();
  await expect(box.locator('button.tb-row, .tb-row-btn')).toHaveCount(0);
});

for (const [view, heading, count] of [
  ['inbox', 'Inbox', 3],
  ['today', 'Due today', 2],
  ['planned', 'Planned', 3],
  ['all', 'All tasks', 4],
]) {
  test('Todoist view ' + view, async ({ page }) => {
    const box = await show(page, config({ todoistView: view }));
    await expect(box.locator('.tb-heading')).toHaveText(heading);
    await expect(box.locator('.tb-row')).toHaveCount(count);
  });
}

test('completing a task and opening Todoist on the PC work together without nested interactive elements', async ({ page }) => {
  const box = await show(page, config({ completeTodoist: true, openTodoist: true }));
  const openApp = box.locator('.tb-open-app');
  await expect(openApp).toBeVisible();
  await expect(box.locator('.tb-check')).toHaveCount(3);
  await expect(box.locator('.tb-row-btn')).toHaveCount(3);

  // Header button opens Todoist Inbox on PC (for creating/managing tasks)
  await openApp.click();
  await expect(page.locator('#toast')).toContainText('Opening on the PC');

  // Tapping a task row opens that specific task on PC (for editing)
  await box.locator('.tb-row-btn').nth(1).click();
  await expect(page.locator('#toast')).toContainText('Opening on the PC');

  // Tapping the complete button opens a confirmation popup; Tab stays trapped inside and Escape cancels without navigating
  const tick = box.getByRole('checkbox', { name: 'Complete task · Review pull requests' });
  await tick.click();
  const dialog = page.getByRole('dialog', { name: 'Complete this task?' });
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText('Review pull requests');
  const detailsRegion = dialog.getByRole('region', { name: 'Review pull requests' });
  const cancelBtn = dialog.getByRole('button', { name: 'Cancel' });
  const confirmBtn = dialog.getByRole('button', { name: 'Complete task' });
  await expect(detailsRegion).toHaveAttribute('tabindex', '0');
  await expect(confirmBtn).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(detailsRegion).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(cancelBtn).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(confirmBtn).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(cancelBtn).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(detailsRegion).toBeFocused();
  await page.evaluate(() => {
    window.docEscapeFired = false;
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') window.docEscapeFired = true; }, { once: true });
  });
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(tick).toBeFocused();
  expect(await page.evaluate(() => window.docEscapeFired)).toBe(false);
  await expect(box.locator('.tb-row')).toHaveCount(3);

  // Confirming in the popup completes the task and removes it from the board
  await tick.click();
  await expect(dialog).toBeVisible();
  await confirmBtn.click();
  await expect(dialog).toBeHidden();
  await expect(box.locator('.tb-row')).toHaveCount(2);

  const posts = (await page.evaluate(() => window.todoistCalls)).filter((c) => c.startsWith('POST'));
  expect(posts).toEqual([
    'POST /todoist/open?widget=one%2Ftb',
    'POST /todoist/open?widget=one%2Ftb&task=00000000-0000-0000-0000-000000000002&list=demo',
    'POST /todoist/complete?widget=one%2Ftb&task=00000000-0000-0000-0000-000000000002&list=demo',
  ]);
});

test('the Open Todoist header button stays available even when there are no tasks', async ({ page }) => {
  const box = await show(page, config({ openTodoist: true }), {
    enabled: true, canComplete: false, canOpen: true, list: 'demo',
    snapshot: { connected: true, errorKind: null, updated: 1, cards: [] },
  });
  await expect(box.locator('.empty')).toHaveText('No tasks');
  await expect(box.locator('.tb-open-app')).toBeVisible();
  await box.locator('.tb-open-app').click();
  const posts = (await page.evaluate(() => window.todoistCalls)).filter((c) => c.startsWith('POST'));
  expect(posts).toEqual(['POST /todoist/open?widget=one%2Ftb']);
});

for (const [name, enabled, errorKind, language, text] of [
  ['Todoist is off', false, null, 'en', 'Turn on Todoist in Settings › General'],
  ['the token was refused', true, 'refused', 'pt-BR', 'O Todoist recusou o token'],
  ['the token is missing', true, 'setup', 'en', 'Enter a token in Settings › General › Todoist'],
  ['Todoist does not answer', true, 'failed', 'en', 'Todoist does not answer'],
]) {
  test('the widget says it when ' + name, async ({ page }) => {
    const box = await show(page, config({}, language), {
      enabled, canComplete: false, canOpen: false,
      snapshot: { connected: false, errorKind, cards: [] },
    });
    await expect(box.locator('.empty')).toContainText(text);
  });
}

test('Todoist widget options show for Todoist only and the token in Settings is write-only across save and reload', async ({ page }) => {
  await page.goto('/settings/#s/connections/todoist');
  await page.waitForFunction(() => typeof cfg === 'object' && cfg && typeof renderTodoist === 'function');
  expect(await page.evaluate(() => {
    const d = widgetDef('trello');
    return ['todoistView', 'completeTodoist', 'openTodoist'].map((key) => {
      const o = d.options.find((x) => x.key === key);
      return ['trello', 'github', 'todo', 'jira', 'linear', 'todoist'].filter((source) => optionShown({ options: { source } }, d, o));
    });
  })).toEqual([['todoist'], ['todoist'], ['todoist']]);

  // Save a token, reload Settings, and verify it comes back write-only (redacted to tokenSet)
  await page.locator('#todoistToken').fill('todoist_demo_token_123456');
  await page.locator('#save').click();
  await expect(page.locator('#save')).toBeDisabled();
  await page.reload();
  await page.waitForFunction(() => typeof cfg === 'object' && cfg && cfg.todoist && cfg.todoist.tokenSet === true);
  expect(await page.evaluate(() => cfg.todoist.token)).toBeUndefined();
  await expect(page.locator('#todoistToken')).toHaveValue('');
  await expect(page.locator('#todoistToken')).toHaveAttribute('placeholder', '••••••••');

  // Test uses the stored token when the input is left blank
  await page.locator('#todoistTest').click();
  await expect(page.locator('#todoistState')).toContainText('Connected · 4 tasks (3 in Inbox, 2 projects)');

  // Saving another change without retyping keeps the stored token
  await page.locator('[data-bind="todoist.enabled"]').evaluate((el) => el.click());
  await page.locator('#save').click();
  await expect(page.locator('#save')).toBeDisabled();
  await page.reload();
  await page.waitForFunction(() => typeof cfg === 'object' && cfg && cfg.todoist && cfg.todoist.tokenSet === true);
  await expect(page.locator('#todoistToken')).toHaveAttribute('placeholder', '••••••••');

  // Editing the token while a Test request is in flight discards the stale response and keeps Test enabled
  await page.evaluate(() => {
    const real = window.fetch;
    window.fetch = (url, opts) => {
      if (String(url).endsWith('/api/todoist/test')) {
        return new Promise((resolve) => {
          window.finishTodoistTest = () => resolve(new Response(JSON.stringify({ ok: true, tasks: 9, inbox: 9, projects: 1 }), { headers: { 'Content-Type': 'application/json' } }));
        });
      }
      return real(url, opts);
    };
  });
  await page.locator('#todoistTest').click();
  await expect(page.locator('#todoistState')).toContainText('Connecting');
  await page.locator('#todoistToken').fill('different_token_987654321');
  await page.evaluate(() => window.finishTodoistTest());
  await expect(page.locator('#todoistTest')).toBeEnabled();
  await expect(page.locator('#todoistState')).toHaveText('');

  // Reload to restore real demo fetch, click Remove, save, and verify the token is cleared
  await page.reload();
  await page.waitForFunction(() => typeof cfg === 'object' && cfg && cfg.todoist && cfg.todoist.tokenSet === true);
  await page.locator('#todoistTokenRemove').click();
  expect(await page.evaluate(() => cfg.todoist.token)).toBe('');
  await page.locator('#todoistTest').click();
  await expect(page.locator('#todoistState')).toContainText('Enter a token in Settings › General › Todoist');
  await page.locator('#save').click();
  await expect(page.locator('#save')).toBeDisabled();
  await page.reload();
  await page.waitForFunction(() => typeof cfg === 'object' && cfg && cfg.todoist);
  expect(await page.evaluate(() => cfg.todoist.tokenSet)).toBe(false);
  await expect(page.locator('#todoistToken')).toHaveAttribute('placeholder', '');
});

test('open failure during an in-flight refresh recovers without stale clobber or stuck polling', async ({ page }) => {
  await page.goto('/panel/');
  await page.evaluate((c) => { localStorage.clear(); localStorage.setItem('pb-demo-config', JSON.stringify(c)); }, config({ openTodoist: true }));
  await page.addInitScript(() => {
    const json = (body, status = 200) => new Response(JSON.stringify(body), {
      status,
      headers: { 'Content-Type': 'application/json' },
    });
    const board = (task, name, updated, refreshInMs) => ({
      enabled: true, canComplete: false, canOpen: true, list: 'demo', refreshInMs,
      snapshot: {
        connected: true, errorKind: null, updated,
        cards: [{ task, name, list: 'Inbox', priority: 1, date: null, done: false }],
      },
    });
    window.todoistCalls = [];
    window.todoistGets = 0;
    window.resolveFirstRefresh = null;
    window.resolvePolledRefresh = null;
    let real = window.fetch;
    Object.defineProperty(window, 'fetch', {
      configurable: true,
      get: () => (url, opts) => {
        const u = String(url && url.url || url);
        const method = (opts && opts.method) || 'GET';
        if (/\/todoist\/open\?/.test(u)) {
          window.todoistCalls.push(method + ' ' + u.slice(u.search(/\/todoist/)));
          return Promise.resolve(json({ ok: false }, 400));
        }
        if (/\/todoist\?/.test(u)) {
          window.todoistCalls.push(method + ' ' + u.slice(u.search(/\/todoist/)));
          if (u.includes('refresh=true')) {
            return new Promise((resolve) => {
              window.resolveFirstRefresh = (name = 'Late stale task') =>
                resolve(json(board('00000000-0000-0000-0000-000000000001', name, 99, 60000)));
            });
          }
          window.todoistGets += 1;
          if (window.todoistGets === 1) {
            return Promise.resolve(json(board('00000000-0000-0000-0000-000000000001', 'Stale task', 1, 60000)));
          }
          if (window.todoistGets === 2) {
            return Promise.resolve(json(board('00000000-0000-0000-0000-000000000002', 'Refreshed task', 2, 1000)));
          }
          return new Promise((resolve) => {
            window.resolvePolledRefresh = () =>
              resolve(json(board('00000000-0000-0000-0000-000000000003', 'Polled task', 3, 60000)));
          });
        }
        return real(url, opts);
      },
      set: (f) => { real = f; },
    });
  });
  await page.reload();

  const box = page.locator('.w-trello');
  const refreshBtn = box.locator('.tb-refresh');
  await expect(box.locator('.tb-name')).toHaveText('Stale task');

  // Start a manual refresh that stays pending.
  await refreshBtn.click();
  await expect(refreshBtn).toBeDisabled();
  await expect(refreshBtn).toHaveClass(/busy/);
  await page.waitForFunction(() => typeof window.resolveFirstRefresh === 'function');

  // Tapping the stale task while refresh is in flight fails with 400 and triggers recovery readTasks().
  await box.locator('button.tb-row').click();
  await expect(page.locator('#toast')).toContainText('Could not open Todoist on the PC');
  await expect(box.locator('.tb-name')).toHaveText('Refreshed task');
  await expect(refreshBtn).toBeEnabled();
  await expect(refreshBtn).not.toHaveClass(/busy/);

  // Resolving the superseded refresh with stale data must not clobber the recovered board or re-lock the button.
  await page.evaluate(() => window.resolveFirstRefresh('Late stale task'));
  await page.evaluate(() => new Promise((r) => setTimeout(r, 50)));
  await expect(box.locator('.tb-name')).toHaveText('Refreshed task');
  await expect(refreshBtn).toBeEnabled();
  await expect(refreshBtn).not.toHaveClass(/busy/);

  // Because recovery rescheduled nextRead from refreshInMs: 1000, the next automatic tick polls and updates the board.
  await expect.poll(() => page.evaluate(() => window.todoistGets), { timeout: 5000 }).toBeGreaterThanOrEqual(3);
  await page.evaluate(() => window.resolvePolledRefresh());
  await expect(box.locator('.tb-name')).toHaveText('Polled task');

  const calls = await page.evaluate(() => window.todoistCalls);
  expect(calls.filter((c) => c.startsWith('POST /todoist/open?'))).toEqual([
    'POST /todoist/open?widget=one%2Ftb&task=00000000-0000-0000-0000-000000000001&list=demo',
  ]);
  expect(calls.filter((c) => c.includes('refresh=true'))).toHaveLength(1);
});
