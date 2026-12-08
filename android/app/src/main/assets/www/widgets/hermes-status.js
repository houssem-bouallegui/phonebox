import { ago, api, h, t } from '../main.js';
import { W } from '../registry.js';
import { every } from './helpers.js';

// ---------------------------------------------------------------- Hermes status: the local Hermes gateway's state
// The agent asks the Hermes gateway on this computer (read-only) and the widget reads /api/hermes-status: the state,
// how many agents are running and the time since the last API request. No message text is read or shown.

W['hermes-status'] = {
  needs: ['tick'],
  create(box) {
    let data = null, failed = false, lastKey = '';
    box.append(h('div', 'w-title', t('w.hermes.title')));
    const body = h('div', 'hs-body');
    box.append(body);
    const load = () => api('/hermes-status', 'GET', 8000).then((r) => { data = r; failed = false; }, () => { failed = true; return false; });
    const render = () => {
      const key = JSON.stringify([data, failed]);
      if (key === lastKey) return;
      lastKey = key;
      if (failed || !data) { body.replaceChildren(h('div', 'empty', t(failed ? 'w.unavailable' : 'w.loading'))); return; }
      if (!data.available) { body.replaceChildren(h('div', 'empty', t('w.hermes.' + (data.reason === 'no_key' ? 'noKey' : data.reason === 'unauthorized' ? 'unauthorized' : 'unreachable')))); return; }
      const state = data.gatewayState === 'running' ? 'ok' : 'warn';
      body.replaceChildren(
        h('div', 'hs-state ' + state, t('w.hermes.state.' + (data.gatewayState || 'unknown'))),
        h('div', 'hs-row', h('span', null, t('w.hermes.agents')), h('b', null, String(data.activeAgents ?? 0))),
        h('div', 'hs-row', h('span', null, t('w.hermes.lastRequest')), h('b', null, data.lastRequestAt ? ago(data.lastRequestAt) : t('w.hermes.noRequests'))),
      );
    };
    const tick = every(20_000, async () => { const ok = await load(); render(); return ok; }, 10_000);
    return { update: () => { tick(); render(); } };
  },
};
