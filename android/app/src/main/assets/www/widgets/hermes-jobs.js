import { LOCALE, api, h, t } from '../main.js';
import { W } from '../registry.js';
import { every } from './helpers.js';

// ---------------------------------------------------------------- Hermes scheduled jobs: each job's status
// The agent reads the local Hermes gateway's job list and returns status only: name, state, schedule and run times.
// No prompt, script, URL or error text.

W['hermes-jobs'] = {
  needs: ['tick'],
  create(box) {
    let data = null, failed = false, lastKey = '';
    box.append(h('div', 'w-title', t('w.hermes.jobsTitle')));
    const body = h('div', 'hjb-body');
    box.append(body);
    const load = () => api('/hermes-jobs', 'GET', 8000).then((r) => { data = r; failed = false; }, () => { failed = true; return false; });
    const when = (iso) => (iso ? new Date(iso).toLocaleString(LOCALE, { dateStyle: 'short', timeStyle: 'short' }) : '—');
    const render = () => {
      const key = JSON.stringify([data, failed]);
      if (key === lastKey) return;
      lastKey = key;
      if (failed || !data) { body.replaceChildren(h('div', 'empty', t(failed ? 'w.unavailable' : 'w.loading'))); return; }
      if (!data.available) { body.replaceChildren(h('div', 'empty', t('w.hermes.' + (data.reason === 'no_key' ? 'noKey' : data.reason === 'unauthorized' ? 'unauthorized' : 'unreachable')))); return; }
      const jobs = data.jobs || [];
      if (!jobs.length) { body.replaceChildren(h('div', 'empty', t('w.hermes.noJobs'))); return; }
      body.replaceChildren(...jobs.map((j) => h('div', 'hjb-row',
        h('div', 'hjb-name', j.schedule || '—'),
        h('div', 'hjb-meta', [j.state, j.nextRunAt ? t('w.hermes.next') + ' ' + when(j.nextRunAt) : '', j.failureStreak ? t('w.hermes.failures') + ': ' + j.failureStreak : ''].filter(Boolean).join(' · ')))));
    };
    const tick = every(60_000, async () => { const ok = await load(); render(); return ok; }, 10_000);
    box.addEventListener('click', async () => { await load(); render(); });
    return { update: () => { tick(); render(); } };
  },
};
