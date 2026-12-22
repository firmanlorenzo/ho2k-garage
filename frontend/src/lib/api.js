import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'https://ho2k-api.app.hostingin.net/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

// Attach token dari localStorage ke setiap request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('ho2k_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Handle 401 global: hapus token dan redirect ke login
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('ho2k_token')
      localStorage.removeItem('ho2k_user')
      // Hanya redirect jika bukan di halaman login
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login'
      }
    }
    return Promise.reject(err)
  }
)

export default api
