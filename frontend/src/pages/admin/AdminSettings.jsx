import { useState, useEffect } from 'react'
import api from '../../lib/api'
import { Spinner } from '../../components/UI'
import ImageUploader from '../../components/ImageUploader'
import toast from 'react-hot-toast'

export default function AdminSettings() {
  const [form, setForm] = useState({
    hero_title: '',
    hero_subtitle: '',
    hero_image_url: '',
    promo_title: '',
    promo_subtitle: '',
    promo_image_url: '',
    logo_url: '',
    hero_rating: '',


  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    api.get('/api/settings')
      .then((res) => {
        if (res.data?.data) setForm((f) => ({ ...f, ...res.data.data }))
      })
      .finally(() => setLoading(false))
  }, [])

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await api.put('/api/settings', form)
      toast.success('Tampilan website berhasil diperbarui!')
    } catch {
      toast.error('Gagal menyimpan pengaturan')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <Spinner />

  return (
    <div className="max-w-3xl space-y-6">
      <h1 className="text-2xl font-extrabold text-gray-800">🎨 Pengaturan Tampilan & Banner</h1>

      <form onSubmit={handleSave} className="space-y-6">
        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm space-y-4">
          <h2 className="font-bold text-lg text-gray-800 border-b pb-2">1. Banner Utama (Halaman Depan)</h2>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Judul Utama</label>
            <input className="input" value={form.hero_title}
              onChange={(e) => setForm({ ...form, hero_title: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Subjudul / Deskripsi</label>
            <textarea className="input resize-none" rows={2} value={form.hero_subtitle}
              onChange={(e) => setForm({ ...form, hero_subtitle: e.target.value })} />
          </div>
                 <div>
         <label className="block text-sm font-medium text-gray-700 mb-1">Rating Bengkel (Contoh: 4.9★)</label>
         <input className="input max-w-xs" value={form.hero_rating || ''}
           onChange={(e) => setForm({ ...form, hero_rating: e.target.value })}
           placeholder="4.9★" />
       </div>

          <ImageUploader
            label="Gambar Banner Utama"
            currentImage={form.hero_image_url}
            onUploadSuccess={(url) => setForm({ ...form, hero_image_url: url })}
          />
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm space-y-4">
          <h2 className="font-bold text-lg text-gray-800 border-b pb-2">2. Banner Promo Spesial</h2>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Judul Promo</label>
            <input className="input" value={form.promo_title}
              onChange={(e) => setForm({ ...form, promo_title: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Keterangan Promo</label>
            <input className="input" value={form.promo_subtitle}
              onChange={(e) => setForm({ ...form, promo_subtitle: e.target.value })} />
          </div>
          <ImageUploader
            label="Gambar Banner Promo (Opsional)"
            currentImage={form.promo_image_url}
            onUploadSuccess={(url) => setForm({ ...form, promo_image_url: url })}
          />
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm space-y-4">
          <h2 className="font-bold text-lg text-gray-800 border-b pb-2">3. Logo Bengkel</h2>
          <ImageUploader
            label="Upload Logo HO2K Garage"
            currentImage={form.logo_url}
            onUploadSuccess={(url) => setForm({ ...form, logo_url: url })}
          />
        </div>
     <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm space-y-4">
       <h2 className="font-bold text-lg text-gray-800 border-b pb-2">4. Info Footer & Kontak Bengkel</h2>
       <div>
         <label className="block text-sm font-medium text-gray-700 mb-1">Deskripsi Singkat Bengkel</label>
         <textarea className="input resize-none" rows={2} value={form.footer_desc || ''}
           onChange={(e) => setForm({ ...form, footer_desc: e.target.value })} />
       </div>
       <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
         <div>
           <label className="block text-sm font-medium text-gray-700 mb-1">Alamat / Kota</label>
           <input className="input" value={form.contact_address || ''}
             onChange={(e) => setForm({ ...form, contact_address: e.target.value })} />
         </div>
         <div>
           <label className="block text-sm font-medium text-gray-700 mb-1">No. HP / WhatsApp</label>
           <input className="input" value={form.contact_phone || ''}
             onChange={(e) => setForm({ ...form, contact_phone: e.target.value })} />
         </div>
         <div>
           <label className="block text-sm font-medium text-gray-700 mb-1">Email Bengkel</label>
           <input className="input" value={form.contact_email || ''}
             onChange={(e) => setForm({ ...form, contact_email: e.target.value })} />
         </div>
       </div>
     </div>

        <button type="submit" disabled={saving} className="btn-primary px-8 py-3 text-base">
          {saving ? 'Menyimpan...' : '💾 Simpan Semua Perubahan'}
        </button>
      </form>
    </div>
  )
}
