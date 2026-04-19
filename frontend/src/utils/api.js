import axios from 'axios'
import { useAuthStore } from '../context/store'

export const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
})

// Request interceptor: inject token
api.interceptors.request.use(config => {
  const token = useAuthStore.getState().token
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Response interceptor: handle 401
api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      useAuthStore.getState().logout()
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

// ─── Auth ───────────────────────────────────────
export const authApi = {
  login:    (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  me:       ()     => api.get('/auth/me'),
  logout:   ()     => api.post('/auth/logout'),
}

// ─── Prediction ─────────────────────────────────
export const predictApi = {
  uploadAudio: (formData, onUploadProgress) =>
    api.post('/predict', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress,
    }),
  getHistory:  (params) => api.get('/predict/history', { params }),
  getResult:   (id)     => api.get(`/predict/${id}`),
}

// ─── Birds ──────────────────────────────────────
export const birdsApi = {
  list:       (params) => api.get('/birds', { params }),
  get:        (id)     => api.get(`/birds/${id}`),
  search:     (q)      => api.get('/birds/search', { params: { q } }),
  create:     (data)   => api.post('/birds', data),
  update:     (id, d)  => api.put(`/birds/${id}`, d),
  delete:     (id)     => api.delete(`/birds/${id}`),
  uploadImage:(id, fd) => api.post(`/birds/${id}/image`, fd, { headers: { 'Content-Type': 'multipart/form-data' } }),
  uploadAudio:(id, fd) => api.post(`/birds/${id}/audio`, fd, { headers: { 'Content-Type': 'multipart/form-data' } }),
}

// ─── Admin ──────────────────────────────────────
export const adminApi = {
  stats:       () => api.get('/admin/stats'),
  users:       (params) => api.get('/admin/users', { params }),
  deleteUser:  (id) => api.delete(`/admin/users/${id}`),
  updateUser:  (id, d) => api.put(`/admin/users/${id}`, d),
  predictions: (params) => api.get('/admin/predictions', { params }),
}
