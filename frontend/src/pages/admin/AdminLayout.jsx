import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import useAuthStore from '../../store/authStore'

const NAV = [
  { to: '/admin',          icon: '📊', label: 'Dashboard',  exact: true },
  { to: '/admin/products', icon: '🔩', label: 'Produk',     roles: ['admin'] },
  { to: '/admin/services', icon: '🔧', label: 'Layanan',    roles: ['admin'] },
  { to: '/admin/orders',   icon: '📦', label: 'Pesanan',    roles: ['admin'] },
  { to: '/admin/bookings', icon: '📅', label: 'Booking',    roles: ['admin','mekanik'] },
  { to: '/admin/settings', icon: '🎨', label: 'Tampilan',   roles: ['admin'] },
]

export default function AdminLayout() {
  const { user, logout } = useAuthStore()
  const navigate         = useNavigate()

  const handleLogout = () => { logout(); navigate('/login') }

  const navItems = NAV.filter(n => !n.roles || n.roles.includes(user?.role))

  return (
    <div className="flex min-h-[calc(100vh-64px)]">
      {/* Sidebar */}
      <aside className="w-56 shrink-0 bg-gray-900 text-white flex flex-col">
        {/* User info */}
        <div className="p-4 border-b border-gray-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-orange-500 flex items-center
                            justify-center font-bold text-lg">
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-sm truncate">{user?.name}</p>
              <p className="text-xs text-gray-400 capitalize">{user?.role}</p>
            </div>
          </div>
        </div>

        {/* Nav links */}
        <nav className="flex-1 p-3 space-y-1">
          {navItems.map(n => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.exact}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium
                 transition-colors ${isActive
                   ? 'bg-orange-500 text-white'
                   : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`
              }
            >
              <span className="text-base">{n.icon}</span>
              {n.label}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div className="p-3 border-t border-gray-700 space-y-1">
          <NavLink to="/"
            className="flex items-center gap-3 px-3 py-2 rounded-xl text-sm
                       text-gray-400 hover:bg-gray-800 hover:text-white transition-colors">
            <span>🏠</span> Lihat Toko
          </NavLink>
          <button onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm
                       text-red-400 hover:bg-red-900/30 transition-colors">
            <span>🚪</span> Keluar
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 bg-gray-50 overflow-auto">
        <div className="p-6">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
