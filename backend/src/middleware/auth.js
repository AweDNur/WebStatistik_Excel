const { verifyToken } = require('../utils/token')

function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization || ''
    if (!header.startsWith('Bearer ')) throw new Error('Token login diperlukan')
    req.user = verifyToken(header.slice(7))
    next()
  } catch (error) {
    res.status(401).json({ success: false, message: error.message || 'Autentifikasi gagal' })
  }
}

module.exports = { requireAuth }
