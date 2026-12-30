import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { createRequire } from 'node:module';
import qrcode from 'qrcode-terminal';

import {
  makeXavvSocket,
  useMultiFileAuthState,
  useSqliteAuthState,
  DisconnectReason,
  normalizePhoneNumber,
  isValidPhoneNumber
} from './index.js';
import { summarizeMessage } from './Utils/message-summary.js';

import {
  DEFAULT_CLI_CONFIG,
  DEFAULT_AUTH_STORAGE,
  DEFAULT_SQLITE_PATH,
  XAVV_CREDIT
} from './Defaults/index.js';

const rl = readline.createInterface({ input, output });

const sessionDir = DEFAULT_CLI_CONFIG.sessionDir;
const noSelfSync = process.env.XAVV_NO_SELF_SYNC === 'true';

let pairingNumber = normalizePhoneNumber(
  process.env.PAIRING_NUMBER || ''
);

let reconnectTimer = null;
let reconnectAttempts = 0;
let activeSocket = null;
let starting = false;
let stopping = false;
let credsSaveQueue = Promise.resolve();

const packageInfo = createRequire(import.meta.url)('../package.json');
const supportsColor = Boolean(
  output.isTTY &&
  !process.env.NO_COLOR &&
  process.env.TERM !== 'dumb'
);

const CYAN = supportsColor ? '\x1b[36m' : '';
const BLUE = supportsColor ? '\x1b[34m' : '';
const WHITE = supportsColor ? '\x1b[97m' : '';
const RESET = supportsColor ? '\x1b[0m' : '';

const WIDTH = 32;
const row = (value = '') =>
  '│' + String(value).padEnd(WIDTH).slice(0, WIDTH) + '│';

const center = (value = '') => {
  const left = Math.max(0, Math.floor((WIDTH - value.length) / 2));
  return row(' '.repeat(left) + value);
};

const banner = [
  '',
  '╭' + '─'.repeat(WIDTH) + '╮',
  row(),
  center('✦ XAVV BAILEYS ✦'),
  center('WHATSAPP WEB CLIENT'),
  row(),
  '├' + '─'.repeat(WIDTH) + '┤',
  row('VERSION : ' + (packageInfo.version || 'unknown')),
  row('NODE    : ' + process.version),
  row('PLATFORM: ' + process.platform + '/' + process.arch),
  row(),
  '╰' + '─'.repeat(WIDTH) + '╯',
  ''
].join('\n');

console.log(CYAN + banner + RESET);
console.log(WHITE + '  DEVELOPER : @youknowxav' + RESET);
console.log(BLUE + '  CREDIT    : @youknowxav' + RESET);
console.log('');
async function getPairingNumber() {
  if (pairingNumber) return pairingNumber;

  console.log('\n[Xavv] Login WhatsApp');
  console.log('[Xavv] Masukkan nomor dengan kode negara.');
  console.log('[Xavv] Kosongkan untuk menggunakan QR.\n');

  pairingNumber = normalizePhoneNumber(
    await rl.question('Nomor WhatsApp: ')
  );

  return pairingNumber;
}

async function requestPairingCode(sock, state) {
  if (!pairingNumber || state.creds.registered) return;

  if (!isValidPhoneNumber(pairingNumber)) {
    console.error(
      '[Xavv] Nomor tidak valid. Gunakan 8–15 digit termasuk kode negara.'
    );
    return;
  }

  console.log('[Xavv] Meminta pairing code...');

  await sleep(DEFAULT_CLI_CONFIG.pairingStartupDelayMs);

  for (
    let attempt = 1;
    attempt <= DEFAULT_CLI_CONFIG.pairingAttempts;
    attempt++
  ) {
    if (stopping) return;

    try {
      const code = await sock.requestPairingCode(pairingNumber);

      console.log('\n================================');
      console.log(' XAVV PAIRING CODE:', code);
      console.log('================================');

      console.log(
        '[Xavv] Buka WhatsApp > Perangkat tertaut > Tautkan perangkat > Tautkan dengan nomor telepon.'
      );

      console.log(
        '[Xavv] Masukkan kode pairing yang ditampilkan.'
      );

      return;
    } catch (error) {
      console.error(
        `[Xavv] Pairing gagal (${attempt}/${DEFAULT_CLI_CONFIG.pairingAttempts}):`,
        error?.message || error
      );

      if (attempt < DEFAULT_CLI_CONFIG.pairingAttempts) {
        await sleep(DEFAULT_CLI_CONFIG.pairingRetryDelayMs);
      }
    }
  }

  console.error(
    '[Xavv] Pairing code belum berhasil diminta. Periksa koneksi dan coba kembali.'
  );
}

