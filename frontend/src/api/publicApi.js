import { publicClient } from './axiosClient';

export const publicApi = {
  lookupVehicle: (vehicleNumber) =>
    publicClient.get(`/api/public/vehicles/${encodeURIComponent(vehicleNumber)}`).then((r) => r.data),

  getVehicleHistory: (vehicleNumber, bookingReference) =>
    publicClient
      .get(`/api/public/vehicles/${encodeURIComponent(vehicleNumber)}/history`, {
        params: { bookingReference },
      })
      .then((r) => r.data),

  listServices: (vehicleType) =>
    publicClient
      .get('/api/public/services', { params: vehicleType ? { vehicleType } : {} })
      .then((r) => r.data),

  listServiceCenters: () =>
    publicClient.get('/api/public/service-centers').then((r) => r.data),

  getSlots: (serviceCenterId, date) =>
    publicClient
      .get('/api/public/slots', {
        params: { ...(serviceCenterId ? { serviceCenterId } : {}), date },
      })
      .then((r) => r.data),

  createBooking: (payload) =>
    publicClient.post('/api/public/bookings', payload).then((r) => r.data),

  getBookingStatus: (bookingReference) =>
    publicClient.get(`/api/public/bookings/${encodeURIComponent(bookingReference)}/status`).then((r) => r.data),
};
