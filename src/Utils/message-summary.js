import {
  extractMessageContent,
  getContentType
} from 'baileys-upstream';

/**
 * Membuat ringkasan WAMessage untuk CLI.
 * Tidak mengubah atau mengirim pesan.
 */
export function summarizeMessage(message) {
  if (!message?.message || message.key?.fromMe) {
    return null;
  }

  const jid = message.key?.remoteJid ?? 'unknown';
  const content = extractMessageContent(message.message)
    ?? message.message;
  const messageType = getContentType(content) ?? 'unknown';
  const payload = content[messageType] ?? {};

  let summary = '';

  switch (messageType) {
    case 'conversation':
      summary = content.conversation;
      break;

    case 'extendedTextMessage':
      summary = payload.text ?? '';
      break;

    case 'imageMessage':
    case 'videoMessage':
    case 'audioMessage':
    case 'documentMessage':
    case 'stickerMessage':
      summary = payload.caption
        ? 'Caption: ' + payload.caption
        : '[' + messageType + ']';
      break;

    case 'ptvMessage':
      summary = '[Video PTV]';
      break;

    case 'pollCreationMessage':
    case 'pollCreationMessageV2':
    case 'pollCreationMessageV3':
      summary = 'Polling: ' + (payload.name ?? '(tanpa judul)');
      break;

    case 'pollUpdateMessage':
      summary = '[Pembaruan polling]';
      break;

    case 'locationMessage':
    case 'liveLocationMessage':
      summary = 'Lokasi: ' +
        (payload.degreesLatitude ?? '?') + ', ' +
        (payload.degreesLongitude ?? '?');
      break;

    case 'requestLocationMessage':
      summary = '[Permintaan berbagi lokasi]';
      break;

    case 'contactMessage':
      summary = 'Kontak: ' +
        (payload.displayName ?? '(tanpa nama)');
      break;

    case 'contactsArrayMessage':
      summary = 'Daftar kontak: ' +
        (payload.contacts?.length ?? 0);
      break;

    case 'reactionMessage':
      summary = 'Reaksi: ' + (payload.text ?? '');
      break;

    case 'buttonsResponseMessage':
      summary = payload.selectedDisplayText ??
        payload.selectedButtonId ?? '[Tombol dipilih]';
      break;

    case 'templateButtonReplyMessage':
      summary = payload.selectedDisplayText ??
        payload.selectedId ?? '[Template button]';
      break;

    case 'listResponseMessage':
      summary = payload.title ??
        payload.singleSelectReply?.selectedRowId ??
        '[List response]';
      break;

    case 'interactiveResponseMessage':
      summary = '[Interactive response]';
      break;

    case 'eventMessage':
      summary = 'Event: ' + (payload.name ?? '(tanpa nama)');
      break;

    case 'productMessage':
      summary = 'Produk: ' +
        (payload.product?.title ?? '(tanpa judul)');
      break;

    case 'groupInviteMessage':
      summary = 'Undangan grup: ' +
        (payload.groupName ?? '(tanpa nama grup)');
      break;

    case 'requestPhoneNumberMessage':
      summary = '[Permintaan nomor telepon]';
      break;

    case 'pinInChatMessage':
      summary = '[Pesan pin di chat]';
      break;

    case 'keepInChatMessage':
      summary = '[Pesan disimpan di chat]';
      break;

    case 'albumMessage':
      summary = '[Album media]';
      break;

    case 'protocolMessage':
      summary = '[Peristiwa protokol pesan]';
      break;

    case 'newsletterAdminInviteMessage':
      summary = '[Undangan admin channel]';
      break;

    default:
      summary = '[' + messageType + ']';
  }

  return { jid, messageType, summary };
}
