import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import useCartStore from '../../store/cartStore'
import api from '../../lib/api'
import { formatRp } from '../../lib/utils'
import toast from 'react-hot-toast'
import { Spinner } from '../../components/UI'

export default function CheckoutPage() {
  const { items, subtotal, fetchCart, reset } = useCartStore()
  const [form, setForm]     = useState({ shipping_address: '', coupon_code: '' })
  const [discount, setDiscount] = useState(0)
  const [loading, setLoading]   = useState(false)
  const navigate = useNavigate()

  useEffect(() => { fetchCart() }, [])

  const change = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  // Simulasi cek kupon di frontend (hanya display, validasi tetap di backend saat checkout)
  const previewDiscount = () => {
    const PREVIEW = { 'HO2KBARU10': 0.10, 'SERVISMURAH': 0.15 }
    const pct = PREVIEW[form.coupon_code.toUpperCase()]
    if (pct) {
      const disc = Math.round(subtotal * pct)
      setDiscount(disc)
      toast.success(`Kupon berhasil! Hemat ${formatRp(disc)}`)
    } else if (form.coupon_code === 'HEMAT20RB') {
      setDiscount(20000)
      toast.success('Kupon berhasil! Hemat Rp 20.000')
    } else {
      setDiscount(0)
      toast.error('Kupon tidak ditemukan atau tidak valid')
    }
  }

  const total = Math.max(0, subtotal - discount)

  const handleCheckout = async () => {
    if (!form.shipping_address.trim()) {
      toast.error('Alamat pengiriman wajib diisi')
      return
    }
    if (items.length === 0) {
      toast.error('Keranjang kosong')
      return
    }
    setLoading(true)
    try {
      const res = await api.post('/api/orders/checkout', {
        shipping_address: form.shipping_address,
        coupon_code: form.coupon_code || null,
      })
      reset()
      toast.success('Pesanan berhasil dibuat! 🎉')
      navigate('/orders')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Checkout gagal')
    } finally {
      setLoading(false)
    }
  }

  if (items.length === 0 && !loading) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="text-6xl mb-4">🛒</div>
        <h2 className="text-xl font-bold mb-2">Keranjang Kosong</h2>
        <button onClick={() => navigate('/products')} className="btn-primary mt-4 px-6">
          Belanja Sekarang
        </button>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">💳 Checkout</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Form */}
        <div className="space-y-4">
          {/* Alamat */}
          <div className="card p-5">
            <h2 className="font-bold text-gray-800 mb-3">📍 Alamat Pengiriman</h2>
            <textarea
              name="shipping_address"
              value={form.shipping_address}
              onChange={change}
              rows={3}
              placeholder="Jl. Merdeka No. 10, Kel. Darmo, Kec. Wonokromo, Surabaya"
              className="input resize-none"
            />
          </div>

          {/* Metode Pembayaran */}
          <div className="card p-5">
            <h2 className="font-bold text-gray-800 mb-3">💳 Metode Pembayaran</h2>
            <div className="space-y-2">
              {['Transfer Bank (BCA / BRI / Mandiri)', 'COD — Bayar saat barang tiba'].map(m => (
                <label key={m} className="flex items-center gap-3 p-3 border border-gray-200
                                          rounded-lg cursor-pointer hover:border-orange-300">
                  <input type="radio" name="payment" defaultChecked={m.startsWith('Transfer')}
                    className="accent-orange-500" />
                  <span className="text-sm">{m}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Kupon */}
          <div className="card p-5">
            <h2 className="font-bold text-gray-800 mb-3">🎟️ Kupon Diskon</h2>
            <div className="flex gap-2">
              <input
                name="coupon_code"
                value={form.coupon_code}
                onChange={change}
                placeholder="Masukkan kode kupon"
                className="input uppercase"
                style={{ textTransform: 'uppercase' }}
              />
              <button onClick={previewDiscount} className="btn-outline shrink-0 px-4">
                Terapkan
              </button>
            </div>
            <p className="text-xs text-gray-400 mt-1">Coba: HO2KBARU10 · HEMAT20RB · SERVISMURAH</p>
          </div>
        </div>

        {/* Ringkasan */}
        <div>
          <div className="card p-5 sticky top-20">
            <h2 className="font-bold text-lg text-gray-800 mb-4">Ringkasan Pesanan</h2>

            {/* Item list */}
            <div className="space-y-2 max-h-48 overflow-y-auto mb-4">
              {items.map(it => (
                <div key={it.id} className="flex justify-between text-sm">
                  <span className="text-gray-600 truncate flex-1 mr-2">
                    {it.name} × {it.quantity}
                  </span>
                  <span className="shrink-0 font-medium">{formatRp(it.price * it.quantity)}</span>
                </div>
              ))}
            </div>

            <div className="border-t border-gray-100 pt-3 space-y-1.5 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span><span>{formatRp(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-green-600 font-semibold">
                  <span>Diskon</span><span>- {formatRp(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-gray-600">
                <span>Ongkos kirim</span>
                <span className="text-green-600 font-semibold">Gratis</span>
              </div>
            </div>

            <div className="border-t border-gray-200 mt-3 pt-3 flex justify-between font-bold text-lg">
              <span>Total</span>
              <span className="text-orange-600">{formatRp(total)}</span>
            </div>

            <button
              onClick={handleCheckout}
              disabled={loading}
              className="btn-primary w-full py-3 text-base mt-5">
              {loading ? 'Memproses...' : '✅ Buat Pesanan'}
            </button>

            <p className="text-xs text-gray-400 text-center mt-3">
              Dengan memesan, Anda menyetujui syarat & ketentuan HO2K Garage
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
