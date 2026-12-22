import { Link } from 'react-router-dom'
import { formatRp, discPct } from '../lib/utils'
import { Stars } from './UI'
import useCartStore from '../store/cartStore'
import useAuthStore from '../store/authStore'
import toast from 'react-hot-toast'

export default function ProductCard({ product }) {
  const { addItem } = useCartStore()
  const { user }    = useAuthStore()

  const pct  = discPct(product.price, product.disc_price)
  const sold = product.stock === 0

  const handleAdd = async (e) => {
    e.preventDefault()
    if (!user) { toast.error('Silakan login terlebih dahulu'); return }
    if (user.role !== 'customer') { toast.error('Hanya customer yang bisa belanja'); return }
    try {
      await addItem(product.id, 1)
      toast.success('Ditambahkan ke keranjang 🛒')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal menambahkan')
    }
  }

  return (
    <Link to={`/products/${product.id}`}
      className="bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md
                 transition-shadow overflow-hidden group flex flex-col">
      {/* Gambar / placeholder */}
      <div className="relative bg-gray-100 aspect-square flex items-center justify-center overflow-hidden">
        {product.image_url ? (
          <img src={product.image_url} alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
        ) : (
          <span className="text-6xl select-none">🔩</span>
        )}
        {pct > 0 && (
          <span className="absolute top-2 left-2 bg-red-500 text-white text-xs
                           font-bold px-2 py-0.5 rounded-full">-{pct}%</span>
        )}
        {sold && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <span className="text-white font-bold">Habis</span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-3 flex flex-col gap-1 flex-1">
        {product.brand && (
          <span className="text-xs text-orange-500 font-semibold uppercase">{product.brand}</span>
        )}
        <h3 className="text-sm font-medium text-gray-800 line-clamp-2 flex-1">{product.name}</h3>

        <div className="flex items-center gap-1 mt-1">
          <Stars value={product.rating} />
          <span className="text-xs text-gray-400">({product.review_count})</span>
        </div>

        <div className="flex items-end gap-2 mt-1">
          <span className="font-bold text-orange-600">
            {formatRp(product.disc_price || product.price)}
          </span>
          {pct > 0 && (
            <span className="text-xs text-gray-400 line-through">{formatRp(product.price)}</span>
          )}
        </div>

        <span className="text-xs text-gray-400">Terjual {product.sold_count}+</span>

        <button
          onClick={handleAdd}
          disabled={sold}
          className="mt-2 w-full btn-primary text-sm py-1.5 disabled:opacity-40"
        >
          + Keranjang
        </button>
      </div>
    </Link>
  )
}
