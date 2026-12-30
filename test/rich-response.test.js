import test from 'node:test';
import assert from 'node:assert/strict';
import { sendRichResponse } from '../src/Utils/rich-response.js';

test('mengirim content berupa teks', async () => {
  let sent;
  const sock = { sendMessage: async (...args) => (sent = args) };

  await sendRichResponse(sock, '123@s.whatsapp.net', 'Halo');

  assert.deepEqual(sent[1], { text: 'Halo' });
});

test('mengirim content berupa objek pesan', async () => {
  let sent;
  const sock = { sendMessage: async (...args) => (sent = args) };
  const content = { image: Buffer.from('test'), caption: 'Foto' };

  await sendRichResponse(sock, '123@s.whatsapp.net', content);

  assert.equal(sent[1], content);
});

test('meneruskan sendOptions', async () => {
  let sent;
  const sock = { sendMessage: async (...args) => (sent = args) };
  const sendOptions = { messageId: 'test' };

  await sendRichResponse(
    sock,
    '123@s.whatsapp.net',
    'Halo',
    { sendOptions }
  );

  assert.equal(sent[2], sendOptions);
});

test('menolak content kosong atau tidak valid', async () => {
  const sock = { sendMessage: async () => true };

  await assert.rejects(
    sendRichResponse(sock, '123@s.whatsapp.net', ''),
    TypeError
  );

  await assert.rejects(
    sendRichResponse(sock, '123@s.whatsapp.net', []),
    TypeError
  );
});

test('menolak socket dan JID tidak valid', async () => {
  await assert.rejects(
    sendRichResponse({}, '123@s.whatsapp.net', 'Halo'),
    TypeError
  );

  await assert.rejects(
    sendRichResponse(
      { sendMessage: async () => true },
      '',
      'Halo'
    ),
    TypeError
  );
});
