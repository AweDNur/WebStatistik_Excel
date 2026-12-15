const fs = require('fs')
const path = require('path')
const multer = require('multer')

const uploadRoot = path.join(__dirname, '../../uploads')
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const folder = file.fieldname === 'document' ? 'documents' : 'images'
    const destination = path.join(uploadRoot, folder)
    fs.mkdirSync(destination, { recursive: true })
    cb(null, destination)
  },
  filename: (req, file, cb) => {
    const safeName = file.originalname.toLowerCase().replace(/[^a-z0-9.]+/g, '-')
    cb(null, `${Date.now()}-${safeName}`)
  },
})

const imageUpload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (/^image\/(jpeg|png|webp)$/.test(file.mimetype)) return cb(null, true)
    cb(new Error('Gambar harus berformat JPG, JPEG, PNG, atau WebP'))
  },
})

const contentUpload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.fieldname === 'image' && /^image\/(jpeg|png|webp)$/.test(file.mimetype)) return cb(null, true)
    if (file.fieldname === 'document' && /^(application\/pdf|application\/msword|application\/vnd\.openxmlformats-officedocument\.wordprocessingml\.document)$/.test(file.mimetype)) return cb(null, true)
    cb(new Error('Format file tidak didukung'))
  },
})

module.exports = { imageUpload, contentUpload }
