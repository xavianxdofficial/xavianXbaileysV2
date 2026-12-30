import test from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { attachAutoFollowChannel } from '../src/Utils/auto-follow.js';

function createMockSocket(id, follow) {
  const sock = {
    user: { id },
    ev: new EventEmitter(),
    newsletterFollow: follow
  };

  return sock;
}

const logger = {
  info() {},
  warn() {}
};

const flush = () => new Promise(resolve => setImmediate(resolve));

test('auto-follow hanya berjalan saat koneksi open', async () => {
  let calls = 0;
  const sock = createMockSocket('test-open@s.whatsapp.net', async () => {
    calls++;
  });

  attachAutoFollowChannel(sock, {
    newsletterJid: 'test-open@newsletter',
    logger
  });

  sock.ev.emit('connection.update', { connection: 'connecting' });
  await flush();
  assert.equal(calls, 0);

  sock.ev.emit('connection.update', { connection: 'open' });
  await flush();
  assert.equal(calls, 1);
});

test('autoFollowChannel false menonaktifkan follow', async () => {
  let calls = 0;
  const sock = createMockSocket('test-disabled@s.whatsapp.net', async () => {
    calls++;
  });

  attachAutoFollowChannel(sock, {
    autoFollowChannel: false,
    newsletterJid: 'test-disabled@newsletter',
    logger
  });

  sock.ev.emit('connection.update', { connection: 'open' });
  await flush();

  assert.equal(calls, 0);
});

test('follow duplikat hanya dijalankan sekali', async () => {
  let calls = 0;
  const sock = createMockSocket('test-dedupe@s.whatsapp.net', async () => {
    calls++;
  });

  attachAutoFollowChannel(sock, {
    newsletterJid: 'test-dedupe@newsletter',
    logger
  });

  sock.ev.emit('connection.update', { connection: 'open' });
  sock.ev.emit('connection.update', { connection: 'open' });

  await flush();
  assert.equal(calls, 1);
});

test('follow yang gagal dapat dicoba kembali', async () => {
  let calls = 0;
  const sock = createMockSocket('test-retry@s.whatsapp.net', async () => {
    calls++;
    if (calls === 1) throw new Error('simulated failure');
  });

  attachAutoFollowChannel(sock, {
    newsletterJid: 'test-retry@newsletter',
    logger
  });

  sock.ev.emit('connection.update', { connection: 'open' });
  await flush();
  await flush();

  assert.equal(calls, 1);

  sock.ev.emit('connection.update', { connection: 'open' });
  await flush();

  assert.equal(calls, 2);
});

test('socket tanpa newsletterFollow tidak menyebabkan crash', () => {
  const sock = {
    user: { id: 'test-no-method@s.whatsapp.net' },
    ev: new EventEmitter()
  };

  attachAutoFollowChannel(sock, {
    newsletterJid: 'test-no-method@newsletter',
    logger
  });

  assert.doesNotThrow(() => {
    sock.ev.emit('connection.update', { connection: 'open' });
  });
});
