import { ago, api, bridge, fmtHM, h, t } from '../main.js';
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
    // One phone notice when the gateway's own reported state changes between running and not running. Only an answer
    // that reports the gateway counts: a failed request, a missing key or an unreachable gateway is not a gateway change.
    // The first reported state is not a change.
    let up = null;
    const notice = () => {
      if (failed || !data || data.available !== true) return;
      const now = data.gatewayState === 'running';
      if (up !== null && now !== up) bridge?.hermesNotice?.(t(now ? 'w.hermes.noticeUp' : 'w.hermes.noticeDown'));
      up = now;
    };
    const render = () => {
      const key = JSON.stringify([data, failed]);
      if (key === lastKey) return;
      lastKey = key;
      if (failed || !data) { body.replaceChildren(h('div', 'empty', t(failed ? 'w.unavailable' : 'w.loading'))); return; }
      if (!data.available) { body.replaceChildren(h('div', 'empty', t('w.hermes.' + (data.reason === 'no_key' ? 'noKey' : data.reason === 'unauthorized' ? 'unauthorized' : 'unreachable')))); return; }
      const state = data.gatewayState === 'running' ? 'ok' : 'warn';
      body.replaceChildren(
        h('div', 'hs-state ' + state + (data.gatewayBusy ? ' busy' : ''), t('w.hermes.state.' + (data.gatewayState || 'unknown'))),
        h('div', 'hs-row', h('span', null, t('w.hermes.agents')), h('b', null, String(data.activeAgents ?? 0))),
        h('div', 'hs-row', h('span', null, t('w.hermes.lastRequest')), h('b', null, data.lastRequestAt ? ago(data.lastRequestAt) : t('w.hermes.noRequests'))),
        ...(data.gatewayBusy ? [h('div', 'hs-busy', t('w.hermes.busy'))] : []),
        h('div', 'hs-checked', t('w.hermes.checked') + ' ' + (data.at ? fmtHM(new Date(data.at)) : '')),
      );
    };
    // The timer keeps its interval; a tap checks now (the timer's own throttle would ignore it).
    const refresh = async () => { const ok = await load(); notice(); render(); return ok; };
    const tick = every(20_000, refresh, 10_000);
    box.addEventListener('click', () => refresh());
    return { update: () => { tick(); render(); } };
  },
};
