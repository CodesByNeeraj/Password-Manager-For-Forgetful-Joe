// The vault file: everything in it is encrypted with a key derived from the master password.
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { UserError } = require('./errors.js');

const KDF = { N: 2 ** 17, r: 8, p: 1 };
const TAG_BYTES = 16;

function deriveKey(password, salt, { N, r, p }) {
  return crypto.scryptSync(password, salt, 32, { N, r, p, maxmem: 256 * 1024 * 1024 });
}

function seal(password, data) {
  const salt = crypto.randomBytes(16);
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', deriveKey(password, salt, KDF), iv);
  const encrypted = Buffer.concat([cipher.update(JSON.stringify(data), 'utf8'), cipher.final()]);
  return JSON.stringify({
    version: 1,
    kdf: { ...KDF, salt: salt.toString('base64') },
    iv: iv.toString('base64'),
    tag: cipher.getAuthTag().toString('base64'),
    data: encrypted.toString('base64'),
  });
}

function flush(target, flags, contents) {
  const handle = fs.openSync(target, flags, 0o600);
  try {
    if (contents !== undefined) fs.writeFileSync(handle, contents);
    fs.fsyncSync(handle);
  } finally {
    fs.closeSync(handle);
  }
}

// Puts a fully written file in place, so a crash cannot leave half a vault behind.
function writeSafely(file, contents, place) {
  const temporary = `${file}.${process.pid}.tmp`;
  try {
    flush(temporary, 'wx', contents);
    place(temporary, file);
    // Windows cannot flush a directory.
    if (process.platform !== 'win32') flush(path.dirname(file), 'r');
  } finally {
    fs.rmSync(temporary, { force: true });
  }
}

function createVault(file, password, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 });
  try {
    // Unlike a rename, a link never replaces an existing file.
    writeSafely(file, seal(password, data), fs.linkSync);
  } catch (error) {
    if (error.code === 'EEXIST') throw new UserError('A vault already exists');
    throw error;
  }
}

function openVault(file, password) {
  const stored = JSON.parse(fs.readFileSync(file, 'utf8'));
  const bytes = (text) => Buffer.from(text, 'base64');
  const key = deriveKey(password, bytes(stored.kdf.salt), stored.kdf);
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, bytes(stored.iv), {
    authTagLength: TAG_BYTES,
  });
  try {
    decipher.setAuthTag(bytes(stored.tag));
    const plain = Buffer.concat([decipher.update(bytes(stored.data)), decipher.final()]);
    return JSON.parse(plain.toString('utf8'));
  } catch {
    throw new UserError('Wrong master password');
  }
}

function saveVault(file, password, data) {
  // Write through a symlink, so that the link is kept and its target updated.
  const target = fs.existsSync(file) ? fs.realpathSync(file) : file;
  writeSafely(target, seal(password, data), fs.renameSync);
}

module.exports = { createVault, openVault, saveVault };
