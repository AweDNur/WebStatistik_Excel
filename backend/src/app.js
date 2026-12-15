
require('dotenv').config()

const express = require('express')
const cors = require('cors')
const path = require('path')
const pool = require('./config/database')
const excelRoutes = require('./routes/excelRoutes')
const authRoutes = require('./routes/authRoutes')
const contentRoutes = require('./routes/contentRoutes')

const app = express()

app.use(cors({
  origin: 'http://localhost:5173',
}))

app.use(express.json())
app.use('/uploads', express.static(path.join(__dirname, '../uploads')))

app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1')

    res.json({
      success: true,
      message: 'Backend dan MySQL terhubung',
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Koneksi MySQL gagal',
    })
  }
})

app.use('/api/excel', excelRoutes)
app.use('/api/auth', authRoutes)
app.use('/api/content', contentRoutes)

app.use((error, req, res, next) => {
  res.status(400).json({
    success: false,
    message: error.message || 'Terjadi kesalahan',
  })
})

module.exports = app
