import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import api from '../../lib/api'
import useCartStore from '../../store/cartStore'
import useAuthStore from '../../store/authStore'
import { Spinner, Stars, EmptyState } from '../../components/UI'
import { formatRp, discPct, formatDate } from '../../lib/utils'
import toast from 'react-hot-toast'

export default function ProductDetail() {
  const { id }               = useParams()
  const [product, setProduct] = useState(null)
  const [qty, setQty]         = useState(1)
  const [loading, setLoading] = useState(true)
  const { addItem }           = useCartStore()
  const { user }              = useAuthStore()

  useEffect(() => {
    api.get(`/api/products/${id}`)
      .then(r => setProduct(r.data.data))
      .finally(() => setLoading(false))
  }, [id])

  const handleAdd = async () => {
    if (!user)                    { toast.error('Silakan login terlebih dahulu'); return }
    if (user.role !== 'customer') { toast.error('Hanya customer yang bisa belanja'); return }
    try {
      await addItem(id, qty)
      toast.success('Ditambahkan ke keranjang 🛒')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal')
    }
  }

  if (loading) return <Spinner />
  if (!product) return (
    <EmptyState icon="❌" title="Produk tidak ditemukan" desc="Produk tidak ada atau sudah dihapus." />
  )

  const pct  = discPct(product.price, product.disc_price)
  const sold = product.stock === 0

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <nav className="text-sm text-gray-500 mb-6">
        <Link to="/" className="hover:text-orange-500">Beranda</Link> /
        <Link to="/products" className="hover:text-orange-500 mx-1">Spare Parts</Link> /
        <span className="text-gray-800 ml-1">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Gambar */}
        <div className="bg-gray-100 rounded-2xl aspect-square flex items-center justify-center overflow-hidden">
          {product.image_url
            ? <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
            : <span className="text-[120px]">🔩</span>
          }
        </div>

        {/* Info */}
        <div>
          {product.brand && (
            <span className="text-sm text-orange-500 font-semibold uppercase">{product.brand}</span>
          )}
          {product.category_name && (
            <span className="ml-3 text-xs badge badge-orange">{product.category_name}</span>
          )}
          <h1 className="text-2xl font-bold text-gray-800 mt-2">{product.name}</h1>

          <div className="flex items-center gap-3 mt-3">
            <Stars value={product.rating} />
            <span className="text-sm text-gray-500">
              {Number(product.rating).toFixed(1)} ({product.review_count} ulasan)
            </span>
            <span className="text-sm text-gray-400">• Terjual {product.sold_count}+</span>
          </div>

          {/* Harga */}
          <div className="mt-4 flex items-end gap-3">
            <span className="text-3xl font-extrabold text-orange-600">
              {formatRp(product.disc_price || product.price)}
            </span>
            {pct > 0 && <>
              <span className="text-lg text-gray-400 line-through">{formatRp(product.price)}</span>
              <span className="bg-red-100 text-red-600 text-sm font-bold px-2 py-0.5 rounded-full">-{pct}%</span>
            </>}
          </div>

          {/* Stok */}
          <div className="mt-3">
            {sold
              ? <span className="badge badge-red text-sm">Stok Habis</span>
              : <span className="text-sm text-gray-500">Stok: <b>{product.stock}</b> unit</span>
            }
          </div>

          {/* Deskripsi */}
          {product.description && (
            <p className="mt-4 text-gray-600 text-sm leading-relaxed">{product.description}</p>
          )}

          {/* Qty + Add */}
          {!sold && (
            <div className="mt-6 flex items-center gap-3">
              <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden">
                <button onClick={() => setQty(q => Math.max(1, q - 1))}
                  className="px-3 py-2 text-lg font-bold hover:bg-gray-100">−</button>
                <span className="px-4 py-2 font-semibold min-w-[2.5rem] text-center">{qty}</span>
                <button onClick={() => setQty(q => Math.min(product.stock, q + 1))}
                  className="px-3 py-2 text-lg font-bold hover:bg-gray-100">+</button>
              </div>
              <button onClick={handleAdd}
                className="flex-1 btn-primary py-2.5 text-base">
                🛒 Tambah ke Keranjang
              </button>
            </div>
          )}

          {/* Subtotal */}
          {!sold && (
            <p className="mt-3 text-sm text-gray-500">
              Subtotal: <b className="text-orange-600">{formatRp((product.disc_price || product.price) * qty)}</b>
            </p>
          )}
        </div>
      </div>

      {/* Ulasan */}
      <section className="mt-12">
        <h2 className="text-xl font-bold text-gray-800 mb-5">
          Ulasan Pelanggan ({product.reviews?.length || 0})
        </h2>
        {!product.reviews?.length
          ? <EmptyState icon="💬" title="Belum ada ulasan" desc="Jadilah yang pertama memberi ulasan!" />
          : (
            <div className="space-y-4">
              {product.reviews.map(r => (
                <div key={r.id} className="card p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-orange-100 flex items-center
                                    justify-center font-bold text-orange-600 text-sm">
                      {r.user_name?.[0]?.toUpperCase()}
                    </div>
                    <div>
                      <p className="font-semibold text-sm">{r.user_name}</p>
                      <div className="flex items-center gap-1">
                        <Stars value={r.rating} />
                        <span className="text-xs text-gray-400 ml-1">{formatDate(r.created_at)}</span>
                      </div>
                    </div>
                  </div>
                  {r.comment && <p className="mt-2 text-gray-600 text-sm">{r.comment}</p>}
                </div>
              ))}
            </div>
          )
        }
      </section>
    </div>
  )
}
