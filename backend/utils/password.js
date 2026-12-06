const crypto = require('crypto');
const { promisify } = require('util');

const scrypt = promisify(crypto.scrypt);
const HASH_PREFIX = 'scrypt';
const KEY_LENGTH = 64;

async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const key = await scrypt(password, salt, KEY_LENGTH);
  return `${HASH_PREFIX}$${salt}$${Buffer.from(key).toString('hex')}`;
}

function isPasswordHashed(passwordHash) {
  return typeof passwordHash === 'string' && passwordHash.startsWith(`${HASH_PREFIX}$`);
}

async function verifyPassword(password, passwordHash) {
  if (typeof password !== 'string' || typeof passwordHash !== 'string') return false;

  if (!isPasswordHashed(passwordHash)) {
    const suppliedDigest = crypto.createHash('sha256').update(password).digest();
    const storedDigest = crypto.createHash('sha256').update(passwordHash).digest();
    return crypto.timingSafeEqual(suppliedDigest, storedDigest);
  }

  const [, salt, hashHex] = passwordHash.split('$');
  if (!salt || !hashHex || !/^[0-9a-f]+$/i.test(hashHex) || hashHex.length % 2 !== 0) return false;

  const expectedKey = Buffer.from(hashHex, 'hex');
  if (expectedKey.length !== KEY_LENGTH) return false;
  const actualKey = Buffer.from(await scrypt(password, salt, expectedKey.length));
  return actualKey.length === expectedKey.length && crypto.timingSafeEqual(actualKey, expectedKey);
}

module.exports = { hashPassword, isPasswordHashed, verifyPassword };
