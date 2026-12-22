import { useState, useEffect } from 'react'
import api from '../../lib/api'
import { Spinner, EmptyState } from '../../components/UI'
import { formatRp, formatDate, orderStatusBadge } from '../../lib/utils'
import toast from 'react-hot-toast'

const STATUSES = ['','pending','confirmed','processing','shipped','delivered','cancelled']
const STATUS_LABELS = {
  '': 'Semua', pending:'Menunggu', confirmed:'Dikonfirmasi',
  processing:'Diproses', shipped:'Dikirim', delivered:'Selesai', cancelled:'Dibatalkan'
}

export default function AdminOrders() {
  const [orders,  setOrders]  = useState([])
  const [loading, setLoading] = useState(true)
  const [filter,  setFilter]  = useState('')
  const [detail,  setDetail]  = useState(null)
  const [updating,setUpdating]= useState(null)

  const fetchOrders = async () => {
    setLoading(true)
    const res = await api.get('/api/orders', { params: { status: filter } })
    setOrders(res.data.data)
    setLoading(false)
  }

  useEffect(() => { fetchOrders() }, [filter])

  const openDetail = async (id) => {
    const res = await api.get(`/api/orders/${id}`)
    setDetail(res.data.data)
  }

  const handleUpdateStatus = async (id, status) => {
    setUpdating(id)
    try {
      await api.put(`/api/orders/${id}/status`, { status })
      toast.success('Status pesanan diperbarui')
      fetchOrders()
      if (detail?.id === id) {
        const res = await api.get(`/api/orders/${id}`)
        setDetail(res.data.data)
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal update status')
    } finally { setUpdating(null) }
  }

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold text-gray-800">📦 Kelola Pesanan</h1>

      {/* Filter status */}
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

      {loading ? <Spinner /> : orders.length === 0
        ? <EmptyState icon="📦" title="Tidak ada pesanan" desc="Belum ada pesanan dengan filter ini." />
        : (
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
                  <tr>
                    <th className="px-4 py-3 text-left">No. Pesanan</th>
                    <th className="px-4 py-3 text-left">Pelanggan</th>
                    <th className="px-4 py-3 text-left">Tanggal</th>
                    <th className="px-4 py-3 text-left">Total</th>
                    <th className="px-4 py-3 text-left">Status</th>
                    <th className="px-4 py-3 text-left">Update Status</th>
                    <th className="px-4 py-3 text-center">Detail</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {orders.map(o => {
                    const { cls, label } = orderStatusBadge(o.status)
                    return (
                      <tr key={o.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3 font-mono text-xs font-semibold text-gray-700">
                          {o.order_number}
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-medium text-gray-800">{o.customer_name}</p>
                          <p className="text-xs text-gray-400">{o.customer_email}</p>
                        </td>
                        <td className="px-4 py-3 text-gray-500 text-xs">{formatDate(o.created_at)}</td>
                        <td className="px-4 py-3 font-bold text-orange-600">{formatRp(o.total)}</td>
                        <td className="px-4 py-3"><span className={cls}>{label}</span></td>
                        <td className="px-4 py-3">
                          <select
                            value={o.status}
                            disabled={updating === o.id || o.status === 'cancelled' || o.status === 'delivered'}
                            onChange={e => handleUpdateStatus(o.id, e.target.value)}
                            className="input text-xs py-1 pr-7 w-36 disabled:opacity-50">
                            {['pending','confirmed','processing','shipped','delivered','cancelled'].map(s => (
                              <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                            ))}
                          </select>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <button onClick={() => openDetail(o.id)}
                            className="text-blue-500 hover:underline text-xs font-semibold">
                            Lihat
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )
      }

      {/* Detail Modal */}
      {detail && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
          onClick={() => setDetail(null)}>
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
            onClick={e => e.stopPropagation()}>
            <div className="p-5 border-b flex items-center justify-between">
              <div>
                <h2 className="font-bold text-lg">Detail Pesanan</h2>
                <p className="text-orange-500 text-sm font-mono">{detail.order_number}</p>
              </div>
              <button onClick={() => setDetail(null)} className="text-gray-400 text-2xl leading-none">×</button>
            </div>
            <div className="p-5 space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div><p className="text-gray-500">Status</p>
                  <span className={`${orderStatusBadge(detail.status).cls} mt-1`}>
                    {orderStatusBadge(detail.status).label}
                  </span>
                </div>
                <div><p className="text-gray-500">Tanggal</p>
                  <p className="font-medium">{formatDate(detail.created_at)}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-gray-500">Alamat Pengiriman</p>
                  <p className="font-medium">{detail.shipping_address}</p>
                </div>
              </div>

              <div>
                <p className="font-semibold text-gray-700 mb-2">Item Pesanan</p>
                <div className="space-y-1.5">
                  {detail.items?.map(it => (
                    <div key={it.id} className="flex justify-between bg-gray-50 rounded-lg p-2">
                      <span className="text-gray-700">{it.product_name} × {it.quantity}</span>
                      <span className="font-semibold">{formatRp(it.price * it.quantity)}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t pt-3 space-y-1">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span><span>{formatRp(detail.subtotal)}</span>
                </div>
                {detail.discount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Diskon</span><span>- {formatRp(detail.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-base pt-1">
                  <span>Total</span>
                  <span className="text-orange-600">{formatRp(detail.total)}</span>
                </div>
              </div>

              {/* Update status dari modal */}
              <div className="border-t pt-3">
                <p className="font-semibold text-gray-700 mb-2">Update Status Pesanan</p>
                <div className="flex gap-2 flex-wrap">
                  {['confirmed','processing','shipped','delivered','cancelled'].map(s => (
                    <button key={s}
                      onClick={() => handleUpdateStatus(detail.id, s)}
                      disabled={detail.status === s || updating === detail.id}
                      className={`text-xs px-3 py-1.5 rounded-lg font-semibold border transition-colors
                        disabled:opacity-40 disabled:cursor-not-allowed
                        ${detail.status === s
                          ? 'bg-orange-500 text-white border-orange-500'
                          : 'border-gray-300 text-gray-600 hover:border-orange-400 hover:text-orange-500'}`}>
                      {STATUS_LABELS[s]}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
