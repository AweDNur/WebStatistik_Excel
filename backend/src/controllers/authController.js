const pool = require('../config/database')
const { verifyPassword } = require('../utils/password')
const { createToken } = require('../utils/token')

exports.login = async (req, res) => {
  const { email, password } = req.body || {}
  if (!email || !password) return res.status(400).json({ success: false, message: 'Email dan password wajib diisi' })

  const [rows] = await pool.query(
    'SELECT id, name, email, password_hash, role FROM users WHERE email = ? LIMIT 1',
    [email.trim().toLowerCase()],
  )
  const user = rows[0]
  if (!user || !verifyPassword(password, user.password_hash)) {
    return res.status(401).json({ success: false, message: 'Email atau password salah' })
  }

  const token = createToken({ sub: user.id, email: user.email, role: user.role, name: user.name })
  res.json({
    success: true,
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  })
}

exports.me = async (req, res) => {
  const [rows] = await pool.query('SELECT id, name, email, role FROM users WHERE id = ? LIMIT 1', [req.user.sub])
  if (!rows[0]) return res.status(404).json({ success: false, message: 'User tidak ditemukan' })
  res.json({ success: true, user: rows[0] })
}
