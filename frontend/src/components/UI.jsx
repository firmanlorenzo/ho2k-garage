import { Navigate } from 'react-router-dom'
import useAuthStore from '../store/authStore'

/* ── Loading Spinner ── */
export function Spinner({ size = 'md' }) {
  const sz = { sm: 'w-5 h-5', md: 'w-8 h-8', lg: 'w-12 h-12' }[size]
  return (
    <div className="flex justify-center items-center py-10">
      <div className={`${sz} border-4 border-orange-200 border-t-orange-500 rounded-full animate-spin`} />
    </div>
  )
}

/* ── Protected Route — redirect ke /login jika belum login ── */
export function ProtectedRoute({ children, roles = [] }) {
  const { user } = useAuthStore()
  if (!user) return <Navigate to="/login" replace />
  if (roles.length && !roles.includes(user.role)) return <Navigate to="/" replace />
  return children
}

/* ── Star Rating Display ── */
export function Stars({ value = 0, max = 5 }) {
  return (
    <span className="inline-flex gap-0.5">
      {Array.from({ length: max }).map((_, i) => (
        <span key={i} className={i < Math.round(value) ? 'text-yellow-400' : 'text-gray-300'}>★</span>
      ))}
    </span>
  )
}

/* ── Empty State Placeholder ── */
export function EmptyState({ icon = '📭', title = 'Kosong', desc = '' }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-gray-400">
      <div className="text-6xl mb-4">{icon}</div>
      <h3 className="text-lg font-semibold text-gray-600 mb-1">{title}</h3>
      {desc && <p className="text-sm text-center max-w-xs">{desc}</p>}
    </div>
  )
}

/* ── Confirm Modal ── */
export function ConfirmModal({ open, title, desc, onConfirm, onCancel, danger = false }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6">
        <h3 className="font-bold text-lg mb-2">{title}</h3>
        <p className="text-gray-600 text-sm mb-6">{desc}</p>
        <div className="flex gap-3 justify-end">
          <button onClick={onCancel} className="btn-outline text-sm">Batal</button>
          <button
            onClick={onConfirm}
            className={`font-semibold px-4 py-2 rounded-lg text-sm text-white transition-colors
              ${danger ? 'bg-red-500 hover:bg-red-600' : 'bg-orange-500 hover:bg-orange-600'}`}
          >
            Ya, Lanjutkan
          </button>
        </div>
      </div>
    </div>
  )
}
