import { runMatching } from './engine.js';

self.onmessage = event => {
  try {
    const { bank, ledger, tolerance } = event.data || {};
    const result = runMatching(bank || [], ledger || [], tolerance ?? 2);
    self.postMessage({ ok: true, result });
  } catch (error) {
    self.postMessage({ ok: false, error: String(error?.message || error) });
  }
};
