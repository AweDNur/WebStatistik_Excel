const express = require('express')
const controller = require('../controllers/contentController')
const { requireAuth } = require('../middleware/auth')
const { imageUpload, contentUpload } = require('../middleware/uploads')

const router = express.Router()

router.get('/umkm', controller.listUmkm)
router.post('/umkm', requireAuth, imageUpload.array('images', 4), controller.createUmkm)
router.put('/umkm/:id', requireAuth, imageUpload.array('images', 4), controller.updateUmkm)
router.delete('/umkm/:id', requireAuth, controller.deleteUmkm)

router.get('/berita', controller.listBerita)
router.get('/berita/admin', requireAuth, controller.listAdminBerita)
router.post('/berita', requireAuth, contentUpload.fields([{ name: 'image', maxCount: 1 }, { name: 'document', maxCount: 1 }]), controller.createBerita)
router.put('/berita/:id', requireAuth, contentUpload.fields([{ name: 'image', maxCount: 1 }, { name: 'document', maxCount: 1 }]), controller.updateBerita)
router.delete('/berita/:id', requireAuth, controller.deleteBerita)

module.exports = router
