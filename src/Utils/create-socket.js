import { resolveSocketOptions } from './socket-options.js';
import { attachAutoFollowChannel } from './auto-follow.js';
import { XAVV_CREDIT } from '../Defaults/index.js';

export function createXavvSocket(
  options = {},
  makeSocket,
  logger = console
) {
  if (typeof makeSocket !== 'function') {
    throw new TypeError('makeSocket harus berupa function.');
  }

  const {
    autoFollowChannel,
    newsletterJid,
    connectionOptions
  } = resolveSocketOptions(options);

  const sock = makeSocket(connectionOptions);

  if (!sock?.ev || typeof sock.ev.on !== 'function') {
    throw new TypeError('Upstream socket memiliki event emitter yang tidak valid.');
  }

  attachAutoFollowChannel(sock, {
    autoFollowChannel,
    newsletterJid,
    credit: XAVV_CREDIT,
    logger
  });

  return sock;
}