function scheduleReconnect() {
  if (stopping || reconnectTimer) return;

  reconnectAttempts += 1;

  const delay = Math.min(
    DEFAULT_CLI_CONFIG.reconnectDelayMs *
      (2 ** Math.min(reconnectAttempts - 1, 5)),
    DEFAULT_CLI_CONFIG.maxReconnectDelayMs
  );

  console.log(
    `[Xavv] Reconnect dalam ${delay} ms (percobaan ${reconnectAttempts})...`
  );

  reconnectTimer = setTimeout(() => {
    reconnectTimer = null;

    start().catch(error => {
      console.error(
        '[Xavv] Reconnect startup error:',
        error?.message || error
      );

      scheduleReconnect();
    });
  }, delay);
}

let closeAuthStorage = null;
let cachedAuthState = null;
let cachedSaveCreds = null;
let authStoragePromise = null;

async function getAuthStorage() {
  if (cachedAuthState && cachedSaveCreds) {
    return { state: cachedAuthState, saveCreds: cachedSaveCreds };
  }

  if (!authStoragePromise) {
    authStoragePromise = (async () => {
      let auth;

      if (DEFAULT_AUTH_STORAGE === 'multi-file') {
        auth = await useMultiFileAuthState(sessionDir);
        console.log('[Xavv] Auth storage: multi-file');
      } else if (DEFAULT_AUTH_STORAGE === 'sqlite') {
        auth = await useSqliteAuthState({
          dbPath: DEFAULT_SQLITE_PATH,
          driver: 'node:sqlite'
        });

        closeAuthStorage = auth.close;
        console.log('[Xavv] Auth storage: SQLite');
        console.log('[Xavv] Database:', DEFAULT_SQLITE_PATH);
      } else {
        throw new Error(
          `XAVV_AUTH_STORAGE tidak dikenal: ${DEFAULT_AUTH_STORAGE}`
        );
      }

      cachedAuthState = auth.state;
      cachedSaveCreds = auth.saveCreds;

      return { state: cachedAuthState, saveCreds: cachedSaveCreds };
    })();
  }

  try {
    return await authStoragePromise;
  } catch (error) {
    authStoragePromise = null;
    throw error;
  }
}

async function start() {
  if (stopping || starting) return;

  starting = true;

  try {
    const { state, saveCreds } = await getAuthStorage();

    if (stopping) return;

    const sock = makeXavvSocket({
      auth: state,
      noSelfSync
    });

    activeSocket = sock;

    sock.ev.on('creds.update', () => {
      credsSaveQueue = credsSaveQueue
        .then(() => saveCreds())
        .catch(error => {
          console.error(
            '[Xavv] Gagal menyimpan kredensial:',
            error?.stack || error?.message || error
          );
          process.exitCode = 1;
        });
    });

    if (pairingNumber && !state.creds.registered) {
      requestPairingCode(sock, state).catch(error => {
        console.error('[Xavv] Pairing handler error:', error?.message || error);
      });
    }

    sock.ev.on('connection.update', update => {
      try {
        const { connection, lastDisconnect, qr } = update ?? {};
        if (stopping) return;

        if (qr && !pairingNumber) {
          console.log('\n[Xavv] Scan QR melalui WhatsApp > Perangkat tertaut > Tautkan perangkat:\n');
          qrcode.generate(qr, { small: true });
        }

        if (connection === 'connecting') {
          console.log('[Xavv] Menghubungkan...');
        }

        if (connection === 'open') {
          if (reconnectTimer) {
            clearTimeout(reconnectTimer);
            reconnectTimer = null;
          }
          reconnectAttempts = 0;
          console.log('[Xavv] Terhubung. Session:', sessionDir);
          console.log('[Xavv] noSelfSync:', noSelfSync);
          console.log('[Xavv] ' + XAVV_CREDIT);
        }

        if (connection !== 'close') return;

        // Abaikan event close dari socket lama jika socket baru sudah aktif.
        if (activeSocket && activeSocket !== sock) {
          console.warn('[Xavv] Event close dari socket lama diabaikan.');
          return;
        }

        if (activeSocket === sock) {
          activeSocket = null;
        }

        const statusCode = lastDisconnect?.error?.output?.statusCode;
        console.error('[Xavv] Koneksi terputus:', statusCode ?? 'unknown');

        if (
          statusCode === DisconnectReason.connectionReplaced ||
          statusCode === DisconnectReason.loggedOut
        ) {
          console.error(
            statusCode === DisconnectReason.connectionReplaced
              ? '[Xavv] Session digunakan oleh koneksi lain. Reconnect otomatis dihentikan.'
              : '[Xavv] Session logout. Pairing ulang diperlukan.'
          );
          stopping = true;
          if (reconnectTimer) {
            clearTimeout(reconnectTimer);
            reconnectTimer = null;
          }
          return;
        }

        scheduleReconnect();
      } catch (error) {
        console.error('[Xavv] Connection listener error:', error?.stack || error?.message || error);
      }
    });

sock.ev.on('messages.upsert', event => {
      try {
        const { messages, type } = event ?? {};
        if (type !== 'notify' || !Array.isArray(messages)) return;

        for (const message of messages) {
          try {
            if (!message?.message || message.key?.fromMe) continue;

            const jid = message.key?.remoteJid ?? 'unknown';
            const parsed = summarizeMessage(message);
            if (!parsed) continue;

            const { messageType, summary } = parsed;
            console.log(
              '[Xavv] Message type: ' + messageType +
              ' | ' + jid + ': ' + summary
            );
          } catch (error) {
            console.error(
              '[Xavv] Message handler error:',
              error?.message || error
            );
          }
        }
      } catch (error) {
        console.error(
          '[Xavv] Messages listener error:',
          error?.stack || error?.message || error
        );
      }
    });

  } finally {
    starting = false;
  }
}

