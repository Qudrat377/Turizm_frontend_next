import axios from 'axios'

export const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

export const api = axios.create({ baseURL: BASE_URL, timeout: 15000 })

api.interceptors.request.use(cfg => {
  if (typeof window !== 'undefined') {
    const t = localStorage.getItem('gc_access')
    if (t) cfg.headers.Authorization = `Bearer ${t}`
  }
  return cfg
})

api.interceptors.response.use(r => r, async err => {
  const orig = err.config
  if (err.response?.status === 401 && !orig._retry) {
    orig._retry = true
    try {
      const rt = localStorage.getItem('gc_refresh')
      if (!rt) throw new Error()
      const { data } = await axios.post(`${BASE_URL}/auth/refresh`, { refresh_token: rt })
      localStorage.setItem('gc_access', data.access_token)
      localStorage.setItem('gc_refresh', data.refresh_token)
      orig.headers.Authorization = `Bearer ${data.access_token}`
      return api(orig)
    } catch {
      localStorage.removeItem('gc_access')
      localStorage.removeItem('gc_refresh')
      if (typeof window !== 'undefined') window.location.href = '/auth/login'
    }
  }
  return Promise.reject(err)
})

export const imgUrl = (folder: string, file?: string | null) =>
  file ? `${BASE_URL}/uploads/${folder}/${file}` : null
