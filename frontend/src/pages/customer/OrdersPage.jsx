import { useState, useEffect } from 'react'
import api from '../../lib/api'
import { Spinner, EmptyState } from '../../components/UI'
import { formatRp, formatDate, orderStatusBadge } from '../../lib/utils'
import { Link } from 'react-router-dom'

export default function OrdersPage() {
  const [orders,  setOrders]  = useState([])
  const [loading, setLoading] = useState(true)
  const [detail,  setDetail]  = useState(null)
  const [loadDet, setLoadDet] = useState(false)

  useEffect(() => {
    api.get('/api/orders/my')
      .then(r => setOrders(r.data.data))
      .finally(() => setLoading(false))
  }, [])

  const openDetail = async (id) => {
    setLoadDet(true)
    const res = await api.get(`/api/orders/${id}`)
    setDetail(res.data.data)
    setLoadDet(false)
  }

  if (loading) return <Spinner />

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">📦 Riwayat Pesanan</h1>

      {orders.length === 0 ? (
        <EmptyState icon="📦" title="Belum Ada Pesanan"
          desc="Yuk, mulai belanja spare parts motor di HO2K Garage!">
          <Link to="/products" className="btn-primary mt-4 inline-block px-6">
            Belanja Sekarang
          </Link>
        </EmptyState>
      ) : (
        <div className="space-y-4">
          {orders.map(order => {
            const { cls, label } = orderStatusBadge(order.status)
            return (
              <div key={order.id} className="card p-5 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between flex-wrap gap-3">
                  <div>
                    <p className="font-bold text-gray-800">{order.order_number}</p>
                    <p className="text-sm text-gray-500 mt-0.5">{formatDate(order.created_at)}</p>
                  </div>
                  <span className={cls}>{label}</span>
                </div>

                <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-50">
                  <div className="text-sm text-gray-600">
                    <span>Total: </span>
                    <span className="font-bold text-orange-600 text-base">{formatRp(order.total)}</span>
                    {order.discount > 0 && (
                      <span className="ml-2 text-green-600 text-xs">(hemat {formatRp(order.discount)})</span>
                    )}
                  </div>
                  <button
                    onClick={() => openDetail(order.id)}
                    className="btn-outline text-sm py-1.5 px-3">
                    Lihat Detail
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Detail Modal */}
      {(detail || loadDet) && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
          onClick={() => setDetail(null)}>
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
            onClick={e => e.stopPropagation()}>
            {loadDet ? <div className="p-8"><Spinner /></div> : detail && (
              <>
                <div className="p-5 border-b border-gray-100">
                  <div className="flex items-center justify-between">
                    <h2 className="font-bold text-lg">Detail Pesanan</h2>
                    <button onClick={() => setDetail(null)}
                      className="text-gray-400 hover:text-gray-600 text-2xl leading-none">×</button>
                  </div>
                  <p className="text-orange-500 font-semibold mt-1">{detail.order_number}</p>
                </div>
                <div className="p-5 space-y-4">
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <p className="text-gray-500">Status</p>
                      <span className={`${orderStatusBadge(detail.status).cls} mt-1`}>
                        {orderStatusBadge(detail.status).label}
                      </span>
                    </div>
                    <div>
                      <p className="text-gray-500">Tanggal</p>
                      <p className="font-medium">{formatDate(detail.created_at)}</p>
                    </div>
                    <div className="col-span-2">
                      <p className="text-gray-500">Alamat Pengiriman</p>
                      <p className="font-medium">{detail.shipping_address}</p>
                    </div>
                  </div>

                  <div>
                    <p className="font-semibold text-gray-700 mb-2">Item Pesanan</p>
                    <div className="space-y-2">
                      {detail.items?.map(it => (
                        <div key={it.id}
                          className="flex justify-between text-sm bg-gray-50 rounded-lg p-2">
                          <span className="text-gray-700">
                            {it.product_name} × {it.quantity}
                          </span>
                          <span className="font-semibold">{formatRp(it.price * it.quantity)}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="border-t border-gray-100 pt-3 space-y-1 text-sm">
                    <div className="flex justify-between text-gray-600">
                      <span>Subtotal</span><span>{formatRp(detail.subtotal)}</span>
                    </div>
                    {detail.discount > 0 && (
                      <div className="flex justify-between text-green-600">
                        <span>Diskon {detail.coupon_code && `(${detail.coupon_code})`}</span>
                        <span>- {formatRp(detail.discount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between font-bold text-base pt-1">
                      <span>Total</span>
                      <span className="text-orange-600">{formatRp(detail.total)}</span>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
