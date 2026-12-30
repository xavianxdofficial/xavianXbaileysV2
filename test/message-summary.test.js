import test from 'node:test';
import assert from 'node:assert/strict';
import { summarizeMessage } from '../src/Utils/message-summary.js';

const jid = '628123456789@s.whatsapp.net';

function makeMessage(content, options = {}) {
  return {
    key: {
      remoteJid: jid,
      fromMe: false,
      ...options
    },
    message: content
  };
}

const cases = [
  [{ conversation: 'Halo Xavv' }, 'conversation', 'Halo Xavv'],
  [{ extendedTextMessage: { text: 'Teks panjang' } }, 'extendedTextMessage', 'Teks panjang'],
  [{ imageMessage: { caption: 'Foto tes' } }, 'imageMessage', 'Caption: Foto tes'],
  [{ videoMessage: {} }, 'videoMessage', '[videoMessage]'],
  [{ audioMessage: {} }, 'audioMessage', '[audioMessage]'],
  [{ documentMessage: {} }, 'documentMessage', '[documentMessage]'],
  [{ stickerMessage: {} }, 'stickerMessage', '[stickerMessage]'],
  [{ ptvMessage: {} }, 'ptvMessage', '[Video PTV]'],
  [{ pollCreationMessage: { name: 'Polling tes' } }, 'pollCreationMessage', 'Polling: Polling tes'],
  [{ pollUpdateMessage: {} }, 'pollUpdateMessage', '[Pembaruan polling]'],
  [{ locationMessage: { degreesLatitude: -6.2, degreesLongitude: 106.8 } }, 'locationMessage', 'Lokasi: -6.2, 106.8'],
  [{ requestLocationMessage: {} }, 'requestLocationMessage', '[Permintaan berbagi lokasi]'],
  [{ contactMessage: { displayName: 'Kontak tes' } }, 'contactMessage', 'Kontak: Kontak tes'],
  [{ contactsArrayMessage: { contacts: [{}, {}] } }, 'contactsArrayMessage', 'Daftar kontak: 2'],
  [{ reactionMessage: { text: '👍' } }, 'reactionMessage', 'Reaksi: 👍'],
  [{ buttonsResponseMessage: { selectedDisplayText: 'Pilihan A' } }, 'buttonsResponseMessage', 'Pilihan A'],
  [{ templateButtonReplyMessage: { selectedId: 'pilihan-b' } }, 'templateButtonReplyMessage', 'pilihan-b'],
  [{ listResponseMessage: { title: 'Baris A' } }, 'listResponseMessage', 'Baris A'],
  [{ interactiveResponseMessage: {} }, 'interactiveResponseMessage', '[Interactive response]'],
  [{ eventMessage: { name: 'Event tes' } }, 'eventMessage', 'Event: Event tes'],
  [{ productMessage: { product: { title: 'Produk tes' } } }, 'productMessage', 'Produk: Produk tes'],
  [{ groupInviteMessage: { groupName: 'Grup tes' } }, 'groupInviteMessage', 'Undangan grup: Grup tes'],
  [{ requestPhoneNumberMessage: {} }, 'requestPhoneNumberMessage', '[Permintaan nomor telepon]'],
  [{ pinInChatMessage: {} }, 'pinInChatMessage', '[Pesan pin di chat]'],
  [{ keepInChatMessage: {} }, 'keepInChatMessage', '[Pesan disimpan di chat]'],
  [{ albumMessage: {} }, 'albumMessage', '[Album media]'],
  [{ protocolMessage: {} }, 'protocolMessage', '[Peristiwa protokol pesan]'],
  [{ newsletterAdminInviteMessage: {} }, 'newsletterAdminInviteMessage', '[Undangan admin channel]']
];

for (const [content, expectedType, expectedSummary] of cases) {
  test('meringkas ' + expectedType, () => {
    const result = summarizeMessage(makeMessage(content));

    assert.equal(result.messageType, expectedType);
    assert.equal(result.summary, expectedSummary);
    assert.equal(result.jid, jid);
  });
}

test('mengabaikan pesan kosong', () => {
  assert.equal(summarizeMessage(null), null);
  assert.equal(summarizeMessage({ key: {}, message: null }), null);
});

test('mengabaikan pesan dari akun sendiri', () => {
  assert.equal(
    summarizeMessage(makeMessage(
      { conversation: 'Pesan sendiri' },
      { fromMe: true }
    )),
    null
  );
});

test('menangani tipe pesan yang belum dikenal', () => {
  const result = summarizeMessage(
    makeMessage({ futureMessageType: { value: true } })
  );

  assert.equal(result.messageType, 'futureMessageType');
  assert.equal(result.summary, '[futureMessageType]');
});

test('mengenali pesan di dalam ephemeral wrapper', () => {
  const result = summarizeMessage(makeMessage({
    ephemeralMessage: {
      message: {
        conversation: 'Pesan sementara'
      }
    }
  }));

  assert.equal(result?.messageType, 'conversation');
  assert.equal(result?.summary, 'Pesan sementara');
});
