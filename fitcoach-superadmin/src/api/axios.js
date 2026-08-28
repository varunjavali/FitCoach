import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL || 'https://fitcoach-backend-e9bp.onrender.com'

const api = axios.create({
  baseURL: `${BASE_URL}/api`,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

// Attach token automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('superAdminToken')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Global Response Interceptor
api.interceptors.response.use(
  (res) => res,
  (err) => {
    // 401 Session Expired
    if (err.response?.status === 401) {
      localStorage.removeItem('superAdminToken')
      localStorage.removeItem('superAdmin')

      if (!window.location.pathname.includes('/login')) {
        alert('Session Expired. Please log in again.')
        window.location.href = '/'
      }
    }

    if (err.code === 'ECONNABORTED' || err.message === 'Network Error') {
      err.userFriendlyMessage = 'Taking longer than expected. Please check your internet connection and try again.'
    }

    return Promise.reject(err)
  }
)

export default api
