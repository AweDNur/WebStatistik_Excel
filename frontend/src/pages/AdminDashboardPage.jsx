import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  fetchBerita,
  fetchUmkm,
  getCurrentUser,
  logoutAdmin,
  saveBerita as saveBeritaApi,
  saveUmkm as saveUmkmApi,
} from '../api'

const emptyUmkm = {
  id: '',
  title: '',
  category: '',
  description: '',
  image: '',
  images: [],
  imageFiles: [],
}

const emptyNews = {
  id: '',
  title: '',
  excerpt: '',
  category: '',
  date: '',
  cover: '',
}

function imageToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

export default function AdminDashboardPage() {
  const navigate = useNavigate()
  const [tab, setTab] = useState('dashboard')
  const [umkmItems, setUmkmItems] = useState([])
  const [newsItems, setNewsItems] = useState([])
  const [umkmForm, setUmkmForm] = useState(emptyUmkm)
  const [newsForm, setNewsForm] = useState(emptyNews)
  const [notice, setNotice] = useState('')

  useEffect(() => {
    Promise.all([getCurrentUser(), fetchUmkm(), fetchBerita(true)])
      .then(([, umkm, news]) => {
        setUmkmItems(umkm)
        setNewsItems(news)
      })
      .catch(() => navigate('/login'))
  }, [navigate])

  const showNotice = (text) => {
    setNotice(text)
    window.setTimeout(() => setNotice(''), 2500)
  }

  async function handleImageFile(event, type) {
    const files = Array.from(event.target.files || [])
    if (!files.length) return

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']
    if (files.some((file) => !allowedTypes.includes(file.type))) {
      showNotice('Format gambar harus JPG, JPEG, PNG, atau WebP.')
      event.target.value = ''
      return
    }

    const selectedFiles = type === 'umkm' ? files.slice(0, 4) : files.slice(0, 1)
    const images = await Promise.all(selectedFiles.map(imageToDataUrl))
    if (type === 'umkm') {
      setUmkmForm((current) => ({ ...current, image: images[0], imageFiles: selectedFiles, images }))
    } else {
      setNewsForm((current) => ({ ...current, cover: images[0], coverFile: selectedFiles[0] }))
    }
  }

  const logout = () => {
    logoutAdmin()
    navigate('/')
  }

  async function saveUmkm(event) {
    event.preventDefault()
    const item = {
      ...umkmForm,
      id: umkmForm.id || `umkm-${Date.now()}`,
      images: umkmForm.image ? [umkmForm.image] : (umkmForm.images || []),
    }
    try {
      await saveUmkmApi(item)
      setUmkmItems(await fetchUmkm())
      setUmkmForm(emptyUmkm)
      showNotice('Data UMKM berhasil disimpan ke database.')
    } catch (error) {
      showNotice(error.message || 'Gagal menyimpan UMKM.')
    }
  }

  async function saveNews(event) {
    event.preventDefault()
    const item = {
      ...newsForm,
      id: newsForm.id || `news-${Date.now()}`,
      date: newsForm.date || new Intl.DateTimeFormat('id-ID', { dateStyle: 'long' }).format(new Date()),
      content: newsForm.content || newsForm.excerpt,
      status: newsForm.status || 'published',
    }
    try {
      await saveBeritaApi(item)
      setNewsItems(await fetchBerita(true))
      setNewsForm(emptyNews)
      showNotice('Data berita berhasil disimpan ke database.')
    } catch (error) {
      showNotice(error.message || 'Gagal menyimpan berita.')
    }
  }

  function editUmkm(item) {
    setUmkmForm({ ...item })
    setTab('umkm')
  }

  function editNews(item) {
    setNewsForm({ ...item })
    setTab('berita')
  }

  const tabButton = (key, label, icon) => (
    <button
      type="button"
      onClick={() => setTab(key)}
      className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold transition-colors ${tab === key ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:bg-slate-800'}`}
    >
      <span className="w-5 text-center">{icon}</span>{label}
    </button>
  )

  return (
    <div className="flex min-h-screen bg-slate-100 text-slate-800">
      <aside className="hidden w-64 shrink-0 bg-slate-950 p-5 text-white md:block">
        <Link to="/" className="mb-10 block text-xl font-bold">Admin Panel</Link>
        <nav className="space-y-2">
          {tabButton('dashboard', 'Dashboard', '⌂')}
          {tabButton('umkm', 'UMKM', '▣')}
          {tabButton('berita', 'Berita', '▤')}
        </nav>
        <div className="mt-10 border-t border-slate-800 pt-5 text-xs text-slate-400">
          Mode dummy — belum terhubung autentifikasi
        </div>
        <button type="button" onClick={logout} className="mt-5 w-full rounded-xl border border-slate-700 px-4 py-3 text-left text-sm font-semibold text-slate-300 hover:bg-slate-800 hover:text-white">
          ↪&nbsp; Logout
        </button>
      </aside>

      <main className="min-w-0 flex-1 p-5 sm:p-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-indigo-600">Dashboard Admin</p>
              <h1 className="text-3xl font-bold text-slate-900">
                {tab === 'dashboard' ? 'Ringkasan Konten' : tab === 'umkm' ? 'Kelola UMKM' : 'Kelola Berita'}
              </h1>
            </div>
            <button type="button" onClick={logout} className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700">Logout</button>
          </div>

          <div className="mb-6 flex gap-2 overflow-x-auto rounded-xl bg-slate-900 p-2 md:hidden">
            {tabButton('dashboard', 'Dashboard', '⌂')}
            {tabButton('umkm', 'UMKM', '▣')}
            {tabButton('berita', 'Berita', '▤')}
          </div>

          {notice && <div className="mb-5 rounded-xl bg-emerald-100 px-4 py-3 text-sm font-semibold text-emerald-800">{notice}</div>}

          {tab === 'dashboard' && (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <SummaryCard label="UMKM terdaftar" value={umkmItems.length} icon="▣" />
              <SummaryCard label="Berita tersedia" value={newsItems.length} icon="▤" />
              <SummaryCard label="Status" value="Dummy" icon="✓" />
              <div className="rounded-2xl bg-white p-6 shadow-sm sm:col-span-2 lg:col-span-3">
                <h2 className="mb-2 text-lg font-bold">Mulai mengelola konten</h2>
                <p className="mb-5 text-sm text-slate-500">Pilih tab UMKM atau Berita untuk menambah dan mengedit data yang tampil di website.</p>
                <div className="flex flex-wrap gap-3">
                  <button type="button" onClick={() => setTab('umkm')} className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white">Kelola UMKM</button>
                  <button type="button" onClick={() => setTab('berita')} className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white">Kelola Berita</button>
                </div>
              </div>
            </div>
          )}

          {tab === 'umkm' && (
            <ContentManager
              title="Daftar UMKM"
              items={umkmItems}
              form={umkmForm}
              setForm={setUmkmForm}
              onSubmit={saveUmkm}
              onEdit={editUmkm}
              onImageFile={(event) => handleImageFile(event, 'umkm')}
              emptyForm={emptyUmkm}
              type="umkm"
            />
          )}

          {tab === 'berita' && (
            <ContentManager
              title="Daftar Berita"
              items={newsItems}
              form={newsForm}
              setForm={setNewsForm}
              onSubmit={saveNews}
              onEdit={editNews}
              onImageFile={(event) => handleImageFile(event, 'berita')}
              emptyForm={emptyNews}
              type="berita"
            />
          )}
        </div>
      </main>
    </div>
  )
}

function SummaryCard({ label, value, icon }) {
  return <div className="rounded-2xl bg-white p-6 shadow-sm"><div className="mb-4 text-2xl text-indigo-600">{icon}</div><p className="text-sm text-slate-500">{label}</p><p className="mt-1 text-3xl font-bold">{value}</p></div>
}

function ContentManager({ title, items, form, setForm, onSubmit, onEdit, onImageFile, emptyForm, type }) {
  const isUmkm = type === 'umkm'
  const update = (field, value) => setForm((current) => ({ ...current, [field]: value }))

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_390px]">
      <section className="rounded-2xl bg-white p-5 shadow-sm">
        <div className="mb-5 flex items-center justify-between gap-3"><h2 className="text-lg font-bold">{title}</h2><span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">{items.length} item</span></div>
        <div className="space-y-3">
          {items.map((item) => <button key={item.id} type="button" onClick={() => onEdit(item)} className="flex w-full items-center gap-4 rounded-xl border border-slate-200 p-3 text-left hover:border-indigo-400 hover:bg-indigo-50">
            {isUmkm ? <div className="flex h-14 w-20 gap-1 overflow-hidden rounded-lg bg-slate-100 p-1">{(item.images?.length ? item.images : [item.image]).filter(Boolean).slice(0, 4).map((image, index) => <img key={`${image}-${index}`} src={image} alt="" className="h-full min-w-0 flex-1 object-cover" />)}</div> : item.cover ? <img src={item.cover} alt="" className="h-14 w-16 rounded-lg object-cover" /> : <div className="flex h-14 w-16 items-center justify-center rounded-lg bg-slate-100 text-2xl">📰</div>}
            <span className="min-w-0 flex-1"><strong className="block truncate text-sm">{item.title}</strong><small className="block truncate text-slate-500">{isUmkm ? item.category : item.date}</small></span><span className="text-xs font-semibold text-indigo-600">Edit</span>
          </button>)}
        </div>
      </section>

      <form onSubmit={onSubmit} className="rounded-2xl bg-white p-5 shadow-sm">
        <div className="mb-5 flex items-center justify-between"><h2 className="text-lg font-bold">{form.id ? 'Edit' : 'Tambah'} {isUmkm ? 'UMKM' : 'Berita'}</h2>{form.id && <button type="button" onClick={() => setForm(emptyForm)} className="text-xs font-semibold text-slate-500">Reset</button>}</div>
        <div className="space-y-4">
          <Field label="Judul / Nama" value={form.title} onChange={(value) => update('title', value)} required />
          {isUmkm ? <>
            <Field label="Kategori" value={form.category} onChange={(value) => update('category', value)} />
            <Field label="URL gambar (opsional)" value={form.image?.startsWith('data:') ? '' : form.image} onChange={(value) => { update('image', value); update('images', value ? [value] : []) }} placeholder="Atau gunakan upload di bawah" />
            <ImageField label="Upload gambar UMKM" multiple onChange={onImageFile} />
            <ImagePreview images={form.images} />
            <TextArea label="Deskripsi" value={form.description} onChange={(value) => update('description', value)} required />
          </> : <>
            <Field label="Kategori" value={form.category} onChange={(value) => update('category', value)} />
            <Field label="Tanggal" value={form.date} onChange={(value) => update('date', value)} placeholder="Contoh: 15 Desember 2026" />
            <Field label="URL cover (opsional)" value={form.cover?.startsWith('data:') ? '' : form.cover} onChange={(value) => update('cover', value)} placeholder="Atau gunakan upload di bawah" />
            <ImageField label="Upload cover berita" onChange={onImageFile} />
            <ImagePreview images={form.cover ? [form.cover] : []} />
            <TextArea label="Ringkasan berita" value={form.excerpt} onChange={(value) => update('excerpt', value)} required />
          </>}
          <button type="submit" className="w-full rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white hover:bg-indigo-700">Simpan {isUmkm ? 'UMKM' : 'Berita'}</button>
        </div>
      </form>
    </div>
  )
}

