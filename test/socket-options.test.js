import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveSocketOptions } from '../src/Utils/socket-options.js';
import { DEFAULT_CONNECTION_CONFIG, DEFAULT_NEWSLETTER_JID } from '../src/Defaults/index.js';

test('default options mempertahankan konfigurasi Xavv', () => {
  const result = resolveSocketOptions();

  assert.equal(result.autoFollowChannel, true);
  assert.equal(result.noSelfSync, true);
  assert.equal(result.newsletterJid, DEFAULT_NEWSLETTER_JID);
  assert.deepEqual(result.connectionOptions, DEFAULT_CONNECTION_CONFIG);
});

test('opsi khusus Xavv tidak bocor ke upstream socket', () => {
  const result = resolveSocketOptions({
    autoFollowChannel: false,
    noSelfSync: true,
    newsletterJid: '123456789@newsletter',
    connectTimeoutMs: 30000
  });

  assert.equal(result.autoFollowChannel, false);
  assert.equal(result.noSelfSync, true);
  assert.equal(result.newsletterJid, '123456789@newsletter');
  assert.equal(result.connectionOptions.autoFollowChannel, undefined);
  assert.equal(result.connectionOptions.noSelfSync, undefined);
  assert.equal(result.connectionOptions.newsletterJid, undefined);
  assert.equal(result.connectionOptions.connectTimeoutMs, 30000);
  assert.equal(result.connectionOptions.emitOwnEvents, false);
});

test('opsi upstream lainnya tetap diteruskan', () => {
  const logger = { level: 'silent' };
  const getMessage = async () => undefined;

  const result = resolveSocketOptions({
    logger,
    getMessage,
    fireInitQueries: false
  });

  assert.equal(result.connectionOptions.logger, logger);
  assert.equal(result.connectionOptions.getMessage, getMessage);
  assert.equal(result.connectionOptions.fireInitQueries, false);
});

test('opsi upstream terbaru tetap diteruskan tanpa perubahan', () => {
  const reconnect = () => 1000;
  const recentMessageCache = { maxMessages: 100, ttlMs: 5000 };
  const scheduledMessageCache = new Map();
  const autoConnect = false;

  const result = resolveSocketOptions({
    reconnect,
    recentMessageCache,
    scheduledMessageCache,
    autoConnect
  });

  assert.equal(result.connectionOptions.reconnect, reconnect);
  assert.equal(result.connectionOptions.recentMessageCache, recentMessageCache);
  assert.equal(result.connectionOptions.scheduledMessageCache, scheduledMessageCache);
  assert.equal(result.connectionOptions.autoConnect, false);
});
