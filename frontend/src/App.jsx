import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import AdminLayout from './components/AdminLayout';
import ProtectedAdminRoute from './components/ProtectedAdminRoute';
import PublicLayout from './components/PublicLayout';
import { AdminAuthProvider } from './context/AdminAuthContext';
import { BookingFlowProvider } from './context/BookingFlowContext';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminLogin from './pages/admin/AdminLogin';
import AdminProfile from './pages/admin/AdminProfile';
import BookingDetails from './pages/admin/BookingDetails';
import BookingManagement from './pages/admin/BookingManagement';
import InvoiceManagement from './pages/admin/InvoiceManagement';
import MechanicManagement from './pages/admin/MechanicManagement';
import ServiceHistory from './pages/admin/ServiceHistory';
import ServiceManagement from './pages/admin/ServiceManagement';
import VehicleManagement from './pages/admin/VehicleManagement';
import BookingConfirmation from './pages/customer/BookingConfirmation';
import BookingForm from './pages/customer/BookingForm';
import BookingStatus from './pages/customer/BookingStatus';
import Home from './pages/customer/Home';
import ServiceSelection from './pages/customer/ServiceSelection';
import VehicleDetails from './pages/customer/VehicleDetails';
import VehicleLookup from './pages/customer/VehicleLookup';

export default function App() {
  return (
    <BrowserRouter>
      <AdminAuthProvider>
        <BookingFlowProvider>
          <Routes>
            {/* Public Customer Module (No Login Required) */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/lookup" element={<VehicleLookup />} />
              <Route path="/vehicle-details" element={<VehicleDetails />} />
              <Route path="/services" element={<ServiceSelection />} />
              <Route path="/book" element={<BookingForm />} />
              <Route path="/confirmation" element={<BookingConfirmation />} />
              <Route path="/status" element={<BookingStatus />} />
            </Route>

            {/* Separate Admin Module */}
            <Route path="/admin/login" element={<AdminLogin />} />

            <Route element={<ProtectedAdminRoute />}>
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<Navigate to="/admin/dashboard" replace />} />
                <Route path="dashboard" element={<AdminDashboard />} />
                <Route path="bookings" element={<BookingManagement />} />
                <Route path="bookings/:id" element={<BookingDetails />} />
                <Route path="vehicles" element={<VehicleManagement />} />
                <Route path="services" element={<ServiceManagement />} />
                <Route path="mechanics" element={<MechanicManagement />} />
                <Route path="invoices" element={<InvoiceManagement />} />
                <Route path="history" element={<ServiceHistory />} />
                <Route path="profile" element={<AdminProfile />} />
              </Route>
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BookingFlowProvider>
      </AdminAuthProvider>
    </BrowserRouter>
  );
}
