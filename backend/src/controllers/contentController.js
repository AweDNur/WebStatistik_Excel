const pool = require('../config/database')

function fileUrl(req, file) {
  return file ? `${req.protocol}://${req.get('host')}/uploads/${file.destination.split('uploads\\').pop().replaceAll('\\', '/')}/${file.filename}` : null
}

function fileUrls(req, files = []) {
  return files.map((file) => fileUrl(req, file)).filter(Boolean)
}

function slugify(value) {
  return String(value).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

function requireNumericId(req, res) {
  if (!/^\d+$/.test(String(req.params.id))) {
    res.status(400).json({ success: false, message: 'ID database tidak valid' })
    return false
  }
  return true
}

exports.listUmkm = async (req, res) => {
  const [rows] = await pool.query('SELECT id, name, category, description, image_url, gallery_json, created_at, updated_at FROM umkm ORDER BY updated_at DESC, id DESC')
  res.json({ success: true, data: rows.map((row) => ({ ...row, gallery: row.gallery_json || [] })) })
}

exports.createUmkm = async (req, res) => {
  const { name, category, description, image_url } = req.body
  if (!name || !description) return res.status(400).json({ success: false, message: 'Nama dan deskripsi UMKM wajib diisi' })
  const uploadedGallery = fileUrls(req, req.files)
  const gallery = uploadedGallery.length ? uploadedGallery : JSON.parse(req.body.gallery_json || '[]')
  const imageUrl = gallery[0] || image_url || null
  const [result] = await pool.query('INSERT INTO umkm (name, category, description, image_url, gallery_json, created_by) VALUES (?, ?, ?, ?, ?, ?)', [name, category || null, description, imageUrl, JSON.stringify(gallery), req.user.sub])
  res.status(201).json({ success: true, id: result.insertId })
}

exports.updateUmkm = async (req, res) => {
  if (!requireNumericId(req, res)) return
  const { name, category, description, image_url } = req.body
  const uploadedGallery = fileUrls(req, req.files)
  const submittedGallery = JSON.parse(req.body.gallery_json || '[]')
  const gallery = uploadedGallery.length ? [...submittedGallery, ...uploadedGallery] : submittedGallery
  const imageUrl = gallery[0] || image_url || null
  const galleryJson = gallery.length ? JSON.stringify(gallery) : null
  const [result] = await pool.query('UPDATE umkm SET name = ?, category = ?, description = ?, image_url = COALESCE(?, image_url), gallery_json = COALESCE(?, gallery_json) WHERE id = ?', [name, category || null, description, imageUrl, galleryJson, req.params.id])
  if (!result.affectedRows) return res.status(404).json({ success: false, message: 'UMKM tidak ditemukan' })
  res.json({ success: true })
}

exports.deleteUmkm = async (req, res) => {
  if (!requireNumericId(req, res)) return
  const [result] = await pool.query('DELETE FROM umkm WHERE id = ?', [req.params.id])
  if (!result.affectedRows) return res.status(404).json({ success: false, message: 'UMKM tidak ditemukan' })
  res.json({ success: true })
}

exports.listBerita = async (req, res) => {
  const [rows] = await pool.query("SELECT * FROM berita WHERE status = 'published' ORDER BY published_at DESC, id DESC")
  res.json({ success: true, data: rows })
}

exports.listAdminBerita = async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM berita ORDER BY updated_at DESC, id DESC')
  res.json({ success: true, data: rows })
}

exports.createBerita = async (req, res) => {
  const { title, slug, category, excerpt, content, cover_url, document_url, status = 'draft' } = req.body
  if (!title || !content) return res.status(400).json({ success: false, message: 'Judul dan isi berita wajib diisi' })
  const coverUrl = fileUrl(req, req.files?.image?.[0]) || cover_url || null
  const documentUrl = fileUrl(req, req.files?.document?.[0]) || document_url || null
  const publishedAt = status === 'published' ? new Date() : null
  const [result] = await pool.query('INSERT INTO berita (title, slug, category, excerpt, content, cover_url, document_url, status, published_at, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', [title, slugify(slug || title), category || null, excerpt || null, content, coverUrl, documentUrl, status, publishedAt, req.user.sub])
  res.status(201).json({ success: true, id: result.insertId })
}

exports.updateBerita = async (req, res) => {
  if (!requireNumericId(req, res)) return
  const { title, slug, category, excerpt, content, cover_url, document_url, status = 'draft' } = req.body
  const coverUrl = fileUrl(req, req.files?.image?.[0]) || cover_url || null
  const documentUrl = fileUrl(req, req.files?.document?.[0]) || document_url || null
  const publishedAt = status === 'published' ? new Date() : null
  const [result] = await pool.query('UPDATE berita SET title = ?, slug = ?, category = ?, excerpt = ?, content = ?, cover_url = COALESCE(?, cover_url), document_url = COALESCE(?, document_url), status = ?, published_at = ? WHERE id = ?', [title, slugify(slug || title), category || null, excerpt || null, content, coverUrl, documentUrl, status, publishedAt, req.params.id])
  if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Berita tidak ditemukan' })
  res.json({ success: true })
}

exports.deleteBerita = async (req, res) => {
  if (!requireNumericId(req, res)) return
  const [result] = await pool.query('DELETE FROM berita WHERE id = ?', [req.params.id])
  if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Berita tidak ditemukan' })
  res.json({ success: true })
}
