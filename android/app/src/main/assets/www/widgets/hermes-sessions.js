import { LOCALE, api, fmtHM, h, t } from '../main.js';
import { W } from '../registry.js';
import { every } from './helpers.js';

const fmtTok = (v) => (v == null ? '—' : Math.round(v).toLocaleString(LOCALE));

// ---------------------------------------------------------------- Hermes sessions: the newest sessions and the active model
// The agent reads the local Hermes gateway's session list (metadata only: model, source, start time). No message text.

W['hermes-sessions'] = {
  needs: ['tick'],
  create(box) {
    let data = null, failed = false, lastKey = '';
    box.append(h('div', 'w-title', t('w.hermes.sessionsTitle')));
    const body = h('div', 'hsn-body');
    box.append(body);
    const load = () => api('/hermes-sessions', 'GET', 8000).then((r) => { data = r; failed = false; }, () => { failed = true; return false; });
    const render = () => {
      const key = JSON.stringify([data, failed]);
      if (key === lastKey) return;
      lastKey = key;
      if (failed || !data) { body.replaceChildren(h('div', 'empty', t(failed ? 'w.unavailable' : 'w.loading'))); return; }
      if (!data.available) { body.replaceChildren(h('div', 'empty', t('w.hermes.' + (data.reason === 'no_key' ? 'noKey' : data.reason === 'unauthorized' ? 'unauthorized' : 'unreachable')))); return; }
      const rows = (data.recent || []).map((r) => h('div', 'hsn-row',
        h('span', 'hsn-model', r.model || '—'),
        h('span', 'hsn-meta', [r.source, r.startedAt ? fmtHM(new Date(r.startedAt)) : ''].filter(Boolean).join(' · '))));
      body.replaceChildren(
        h('div', 'hsn-active', t('w.hermes.activeModel') + ': ' + (data.activeModel || '—')),
        h('div', 'hsn-tok', h('span', '', t('w.hermes.tokensToday')), h('span', '', fmtTok(data.tokensToday))),
        h('div', 'hsn-tok', h('span', '', t('w.hermes.tokensYesterday')), h('span', '', fmtTok(data.tokensYesterday))),
        ...(rows.length ? rows : [h('div', 'empty', t('w.hermes.noSessions'))]),
      );
    };
    const tick = every(60_000, async () => { const ok = await load(); render(); return ok; }, 10_000);
    box.addEventListener('click', async () => { await load(); render(); });
    return { update: () => { tick(); render(); } };
  },
};
