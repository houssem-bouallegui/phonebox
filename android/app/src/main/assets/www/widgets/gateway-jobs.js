import { LOCALE, api, fmtHM, h, t } from '../main.js';
import { W } from '../registry.js';
import { every } from './helpers.js';
import { failKind, failText, reasonText, staleLine } from './gateway-common.js';

// ---------------------------------------------------------------- Hermes scheduled jobs: each job's status
// The agent reads the local Hermes gateway's job list and returns status only: state, schedule and run times.
// No job name, prompt, script, URL or error text. Jobs are told apart by their position in the list.

W['hermes-jobs'] = {
  needs: ['tick'],
  create(box) {
    let data = null, failed = false, lastKey = '';
    box.append(h('div', 'w-title', t('w.gateway.jobsTitle')));
    const body = h('div', 'hjb-body');
    box.append(body);
    const load = () => api('/hermes-jobs', 'GET', 8000).then((r) => { data = r; failed = false; }, (e) => { failed = failKind(e); return false; });
    const when = (iso) => (iso ? new Date(iso).toLocaleString(LOCALE, { dateStyle: 'short', timeStyle: 'short' }) : '—');
    // A job is a warning when its last run did not succeed or it has failed in a row; a disabled job is dimmed.
    const jobRow = (j, i) => h('div', 'hjb-row' + ((j.lastStatus && j.lastStatus !== 'ok') || j.failureStreak ? ' warn' : '') + (j.enabled === false ? ' off' : ''),
      h('div', 'hjb-num', t('w.hermes.jobNumber') + ' ' + (i + 1)),
      h('div', 'hjb-name', j.schedule || '—'),
      h('div', 'hjb-meta', [j.state,
        j.nextRunAt ? t('w.hermes.next') + ' ' + when(j.nextRunAt) : '',
        j.lastRunAt ? t('w.hermes.lastRun') + ' ' + when(j.lastRunAt) : '',
        j.failureStreak ? t('w.hermes.failures') + ': ' + j.failureStreak : ''].filter(Boolean).join(' · ')));
    const render = () => {
      const key = JSON.stringify([data, failed]);
      if (key === lastKey) return;
      lastKey = key;
      if (!data) { body.replaceChildren(h('div', 'empty', (failed ? failText(failed) : t('w.loading')))); return; }
      const stale = failed ? [staleLine('hjb-stale', data.at)] : [];
      if (!data.available) { body.replaceChildren(h('div', 'empty', reasonText(data.reason)), ...stale); return; }
      const jobs = data.jobs || [];
      if (!jobs.length) { body.replaceChildren(h('div', 'empty', t('w.hermes.noJobs')), ...stale); return; }
      body.replaceChildren(
        ...jobs.map(jobRow),
        h('div', 'hjb-checked', t('w.hermes.checked') + ' ' + (data.at ? fmtHM(new Date(data.at)) : '')),
        ...stale,
      );
    };
    const tick = every(60_000, async () => { const ok = await load(); render(); return ok; }, 10_000);
    box.addEventListener('click', async () => { await load(); render(); });
    return { update: () => { tick(); render(); } };
  },
};
