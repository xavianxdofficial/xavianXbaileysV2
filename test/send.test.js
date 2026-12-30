import test from 'node:test';
import assert from 'node:assert/strict';
import { sendUnifiedResponse } from '../src/Utils/send.js';

test('mengirim objek pesan', async () => {
  let sent;
  const sock = { sendMessage: async (...args) => (sent = args) };
  const content = { text: 'Halo Xavv' };

  await sendUnifiedResponse(sock, '123@s.whatsapp.net', content);

  assert.equal(sent[1], content);
});

test('meneruskan options ke sendMessage', async () => {
  let sent;
  const sock = { sendMessage: async (...args) => (sent = args) };
  const options = { quoted: { key: { id: 'test' } } };

  await sendUnifiedResponse(
    sock,
    '123@s.whatsapp.net',
    { text: 'Halo' },
    options
  );

  assert.equal(sent[2], options);
});

test('menolak socket tidak valid', async () => {
  await assert.rejects(
    sendUnifiedResponse({}, '123@s.whatsapp.net', { text: 'Halo' }),
    TypeError
  );
});

test('menolak JID tidak valid', async () => {
  const sock = { sendMessage: async () => true };

  await assert.rejects(
    sendUnifiedResponse(sock, '', { text: 'Halo' }),
    TypeError
  );
});

test('menolak content bukan objek pesan', async () => {
  const sock = { sendMessage: async () => true };

  await assert.rejects(
    sendUnifiedResponse(sock, '123@s.whatsapp.net', 'Halo'),
    TypeError
  );
});

test('menolak options tidak valid', async () => {
  const sock = { sendMessage: async () => true };

  await assert.rejects(
    sendUnifiedResponse(sock, '123@s.whatsapp.net', { text: 'Halo' }, null),
    TypeError
  );
});
