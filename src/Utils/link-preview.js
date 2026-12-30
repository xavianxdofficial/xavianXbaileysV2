export async function sendLinkPreview(
  sock,
  jid,
  url,
  options = {}
) {
  if (!sock || typeof sock.sendMessage !== 'function') {
    throw new TypeError('Socket tidak valid');
  }

  if (typeof jid !== 'string' || !jid.trim()) {
    throw new TypeError('JID tujuan tidak valid');
  }

  if (!url || typeof url !== 'string' || !/^https?:\/\/\S+$/i.test(url)) {
    throw new TypeError('URL harus berupa HTTP atau HTTPS yang valid');
  }

  if (!options || typeof options !== 'object' || Array.isArray(options)) {
    throw new TypeError('Options harus berupa object');
  }

  const text = options.text
    ? `${options.text}\n${url}`
    : url;

  return sock.sendMessage(
    jid,
    { text },
    options.sendOptions || {}
  );
}

export default sendLinkPreview;
