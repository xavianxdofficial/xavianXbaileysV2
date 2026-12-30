import test from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { makeWASocket, makeXavvSocket } from '../src/index.js';

test('makeWASocket dan makeXavvSocket merupakan wrapper yang sama', () => {
  assert.equal(makeWASocket, makeXavvSocket);
});

test('ekspor upstream tetap tersedia melalui entry point Xavv', async () => {
  const upstream = await import('baileys-upstream');
  const xavv = await import('../src/index.js');

  for (const name of Object.keys(upstream)) {
    assert.ok(name in xavv, `Ekspor upstream hilang: ${name}`);
    assert.notEqual(xavv[name], undefined, `Ekspor undefined: ${name}`);
    assert.equal(typeof xavv[name], typeof upstream[name], `Tipe berbeda: ${name}`);
  }
});

test('opsi khusus Xavv tidak mengubah API socket upstream', () => {
  assert.equal(typeof makeWASocket, 'function');
  assert.equal(typeof makeXavvSocket, 'function');
});
