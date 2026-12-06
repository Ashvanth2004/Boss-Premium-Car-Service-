import {
  AlertTriangle,
  Calendar,
  CalendarClock,
  Car,
  CheckCircle,
  Clock,
  ClipboardList,
  IndianRupee,
  PackageCheck,
  Truck,
  Wrench,
  XCircle,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../api/adminApi';
import { extractErrorMessage } from '../../api/axiosClient';
import StatusBadge from '../../components/StatusBadge';
import { formatCurrency, formatDate, formatDateTime } from '../../utils/formatters';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [recentBookings, setRecentBookings] = useState([]);
  const [attentionBookings, setAttentionBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([adminApi.getDashboard(), adminApi.listBookings({})])
      .then(([dash, bookings]) => {
        setStats(dash);
        setRecentBookings(bookings.slice(0, 6));
        setAttentionBookings(
          bookings.filter((b) => b.status === 'PENDING' || b.status === 'READY_FOR_DELIVERY').slice(0, 6)
        );
      })
      .catch((err) => setError(extractErrorMessage(err, 'Failed to load dashboard data.')))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="card p-8 text-center text-sm text-slate-500">Loading dashboard metrics...</div>;
  }

  if (error) {
    return <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</div>;
  }

  const cards = [
    { label: 'Total Vehicles', value: stats.totalVehicles, icon: Car, color: 'bg-slate-100 text-slate-700' },
    { label: 'Total Bookings', value: stats.totalBookings, icon: ClipboardList, color: 'bg-blue-50 text-blue-700' },
    { label: "Today's Bookings", value: stats.todaysBookings, icon: Calendar, color: 'bg-indigo-50 text-indigo-700' },
    { label: 'Upcoming Bookings', value: stats.upcomingBookings, icon: CalendarClock, color: 'bg-sky-50 text-sky-700' },
    { label: 'Pending Bookings', value: stats.pendingBookings, icon: Clock, color: 'bg-amber-50 text-amber-700' },
    { label: 'Confirmed Bookings', value: stats.confirmedBookings, icon: CheckCircle, color: 'bg-blue-50 text-blue-700' },
    { label: 'Vehicles Received', value: stats.vehiclesReceived, icon: PackageCheck, color: 'bg-cyan-50 text-cyan-700' },
    { label: 'In Progress', value: stats.servicesInProgress, icon: Wrench, color: 'bg-purple-50 text-purple-700' },
    { label: 'Completed Services', value: stats.completedServices, icon: CheckCircle, color: 'bg-teal-50 text-teal-700' },
    { label: 'Ready for Delivery', value: stats.vehiclesReadyForDelivery, icon: Truck, color: 'bg-sky-50 text-sky-700' },
    { label: 'Delivered Vehicles', value: stats.deliveredVehicles, icon: CheckCircle, color: 'bg-emerald-50 text-emerald-700' },
    { label: 'Cancelled Bookings', value: stats.cancelledBookings, icon: XCircle, color: 'bg-slate-200 text-slate-700' },
    { label: 'Needs Attention', value: stats.bookingsRequiringAttention, icon: AlertTriangle, color: 'bg-rose-50 text-rose-700' },
    {
      label: 'Total Revenue (Paid)',
      value: formatCurrency(stats.totalRevenue),
      icon: IndianRupee,
      color: 'bg-emerald-100 text-emerald-800',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Operations Overview</h2>
          <p className="text-sm text-slate-500">Live workshop capacity, service stages, and revenue metrics.</p>
        </div>
        <Link to="/admin/bookings" className="btn-primary">
          Manage All Bookings
        </Link>
      </div>

      {/* Dashboard Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="card p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {card.label}
                </span>
                <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${card.color}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-2xl font-bold text-slate-900">{card.value}</p>
            </div>
          );
        })}
      </div>

      {/* Attention Queue + Recent Bookings */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <AlertTriangle className="h-4 w-4 text-amber-600" /> Needs Attention
            </h3>
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
              {attentionBookings.length}
            </span>
          </div>
          <div className="divide-y divide-slate-100">
            {attentionBookings.length === 0 ? (
              <p className="p-6 text-center text-sm text-slate-500">All pending &amp; delivery queues are clear.</p>
            ) : (
              attentionBookings.map((b) => (
                <Link
                  key={b.id}
                  to={`/admin/bookings/${b.id}`}
                  className="flex items-center justify-between px-5 py-3.5 transition hover:bg-slate-50"
                >
                  <div>
                    <p className="font-mono text-xs font-bold text-slate-900">
                      {b.vehicle.vehicleNumber} • {b.bookingReference}
                    </p>
                    <p className="text-xs text-slate-500">{formatDate(b.bookingDate)}</p>
                  </div>
                  <StatusBadge status={b.status} />
                </Link>
              ))
            )}
          </div>
        </div>

        <div className="card overflow-hidden lg:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
            <h3 className="text-base font-bold text-slate-900">Recently Created Bookings</h3>
            <Link to="/admin/bookings" className="text-xs font-semibold text-blue-600 hover:underline">
              View Full Table →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">Booking</th>
                  <th className="px-4 py-3">Vehicle</th>
                  <th className="px-4 py-3">Date / Drop-off</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {recentBookings.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                      No bookings recorded yet.
                    </td>
                  </tr>
                ) : (
                  recentBookings.map((b) => (
                    <tr key={b.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-900">
                        #{b.id} • {b.bookingReference}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-mono font-semibold text-slate-900">{b.vehicle.vehicleNumber}</p>
                        <p className="text-xs text-slate-500">
                          {b.vehicle.brand} {b.vehicle.model}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        {formatDate(b.bookingDate)}
                        <div>{formatDateTime(b.expectedDropoffAt)}</div>
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={b.status} />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link
                          to={`/admin/bookings/${b.id}`}
                          className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50"
                        >
                          Manage
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
