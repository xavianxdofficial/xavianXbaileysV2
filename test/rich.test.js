import test from 'node:test';
import assert from 'node:assert/strict';

import {
  sendXavvReplyButtons,
  sendXavvInteractive,
  sendXavvList,
  sendXavvPoll
} from '../src/Utils/rich.js';

function createSocket() {
  const calls = [];

  return {
    calls,
    sock: {
      async sendMessage(jid, content, options) {
        calls.push({ jid, content, options });
        return { key: { id: 'TEST' } };
      }
    }
  };
}

test('mengirim reply button standar', async () => {
  const { sock, calls } = createSocket();

  await sendXavvReplyButtons(sock, '123@s.whatsapp.net', {
    body: 'Pilih',
    buttons: [{ id: 'yes', text: 'Ya' }]
  });

  assert.equal(calls.length, 1);
  assert.equal(calls[0].content.replyButtons.buttons[0].id, 'yes');
});

test('menerima reply button protobuf', async () => {
  const { sock, calls } = createSocket();

  await sendXavvReplyButtons(sock, '123@s.whatsapp.net', {
    body: 'Pilih',
    buttons: [{
      buttonId: 'yes',
      buttonText: { displayText: 'Ya' },
      type: 1
    }]
  });

  assert.equal(calls.length, 1);
});

test('menolak reply button tanpa id dan text', async () => {
  const { sock } = createSocket();

  await assert.rejects(
    sendXavvReplyButtons(sock, '123@s.whatsapp.net', {
      body: 'Pilih',
      buttons: [{ id: '', text: '' }]
    }),
    TypeError
  );
});

test('menolak carousel tanpa media header', async () => {
  const { sock } = createSocket();

  await assert.rejects(
    sendXavvInteractive(sock, '123@s.whatsapp.net', {
      carousel: {
        cards: [{
          header: { title: 'Card' },
          buttons: [{ name: 'quick_reply' }]
        }]
      }
    }),
    TypeError
  );
});

test('menerima carousel dengan image header', async () => {
  const { sock, calls } = createSocket();

  await sendXavvInteractive(sock, '123@s.whatsapp.net', {
    carousel: {
      cards: [{
        header: { image: { url: 'https://example.com/image.jpg' } },
        buttons: [{ name: 'quick_reply' }]
      }]
    }
  });

  assert.equal(calls.length, 1);
});

test('menerima list row dengan id standar', async () => {
  const { sock, calls } = createSocket();

  await sendXavvList(sock, '123@s.whatsapp.net', {
    body: 'Menu',
    buttonText: 'Buka',
    sections: [{
      title: 'Pilihan',
      rows: [{ id: 'one', title: 'Satu' }]
    }]
  });

  assert.equal(calls.length, 1);
});

test('menerima list row dengan rowId protobuf', async () => {
  const { sock, calls } = createSocket();

  await sendXavvList(sock, '123@s.whatsapp.net', {
    body: 'Menu',
    buttonText: 'Buka',
    sections: [{
      title: 'Pilihan',
      rows: [{ rowId: 'one', title: 'Satu' }]
    }]
  });

  assert.equal(calls.length, 1);
});

test('menolak list row tanpa id', async () => {
  const { sock } = createSocket();

  await assert.rejects(
    sendXavvList(sock, '123@s.whatsapp.net', {
      body: 'Menu',
      buttonText: 'Buka',
      sections: [{
        title: 'Pilihan',
        rows: [{ title: 'Satu' }]
      }]
    }),
    TypeError
  );
});

test('mengirim poll dengan pilihan valid', async () => {
  const { sock, calls } = createSocket();

  await sendXavvPoll(sock, '123@s.whatsapp.net', {
    name: 'Polling',
    values: ['A', 'B'],
    selectableCount: 1
  });

  assert.equal(calls.length, 1);
});

test('menolak poll dengan pilihan duplikat', async () => {
  const { sock } = createSocket();

  await assert.rejects(
    sendXavvPoll(sock, '123@s.whatsapp.net', {
      name: 'Polling',
      values: ['A', 'A']
    }),
    TypeError
  );
});

test('menolak socket yang tidak valid', async () => {
  await assert.rejects(
    sendXavvPoll({}, '123@s.whatsapp.net', {
      name: 'Polling',
      values: ['A', 'B']
    }),
    TypeError
  );
});
