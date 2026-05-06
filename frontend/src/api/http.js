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

export const withParams = (params = {}) => ({
  params
})

export default http