async function main() {
  if (process.argv.includes('--check-auth-storage')) {
    try {
      const { state, saveCreds } = await getAuthStorage();

      console.log('[Xavv] Auth storage test: PASS');
      console.log('[Xavv] State:', Boolean(state));
      console.log('[Xavv] Credentials:', Boolean(state.creds));
      console.log('[Xavv] saveCreds:', typeof saveCreds);
    } finally {
      rl.close();
      if (closeAuthStorage) {
        await closeAuthStorage();
        closeAuthStorage = null;
        console.log('[Xavv] Auth storage berhasil ditutup.');
      }
    }
    return;
  }

  await getPairingNumber();
  rl.close();
  await start();
}

let shutdownPromise = null;

async function shutdown(exitCode = 0) {
  if (shutdownPromise) return shutdownPromise;

  stopping = true;

  shutdownPromise = (async () => {
    if (reconnectTimer) {
      clearTimeout(reconnectTimer);
      reconnectTimer = null;
    }

    rl.close();
    console.log('\n[Xavv] Menghentikan CLI...');

    const sock = activeSocket;
    activeSocket = null;

    if (typeof sock?.destroy === 'function') {
      try {
        await sock.destroy();
        console.log('[Xavv] Socket berhasil dibersihkan.');
      } catch (error) {
        console.error('[Xavv] Cleanup socket gagal:', error?.message || error);
        exitCode = 1;
      }
    }

    if (authStoragePromise) await authStoragePromise.catch(() => {});
    await credsSaveQueue;

    if (closeAuthStorage) {
      try {
        await closeAuthStorage();
        closeAuthStorage = null;
        console.log('[Xavv] Auth storage berhasil ditutup.');
      } catch (error) {
        console.error(
          '[Xavv] Gagal menutup auth storage:',
          error?.message || error
        );
        exitCode = 1;
      }
    }

    if (exitCode !== 0) process.exitCode = exitCode;
  })();

  return shutdownPromise;
}

process.once('SIGINT', () => {
  shutdown(0).catch(error => {
    console.error('[Xavv] Shutdown error:', error);
    process.exitCode = 1;
  });
});

process.once('SIGTERM', () => {
  shutdown(0).catch(error => {
    console.error('[Xavv] Shutdown error:', error);
    process.exitCode = 1;
  });
});

process.once('uncaughtException', error => {
  console.error('[Xavv] Uncaught exception:', error?.stack || error);
  shutdown(1).catch(cleanupError => {
    console.error('[Xavv] Emergency cleanup error:', cleanupError);
    process.exitCode = 1;
  });
});

process.once('unhandledRejection', reason => {
  console.error('[Xavv] Unhandled rejection:', reason?.stack || reason);
  shutdown(1).catch(cleanupError => {
    console.error('[Xavv] Emergency cleanup error:', cleanupError);
    process.exitCode = 1;
  });
});

main().catch(error => {
  console.error(
    '[Xavv] Startup error:',
    error?.stack || error?.message || error
  );

  shutdown(1).catch(cleanupError => {
    console.error('[Xavv] Startup cleanup error:', cleanupError);
    process.exitCode = 1;
  });
});
