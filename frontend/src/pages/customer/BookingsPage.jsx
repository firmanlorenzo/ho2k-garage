import { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import api from '../../lib/api'
import { Spinner, EmptyState } from '../../components/UI'
import { formatDate, bookingStatusBadge } from '../../lib/utils'
import { formatRp } from '../../lib/utils'
import toast from 'react-hot-toast'

const TIMES = ['08:00','09:00','10:00','11:00','13:00','14:00','15:00','16:00']

export default function BookingsPage() {
  const location              = useLocation()
  const [tab, setTab]         = useState('list')
  const [services, setServices] = useState([])
  const [vehicles, setVehicles] = useState([])
  const [bookings, setBookings] = useState([])
  const [loading,  setLoading]  = useState(true)
  const [submitting, setSubmitting] = useState(false)

  const initSvc = location.state?.serviceId || ''
  const [form, setForm] = useState({
    service_id:   initSvc,
    vehicle_id:   '',
    booking_date: '',
    booking_time: '',
    notes:        '',
  })

  useEffect(() => {
    if (initSvc) setTab('form')
    Promise.all([
      api.get('/api/services'),
      api.get('/api/vehicles'),
      api.get('/api/bookings/my'),
    ]).then(([sRes, vRes, bRes]) => {
      setServices(sRes.data.data)
      setVehicles(vRes.data.data)
      setBookings(bRes.data.data)
    }).finally(() => setLoading(false))
  }, [])

  const change = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = async e => {
    e.preventDefault()
    if (!form.service_id || !form.booking_date || !form.booking_time) {
      toast.error('Pilih layanan, tanggal, dan waktu'); return
    }
    setSubmitting(true)
    try {
      await api.post('/api/bookings', form)
      toast.success('Booking berhasil dibuat! 🎉')
      const bRes = await api.get('/api/bookings/my')
      setBookings(bRes.data.data)
      setTab('list')
      setForm({ service_id:'', vehicle_id:'', booking_date:'', booking_time:'', notes:'' })
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal membuat booking')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <Spinner />

  const today = new Date().toISOString().split('T')[0]

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-2">📅 Booking Servis Motor</h1>
      <p className="text-gray-500 text-sm mb-6">
        Jadwalkan servis motor Anda dan mekanik kami siap melayani.
      </p>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b border-gray-200">
        {[['list','Riwayat Booking'],['form','+ Buat Booking']].map(([v,l]) => (
          <button key={v}
            onClick={() => setTab(v)}
            className={`pb-2 px-1 text-sm font-semibold border-b-2 transition-colors
              ${tab === v
                ? 'border-orange-500 text-orange-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
          >{l}</button>
        ))}
      </div>

      {/* Form booking */}
      {tab === 'form' && (
        <form onSubmit={handleSubmit} className="card p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Layanan Servis <span className="text-red-500">*</span>
            </label>
            <select name="service_id" value={form.service_id} onChange={change}
              className="input" required>
              <option value="">-- Pilih Layanan --</option>
              {services.map(s => (
                <option key={s.id} value={s.id}>
                  {s.name} — {formatRp(s.price)} (±{s.duration_minutes} mnt)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Kendaraan</label>
            <select name="vehicle_id" value={form.vehicle_id} onChange={change} className="input">
              <option value="">-- Tanpa kendaraan --</option>
              {vehicles.map(v => (
                <option key={v.id} value={v.id}>
                  {v.brand} {v.model} — {v.plate_number}
                </option>
              ))}
            </select>
            {vehicles.length === 0 && (
              <p className="text-xs text-gray-400 mt-1">
                Belum ada kendaraan terdaftar. Tambah kendaraan di profil Anda.
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tanggal <span className="text-red-500">*</span>
              </label>
              <input type="date" name="booking_date" value={form.booking_date}
                onChange={change} min={today} className="input" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Jam <span className="text-red-500">*</span>
              </label>
              <select name="booking_time" value={form.booking_time}
                onChange={change} className="input" required>
                <option value="">-- Pilih Jam --</option>
                {TIMES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Catatan Tambahan
            </label>
            <textarea name="notes" value={form.notes} onChange={change}
              rows={2} placeholder="Contoh: Ban depan bocor, rem blong, dll..."
              className="input resize-none" />
          </div>

          <button type="submit" disabled={submitting}
            className="btn-primary w-full py-3">
            {submitting ? 'Memproses...' : '✅ Buat Booking Sekarang'}
          </button>
        </form>
      )}

      {/* List booking */}
      {tab === 'list' && (
        bookings.length === 0
          ? <EmptyState icon="📅" title="Belum Ada Booking"
              desc="Buat booking servis motor Anda sekarang!" />
          : (
            <div className="space-y-4">
              {bookings.map(b => {
                const { cls, label } = bookingStatusBadge(b.status)
                return (
                  <div key={b.id} className="card p-5">
                    <div className="flex items-start justify-between flex-wrap gap-2">
                      <div>
                        <p className="font-bold text-gray-800">{b.service_name}</p>
                        <p className="text-sm text-gray-500 mt-0.5">
                          {formatDate(b.booking_date)} • {b.booking_time?.slice(0,5)}
                        </p>
                        {b.vehicle_brand && (
                          <p className="text-sm text-gray-500 mt-0.5">
                            🏍️ {b.vehicle_brand} {b.vehicle_model} ({b.plate_number})
                          </p>
                        )}
                        {b.mechanic_name && (
                          <p className="text-sm text-gray-500 mt-0.5">
                            🔧 Mekanik: {b.mechanic_name}
                          </p>
                        )}
                        {b.notes && (
                          <p className="text-xs text-gray-400 mt-1 italic">"{b.notes}"</p>
                        )}
                      </div>
                      <span className={cls}>{label}</span>
                    </div>
                    <div className="mt-3 pt-3 border-t border-gray-50 text-sm font-bold text-orange-600">
                      {formatRp(b.service_price)}
                    </div>
                  </div>
                )
              })}
            </div>
          )
      )}
    </div>
  )
}
