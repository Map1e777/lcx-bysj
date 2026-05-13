import axios from 'axios'

const resolveBaseURL = () => {
  const envBase = import.meta.env.VITE_API_BASE_URL
  if (envBase) return envBase

  const { protocol, hostname } = window.location
  return `${protocol}//${hostname}:3000/api`
}

const http = axios.create({
  baseURL: resolveBaseURL(),
  timeout: 10000
})

http.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

http.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      const currentPath = window.location.pathname
      if (currentPath !== '/login') {
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

export const withParams = (params = {}) => ({
  params
})

export default http