function Field({ label, value, onChange, placeholder, required = false }) {
  return <label className="block text-sm font-semibold text-slate-700">{label}<input required={required} value={value || ''} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-normal outline-none focus:border-indigo-500" /></label>
}

function TextArea({ label, value, onChange, required = false }) {
  return <label className="block text-sm font-semibold text-slate-700">{label}<textarea required={required} value={value || ''} onChange={(event) => onChange(event.target.value)} rows="5" className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-normal outline-none focus:border-indigo-500" /></label>
}

function ImageField({ label, multiple = false, onChange }) {
  return <label className="block text-sm font-semibold text-slate-700">{label}<input type="file" multiple={multiple} accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" onChange={onChange} className="mt-1.5 block w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-normal file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-100 file:px-3 file:py-2 file:font-semibold file:text-indigo-700" /><span className="mt-1 block text-xs font-normal text-slate-400">{multiple ? 'Pilih 3–4 gambar sekaligus, maksimal 4. ' : ''}Format: JPG, JPEG, PNG, WebP</span></label>
}

function ImagePreview({ images = [] }) {
  const visibleImages = images.filter(Boolean)
  if (!visibleImages.length) return null
  return <div className="grid grid-cols-4 gap-2">{visibleImages.slice(0, 4).map((image, index) => <img key={`${image}-${index}`} src={image} alt={`Preview ${index + 1}`} className="h-16 w-full rounded-lg object-cover" />)}</div>
}
