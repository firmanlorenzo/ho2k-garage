import { useState, useEffect } from 'react'
import api from '../../lib/api'
import { Spinner } from '../../components/UI'
import { formatRp, formatDate, orderStatusBadge, bookingStatusBadge } from '../../lib/utils'

function StatCard({ icon, label, value, sub, color = 'orange' }) {
  const colors = {
    orange: 'bg-orange-50 border-orange-100 text-orange-600',
    blue:   'bg-blue-50   border-blue-100   text-blue-600',
    green:  'bg-green-50  border-green-100  text-green-600',
    red:    'bg-red-50    border-red-100    text-red-600',
  }
  return (
    <div className={`rounded-xl border p-4 ${colors[color]}`}>
      <div className="text-3xl mb-1">{icon}</div>
      <p className="text-2xl font-extrabold">{value}</p>
      <p className="text-sm font-medium">{label}</p>
      {sub && <p className="text-xs mt-0.5 opacity-70">{sub}</p>}
    </div>
  )
}

function MiniBar({ data }) {
  if (!data?.length) return null
  const max = Math.max(...data.map(d => Number(d.total)), 1)
  return (
    <div className="flex items-end gap-1.5 h-24 w-full">
      {data.map((d, i) => {
        const pct = Math.max(4, (Number(d.total) / max) * 100)
        const day = new Date(d.date).toLocaleDateString('id-ID', { weekday: 'short' })
        const isToday = i === data.length - 1
        return (
          <div key={d.date} className="flex-1 flex flex-col items-center gap-1">
            <div className="w-full rounded-t-sm transition-all duration-300 relative group"
              style={{
                height: `${pct}%`,
                background: isToday ? '#f97316' : '#fed7aa',
              }}>
              {Number(d.total) > 0 && (
                <div className="absolute -top-7 left-1/2 -translate-x-1/2 bg-gray-800 text-white
                                text-xs px-1.5 py-0.5 rounded whitespace-nowrap opacity-0
                                group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                  {formatRp(d.total)}
                </div>
              )}
            </div>
            <span className="text-xs text-gray-400">{day}</span>
          </div>
        )
      })}
    </div>
  )
}

export default function AdminDashboard() {
  const [stats,   setStats]   = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/api/dashboard/stats')
      .then(r => setStats(r.data.data))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <Spinner />
  if (!stats)  return <p className="text-gray-500">Gagal memuat data.</p>

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-gray-800">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-0.5">Selamat datang di panel admin HO2K Garage</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard icon="💰" label="Pendapatan Bulan Ini"
          value={formatRp(stats.revenue_this_month)} color="green" />
        <StatCard icon="📦" label="Total Pesanan"
          value={stats.total_orders} color="blue" />
        <StatCard icon="📅" label="Total Booking"
          value={stats.total_bookings} color="orange" />
        <StatCard icon="⏳" label="Pesanan Pending"
          value={stats.pending_orders}
          color={stats.pending_orders > 0 ? 'red' : 'green'} />
        <StatCard icon="🔔" label="Booking Pending"
          value={stats.pending_bookings}
          color={stats.pending_bookings > 0 ? 'red' : 'green'} />
        <StatCard icon="⚠️" label="Stok Hampir Habis"
          value={stats.low_stock_count}
          color={stats.low_stock_count > 0 ? 'red' : 'green'} />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Sales chart */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-gray-800">Penjualan 7 Hari Terakhir</h2>
            {stats.sales_chart?.length > 0 && (
              <span className="text-sm text-orange-600 font-semibold">
                {formatRp(stats.sales_chart.reduce((s, d) => s + Number(d.total), 0))}
              </span>
            )}
          </div>
          <MiniBar data={stats.sales_chart} />
          {stats.sales_chart?.every(d => Number(d.total) === 0) && (
            <p className="text-center text-sm text-gray-400 mt-2">
              Belum ada penjualan 7 hari terakhir
            </p>
          )}
        </div>

        {/* Quick actions */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <h2 className="font-bold text-gray-800 mb-4">Aksi Cepat</h2>
          <div className="grid grid-cols-2 gap-3">
            {[
              { icon:'📦', label:'Kelola Pesanan',  to:'/admin/orders'   },
              { icon:'📅', label:'Kelola Booking',  to:'/admin/bookings' },
              { icon:'🔩', label:'Kelola Produk',   to:'/admin/products' },
              { icon:'🔧', label:'Kelola Layanan',  to:'/admin/services' },
            ].map(a => (
              <a key={a.to} href={a.to}
                className="flex flex-col items-center gap-2 p-3 border border-gray-100
                           rounded-xl hover:border-orange-300 hover:bg-orange-50
                           transition-colors cursor-pointer text-center">
                <span className="text-2xl">{a.icon}</span>
                <span className="text-xs font-medium text-gray-700">{a.label}</span>
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Recent tables */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {/* Recent orders */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
          <div className="p-4 border-b border-gray-50 flex items-center justify-between">
            <h2 className="font-bold text-gray-800">Pesanan Terbaru</h2>
            <a href="/admin/orders" className="text-orange-500 text-sm hover:underline">
              Lihat Semua →
            </a>
          </div>
          <div className="divide-y divide-gray-50">
            {stats.recent_orders?.length === 0 && (
              <p className="text-sm text-gray-400 p-4">Belum ada pesanan</p>
            )}
            {stats.recent_orders?.map(o => {
              const { cls, label } = orderStatusBadge(o.status)
              return (
                <div key={o.id} className="p-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-800 truncate">
                      {o.order_number}
                    </p>
                    <p className="text-xs text-gray-400">{o.customer_name}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold text-orange-600">{formatRp(o.total)}</p>
                    <span className={`${cls} text-xs`}>{label}</span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Recent bookings */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
          <div className="p-4 border-b border-gray-50 flex items-center justify-between">
            <h2 className="font-bold text-gray-800">Booking Terbaru</h2>
            <a href="/admin/bookings" className="text-orange-500 text-sm hover:underline">
              Lihat Semua →
            </a>
          </div>
          <div className="divide-y divide-gray-50">
            {stats.recent_bookings?.length === 0 && (
              <p className="text-sm text-gray-400 p-4">Belum ada booking</p>
            )}
            {stats.recent_bookings?.map(b => {
              const { cls, label } = bookingStatusBadge(b.status)
              return (
                <div key={b.id} className="p-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-800 truncate">
                      {b.service_name}
                    </p>
                    <p className="text-xs text-gray-400">
                      {b.customer_name} • {formatDate(b.booking_date)} {b.booking_time?.slice(0,5)}
                    </p>
                  </div>
                  <span className={`${cls} shrink-0 text-xs`}>{label}</span>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
