import { useState, useEffect } from 'react'
import api from '../../lib/api'
import { Spinner, ConfirmModal } from '../../components/UI'
import ImageUploader from '../../components/ImageUploader'
import { formatRp } from '../../lib/utils'
import toast from 'react-hot-toast'

const EMPTY = { name:'', description:'', price:'', duration_minutes:60, category:'', image_url:'', is_active:true }

export default function AdminServices() {
  const [services, setServices] = useState([])
  const [loading,  setLoading]  = useState(true)
  const [form,     setForm]     = useState(EMPTY)
  const [editId,   setEditId]   = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [saving,   setSaving]   = useState(false)
  const [delId,    setDelId]    = useState(null)

  const fetchAll = async () => {
    setLoading(true)
    const res = await api.get('/api/services')
    setServices(res.data.data)
    setLoading(false)
  }

  useEffect(() => { fetchAll() }, [])

  const openCreate = () => { setForm(EMPTY); setEditId(null); setShowForm(true) }
  const openEdit   = (s) => {
    setForm({
      name: s.name, description: s.description || '',
      price: s.price, duration_minutes: s.duration_minutes,
      category: s.category || '', image_url: s.image_url || '', is_active: s.is_active,
    })
    setEditId(s.id); setShowForm(true)
  }

  const handleSave = async e => {
    e.preventDefault()
    setSaving(true)
    try {
      const body = { ...form, price: Number(form.price), duration_minutes: Number(form.duration_minutes) }
      if (editId) { await api.put(`/api/services/${editId}`, body); toast.success('Layanan diperbarui') }
      else        { await api.post('/api/services', body);           toast.success('Layanan ditambahkan') }
      setShowForm(false); fetchAll()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal menyimpan')
    } finally { setSaving(false) }
  }

  const handleDelete = async () => {
    try { await api.delete(`/api/services/${delId}`); toast.success('Layanan dihapus'); fetchAll() }
    catch { toast.error('Gagal menghapus') }
    finally { setDelId(null) }
  }

  const ch = (k, v) => setForm(f => ({ ...f, [k]: v }))

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-2xl font-extrabold text-gray-800">🔧 Kelola Layanan</h1>
        <button onClick={openCreate} className="btn-primary px-5">+ Tambah Layanan</button>
      </div>

      {loading ? <Spinner /> : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {services.map(s => (
            <div key={s.id}
              className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 flex flex-col">
              {s.image_url && (
                <img src={s.image_url} alt={s.name} className="w-full h-36 object-cover rounded-lg mb-3 border border-gray-100" />
              )}
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-bold text-gray-800">{s.name}</h3>
                <span className={s.is_active ? 'badge badge-green' : 'badge badge-gray'}>
                  {s.is_active ? 'Aktif' : 'Nonaktif'}
                </span>
              </div>
              {s.description && (
                <p className="text-sm text-gray-500 mt-1 line-clamp-2">{s.description}</p>
              )}
              <div className="mt-3 pt-3 border-t border-gray-50 flex items-center justify-between">
                <div>
                  <p className="text-xl font-extrabold text-orange-600">{formatRp(s.price)}</p>
                  <p className="text-xs text-gray-400">±{s.duration_minutes} menit</p>
                </div>
                <div className="text-right text-xs text-gray-400">
                  ⭐ {Number(s.rating).toFixed(1)} ({s.review_count})
                </div>
              </div>
              <div className="mt-3 flex gap-2">
                <button onClick={() => openEdit(s)}
                  className="flex-1 text-sm border border-blue-200 text-blue-600 hover:bg-blue-50
                             rounded-lg py-1.5 font-semibold transition-colors">Edit</button>
                <button onClick={() => setDelId(s.id)}
                  className="flex-1 text-sm border border-red-200 text-red-600 hover:bg-red-50
                             rounded-lg py-1.5 font-semibold transition-colors">Hapus</button>
              </div>
            </div>
          ))}
          {services.length === 0 && (
            <p className="col-span-3 text-center text-gray-400 py-10">Belum ada layanan.</p>
          )}
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
          onClick={() => setShowForm(false)}>
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto"
            onClick={e => e.stopPropagation()}>
            <div className="p-5 border-b flex items-center justify-between">
              <h2 className="font-bold text-lg">{editId ? 'Edit Layanan' : 'Tambah Layanan'}</h2>
              <button onClick={() => setShowForm(false)} className="text-gray-400 text-2xl leading-none">×</button>
            </div>
            <form onSubmit={handleSave} className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nama Layanan <span className="text-red-500">*</span>
                </label>
                <input value={form.name} onChange={e => ch('name', e.target.value)}
                  className="input" required placeholder="Tune Up Ringan Motor" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Deskripsi</label>
                <textarea value={form.description} onChange={e => ch('description', e.target.value)}
                  className="input resize-none" rows={3} placeholder="Deskripsi layanan..." />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Harga (Rp) <span className="text-red-500">*</span>
                  </label>
                  <input type="number" min="0" value={form.price}
                    onChange={e => ch('price', e.target.value)}
                    className="input" required placeholder="150000" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Durasi (mnt) <span className="text-red-500">*</span>
                  </label>
                  <input type="number" min="5" value={form.duration_minutes}
                    onChange={e => ch('duration_minutes', e.target.value)}
                    className="input" required placeholder="60" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Kategori</label>
                <select value={form.category} onChange={e => ch('category', e.target.value)}
                  className="input">
                  <option value="">-- Pilih Kategori --</option>
                  {['tune-up','ganti-oli','rem','ban','injeksi','lainnya'].map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <ImageUploader
                label="Foto Layanan"
                currentImage={form.image_url}
                onUploadSuccess={(url) => ch('image_url', url)}
              />
              {editId && (
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.is_active}
                    onChange={e => ch('is_active', e.target.checked)}
                    className="w-4 h-4 accent-orange-500" />
                  <span className="text-sm font-medium text-gray-700">Layanan Aktif</span>
                </label>
              )}
              <div className="flex gap-3 pt-1">
                <button type="button" onClick={() => setShowForm(false)} className="btn-outline flex-1">Batal</button>
                <button type="submit" disabled={saving} className="btn-primary flex-1">
                  {saving ? 'Menyimpan...' : (editId ? 'Simpan' : 'Tambah')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal open={!!delId} danger
        title="Hapus Layanan?"
        desc="Data layanan yang dihapus tidak dapat dikembalikan."
        onConfirm={handleDelete}
        onCancel={() => setDelId(null)} />
    </div>
  )
}
