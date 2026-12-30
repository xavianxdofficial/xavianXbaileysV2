import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveSocketOptions } from '../src/Utils/socket-options.js';

test('noSelfSync default aktif dan mematikan emitOwnEvents', () => {
  const result = resolveSocketOptions();

  assert.equal(result.noSelfSync, true);
  assert.equal(result.connectionOptions.emitOwnEvents, false);
});

test('noSelfSync true mematikan emitOwnEvents', () => {
  const result = resolveSocketOptions({ noSelfSync: true });

  assert.equal(result.connectionOptions.emitOwnEvents, false);
});

test('noSelfSync true mengalahkan emitOwnEvents true dari pengguna', () => {
  const result = resolveSocketOptions({
    noSelfSync: true,
    emitOwnEvents: true
  });

  assert.equal(result.connectionOptions.emitOwnEvents, false);
});

test('noSelfSync false menghormati emitOwnEvents dari pengguna', () => {
  const result = resolveSocketOptions({
    noSelfSync: false,
    emitOwnEvents: false
  });

  assert.equal(result.connectionOptions.emitOwnEvents, false);
});
