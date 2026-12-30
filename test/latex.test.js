import test from 'node:test';
import assert from 'node:assert/strict';
import {
  renderLatex,
  sendLatex,
  sendLatexImage,
  sendLatexInlineImage
} from '../src/Utils/latex.js';

function createMockSocket() {
  return {
    calls: [],
    async sendMessage(jid, content, options) {
      this.calls.push({ jid, content, options });
      return { key: { id: 'test-message' } };
    }
  };
}

test('renderLatex menghasilkan PNG', async () => {
  const buffer = await renderLatex('x^2 + y^2 = z^2');
  assert.ok(Buffer.isBuffer(buffer));
  assert.ok(buffer.length > 100);
});

test('sendLatex mengirim ekspresi sebagai teks', async () => {
  const sock = createMockSocket();
  await sendLatex(sock, '123@s.whatsapp.net', 'x^2');
  assert.equal(sock.calls[0].content.text, '\\[x^2\\]');
});

test('sendLatexImage mengirim buffer PNG', async () => {
  const sock = createMockSocket();
  await sendLatexImage(sock, '123@s.whatsapp.net', 'x^2');
  assert.ok(Buffer.isBuffer(sock.calls[0].content.image));
});

test('sendLatexInlineImage mengirim gambar dengan caption', async () => {
  const sock = createMockSocket();
  await sendLatexInlineImage(
    sock,
    '123@s.whatsapp.net',
    'x^2',
    'Hasil rumus'
  );
  assert.ok(Buffer.isBuffer(sock.calls[0].content.image));
  assert.equal(sock.calls[0].content.caption, 'Hasil rumus');
});

test('renderLatex menolak ekspresi kosong', async () => {
  await assert.rejects(renderLatex(''), TypeError);
});
