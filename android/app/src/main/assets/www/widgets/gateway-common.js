import { fmtHM, h, t } from '../main.js';

// Shared by the three Hermes cards: the words for a reason the gateway did not answer, and the line that says a card
// is showing its last good reading after a refresh failed.
export const reasonText = (reason) => {
  if (reason === 'no_key') return t('w.hermes.noKey');
  if (reason === 'unauthorized') return t('w.hermes.unauthorized');
  if (/^http_\d{3}$/.test(reason || '')) return t('w.hermes.gatewayError') + ' (HTTP ' + reason.slice(5) + ')';
  return t('w.hermes.unreachable');
};

// api() rejects a deadline with 'timeout'; a fetch cancelled at that deadline rejects with AbortError. Both are a timeout.
export const failKind = (e) => (e && (e.name === 'AbortError' || e.message === 'timeout') ? 'timeout' : 'error');
export const failText = (kind) => t(kind === 'timeout' ? 'w.hermes.timeout' : 'w.unavailable');

export const staleLine = (cls, at) => h('div', cls, t('w.hermes.stale') + (at ? ' ' + fmtHM(new Date(at)) : ''));
