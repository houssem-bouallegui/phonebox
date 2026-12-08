'use strict';
// PhoneBox interface translations for the Hermes status widget. Other languages fall back to English until translated.
// Loads after locale-zz-night.js and uses its deep merge (check-release.py parses the literal below).
window.PhoneBoxLocaleData = Object.assign(pbNightMerge(window.PhoneBoxLocaleData || {}, {
  "en": {
    "strings": {
      "w.hermes.title": "Hermes",
      "w.hermes.state.running": "Gateway running",
      "w.hermes.state.unknown": "Gateway state unknown",
      "w.hermes.agents": "Running agents",
      "w.hermes.lastRequest": "Last request",
      "w.hermes.noRequests": "none yet",
      "w.hermes.noKey": "No Hermes key on this computer",
      "w.hermes.unauthorized": "Hermes rejected the key",
      "w.hermes.unreachable": "Hermes gateway is not reachable"
    }
  }
}));
