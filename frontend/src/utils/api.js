/**
 * Axios API client
 * – Reads VITE_API_URL from env (falls back to /api for same-origin proxy)
 * – Injects JWT token on every request
 * – Handles 401 globally (redirect to login)
 */
import axios from 'axios'
import toast from 'react-hot-toast'

// In development, Vite's proxy rewrites /api → backend.
// In production, VITE_API_URL should be the full backend URL.
const BASE_URL = import.meta.env.VITE_API_URL || '/api'

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 30_000,
  withCredentials: false,
})

// ── Request interceptor – attach JWT ─────────────────────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('ff_token')
    if (token) config.headers.Authorization = `Bearer ${token}`
    return config
  },
  (error) => Promise.reject(error)
)

// ── Response interceptor – global error handling ─────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status  = error.response?.status
    const message = error.response?.data?.message || error.message || 'Request failed'

    if (status === 401) {
      localStorage.removeItem('ff_token')
      const path = window.location.pathname
      if (path !== '/' && !path.startsWith('/login') && !path.startsWith('/register')) {
        window.location.href = '/login'
      }
    } else if (status >= 500) {
      toast.error('Server error – please try again later.')
    } else if (!error.response && error.code === 'ECONNABORTED') {
      toast.error('Request timed out – check your connection.')
    }

    return Promise.reject(Object.assign(error, { message }))
  }
)

export default api
