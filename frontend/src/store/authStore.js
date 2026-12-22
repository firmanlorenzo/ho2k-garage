import { create } from 'zustand'

const stored = () => {
  try {
    const u = localStorage.getItem('ho2k_user')
    return u ? JSON.parse(u) : null
  } catch { return null }
}

const useAuthStore = create((set) => ({
  user:  stored(),
  token: localStorage.getItem('ho2k_token') || null,

  setAuth: (user, token) => {
    localStorage.setItem('ho2k_token', token)
    localStorage.setItem('ho2k_user',  JSON.stringify(user))
    set({ user, token })
  },

  logout: () => {
    localStorage.removeItem('ho2k_token')
    localStorage.removeItem('ho2k_user')
    set({ user: null, token: null })
  },

  isAuthenticated: () => !!localStorage.getItem('ho2k_token'),
  isAdmin:         () => stored()?.role === 'admin',
  isMekanik:       () => stored()?.role === 'mekanik',
  isCustomer:      () => stored()?.role === 'customer',
}))

export default useAuthStore
