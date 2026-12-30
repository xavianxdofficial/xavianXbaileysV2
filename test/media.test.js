import test from 'node:test';
import assert from 'node:assert/strict';
import { downloadAndSaveMediaMessage } from '../src/Utils/media.js';

test('menolak pesan tanpa konten', async () => {
  await assert.rejects(
    downloadAndSaveMediaMessage({}, 'test.jpg'),
    TypeError
  );
});

test('menolak nama file kosong', async () => {
  await assert.rejects(
    downloadAndSaveMediaMessage({ message: {} }, ''),
    TypeError
  );
});

test('menolak options yang bukan object', async () => {
  await assert.rejects(
    downloadAndSaveMediaMessage({ message: {} }, 'test.jpg', null),
    TypeError
  );
});

test('fungsi download media tersedia', () => {
  assert.equal(typeof downloadAndSaveMediaMessage, 'function');
});
