import test from 'node:test';
import assert from 'node:assert/strict';
import { sendLinkPreview } from '../src/Utils/link-preview.js';

test('mengirim link preview sebagai teks URL', async () => {
  let sent;

  const sock = {
    sendMessage: async (...args) => {
      sent = args;
      return true;
    }
  };

  await sendLinkPreview(sock, '123@s.whatsapp.net', 'https://example.com');

  assert.equal(sent[1].text, 'https://example.com');
});

test('menggabungkan teks dan URL', async () => {
  let sent;

  const sock = {
    sendMessage: async (...args) => {
      sent = args;
      return true;
    }
  };

  await sendLinkPreview(
    sock,
    '123@s.whatsapp.net',
    'https://example.com',
    { text: 'Cek link ini' }
  );

  assert.equal(sent[1].text, 'Cek link ini\nhttps://example.com');
});

test('meneruskan sendOptions', async () => {
  let sent;

  const sock = {
    sendMessage: async (...args) => {
      sent = args;
      return true;
    }
  };

  const sendOptions = { quoted: { key: { id: 'test' } } };

  await sendLinkPreview(
    sock,
    '123@s.whatsapp.net',
    'https://example.com',
    { sendOptions }
  );

  assert.equal(sent[2], sendOptions);
});

test('menolak URL tidak valid', async () => {
  const sock = { sendMessage: async () => true };

  await assert.rejects(
    sendLinkPreview(sock, '123@s.whatsapp.net', 'invalid-url'),
    TypeError
  );
});
