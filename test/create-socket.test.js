import test from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { createXavvSocket } from '../src/Utils/create-socket.js';
import { DEFAULT_CONNECTION_CONFIG } from '../src/Defaults/index.js';

function mockSocket(id = 'mock-account@s.whatsapp.net') {
  return {
    user: { id },
    ev: new EventEmitter(),
    newsletterFollow: async () => ({ success: true })
  };
}

const logger = {
  info() {},
  warn() {}
};

test('factory menerima konfigurasi hasil resolver', () => {
  const sock = mockSocket();
  let receivedOptions;

  const result = createXavvSocket(
    { autoFollowChannel: false, connectTimeoutMs: 12345 },
    options => {
      receivedOptions = options;
      return sock;
    },
    logger
  );

  assert.equal(result, sock);
  assert.equal(receivedOptions.connectTimeoutMs, 12345);
  assert.equal(receivedOptions.browser, DEFAULT_CONNECTION_CONFIG.browser);
});

test('factory mengembalikan objek socket upstream yang sama', () => {
  const sock = mockSocket('identity-test@s.whatsapp.net');

  const result = createXavvSocket(
    { autoFollowChannel: false },
    () => sock,
    logger
  );

  assert.strictEqual(result, sock);
  assert.ok(result.ev instanceof EventEmitter);
});

test('listener auto-follow terpasang pada socket hasil factory', async () => {
  let calls = 0;
  const sock = mockSocket('listener-test@s.whatsapp.net');

  sock.newsletterFollow = async jid => {
    calls++;
    assert.equal(jid, 'listener-test@newsletter');
    return { success: true };
  };

  const result = createXavvSocket(
    { newsletterJid: 'listener-test@newsletter' },
    () => sock,
    logger
  );

  result.ev.emit('connection.update', { connection: 'open' });
  await new Promise(resolve => setImmediate(resolve));

  assert.equal(calls, 1);
});

test('factory menolak upstream socket tanpa event emitter', () => {
  assert.throws(
    () => createXavvSocket({}, () => ({}), logger),
    /event emitter yang tidak valid/
  );
});

test('factory menolak makeSocket yang bukan function', () => {
  assert.throws(
    () => createXavvSocket({}, null, logger),
    /makeSocket harus berupa function/
  );
});
