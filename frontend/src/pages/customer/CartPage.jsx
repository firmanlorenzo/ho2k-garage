import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import useCartStore from '../../store/cartStore'
import { Spinner, EmptyState, ConfirmModal } from '../../components/UI'
import { formatRp } from '../../lib/utils'
import { useState } from 'react'
import toast from 'react-hot-toast'

export default function CartPage() {
  const { items, subtotal, loading, fetchCart, updateItem, removeItem } = useCartStore()
  const [removing, setRemoving] = useState(null)
  const navigate = useNavigate()

  useEffect(() => { fetchCart() }, [])

  const handleUpdate = async (itemId, qty) => {
    try { await updateItem(itemId, qty) }
    catch (err) { toast.error(err.response?.data?.message || 'Gagal update') }
  }

  const handleRemove = async () => {
    try {
      await removeItem(removing)
      toast.success('Item dihapus dari keranjang')
    } catch { toast.error('Gagal menghapus') }
    finally { setRemoving(null) }
  }

  if (loading) return <Spinner />

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">🛒 Keranjang Belanja</h1>

      {items.length === 0 ? (
        <EmptyState icon="🛒" title="Keranjang Kosong"
          desc="Yuk, temukan spare parts motor yang Anda butuhkan!">
          <Link to="/products" className="btn-primary mt-4 inline-block px-6">
            Belanja Sekarang
          </Link>
        </EmptyState>
      ) : (
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Item list */}
          <div className="flex-1 space-y-3">
            {items.map(item => (
              <div key={item.id}
                className="bg-white rounded-xl border border-gray-100 shadow-sm p-4
                           flex items-center gap-4">
                {/* Gambar */}
                <div className="w-20 h-20 rounded-lg bg-gray-100 flex items-center
                                justify-center shrink-0 overflow-hidden">
                  {item.image_url
                    ? <img src={item.image_url} alt={item.name} className="w-full h-full object-cover"/>
                    : <span className="text-3xl">🔩</span>}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-800 text-sm truncate">{item.name}</p>
                  <p className="text-orange-600 font-bold mt-1">{formatRp(item.price)}</p>
                  {item.stock <= 10 && (
                    <p className="text-xs text-red-500 mt-0.5">Stok tersisa {item.stock}</p>
                  )}
                </div>

                {/* Qty control */}
                <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden shrink-0">
                  <button
                    onClick={() => handleUpdate(item.id, item.quantity - 1)}
                    disabled={item.quantity <= 1}
                    className="px-3 py-1.5 text-lg font-bold hover:bg-gray-100 disabled:opacity-30">−</button>
                  <span className="px-3 py-1.5 text-sm font-semibold min-w-[2rem] text-center">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => handleUpdate(item.id, item.quantity + 1)}
                    disabled={item.quantity >= item.stock}
                    className="px-3 py-1.5 text-lg font-bold hover:bg-gray-100 disabled:opacity-30">+</button>
                </div>

                {/* Subtotal */}
                <div className="text-right shrink-0 min-w-[80px]">
                  <p className="font-bold text-gray-800">{formatRp(item.price * item.quantity)}</p>
                </div>

                {/* Hapus */}
                <button onClick={() => setRemoving(item.id)}
                  className="text-gray-400 hover:text-red-500 transition-colors text-xl shrink-0">×</button>
              </div>
            ))}
          </div>

          {/* Ringkasan */}
          <div className="lg:w-72 shrink-0">
            <div className="card p-5 sticky top-20">
              <h2 className="font-bold text-lg text-gray-800 mb-4">Ringkasan Pesanan</h2>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal ({items.length} item)</span>
                  <span>{formatRp(subtotal)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Ongkos kirim</span>
                  <span className="text-green-600 font-semibold">Gratis</span>
                </div>
              </div>
              <div className="border-t border-gray-100 my-4 pt-3 flex justify-between font-bold text-base">
                <span>Total</span>
                <span className="text-orange-600">{formatRp(subtotal)}</span>
              </div>
              <button
                onClick={() => navigate('/checkout')}
                className="btn-primary w-full py-3 text-base">
                Lanjut ke Checkout →
              </button>
              <Link to="/products"
                className="block text-center text-orange-500 text-sm mt-3 hover:underline">
                Lanjut Belanja
              </Link>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={!!removing}
        title="Hapus Item?"
        desc="Item ini akan dihapus dari keranjang belanja Anda."
        danger
        onConfirm={handleRemove}
        onCancel={() => setRemoving(null)}
      />
    </div>
  )
}
