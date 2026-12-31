const { test, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createVault, openVault, saveVault } = require('../src/vault.js');

let dir;
let file;
beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pm-unit-'));
  file = path.join(dir, 'sub', 'vault.json');
});
afterEach(() => fs.rmSync(dir, { recursive: true, force: true }));

const FAKE = 'not-a-real-password';
const data = { answer: 'ipoh', accounts: [{ name: 'google', password: FAKE }] };

test('what is saved can be opened again with the same password', () => {
  createVault(file, 'correct-horse', { answer: 'ipoh', accounts: [] });
  saveVault(file, 'correct-horse', data);
  assert.deepEqual(openVault(file, 'correct-horse'), data);
});

test('a wrong password is refused', () => {
  createVault(file, 'correct-horse', data);
  assert.throws(() => openVault(file, 'wrong-horse'), /Wrong master password/);
});

test('a tampered file is refused', () => {
  createVault(file, 'correct-horse', data);
  const stored = JSON.parse(fs.readFileSync(file, 'utf8'));
  const bytes = Buffer.from(stored.data, 'base64');
  bytes[0] ^= 1;
  stored.data = bytes.toString('base64');
  fs.writeFileSync(file, JSON.stringify(stored));
  assert.throws(() => openVault(file, 'correct-horse'), /Wrong master password/);
});

test('nothing readable is written to the file', () => {
  createVault(file, 'correct-horse', data);
  const text = fs.readFileSync(file, 'utf8');
  for (const secret of ['google', FAKE, 'ipoh', 'correct-horse']) {
    assert.ok(!text.includes(secret), secret);
  }
});

test('the file is readable by its owner only', () => {
  createVault(file, 'correct-horse', data);
  assert.equal(fs.statSync(file).mode & 0o777, 0o600);
  saveVault(file, 'correct-horse', data);
  assert.equal(fs.statSync(file).mode & 0o777, 0o600);
});

test('an existing vault is not overwritten', () => {
  createVault(file, 'correct-horse', data);
  assert.throws(() => createVault(file, 'other', data), /A vault already exists/);
  assert.deepEqual(openVault(file, 'correct-horse'), data);
});
