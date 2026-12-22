import { useState, useEffect, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import api from '../../lib/api'
import ProductCard from '../../components/ProductCard'
import { Spinner, EmptyState } from '../../components/UI'

const CATS = [
  { slug:'', name:'Semua' },
  { slug:'oli-pelumas',   name:'🛢️ Oli & Pelumas' },
  { slug:'aki-pengapian', name:'⚡ Aki & Busi' },
  { slug:'ban-velg',      name:'🛞 Ban & Velg' },
  { slug:'rem-kopling',   name:'🔴 Rem & Kopling' },
  { slug:'rantai-gear',   name:'⛓️ Rantai' },
  { slug:'filter',        name:'🔧 Filter' },
  { slug:'lampu-motor',   name:'💡 Lampu' },
]
const SORTS = [
  { value:'terlaris',   label:'Terlaris' },
  { value:'terbaru',    label:'Terbaru' },
  { value:'harga_asc',  label:'Harga ↑' },
  { value:'harga_desc', label:'Harga ↓' },
  { value:'rating',     label:'Rating' },
]

export default function ProductsPage() {
  const [params, setParams] = useSearchParams()
  const [products, setProducts] = useState([])
  const [pagination, setPagination] = useState({})
  const [loading, setLoading]  = useState(true)

  const search   = params.get('search')   || ''
  const category = params.get('category') || ''
  const sort     = params.get('sort')     || 'terlaris'
  const page     = Number(params.get('page') || 1)

  const set = (key, val) => {
    const next = new URLSearchParams(params)
    if (val) next.set(key, val); else next.delete(key)
    if (key !== 'page') next.delete('page')
    setParams(next)
  }

  const fetchProducts = useCallback(async () => {
    setLoading(true)
    try {
      const res = await api.get('/api/products', {
        params: { search, category, sort, page, limit: 12 }
      })
      setProducts(res.data.data.items)
      setPagination(res.data.data.pagination)
    } finally {
      setLoading(false)
    }
  }, [search, category, sort, page])

  useEffect(() => { fetchProducts() }, [fetchProducts])

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Katalog Spare Parts Motor</h1>

      {/* Search bar */}
      <div className="mb-5 flex gap-3">
        <input
          className="input flex-1 max-w-md"
          placeholder="🔍  Cari spare parts motor..."
          value={search}
          onChange={e => set('search', e.target.value)}
        />
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        {/* Sidebar filter */}
        <aside className="w-full md:w-44 shrink-0">
          <div className="card p-3 sticky top-20">
            <p className="text-xs font-bold text-gray-500 uppercase mb-3">Kategori</p>
            <ul className="space-y-1">
              {CATS.map(c => (
                <li key={c.slug}>
                  <button
                    onClick={() => set('category', c.slug)}
                    className={`w-full text-left text-sm px-2 py-1.5 rounded-lg transition-colors
                      ${category === c.slug
                        ? 'bg-orange-500 text-white font-semibold'
                        : 'text-gray-700 hover:bg-orange-50'
                      }`}
                  >
                    {c.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        {/* Product grid */}
        <div className="flex-1">
          {/* Sort bar */}
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="text-sm text-gray-500">Urutkan:</span>
            {SORTS.map(s => (
              <button key={s.value}
                onClick={() => set('sort', s.value)}
                className={`text-sm px-3 py-1 rounded-full border transition-colors
                  ${sort === s.value
                    ? 'bg-orange-500 text-white border-orange-500'
                    : 'border-gray-300 text-gray-600 hover:border-orange-400'
                  }`}
              >
                {s.label}
              </button>
            ))}
            {pagination.total !== undefined && (
              <span className="text-xs text-gray-400 ml-auto">
                {pagination.total} produk ditemukan
              </span>
            )}
          </div>

          {loading ? <Spinner /> : products.length === 0
            ? <EmptyState icon="🔍" title="Produk tidak ditemukan"
                desc="Coba kata kunci atau kategori yang berbeda" />
            : (
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
                {products.map(p => <ProductCard key={p.id} product={p} />)}
              </div>
            )
          }

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-8">
              {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map(p2 => (
                <button key={p2}
                  onClick={() => set('page', String(p2))}
                  className={`w-9 h-9 rounded-lg text-sm font-semibold
                    ${page === p2
                      ? 'bg-orange-500 text-white'
                      : 'bg-white border border-gray-200 text-gray-700 hover:border-orange-400'
                    }`}
                >
                  {p2}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
