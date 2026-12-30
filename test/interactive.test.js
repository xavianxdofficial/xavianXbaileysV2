import test from 'node:test';
import assert from 'node:assert/strict';
import { sendInteractiveMessage } from '../src/Utils/rich.js';

function createMockSocket() {
  return {
    calls: [],
    async sendMessage(jid, content, options) {
      this.calls.push({ jid, content, options });
      return { key: { id: 'test-message' } };
    }
  };
}

test('mengirim interactive nativeFlow', async () => {
  const sock = createMockSocket();
  const interactive = {
    body: { text: 'Pilih menu' },
    nativeFlow: { buttons: [] }
  };

  await sendInteractiveMessage(sock, '123@s.whatsapp.net', interactive);
  assert.equal(sock.calls[0].content.interactive, interactive);
});

test('mengirim interactive carousel', async () => {
  const sock = createMockSocket();
  const interactive = {
    body: { text: 'Pilihan' },
    carousel: { cards: [] }
  };

  await sendInteractiveMessage(sock, '123@s.whatsapp.net', interactive);
  assert.equal(sock.calls[0].content.interactive, interactive);
});

test('menolak nativeFlow dan carousel sekaligus', async () => {
  const sock = createMockSocket();

  await assert.rejects(
    sendInteractiveMessage(sock, '123@s.whatsapp.net', {
      nativeFlow: {},
      carousel: {}
    }),
    TypeError
  );
});

test('menolak interactive tanpa nativeFlow atau carousel', async () => {
  const sock = createMockSocket();

  await assert.rejects(
    sendInteractiveMessage(sock, '123@s.whatsapp.net', {
      body: { text: 'Tes' }
    }),
    TypeError
  );
});
