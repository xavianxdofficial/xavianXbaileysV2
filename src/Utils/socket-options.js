import { DEFAULT_CONNECTION_CONFIG, DEFAULT_NEWSLETTER_JID } from '../Defaults/index.js';

export function resolveSocketOptions(options = {}) {
  const {
    autoFollowChannel = true,
    noSelfSync = true,
    newsletterJid = DEFAULT_NEWSLETTER_JID,
    ...socketOptions
  } = options ?? {};

  const connectionOptions = {
    ...DEFAULT_CONNECTION_CONFIG,
    ...socketOptions,
    ...(noSelfSync ? { emitOwnEvents: false } : {})
  };

  return {
    autoFollowChannel,
    noSelfSync,
    newsletterJid,
    connectionOptions
  };
}
