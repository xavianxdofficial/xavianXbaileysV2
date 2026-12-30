/** Xavv V2 defaults. Upstream protocol behavior remains provided by Baileys. */
import {
  Browsers,
  DEFAULT_CONNECTION_CONFIG as UPSTREAM_CONNECTION_CONFIG
} from 'baileys-upstream';

export const LIBRARY_NAME = 'Xavv Baileys';
export const LIBRARY_VERSION = '2.0.0';
export const DEFAULT_NEWSLETTER_JID = '120363413226483863@newsletter';
export const XAVV_CREDIT = 'Thanks for using Xavv Bail — Credit: @xavv';
export const DEFAULT_SESSION_DIR = process.env.XAVV_SESSION_DIR || './session';
export const DEFAULT_AUTH_STORAGE = process.env.XAVV_AUTH_STORAGE || 'multi-file';
export const DEFAULT_SQLITE_PATH = process.env.XAVV_SQLITE_PATH || './session/xavv-auth.db';
export const DEFAULT_RECONNECT_DELAY_MS = 1500;
export const MAX_RECONNECT_DELAY_MS = 30_000;

export const DEFAULT_CONNECTION_CONFIG = Object.freeze({
  ...UPSTREAM_CONNECTION_CONFIG,
  browser: Browsers.macOS('Chrome'),
  markOnlineOnConnect: false,
  syncFullHistory: false,
  printQRInTerminal: false,
  connectTimeoutMs: 60_000,
  keepAliveIntervalMs: 20_000,
  defaultQueryTimeoutMs: 60_000,
  retryRequestDelayMs: 250,
  maxMsgRetryCount: 3,
  emitOwnEvents: false
});

export const DEFAULT_CLI_CONFIG = Object.freeze({
  sessionDir: DEFAULT_SESSION_DIR,
  reconnectDelayMs: DEFAULT_RECONNECT_DELAY_MS,
  maxReconnectDelayMs: MAX_RECONNECT_DELAY_MS,
  askForPairingNumber: true,
  pairingAttempts: 3,
  pairingRetryDelayMs: 2_000,
  pairingStartupDelayMs: 1_500
});

export const MEDIA_TYPES = Object.freeze([
  'image', 'video', 'audio', 'document', 'sticker'
]);

export const TimeMs = Object.freeze({
  Second: 1000,
  Minute: 60 * 1000,
  Hour: 60 * 60 * 1000,
  Day: 24 * 60 * 60 * 1000
});

export default DEFAULT_CONNECTION_CONFIG;
