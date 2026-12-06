import { adminClient } from './axiosClient';

export const adminApi = {
  // Auth
  login: (payload) => adminClient.post('/api/admin/auth/login', payload).then((r) => r.data),
  logout: (refreshToken) =>
    adminClient.post('/api/admin/auth/logout', refreshToken ? { refreshToken } : {}).then((r) => r.data),
  getProfile: () => adminClient.get('/api/admin/auth/profile').then((r) => r.data),
  changePassword: (payload) => adminClient.post('/api/admin/auth/change-password', payload).then((r) => r.data),

  // Dashboard
  getDashboard: () => adminClient.get('/api/admin/dashboard').then((r) => r.data),

  // Bookings
  listBookings: (params) => adminClient.get('/api/admin/bookings', { params }).then((r) => r.data),
  getBooking: (id) => adminClient.get(`/api/admin/bookings/${id}`).then((r) => r.data),
  confirmBooking: (id, payload = {}) => adminClient.patch(`/api/admin/bookings/${id}/confirm`, payload).then((r) => r.data),
  rejectBooking: (id, payload = {}) => adminClient.patch(`/api/admin/bookings/${id}/reject`, payload).then((r) => r.data),
  receiveVehicle: (id, payload = {}) => adminClient.patch(`/api/admin/bookings/${id}/receive`, payload).then((r) => r.data),
  startServicing: (id, payload = {}) => adminClient.patch(`/api/admin/bookings/${id}/start`, payload).then((r) => r.data),
  updateProgress: (id, payload) => adminClient.patch(`/api/admin/bookings/${id}/progress`, payload).then((r) => r.data),
  completeServicing: (id, payload = {}) => adminClient.patch(`/api/admin/bookings/${id}/complete`, payload).then((r) => r.data),
  markReadyForDelivery: (id, payload = {}) => adminClient.patch(`/api/admin/bookings/${id}/ready-for-delivery`, payload).then((r) => r.data),
  deliverVehicle: (id, payload = {}) => adminClient.patch(`/api/admin/bookings/${id}/deliver`, payload).then((r) => r.data),
  cancelBooking: (id, payload = {}) => adminClient.patch(`/api/admin/bookings/${id}/cancel`, payload).then((r) => r.data),

  // Vehicles
  listVehicles: (search) =>
    adminClient.get('/api/admin/vehicles', { params: search ? { search } : {} }).then((r) => r.data),
  getVehicle: (vehicleNumber) =>
    adminClient.get(`/api/admin/vehicles/${encodeURIComponent(vehicleNumber)}`).then((r) => r.data),
  getVehicleHistory: (vehicleNumber) =>
    adminClient.get(`/api/admin/vehicles/${encodeURIComponent(vehicleNumber)}/history`).then((r) => r.data),

  // Services
  listServices: () => adminClient.get('/api/admin/services').then((r) => r.data),
  createService: (payload) => adminClient.post('/api/admin/services', payload).then((r) => r.data),
  updateService: (id, payload) => adminClient.put(`/api/admin/services/${id}`, payload).then((r) => r.data),
  deleteService: (id) => adminClient.delete(`/api/admin/services/${id}`).then((r) => r.data),

  // Mechanics
  listMechanics: () => adminClient.get('/api/admin/mechanics').then((r) => r.data),
  createMechanic: (payload) => adminClient.post('/api/admin/mechanics', payload).then((r) => r.data),
  updateMechanic: (id, payload) => adminClient.put(`/api/admin/mechanics/${id}`, payload).then((r) => r.data),
  assignMechanic: (bookingId, payload) =>
    adminClient.post(`/api/admin/bookings/${bookingId}/assign-mechanic`, payload).then((r) => r.data),

  // Invoices
  listInvoices: () => adminClient.get('/api/admin/invoices').then((r) => r.data),
  getInvoice: (id) => adminClient.get(`/api/admin/invoices/${id}`).then((r) => r.data),
  downloadInvoicePdf: (id) =>
    adminClient.get(`/api/admin/invoices/${id}/pdf`, { responseType: 'blob' }).then((r) => r.data),
  generateInvoice: (bookingId, payload = {}) =>
    adminClient.post(`/api/admin/bookings/${bookingId}/invoice`, payload).then((r) => r.data),
  recordPayment: (invoiceId, payload) =>
    adminClient.post(`/api/admin/invoices/${invoiceId}/pay`, payload).then((r) => r.data),

  // History
  listHistory: () => adminClient.get('/api/admin/history').then((r) => r.data),
};
