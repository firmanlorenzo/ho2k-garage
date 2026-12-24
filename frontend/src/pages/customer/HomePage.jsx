import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../../lib/api'
import ProductCard from '../../components/ProductCard'
import { Spinner } from '../../components/UI'
import { formatRp } from '../../lib/utils'

const CATS = [
  { slug:'oli-pelumas',   icon:'🛢️', name:'Oli & Pelumas' },
  { slug:'aki-pengapian', icon:'⚡', name:'Aki & Busi' },
  { slug:'ban-velg',      icon:'🛞', name:'Ban & Velg' },
  { slug:'rem-kopling',   icon:'🔴', name:'Rem & Kopling' },
  { slug:'rantai-gear',   icon:'⛓️', name:'Rantai & Gear' },
  { slug:'filter',        icon:'🔧', name:'Filter' },
  { slug:'lampu-motor',   icon:'💡', name:'Lampu Motor' },
]

export default function HomePage() {
  const [products, setProducts] = useState([])
  const [services, setServices] = useState([])
  const [loading,  setLoading]  = useState(true)
    const [settings, setSettings] = useState({})

    useEffect(() => {
    Promise.all([
      api.get('/api/products?limit=8&sort=terlaris'),
      api.get('/api/services'),
      api.get('/api/settings'),
    ]).then(([pRes, sRes, setRes]) => {
      setProducts(pRes.data.data.items)
      setServices(sRes.data.data.slice(0, 3))
      setSettings(setRes.data?.data || {})
    }).finally(() => setLoading(false))
  }, [])


  return (
    <div>
      {/* ── Hero ── */}
      <section
  className="relative bg-gradient-to-br from-gray-900 via-gray-800 to-orange-950 text-white py-16 bg-cover bg-center"
  style={
    settings.hero_image_url
      ? {
          backgroundImage: `linear-gradient(rgba(17, 24, 39, 0.78), rgba(17, 24, 39, 0.85)), url(${settings.hero_image_url})`,
        }
      : undefined
  }
>

        <div className="max-w-7xl mx-auto px-4 py-20 flex flex-col md:flex-row items-center gap-10">
          <div className="flex-1">
            <span className="text-orange-400 font-semibold text-sm uppercase tracking-wider">
              Bengkel Motor Terpercaya
            </span>
            <h1 className="text-4xl md:text-5xl font-extrabold mt-3 leading-tight">
              Spare Parts &amp; Servis Motor{' '}
              <span className="text-orange-400">Terbaik</span>
            </h1>
            <p className="text-gray-300 mt-4 text-lg leading-relaxed max-w-lg">
              Pesan spare parts motor online atau booking servis langsung dari rumah.
              Mekanik profesional siap membantu!
            </p>
            <div className="flex flex-wrap gap-3 mt-8">
              <Link to="/products" className="btn-primary text-base px-6 py-3">
                🛒 Belanja Sekarang
              </Link>
              <Link to="/services"
                className="border border-white text-white hover:bg-white hover:text-gray-900
                           font-semibold px-6 py-3 rounded-lg transition-colors text-base">
                📅 Booking Servis
              </Link>
            </div>
            {/* Stats */}
            <div className="flex gap-8 mt-10">
              {[['8K+','Spare Parts'],['5K+','Pelanggan'],['4.9★','Rating']].map(([v,l]) => (
                <div key={l}>
                  <div className="text-2xl font-extrabold text-orange-400">{v}</div>
                  <div className="text-gray-400 text-sm">{l}</div>
                </div>
              ))}
            </div>
          </div>
                {settings.hero_image_url ? (
         <img src={settings.hero_image_url} alt="HO2K Garage" className="w-full max-w-md rounded-2xl shadow-2xl object-cover" />
       ) : (
         <div className="text-[160px] select-none hidden md:block">🏍️</div>
       )}

        </div>
      </section>

      {/* ── Kategori ── */}
      <section className="max-w-7xl mx-auto px-4 py-12">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Kategori Spare Parts</h2>
        <div className="grid grid-cols-4 sm:grid-cols-7 gap-3">
          {CATS.map(c => (
            <Link key={c.slug}
              to={`/products?category=${c.slug}`}
              className="flex flex-col items-center gap-2 p-3 bg-white rounded-xl border
                         border-gray-100 hover:border-orange-300 hover:shadow-md transition-all
                         cursor-pointer group">
              <span className="text-3xl group-hover:scale-110 transition-transform">{c.icon}</span>
              <span className="text-xs font-medium text-gray-600 text-center leading-tight">
                {c.name}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* ── Promo Banner ── */}
      <section className="max-w-7xl mx-auto px-4 mb-12">
        <div className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-2xl p-6 md:p-8
                        flex flex-col md:flex-row items-center justify-between gap-4 text-white">
          <div>
            <p className="text-orange-100 text-sm font-semibold">PROMO SPESIAL</p>
            <h3 className="text-2xl font-extrabold mt-1">Ganti Oli GRATIS Filter</h3>
            <p className="text-orange-100 mt-1">Gunakan kode: <code className="bg-orange-700 px-2 py-0.5 rounded">HO2KBARU10</code> — diskon 10%</p>
          </div>
          <Link to="/products"
            className="shrink-0 bg-white text-orange-600 font-bold px-6 py-3 rounded-xl
                       hover:bg-orange-50 transition-colors">
            Belanja Sekarang
          </Link>
        </div>
      </section>

      {/* ── Produk Terlaris ── */}
      <section className="max-w-7xl mx-auto px-4 mb-16">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Spare Parts Terlaris</h2>
          <Link to="/products" className="text-orange-500 font-semibold text-sm hover:underline">
            Lihat Semua →
          </Link>
        </div>
        {loading ? <Spinner /> : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {products.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </section>

      {/* ── Layanan Servis ── */}
      <section className="bg-gray-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold">Layanan Servis Motor</h2>
            <Link to="/services" className="text-orange-400 font-semibold text-sm hover:underline">
              Lihat Semua →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {services.map(sv => (
              <div key={sv.id}
                className="bg-gray-800 border border-gray-700 rounded-xl p-5 hover:border-orange-500
                           transition-colors">
                <h3 className="font-bold text-lg">{sv.name}</h3>
                <p className="text-gray-400 text-sm mt-1 line-clamp-2">{sv.description}</p>
                <div className="flex items-center justify-between mt-4">
                  <span className="text-orange-400 font-extrabold text-xl">
                    {formatRp(sv.price)}
                  </span>
                  <span className="text-gray-500 text-sm">±{sv.duration_minutes} mnt</span>
                </div>
                <Link to="/services"
                  className="mt-3 block text-center btn-primary text-sm">
                  Booking Sekarang
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Why HO2K ── */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <h2 className="text-2xl font-bold text-center text-gray-800 mb-10">
          Kenapa HO2K Garage?
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            ['🔩','Spare Parts Ori','Produk 100% original bergaransi resmi'],
            ['🔧','Mekanik Profesional','Tim mekanik berpengalaman & bersertifikat'],
            ['🚀','Pengiriman Cepat','Pengiriman ke seluruh Surabaya & sekitarnya'],
            ['💰','Harga Terjangkau','Harga kompetitif tanpa mengorbankan kualitas'],
          ].map(([ic, ttl, dsc]) => (
            <div key={ttl} className="text-center">
              <div className="text-4xl mb-3">{ic}</div>
              <h3 className="font-bold text-gray-800">{ttl}</h3>
              <p className="text-gray-500 text-sm mt-1">{dsc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
