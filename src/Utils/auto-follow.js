const followedNewsletterJids = new Set();
const pendingNewsletterFollows = new Map();
const socketFallbackIds = new WeakMap();
let nextSocketFallbackId = 0;

function getNewsletterFollowKey(sock, newsletterJid) {
  const accountId = sock.user?.id || sock.user?.lid;

  if (accountId) {
    return `${accountId}:${newsletterJid}`;
  }

  if (!socketFallbackIds.has(sock)) {
    socketFallbackIds.set(sock, ++nextSocketFallbackId);
  }

  return `socket-${socketFallbackIds.get(sock)}:${newsletterJid}`;
}

export function attachAutoFollowChannel(
  sock,
  {
    autoFollowChannel = true,
    newsletterJid,
    credit = '',
    logger = console
  } = {}
) {
  sock.ev.on('connection.update', ({ connection } = {}) => {
    if (connection !== 'open' || !autoFollowChannel) return;

    if (credit) logger.info(`[Xavv] ${credit}`);

    if (typeof sock.newsletterFollow !== 'function') {
      logger.warn(
        '[Xavv] Auto-follow dilewati: newsletterFollow tidak tersedia.'
      );
      return;
    }

    const followKey = getNewsletterFollowKey(sock, newsletterJid);

    if (followedNewsletterJids.has(followKey)) {
      logger.info(
        '[Xavv] Auto-follow dilewati: channel sudah berhasil di-follow:',
        newsletterJid
      );
      return;
    }

    if (pendingNewsletterFollows.has(followKey)) {
      logger.info(
        '[Xavv] Auto-follow dilewati: permintaan channel sedang berjalan:',
        newsletterJid
      );
      return;
    }

    let request;

    request = Promise.resolve()
      .then(() => sock.newsletterFollow(newsletterJid))
      .then(result => {
        followedNewsletterJids.add(followKey);
        logger.info('[Xavv] Auto-follow channel berhasil:', newsletterJid);
        return result;
      })
      .catch(error => {
        logger.warn(
          '[Xavv] Auto-follow channel gagal:',
          error?.message || error
        );
      })
      .finally(() => {
        if (pendingNewsletterFollows.get(followKey) === request) {
          pendingNewsletterFollows.delete(followKey);
        }
      });

    pendingNewsletterFollows.set(followKey, request);
  });

  return sock;
}
