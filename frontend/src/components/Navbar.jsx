import { Link, useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import useAuthStore from '../store/authStore'
import useCartStore from '../store/cartStore'
import api from '../lib/api'

export default function Navbar() {
  const { user, logout } = useAuthStore()
  const { itemCount, fetchCart } = useCartStore()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [logoUrl, setLogoUrl] = useState('')

  useEffect(() => {
    if (user?.role === 'customer') fetchCart()
  }, [user])
useEffect(() => {
  api.get('/api/settings').then((res) => {
    if (res.data?.data?.logo_url) {
      setLogoUrl(res.data.data.logo_url)
    }
  })
}, [])


  const handleLogout = () => {
    logout()
    useCartStore.getState().reset()
    navigate('/login')
  }

  const count = itemCount()

  return (
    <nav className="bg-gray-900 text-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-16">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 font-bold text-xl">
                      {logoUrl ? (
            <img
              src={logoUrl}
              alt="Logo HO2K Garage"
              className="h-9 w-9 rounded-lg object-cover"
            />
          ) : (
            <span className="text-2xl">🏍️</span>
          )}

          <span className="text-orange-400">HO2K</span>
          <span>Garage</span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-6 text-sm">
          <Link to="/products" className="hover:text-orange-400 transition-colors">Spare Parts</Link>
          <Link to="/services" className="hover:text-orange-400 transition-colors">Servis</Link>

          {user ? (
            <>
              {user.role === 'customer' && (
                <>
                  <Link to="/cart" className="relative hover:text-orange-400 transition-colors">
                    🛒 Keranjang
                    {count > 0 && (
                      <span className="absolute -top-2 -right-3 bg-orange-500 text-white text-xs
                                       rounded-full w-5 h-5 flex items-center justify-center">
                        {count > 9 ? '9+' : count}
                      </span>
                    )}
                  </Link>
                  <Link to="/orders" className="hover:text-orange-400 transition-colors">Pesanan</Link>
                  <Link to="/bookings" className="hover:text-orange-400 transition-colors">Booking</Link>
                </>
              )}
              {(user.role === 'admin' || user.role === 'mekanik') && (
                <Link to="/admin" className="hover:text-orange-400 transition-colors">Dashboard</Link>
              )}

              {/* User dropdown */}
              <div className="relative">
                <button onClick={() => setOpen(!open)}
                  className="flex items-center gap-2 hover:text-orange-400 transition-colors">
                  <span className="w-8 h-8 rounded-full bg-orange-500 flex items-center
                                   justify-center text-sm font-bold">
                    {user.name?.[0]?.toUpperCase()}
                  </span>
                  <span>{user.name?.split(' ')[0]}</span>
                  <span className="text-xs">▾</span>
                </button>
                {open && (
                  <div className="absolute right-0 top-10 w-48 bg-white text-gray-800 rounded-xl
                                  shadow-lg border py-1 z-50">
                    <div className="px-4 py-2 border-b">
                      <p className="font-semibold text-sm">{user.name}</p>
                      <p className="text-xs text-gray-500">{user.email}</p>
                    </div>
                    <button onClick={handleLogout}
                      className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50">
                      🚪 Keluar
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="hover:text-orange-400 transition-colors">Masuk</Link>
              <Link to="/register" className="btn-primary text-sm py-1.5">Daftar</Link>
            </>
          )}
        </div>

        {/* Mobile hamburger */}
        <button className="md:hidden text-2xl" onClick={() => setOpen(!open)}>☰</button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden bg-gray-800 border-t border-gray-700 px-4 py-3 flex flex-col gap-3 text-sm">
          <Link to="/products" onClick={() => setOpen(false)}>Spare Parts</Link>
          <Link to="/services" onClick={() => setOpen(false)}>Servis</Link>
          {user ? (
            <>
              {user.role === 'customer' && (
                <>
                  <Link to="/cart"     onClick={() => setOpen(false)}>🛒 Keranjang {count > 0 && `(${count})`}</Link>
                  <Link to="/orders"   onClick={() => setOpen(false)}>Pesanan</Link>
                  <Link to="/bookings" onClick={() => setOpen(false)}>Booking</Link>
                </>
              )}
              {(user.role === 'admin' || user.role === 'mekanik') && (
                <Link to="/admin" onClick={() => setOpen(false)}>Dashboard</Link>
              )}
              <button onClick={handleLogout} className="text-left text-red-400">Keluar</button>
            </>
          ) : (
            <>
              <Link to="/login"    onClick={() => setOpen(false)}>Masuk</Link>
              <Link to="/register" onClick={() => setOpen(false)}>Daftar</Link>
            </>
          )}
        </div>
      )}
    </nav>
  )
}
