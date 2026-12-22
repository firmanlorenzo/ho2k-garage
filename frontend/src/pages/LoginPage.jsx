import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import api from '../lib/api'
import useAuthStore from '../store/authStore'
import useCartStore from '../store/cartStore'

export default function LoginPage() {
  const [form, setForm]     = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const { setAuth }         = useAuthStore()
  const { fetchCart }       = useCartStore()
  const navigate            = useNavigate()

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = async e => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await api.post('/api/auth/login', form)
      const { user, token } = res.data.data
      setAuth(user, token)
      if (user.role === 'customer') fetchCart()
      toast.success(`Selamat datang, ${user.name}!`)
      navigate(user.role === 'admin' || user.role === 'mekanik' ? '/admin' : '/')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login gagal')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <span className="text-5xl">🏍️</span>
          <h1 className="text-2xl font-bold mt-3">
            <span className="text-orange-500">HO2K</span> Garage
          </h1>
          <p className="text-gray-500 mt-1">Masuk ke akun Anda</p>
        </div>

        <div className="card p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                type="email" name="email" required
                value={form.email} onChange={handleChange}
                placeholder="email@contoh.com"
                className="input"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input
                type="password" name="password" required
                value={form.password} onChange={handleChange}
                placeholder="••••••••"
                className="input"
              />
            </div>
            <button type="submit" disabled={loading}
              className="btn-primary w-full py-2.5 text-base mt-2">
              {loading ? 'Memproses...' : 'Masuk'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-4">
            Belum punya akun?{' '}
            <Link to="/register" className="text-orange-500 font-semibold hover:underline">
              Daftar sekarang
            </Link>
          </p>

          {/* Demo hint */}
          <div className="mt-5 p-3 bg-orange-50 rounded-lg border border-orange-100 text-xs text-gray-600">
            <p className="font-semibold text-orange-700 mb-1">Akun Demo:</p>
            <p>👤 Customer: <code>andi@gmail.com</code></p>
            <p>⚙️ Admin: <code>admin@ho2kgarage.com</code></p>
            <p>Password: <code>password123</code></p>
          </div>
        </div>
      </div>
    </div>
  )
}
