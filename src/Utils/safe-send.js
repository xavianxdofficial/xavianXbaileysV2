const socketQueues = new WeakMap();

const DEFAULT_MIN_INTERVAL_MS = 1_000;
const DEFAULT_MAX_PENDING = 10;

function validateSocket(sock) {
  if (
    !sock ||
    typeof sock !== 'object' ||
    typeof sock.sendMessage !== 'function'
  ) {
    throw new TypeError('Socket tidak valid: sendMessage tidak tersedia.');
  }
}

function validateSettings({ minIntervalMs, maxPending }) {
  if (
    !Number.isInteger(minIntervalMs) ||
    minIntervalMs < 0 ||
    minIntervalMs > 60_000
  ) {
    throw new RangeError('minIntervalMs harus antara 0 dan 60000.');
  }

  if (
    !Number.isInteger(maxPending) ||
    maxPending < 1 ||
    maxPending > 100
  ) {
    throw new RangeError('maxPending harus antara 1 dan 100.');
  }
}

function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Send a message through a bounded, per-socket queue.
 * This helper does not replace or modify the upstream sendMessage API.
 */
export function sendXavvMessage(
  sock,
  jid,
  content,
  options = {},
  settings = {}
) {
  validateSocket(sock);

  if (typeof jid !== 'string' || !jid.trim()) {
    throw new TypeError('JID tujuan wajib berupa string yang valid.');
  }

  if (
    options === null ||
    typeof options !== 'object' ||
    Array.isArray(options)
  ) {
    throw new TypeError('Options harus berupa object.');
  }

  if (
    settings === null ||
    typeof settings !== 'object' ||
    Array.isArray(settings)
  ) {
    throw new TypeError('Settings harus berupa object.');
  }

  const {
    minIntervalMs = DEFAULT_MIN_INTERVAL_MS,
    maxPending = DEFAULT_MAX_PENDING
  } = settings;

  validateSettings({ minIntervalMs, maxPending });

  let state = socketQueues.get(sock);

  if (!state) {
    state = {
      queue: Promise.resolve(),
      pending: 0,
      lastStartedAt: 0
    };

    socketQueues.set(sock, state);
  }

  if (state.pending >= maxPending) {
    return Promise.reject(
      new Error('Antrean pengiriman Xavv penuh.')
    );
  }

  state.pending += 1;

  const task = state.queue.then(async () => {
    const elapsed = Date.now() - state.lastStartedAt;
    const remaining = minIntervalMs - elapsed;

    if (remaining > 0) {
      await wait(remaining);
    }

    state.lastStartedAt = Date.now();

    return sock.sendMessage(jid, content, options);
  });

  state.queue = task.then(
    () => undefined,
    () => undefined
  );

  task.then(
    () => {
      state.pending -= 1;
    },
    () => {
      state.pending -= 1;
    }
  );

  return task;
}
