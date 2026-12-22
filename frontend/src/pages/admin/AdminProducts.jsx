import { useState, useEffect, useCallback } from 'react'
import api from '../../lib/api'
import { Spinner, ConfirmModal } from '../../components/UI'
import { formatRp } from '../../lib/utils'
import toast from 'react-hot-toast'

const EMPTY = {
  name:'', category_id:'', brand:'', description:'',
  price:'', disc_price:'', stock:'', image_url:'', is_active: true
}

export default function AdminProducts() {
  const [products,   setProducts]   = useState([])
  const [categories, setCategories] = useState([])
  const [loading,    setLoading]    = useState(true)
  const [search,     setSearch]     = useState('')
  const [form,       setForm]       = useState(EMPTY)
  const [editId,     setEditId]     = useState(null)
  const [showForm,   setShowForm]   = useState(false)
  const [saving,     setSaving]     = useState(false)
  const [delId,      setDelId]      = useState(null)

  const fetchAll = useCallback(async () => {
    setLoading(true)
    const [pRes, cRes] = await Promise.all([
      api.get(`/api/products?limit=100&search=${search}`),
      api.get('/api/categories'),
    ])
    setProducts(pRes.data.data.items)
    setCategories(cRes.data.data)
    setLoading(false)
  }, [search])

  useEffect(() => { fetchAll() }, [fetchAll])

  const openCreate = () => { setForm(EMPTY); setEditId(null); setShowForm(true) }
  const openEdit   = (p)  => {
    setForm({
      name: p.name, category_id: p.category_id || '',
      brand: p.brand || '', description: p.description || '',
      price: p.price, disc_price: p.disc_price || '',
      stock: p.stock, image_url: p.image_url || '', is_active: p.is_active,
    })
    setEditId(p.id); setShowForm(true)
  }

  const handleSave = async e => {
    e.preventDefault()
    setSaving(true)
    try {
      const body = {
        ...form,
        price:      Number(form.price),
        disc_price: form.disc_price ? Number(form.disc_price) : null,
        stock:      Number(form.stock),
        category_id: form.category_id || null,
      }
      if (editId) {
        await api.put(`/api/products/${editId}`, body)
        toast.success('Produk diperbarui')
      } else {
        await api.post('/api/products', body)
        toast.success('Produk ditambahkan')
      }
      setShowForm(false); fetchAll()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal menyimpan')
    } finally { setSaving(false) }
  }

  const handleDelete = async () => {
    try {
      await api.delete(`/api/products/${delId}`)
      toast.success('Produk dihapus')
      fetchAll()
    } catch { toast.error('Gagal menghapus') }
    finally { setDelId(null) }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-2xl font-extrabold text-gray-800">🔩 Kelola Produk</h1>
        <button onClick={openCreate} className="btn-primary px-5">+ Tambah Produk</button>
      </div>

      {/* Search */}
      <input className="input max-w-sm" placeholder="🔍 Cari produk..."
        value={search} onChange={e => setSearch(e.target.value)} />

      {loading ? <Spinner /> : (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
                <tr>
                  <th className="px-4 py-3 text-left">Nama Produk</th>
                  <th className="px-4 py-3 text-left">Kategori</th>
                  <th className="px-4 py-3 text-left">Harga</th>
                  <th className="px-4 py-3 text-left">Stok</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {products.map(p => (
                  <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="font-medium text-gray-800 max-w-xs truncate">{p.name}</div>
                      {p.brand && <div className="text-xs text-orange-500">{p.brand}</div>}
                    </td>
                    <td className="px-4 py-3 text-gray-500">{p.category_name || '—'}</td>
                    <td className="px-4 py-3">
                      <div className="font-semibold">{formatRp(p.disc_price || p.price)}</div>
                      {p.disc_price && (
                        <div className="text-xs text-gray-400 line-through">{formatRp(p.price)}</div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`font-semibold ${p.stock <= 10 ? 'text-red-500' : 'text-gray-700'}`}>
                        {p.stock}
                      </span>
                      {p.stock <= 10 && p.stock > 0 && (
                        <span className="ml-1 text-xs text-red-400">⚠️</span>
                      )}
                      {p.stock === 0 && (
                        <span className="ml-1 badge badge-red text-xs">Habis</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className={p.is_active ? 'badge badge-green' : 'badge badge-gray'}>
                        {p.is_active ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2 justify-center">
                        <button onClick={() => openEdit(p)}
                          className="text-blue-500 hover:text-blue-700 text-xs font-semibold px-2 py-1
                                     border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors">
                          Edit
                        </button>
                        <button onClick={() => setDelId(p.id)}
                          className="text-red-500 hover:text-red-700 text-xs font-semibold px-2 py-1
                                     border border-red-200 rounded-lg hover:bg-red-50 transition-colors">
                          Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {products.length === 0 && (
                  <tr><td colSpan={6} className="text-center py-10 text-gray-400">
                    Tidak ada produk ditemukan
                  </td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
          onClick={() => setShowForm(false)}>
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
            onClick={e => e.stopPropagation()}>
            <div className="p-5 border-b border-gray-100 flex items-center justify-between">
              <h2 className="font-bold text-lg">{editId ? 'Edit Produk' : 'Tambah Produk'}</h2>
              <button onClick={() => setShowForm(false)}
                className="text-gray-400 hover:text-gray-600 text-2xl leading-none">×</button>
            </div>
            <form onSubmit={handleSave} className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nama Produk <span className="text-red-500">*</span>
                </label>
                <input value={form.name} onChange={e => setForm(f=>({...f,name:e.target.value}))}
                  className="input" required placeholder="Nama lengkap produk" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Kategori</label>
                  <select value={form.category_id}
                    onChange={e => setForm(f=>({...f,category_id:e.target.value}))} className="input">
                    <option value="">-- Pilih --</option>
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Merek</label>
                  <input value={form.brand}
                    onChange={e => setForm(f=>({...f,brand:e.target.value}))}
                    className="input" placeholder="Honda, Yamaha, dll" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Harga <span className="text-red-500">*</span>
                  </label>
                  <input type="number" min="0" value={form.price}
                    onChange={e => setForm(f=>({...f,price:e.target.value}))}
                    className="input" required placeholder="85000" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Harga Diskon</label>
                  <input type="number" min="0" value={form.disc_price}
                    onChange={e => setForm(f=>({...f,disc_price:e.target.value}))}
                    className="input" placeholder="(opsional)" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Stok <span className="text-red-500">*</span>
                  </label>
                  <input type="number" min="0" value={form.stock}
                    onChange={e => setForm(f=>({...f,stock:e.target.value}))}
                    className="input" required placeholder="100" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">URL Gambar</label>
                <input value={form.image_url}
                  onChange={e => setForm(f=>({...f,image_url:e.target.value}))}
                  className="input" placeholder="https://..." type="url" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Deskripsi</label>
                <textarea value={form.description}
                  onChange={e => setForm(f=>({...f,description:e.target.value}))}
                  className="input resize-none" rows={3} placeholder="Deskripsi produk..." />
              </div>
              {editId && (
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.is_active}
                    onChange={e => setForm(f=>({...f,is_active:e.target.checked}))}
                    className="w-4 h-4 accent-orange-500" />
                  <span className="text-sm font-medium text-gray-700">Produk Aktif</span>
                </label>
              )}
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)}
                  className="btn-outline flex-1">Batal</button>
                <button type="submit" disabled={saving}
                  className="btn-primary flex-1">
                  {saving ? 'Menyimpan...' : (editId ? 'Simpan Perubahan' : 'Tambah Produk')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal open={!!delId} danger
        title="Hapus Produk?"
        desc="Produk yang dihapus tidak dapat dikembalikan."
        onConfirm={handleDelete}
        onCancel={() => setDelId(null)} />
    </div>
  )
}
