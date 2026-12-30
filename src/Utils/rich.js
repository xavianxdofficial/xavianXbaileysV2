function validateSocket(sock, jid) {
  if (!sock || typeof sock.sendMessage !== 'function') {
    throw new TypeError('Socket tidak valid: sendMessage tidak tersedia.');
  }

  if (typeof jid !== 'string' || !jid.trim()) {
    throw new TypeError('JID tujuan wajib berupa string yang valid.');
  }
}

function validateOptions(options) {
  if (
    options === null ||
    typeof options !== 'object' ||
    Array.isArray(options)
  ) {
    throw new TypeError('Options harus berupa object.');
  }
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

export async function sendXavvReplyButtons(sock, jid, content, options = {}) {
  validateSocket(sock, jid);
  validateOptions(options);

  if (
    !content ||
    !isNonEmptyString(content.body) ||
    !Array.isArray(content.buttons) ||
    content.buttons.length === 0
  ) {
    throw new TypeError('Reply buttons membutuhkan body dan minimal satu tombol.');
  }

  for (const button of content.buttons) {
    if (
      !button ||
      !(
        (isNonEmptyString(button.id) && isNonEmptyString(button.text)) ||
        (
          isNonEmptyString(button.buttonId) &&
          button.buttonText &&
          typeof button.buttonText === 'object' &&
          isNonEmptyString(button.buttonText.displayText)
        )
      )
    ) {
      throw new TypeError('Setiap reply button membutuhkan id dan text.');
    }
  }

  return sock.sendMessage(jid, {
    replyButtons: content
  }, options);
}

export async function sendXavvInteractive(sock, jid, content, options = {}) {
  validateSocket(sock, jid);
  validateOptions(options);

  if (!content || typeof content !== 'object') {
    throw new TypeError('Interactive content harus berupa object.');
  }

  const hasNativeFlow = content.nativeFlow !== undefined;
  const hasCarousel = content.carousel !== undefined;

  if (hasNativeFlow === hasCarousel) {
    throw new TypeError('Interactive harus memiliki nativeFlow atau carousel, bukan keduanya.');
  }

  if (hasNativeFlow) {
    if (
      !Array.isArray(content.nativeFlow.buttons) ||
      content.nativeFlow.buttons.length === 0
    ) {
      throw new TypeError('Native flow membutuhkan minimal satu tombol.');
    }
  }

  if (hasCarousel) {
    if (
      !Array.isArray(content.carousel.cards) ||
      content.carousel.cards.length === 0
    ) {
      throw new TypeError('Carousel membutuhkan minimal satu card.');
    }

    for (const card of content.carousel.cards) {
      if (
        !card ||
          !card.header ||
          (!card.header.image && !card.header.video) ||
          !Array.isArray(card.buttons) ||
        card.buttons.length === 0
      ) {
        throw new TypeError('Setiap carousel card membutuhkan header dan tombol.');
      }
    }
  }

  return sock.sendMessage(jid, {
    interactive: content
  }, options);
}

export async function sendXavvList(sock, jid, content, options = {}) {
  validateSocket(sock, jid);
  validateOptions(options);

  if (
    !content ||
    !isNonEmptyString(content.body) ||
    !isNonEmptyString(content.buttonText) ||
    !Array.isArray(content.sections) ||
    content.sections.length === 0
  ) {
    throw new TypeError('List membutuhkan body, buttonText, dan minimal satu section.');
  }

  for (const section of content.sections) {
    if (
      !section ||
      !Array.isArray(section.rows) ||
      section.rows.length === 0
    ) {
      throw new TypeError('Setiap list section membutuhkan minimal satu row.');
    }

    for (const row of section.rows) {
      if (
        !row ||
          !(
            isNonEmptyString(row.id) ||
            isNonEmptyString(row.rowId)
          ) ||
          !isNonEmptyString(row.title)
      ) {
        throw new TypeError('Setiap list row membutuhkan id dan title.');
      }
    }
  }

  return sock.sendMessage(jid, {
    list: content
  }, options);
}

export async function sendXavvPoll(sock, jid, content, options = {}) {
  validateSocket(sock, jid);
  validateOptions(options);

  if (
    !content ||
    !isNonEmptyString(content.name) ||
    !Array.isArray(content.values) ||
    content.values.length < 2
  ) {
    throw new TypeError('Poll membutuhkan nama dan minimal dua pilihan.');
  }

  if (!content.values.every(isNonEmptyString)) {
    throw new TypeError('Semua pilihan poll harus berupa teks yang tidak kosong.');
  }

  if (new Set(content.values).size !== content.values.length) {
    throw new TypeError('Pilihan poll tidak boleh duplikat.');
  }

  if (content.selectableCount !== undefined) {
    if (
      !Number.isInteger(content.selectableCount) ||
      content.selectableCount < 1 ||
      content.selectableCount > content.values.length
    ) {
      throw new RangeError('selectableCount harus antara 1 dan jumlah pilihan.');
    }
  }

  return sock.sendMessage(jid, {
    poll: content
  }, options);
}

export async function sendRichMessage(sock, jid, text, options = {}) {
  validateSocket(sock, jid);
  validateOptions(options);

  if (typeof text !== 'string' || !text.trim()) {
    throw new TypeError('Teks pesan tidak boleh kosong.');
  }

  return sock.sendMessage(jid, { text }, options);
}

export default sendRichMessage;

function createNativeButton(name, params) {
  return {
    name,
    buttonParamsJson: JSON.stringify(params)
  };
}

async function sendNativeFlow(sock, jid, text, buttons, options = {}) {
  validateSocket(sock, jid);
  validateOptions(options);

  if (!isNonEmptyString(text)) {
    throw new TypeError('Teks pesan tidak boleh kosong.');
  }

  if (!Array.isArray(buttons) || buttons.length === 0) {
    throw new TypeError('Buttons harus berupa array yang tidak kosong.');
  }

  const interactive = {
    body: { text },
    nativeFlow: { buttons }
  };

  if (isNonEmptyString(options.footer)) {
    interactive.footer = { text: options.footer };
  }

  return sock.sendMessage(
    jid,
    { interactive },
    options.sendOptions || {}
  );
}

export async function sendQuickReplyButtons(
  sock, jid, text, buttons, options = {}
) {
  if (!Array.isArray(buttons)) {
    throw new TypeError('Buttons harus berupa array.');
  }

  const nativeButtons = buttons.map(button => {
    if (!isNonEmptyString(button?.id) || !isNonEmptyString(button?.text)) {
      throw new TypeError('Setiap tombol membutuhkan id dan text.');
    }

    return createNativeButton('quick_reply', {
      display_text: button.text,
      id: button.id
    });
  });

  return sendNativeFlow(sock, jid, text, nativeButtons, options);
}

export async function sendUrlButton(
  sock, jid, text, label, url, options = {}
) {
  if (typeof url !== 'string' || !/^https?:\/\//i.test(url)) {
    throw new TypeError('URL harus menggunakan HTTP atau HTTPS.');
  }

  return sendNativeFlow(sock, jid, text, [
    createNativeButton('cta_url', {
      display_text: label,
      url
    })
  ], options);
}

export async function sendCallButton(
  sock, jid, text, label, phoneNumber, options = {}
) {
  if (!isNonEmptyString(phoneNumber)) {
    throw new TypeError('Nomor telepon tidak valid.');
  }

  return sendNativeFlow(sock, jid, text, [
    createNativeButton('cta_call', {
      display_text: label,
      phone_number: phoneNumber
    })
  ], options);
}

export async function sendCopyButton(
  sock, jid, text, label, copyCode, options = {}
) {
  if (!isNonEmptyString(copyCode)) {
    throw new TypeError('Teks yang akan disalin tidak valid.');
  }

  return sendNativeFlow(sock, jid, text, [
    createNativeButton('cta_copy', {
      display_text: label,
      copy_code: copyCode
    })
  ], options);
}

export async function sendInteractiveMessage(
  sock,
  jid,
  interactive,
  options = {}
) {
  validateSocket(sock, jid);
  validateOptions(options);

  if (!interactive || typeof interactive !== 'object' || Array.isArray(interactive)) {
    throw new TypeError('Interactive options harus berupa objek.');
  }

  const hasNativeFlow = Boolean(interactive.nativeFlow);
  const hasCarousel = Boolean(interactive.carousel);

  if (hasNativeFlow === hasCarousel) {
    throw new TypeError('Isi tepat satu: nativeFlow atau carousel.');
  }

  return sock.sendMessage(jid, { interactive }, options);
}
