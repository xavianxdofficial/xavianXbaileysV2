import test from 'node:test';
import assert from 'node:assert/strict';

import { sendXavvMessage } from '../src/Utils/safe-send.js';

test('mengirim pesan secara berurutan dengan jeda minimum', async () => {
  const started = [];

  const sock = {
    async sendMessage(jid, content) {
      started.push({
        jid,
        content,
        time: Date.now()
      });

      return { key: { id: String(started.length) } };
    }
  };

  await Promise.all([
    sendXavvMessage(sock, 'user-1', { text: 'A' }, {}, {
      minIntervalMs: 20,
      maxPending: 3
    }),
    sendXavvMessage(sock, 'user-2', { text: 'B' }, {}, {
      minIntervalMs: 20,
      maxPending: 3
    }),
    sendXavvMessage(sock, 'user-3', { text: 'C' }, {}, {
      minIntervalMs: 20,
      maxPending: 3
    })
  ]);

  assert.equal(started.length, 3);
  assert.ok(started[1].time - started[0].time >= 15);
  assert.ok(started[2].time - started[1].time >= 15);
});

test('menolak permintaan ketika antrean penuh', async () => {
  let releaseFirst;
  let notifyStarted;
  let calls = 0;

  const started = new Promise(resolve => {
    notifyStarted = resolve;
  });

  const sock = {
    sendMessage() {
      calls += 1;

      if (calls === 1) {
        notifyStarted();

        return new Promise(resolve => {
          releaseFirst = resolve;
        });
      }

      return Promise.resolve({ ok: true });
    }
  };

  const settings = {
    minIntervalMs: 0,
    maxPending: 2
  };

  const first = sendXavvMessage(
    sock, 'user-1', { text: 'A' }, {}, settings
  );

  await started;

  const second = sendXavvMessage(
    sock, 'user-2', { text: 'B' }, {}, settings
  );

  const third = sendXavvMessage(
    sock, 'user-3', { text: 'C' }, {}, settings
  );

  await assert.rejects(third, /antrean.*penuh/i);

  releaseFirst({ ok: true });

  await Promise.all([first, second]);
  assert.equal(calls, 2);
});

test('antrean tetap berjalan setelah satu pengiriman gagal', async () => {
  let count = 0;

  const sock = {
    async sendMessage() {
      count += 1;

      if (count === 1) {
        throw new Error('Simulasi kegagalan');
      }

      return { ok: true };
    }
  };

  const settings = {
    minIntervalMs: 0,
    maxPending: 3
  };

  const first = sendXavvMessage(sock, 'user-1', { text: 'A' }, {}, settings);
  const second = sendXavvMessage(sock, 'user-2', { text: 'B' }, {}, settings);

  await assert.rejects(first, /Simulasi kegagalan/);
  const result = await second;

  assert.deepEqual(result, { ok: true });
  assert.equal(count, 2);
});

test('memvalidasi pengaturan antrean', () => {
  const sock = {
    sendMessage: async () => ({ ok: true })
  };

  assert.throws(
    () => sendXavvMessage(sock, 'user-1', {}, {}, {
      minIntervalMs: -1
    }),
    /minIntervalMs/
  );

  assert.throws(
    () => sendXavvMessage(sock, 'user-1', {}, {}, {
      maxPending: 0
    }),
    /maxPending/
  );
});
