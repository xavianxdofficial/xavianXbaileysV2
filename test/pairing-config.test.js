import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_CLI_CONFIG } from '../src/Defaults/index.js';

test('konfigurasi pairing memiliki batas percobaan dan jeda yang aman', () => {
  assert.equal(DEFAULT_CLI_CONFIG.pairingAttempts, 3);
  assert.equal(DEFAULT_CLI_CONFIG.pairingRetryDelayMs, 2_000);
  assert.equal(DEFAULT_CLI_CONFIG.pairingStartupDelayMs, 1_500);
  assert.equal(Object.isFrozen(DEFAULT_CLI_CONFIG), true);
});
