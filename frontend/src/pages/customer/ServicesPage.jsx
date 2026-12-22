import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../../lib/api'
import { Spinner, Stars } from '../../components/UI'
import { formatRp } from '../../lib/utils'
import useAuthStore from '../../store/authStore'

export default function ServicesPage() {
  const [services, setServices] = useState([])
  const [loading, setLoading]   = useState(true)
  const { user }                = useAuthStore()

  useEffect(() => {
    api.get('/api/services')
      .then(r => setServices(r.data.data))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="text-center mb-10">
        <h1 className="text-3xl font-extrabold text-gray-800">Layanan Servis Motor</h1>
        <p className="text-gray-500 mt-2">Pilih layanan, tentukan jadwal, dan mekanik kami siap melayani.</p>
      </div>

      {loading ? <Spinner /> : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {services.map(sv => (
            <div key={sv.id}
              className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md
                         transition-shadow overflow-hidden flex flex-col">
              {/* Header */}
              <div className="bg-gradient-to-r from-gray-900 to-gray-700 p-5 text-white">
                <h2 className="text-lg font-bold">{sv.name}</h2>
                <p className="text-gray-300 text-sm mt-1 line-clamp-2">{sv.description}</p>
              </div>

              {/* Body */}
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <span className="text-2xl font-extrabold text-orange-600">
                      {formatRp(sv.price)}
                    </span>
                  </div>
                  <div className="text-right text-sm text-gray-500">
                    <div>⏱ ±{sv.duration_minutes} menit</div>
                    <div className="flex items-center gap-1 justify-end mt-1">
                      <Stars value={sv.rating} />
                      <span className="text-xs text-gray-400">({sv.review_count})</span>
                    </div>
                  </div>
                </div>

                <div className="flex-1" />

                {user?.role === 'customer' ? (
                  <Link to="/bookings"
                    state={{ serviceId: sv.id, serviceName: sv.name }}
                    className="btn-primary text-center py-2.5 mt-3 block">
                    📅 Booking Sekarang
                  </Link>
                ) : user ? (
                  <p className="text-center text-sm text-gray-400 mt-3">
                    Booking hanya untuk customer
                  </p>
                ) : (
                  <Link to="/login"
                    className="btn-primary text-center py-2.5 mt-3 block">
                    Masuk untuk Booking
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Info section */}
      <div className="mt-14 bg-orange-50 rounded-2xl p-6 border border-orange-100">
        <h3 className="font-bold text-lg text-gray-800 mb-4">Cara Booking Servis</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            ['1️⃣', 'Pilih Layanan', 'Pilih jenis servis yang sesuai kebutuhan motor Anda.'],
            ['2️⃣', 'Tentukan Jadwal', 'Pilih tanggal dan waktu yang tersedia untuk servis.'],
            ['3️⃣', 'Konfirmasi', 'Tim kami akan mengkonfirmasi booking dan mekanik siap melayani.'],
          ].map(([ic, ttl, dsc]) => (
            <div key={ttl} className="flex gap-3">
              <span className="text-2xl shrink-0">{ic}</span>
              <div>
                <p className="font-semibold text-gray-800">{ttl}</p>
                <p className="text-sm text-gray-500 mt-0.5">{dsc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
