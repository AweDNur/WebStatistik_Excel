const API_BASE = 'http://localhost:3000/api'
export const AUTH_TOKEN_KEY = 'desa-cantik-auth-token'

async function request(path, options = {}) {
  const headers = new Headers(options.headers || {})
  const token = localStorage.getItem(AUTH_TOKEN_KEY)
  if (token) headers.set('Authorization', `Bearer ${token}`)
  if (!(options.body instanceof FormData)) headers.set('Content-Type', 'application/json')

  const response = await fetch(`${API_BASE}${path}`, { ...options, headers })
  const result = await response.json().catch(() => ({}))
  if (!response.ok || result.success === false) throw new Error(result.message || 'Permintaan gagal')
  return result
}

export async function loginAdmin(email, password) {
  const result = await request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) })
  localStorage.setItem(AUTH_TOKEN_KEY, result.token)
  return result.user
}

export function logoutAdmin() {
  localStorage.removeItem(AUTH_TOKEN_KEY)
}

export async function getCurrentUser() {
  return (await request('/auth/me')).user
}

function normalizeUmkm(item) {
  const rawGallery = item.gallery || item.gallery_json || []
  const gallery = Array.isArray(rawGallery) ? rawGallery : JSON.parse(rawGallery || '[]')
  return {
    ...item,
    title: item.title || item.name,
    image: item.image || item.image_url || gallery[0] || '',
    images: item.images || gallery || (item.image_url ? [item.image_url] : []),
  }
}

export async function fetchUmkm() {
  const result = await request('/content/umkm')
  return result.data.map(normalizeUmkm)
}

export async function saveUmkm(item) {
  const form = new FormData()
  form.set('name', item.title || item.name || '')
  form.set('category', item.category || '')
  form.set('description', item.description || '')
  const gallery = (item.images || []).filter((image) => image && !image.startsWith('data:'))
  form.set('gallery_json', JSON.stringify(gallery))
  if (item.image && !item.image.startsWith('data:')) form.set('image_url', item.image)
  const imageFiles = item.imageFiles || []
  imageFiles.slice(0, 4).forEach((file) => form.append('images', file))
  const method = item.id && !String(item.id).startsWith('umkm-') ? 'PUT' : 'POST'
  const path = method === 'PUT' ? `/content/umkm/${item.id}` : '/content/umkm'
  return request(path, { method, body: form })
}

export async function fetchBerita(admin = false) {
  const result = await request(admin ? '/content/berita/admin' : '/content/berita')
  return result.data.map((item) => ({
    ...item,
    cover: item.cover || item.cover_url || '',
    documentUrl: item.documentUrl || item.document_url || '',
  }))
}

export async function saveBerita(item) {
  const form = new FormData()
  form.set('title', item.title || '')
  form.set('slug', item.slug || item.title || '')
  form.set('category', item.category || '')
  form.set('excerpt', item.excerpt || '')
  form.set('content', item.content || item.excerpt || '')
  form.set('status', item.status || 'published')
  if (item.cover && !item.cover.startsWith('data:')) form.set('cover_url', item.cover)
  if (item.documentUrl) form.set('document_url', item.documentUrl)
  if (item.coverFile) form.set('image', item.coverFile)
  if (item.documentFile) form.set('document', item.documentFile)
  const isDatabaseId = item.id && /^\d+$/.test(String(item.id))
  const method = isDatabaseId ? 'PUT' : 'POST'
  const path = method === 'PUT' ? `/content/berita/${item.id}` : '/content/berita'
  return request(path, { method, body: form })
}
