const crypto = require('crypto')

const KEY_LENGTH = 64

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex')
  const hash = crypto.scryptSync(password, salt, KEY_LENGTH).toString('hex')
  return `scrypt$${salt}$${hash}`
}

function verifyPassword(password, encoded) {
  const [, salt, storedHash] = String(encoded || '').split('$')
  if (!salt || !storedHash) return false

  const derivedHash = crypto.scryptSync(password, salt, KEY_LENGTH).toString('hex')
  const storedBuffer = Buffer.from(storedHash, 'hex')
  const derivedBuffer = Buffer.from(derivedHash, 'hex')

  return storedBuffer.length === derivedBuffer.length &&
    crypto.timingSafeEqual(storedBuffer, derivedBuffer)
}

module.exports = { hashPassword, verifyPassword }
