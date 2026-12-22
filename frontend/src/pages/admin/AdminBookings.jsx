import { useState, useEffect } from 'react'
import api from '../../lib/api'
import { Spinner, EmptyState } from '../../components/UI'
import { formatDate, bookingStatusBadge } from '../../lib/utils'
import { formatRp } from '../../lib/utils'
import toast from 'react-hot-toast'
import useAuthStore from '../../store/authStore'

const STATUSES = ['','pending','confirmed','in_progress','completed','cancelled']
const STATUS_LABELS = {
  '':'Semua', pending:'Menunggu', confirmed:'Dikonfirmasi',
  in_progress:'Dikerjakan', completed:'Selesai', cancelled:'Dibatalkan'
}

export default function AdminBookings() {
  const { user }              = useAuthStore()
  const [bookings,  setBkg]   = useState([])
  const [mechanics, setMech]  = useState([])
  const [loading,   setLoad]  = useState(true)
  const [filter,    setFilter]= useState('')
  const [updating,  setUpd]   = useState(null)
  const [detail,    setDet]   = useState(null)
  const isAdmin               = user?.role === 'admin'

  const fetchAll = async () => {
    setLoad(true)
    const res = await api.get('/api/bookings', { params: { status: filter } })
    setBkg(res.data.data)
    if (isAdmin) {
      const mRes = await api.get('/api/bookings/mechanics')
      setMech(mRes.data.data)
    }
    setLoad(false)
  }

  useEffect(() => { fetchAll() }, [filter])

  const handleUpdate = async (id, status, mechanic_id) => {
    setUpd(id)
    try {
      await api.put(`/api/bookings/${id}/status`, { status, mechanic_id: mechanic_id || null })
      toast.success('Booking diperbarui')
      fetchAll()
      if (detail?.id === id) {
        const res = await api.get('/api/bookings', { params: {} })
        const found = res.data.data.find(b => b.id === id)
        if (found) setDet(found)
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal update')
    } finally { setUpd(null) }
  }

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold text-gray-800">📅 Kelola Booking Servis</h1>

      {/* Filter */}
      <div className="flex flex-wrap gap-2">
        {STATUSES.map(s => (
          <button key={s}
            onClick={() => setFilter(s)}
            className={`text-sm px-3 py-1.5 rounded-full border font-medium transition-colors
              ${filter === s
                ? 'bg-orange-500 text-white border-orange-500'
                : 'border-gray-300 text-gray-600 hover:border-orange-400'}`}>
            {STATUS_LABELS[s]}
          </button>
        ))}
      </div>

      {loading ? <Spinner /> : bookings.length === 0
        ? <EmptyState icon="📅" title="Tidak ada booking" desc="Belum ada booking dengan filter ini." />
        : (
          <div className="space-y-3">
            {bookings.map(b => {
              const { cls, label } = bookingStatusBadge(b.status)
              return (
                <div key={b.id}
                  className="bg-white rounded-xl border border-gray-100 shadow-sm p-4
                             hover:shadow-md transition-shadow">
                  <div className="flex flex-col sm:flex-row sm:items-start gap-3">
                    {/* Info utama */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-bold text-gray-800">{b.service_name}</h3>
                        <span className={cls}>{label}</span>
                      </div>
                      <div className="mt-1.5 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-0.5
                                      text-sm text-gray-500">
                        <span>👤 {b.customer_name}</span>
                        <span>📞 {b.customer_phone || '—'}</span>
                        <span>📅 {formatDate(b.booking_date)} • {b.booking_time?.slice(0,5)}</span>
                        {b.vehicle_brand && (
                          <span>🏍️ {b.vehicle_brand} {b.vehicle_model} ({b.plate_number})</span>
                        )}
                        {b.mechanic_name && (
                          <span>🔧 Mekanik: {b.mechanic_name}</span>
                        )}
                      </div>
                      {b.notes && (
                        <p className="mt-1 text-xs text-gray-400 italic">"{b.notes}"</p>
                      )}
                    </div>

                    {/* Aksi */}
                    <div className="shrink-0 flex flex-col gap-2 min-w-[180px]">
                      {/* Assign mekanik (admin only) */}
                      {isAdmin && (
                        <select
                          defaultValue={b.mechanic_id || ''}
                          disabled={!!updating}
                          onChange={e => handleUpdate(b.id, b.status, e.target.value)}
                          className="input text-xs py-1.5">
                          <option value="">-- Assign Mekanik --</option>
                          {mechanics.map(m => (
                            <option key={m.id} value={m.id}>{m.name}</option>
                          ))}
                        </select>
                      )}
                      {/* Update status */}
                      <select
                        value={b.status}
                        disabled={updating === b.id || b.status === 'cancelled' || b.status === 'completed'}
                        onChange={e => handleUpdate(b.id, e.target.value, b.mechanic_id)}
                        className="input text-xs py-1.5 disabled:opacity-50">
                        {['pending','confirmed','in_progress','completed','cancelled'].map(s => (
                          <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                        ))}
                      </select>

                      <button onClick={() => setDet(b)}
                        className="text-center text-xs text-blue-500 hover:underline font-semibold">
                        Lihat Detail
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )
      }

      {/* Detail Modal */}
      {detail && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
          onClick={() => setDet(null)}>
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md"
            onClick={e => e.stopPropagation()}>
            <div className="p-5 border-b flex items-center justify-between">
              <h2 className="font-bold text-lg">Detail Booking</h2>
              <button onClick={() => setDet(null)} className="text-gray-400 text-2xl leading-none">×</button>
            </div>
            <div className="p-5 space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div><p className="text-gray-400">Layanan</p>
                  <p className="font-semibold">{detail.service_name}</p></div>
                <div><p className="text-gray-400">Status</p>
                  <span className={`${bookingStatusBadge(detail.status).cls} mt-1`}>
                    {bookingStatusBadge(detail.status).label}
                  </span>
                </div>
                <div><p className="text-gray-400">Pelanggan</p>
                  <p className="font-semibold">{detail.customer_name}</p></div>
                <div><p className="text-gray-400">Telepon</p>
                  <p className="font-semibold">{detail.customer_phone || '—'}</p></div>
                <div><p className="text-gray-400">Tanggal</p>
                  <p className="font-semibold">{formatDate(detail.booking_date)}</p></div>
                <div><p className="text-gray-400">Jam</p>
                  <p className="font-semibold">{detail.booking_time?.slice(0,5)}</p></div>
                {detail.vehicle_brand && (
                  <div className="col-span-2">
                    <p className="text-gray-400">Kendaraan</p>
                    <p className="font-semibold">
                      {detail.vehicle_brand} {detail.vehicle_model} — {detail.plate_number}
                    </p>
                  </div>
                )}
                <div className="col-span-2">
                  <p className="text-gray-400">Mekanik</p>
                  <p className="font-semibold">{detail.mechanic_name || 'Belum ditugaskan'}</p>
                </div>
                {detail.notes && (
                  <div className="col-span-2">
                    <p className="text-gray-400">Catatan</p>
                    <p className="italic text-gray-600">"{detail.notes}"</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
