import test from 'node:test';
import assert from 'node:assert/strict';
import { sendList, sendTable, sendCodeBlock } from '../src/Utils/format.js';

function createMockSocket() {
  return {
    calls: [],
    async sendMessage(jid, content, options) {
      this.calls.push({ jid, content, options });
      return { key: { id: 'test-message' } };
    }
  };
}

test('sendList mengirim daftar bernomor', async () => {
  const sock = createMockSocket();
  await sendList(sock, '123@s.whatsapp.net', ['Satu', 'Dua']);
  assert.match(sock.calls[0].content.text, /1\. Satu/);
  assert.match(sock.calls[0].content.text, /2\. Dua/);
});

test('sendTable mengirim tabel', async () => {
  const sock = createMockSocket();
  await sendTable(sock, '123@s.whatsapp.net', [
    { Nama: 'A', Status: 'OK' }
  ]);
  assert.match(sock.calls[0].content.text, /Nama/);
  assert.match(sock.calls[0].content.text, /Status/);
  assert.match(sock.calls[0].content.text, /A/);
});

test('sendCodeBlock mengirim blok kode', async () => {
  const sock = createMockSocket();
  await sendCodeBlock(sock, '123@s.whatsapp.net', 'console.log("Xavv")', {
    language: 'js'
  });
  assert.match(sock.calls[0].content.text, /```js/);
  assert.match(sock.calls[0].content.text, /console\.log/);
});

test('sendList menolak items kosong', async () => {
  const sock = createMockSocket();
  await assert.rejects(
    sendList(sock, '123@s.whatsapp.net', []),
    TypeError
  );
});
