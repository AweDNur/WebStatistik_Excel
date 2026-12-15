const crypto = require('crypto')

const secret = process.env.AUTH_SECRET || 'change-this-secret-in-env'

function base64Url(value) {
  return Buffer.from(value).toString('base64url')
}

function createToken(payload, expiresInSeconds = 60 * 60 * 8) {
  const header = base64Url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
  const body = base64Url(JSON.stringify({ ...payload, exp: Math.floor(Date.now() / 1000) + expiresInSeconds }))
  const unsigned = `${header}.${body}`
  const signature = crypto.createHmac('sha256', secret).update(unsigned).digest('base64url')
  return `${unsigned}.${signature}`
}

function verifyToken(token) {
  const [header, body, signature] = String(token || '').split('.')
  if (!header || !body || !signature) throw new Error('Token tidak valid')

  const expected = crypto.createHmac('sha256', secret).update(`${header}.${body}`).digest('base64url')
  if (signature.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) {
    throw new Error('Token tidak valid')
  }

  const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'))
  if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) throw new Error('Token kedaluwarsa')
  return payload
}

module.exports = { createToken, verifyToken }
