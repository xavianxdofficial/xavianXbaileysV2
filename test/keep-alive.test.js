import test from 'node:test';
import assert from 'node:assert/strict';

import {
  DEFAULT_CONNECTION_CONFIG
} from '../src/Defaults/index.js';

test('keep-alive menggunakan interval default 20 detik', () => {
  assert.equal(
    DEFAULT_CONNECTION_CONFIG.keepAliveIntervalMs,
    20_000
  );
});

test('keep-alive tidak mengaktifkan online otomatis', () => {
  assert.equal(
    DEFAULT_CONNECTION_CONFIG.markOnlineOnConnect,
    false
  );
});

test('konfigurasi default tidak dapat dimodifikasi', () => {
  assert.equal(
    Object.isFrozen(DEFAULT_CONNECTION_CONFIG),
    true
  );
});
