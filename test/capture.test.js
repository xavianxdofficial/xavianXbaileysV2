import test from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { captureUnifiedResponse } from '../src/Utils/capture.js';

function createSocket() {
  return { ev: new EventEmitter() };
}

function createMessage(id, fromMe = false) {
  return {
    key: { id, remoteJid: '123@s.whatsapp.net', fromMe },
    message: { conversation: `Pesan ${id}` },
    messageTimestamp: 1
  };
}

test('menangani pesan notify melalui messages.upsert', async () => {
  const sock = createSocket();
  const received = [];

  captureUnifiedResponse(sock, message => received.push(message));

  sock.ev.emit('messages.upsert', {
    type: 'notify',
    messages: [createMessage('1')]
  });

  assert.equal(received.length, 1);
  assert.equal(received[0].id, '1');
});

test('mengabaikan pesan selain notify secara default', () => {
  const sock = createSocket();
  let count = 0;

  captureUnifiedResponse(sock, () => count++);

  sock.ev.emit('messages.upsert', {
    type: 'append',
    messages: [createMessage('2')]
  });

  assert.equal(count, 0);
});

test('mengabaikan pesan dari akun sendiri secara default', () => {
  const sock = createSocket();
  let count = 0;

  captureUnifiedResponse(sock, () => count++);

  sock.ev.emit('messages.upsert', {
    type: 'notify',
    messages: [createMessage('3', true)]
  });

  assert.equal(count, 0);
});

test('ignoreFromMe false menerima pesan sendiri', () => {
  const sock = createSocket();
  let count = 0;

  captureUnifiedResponse(sock, () => count++, {
    ignoreFromMe: false
  });

  sock.ev.emit('messages.upsert', {
    type: 'notify',
    messages: [createMessage('4', true)]
  });

  assert.equal(count, 1);
});

test('stopCapture melepas listener', () => {
  const sock = createSocket();
  let count = 0;

  const stop = captureUnifiedResponse(sock, () => count++);

  stop();

  sock.ev.emit('messages.upsert', {
    type: 'notify',
    messages: [createMessage('5')]
  });

  assert.equal(count, 0);
});

test('menolak socket atau handler tidak valid', () => {
  assert.throws(() => captureUnifiedResponse({}, () => {}), TypeError);
  assert.throws(() => captureUnifiedResponse(createSocket(), null), TypeError);
});
