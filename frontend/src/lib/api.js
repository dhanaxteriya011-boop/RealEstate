import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('auth_token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default api

// ─── Auth ────────────────────────────────────────────────────
export const authAPI = {
  register: (data) => api.post('/register', data),
  login: (data) => api.post('/login', data),
  logout: () => {
    const token = localStorage.getItem('auth_token')
    return api.post('/logout', {}, {
      headers: { Authorization: `Bearer ${token}` },
    })
  },
  me: () => api.get('/me'),
  updateProfile: (data) => api.put('/me', data),
}

// ─── Properties ──────────────────────────────────────────────
export const propertyAPI = {
  getAll: (params) => api.get('/properties', { params }),
  getFeatured: () => api.get('/properties/featured'),
  
  // FIXED: Your Laravel route uses {slug} for show
  getOne: (slug) => {
    if (!slug) return Promise.reject("No slug provided");
    return api.get(`/properties/${slug}`);
  },
  
  // FIXED: These routes use {id} in your api.php
  getSimilar: (id) => api.get(`/properties/${id}/similar`),
  getLocations: () => api.get('/properties/locations'),
  toggleFavorite: (id) => api.post(`/properties/${id}/favorite`),

  submitEnquiry: (id, data) => {
    if (id) return api.post(`/properties/${id}/enquiry`, data)
    return api.post('/enquiries', data)
  },
}

// ─── Bookings ────────────────────────────────────────────────
export const bookingAPI = {
  create: (data) => api.post('/bookings', data),
  getMyBookings: () => api.get('/bookings/my'),
  cancel: (id) => api.put(`/bookings/${id}/cancel`), // Changed to .put to match your api.php
}

// ─── Admin ───────────────────────────────────────────────────
export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
  getProperties: (params) => api.get('/admin/properties', { params }),
  getProperty: (id) => api.get(`/admin/properties/${id}`),
  createProperty: (data) =>
    api.post('/admin/properties', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  updateProperty: (id, data) =>
    api.post(`/admin/properties/${id}`, data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  deleteProperty: (id) => api.delete(`/admin/properties/${id}`),
  deletePropertyImage: (imageId) => api.delete(`/admin/property-images/${imageId}`),
  setPrimaryImage: (propId, imgId) =>
    api.post(`/admin/properties/${propId}/primary-image`, { image_id: imgId }),
  getEnquiries: (params) => api.get('/admin/enquiries', { params }),
  updateEnquiryStatus: (id, status) =>
    api.put(`/admin/enquiries/${id}`, { status }), // Changed to match api.php .put
  getBookings: (params) => api.get('/admin/bookings', { params }),
  updateBookingStatus: (id, status) =>
    api.put(`/admin/bookings/${id}`, { status }), // Changed to match api.php .put
}