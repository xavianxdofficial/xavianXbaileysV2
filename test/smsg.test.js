import test from 'node:test';
import assert from 'node:assert/strict';
import { smsg } from '../src/Utils/smsg.js';

test('smsg membaca pesan teks', () => {
  const result = smsg({}, {
    key: {
      id: 'TEST001',
      remoteJid: '628123456789@s.whatsapp.net'
    },
    message: { conversation: 'Halo Xavv V2' }
  });

  assert.equal(result.id, 'TEST001');
  assert.equal(result.body, 'Halo Xavv V2');
  assert.equal(result.mtype, 'conversation');
});

test('smsg mengenali owner', () => {
  const result = smsg(
    { user: { id: '628123456789@s.whatsapp.net' } },
    {
      key: {
        remoteJid: '628123456789@s.whatsapp.net'
      },
      message: { conversation: 'Test' }
    }
  );

  assert.equal(result.isOwner, true);
});

test('smsg mengenali pesan grup', () => {
  const result = smsg({}, {
    key: {
      remoteJid: '123456@g.us',
      participant: '628123456789@s.whatsapp.net'
    },
    message: { conversation: 'Test grup' }
  });

  assert.equal(result.isGroup, true);
  assert.equal(result.sender, '628123456789@s.whatsapp.net');
});

test('smsg menolak pesan tidak valid', () => {
  assert.throws(() => smsg({}, null), TypeError);
});

test('smsg mempertahankan informasi pesan asli', () => {
  const original = {
    key: { id: 'TEST002', remoteJid: '628123@s.whatsapp.net' },
    message: { conversation: 'Test' },
    pushName: 'Tester'
  };

  const result = smsg({}, original);

  assert.equal(result.pushName, 'Tester');
  assert.equal(result.key, original.key);
});
