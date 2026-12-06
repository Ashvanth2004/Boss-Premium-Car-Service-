import { ChevronLeft, ChevronRight, Eye, Filter, RefreshCw, Search } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../api/adminApi';
import { extractErrorMessage } from '../../api/axiosClient';
import ConfirmDialog from '../../components/ConfirmDialog';
import StatusBadge from '../../components/StatusBadge';
import { formatDate, formatDateTime } from '../../utils/formatters';

const STATUSES = [
  '',
  'PENDING',
  'CONFIRMED',
  'REJECTED',
  'VEHICLE_RECEIVED',
  'IN_PROGRESS',
  'COMPLETED',
  'READY_FOR_DELIVERY',
  'DELIVERED',
  'CANCELLED',
];

const PAGE_SIZE = 10;

export default function BookingManagement() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [vehicleNumber, setVehicleNumber] = useState('');
  const [bookingReference, setBookingReference] = useState('');
  const [date, setDate] = useState('');
  const [status, setStatus] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortDir, setSortDir] = useState('desc');
  const [page, setPage] = useState(1);

  const [dialog, setDialog] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { sortBy, sortDir };
      if (vehicleNumber.trim()) params.vehicleNumber = vehicleNumber.trim();
      if (bookingReference.trim()) params.bookingReference = bookingReference.trim();
      if (date) params.date = date;
      if (status) params.status = status;
      const data = await adminApi.listBookings(params);
      setBookings(data);
      setPage(1);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to fetch bookings.'));
    } finally {
      setLoading(false);
    }
  }, [vehicleNumber, bookingReference, date, status, sortBy, sortDir]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const totalPages = Math.max(1, Math.ceil(bookings.length / PAGE_SIZE));
  const pagedBookings = bookings.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const executeQuickAction = async (remarks) => {
    if (!dialog) return;
    setActionLoading(true);
    try {
      const payload = remarks ? { remarks } : {};
      await dialog.fn(dialog.bookingId, payload);
      setDialog(null);
      await loadBookings();
    } catch (err) {
      setError(extractErrorMessage(err, 'Action failed.'));
    } finally {
      setActionLoading(false);
    }
  };

  const renderQuickActions = (b) => {
    switch (b.status) {
      case 'PENDING':
        return (
          <>
            <button
              type="button"
              onClick={() =>
                setDialog({
                  bookingId: b.id,
                  title: `Confirm Booking ${b.bookingReference}`,
                  description: `Confirm slot for ${b.vehicle.vehicleNumber}?`,
                  confirmLabel: 'Confirm Booking',
                  showRemarks: true,
                  fn: adminApi.confirmBooking,
                })
              }
              className="rounded bg-blue-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-blue-700"
            >
              Confirm
            </button>
            <button
              type="button"
              onClick={() =>
                setDialog({
                  bookingId: b.id,
                  title: `Reject Booking ${b.bookingReference}`,
                  description: 'Provide a reason for rejecting this booking.',
                  confirmLabel: 'Reject',
                  confirmVariant: 'danger',
                  showRemarks: true,
                  remarksRequired: true,
                  fn: adminApi.rejectBooking,
                })
              }
              className="rounded bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-700"
            >
              Reject
            </button>
          </>
        );
      case 'CONFIRMED':
        return (
          <button
            type="button"
            onClick={() =>
              setDialog({
                bookingId: b.id,
                title: 'Record Vehicle Drop-off',
                description: `Mark vehicle ${b.vehicle.vehicleNumber} as received now?`,
                confirmLabel: 'Mark Received',
                showRemarks: true,
                fn: adminApi.receiveVehicle,
              })
            }
            className="rounded bg-indigo-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            Receive
          </button>
        );
      case 'VEHICLE_RECEIVED':
        return (
          <button
            type="button"
            onClick={() =>
              setDialog({
                bookingId: b.id,
                title: 'Start Servicing',
                description: `Begin servicing for ${b.vehicle.vehicleNumber}?`,
                confirmLabel: 'Start Service',
                showRemarks: true,
                fn: adminApi.startServicing,
              })
            }
            className="rounded bg-purple-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-purple-700"
          >
            Start
          </button>
        );
      case 'IN_PROGRESS':
        return (
          <button
            type="button"
            onClick={() =>
              setDialog({
                bookingId: b.id,
                title: 'Complete Servicing',
                description: `Mark servicing completed for ${b.vehicle.vehicleNumber}?`,
                confirmLabel: 'Mark Completed',
                showRemarks: true,
                fn: adminApi.completeServicing,
              })
            }
            className="rounded bg-teal-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-teal-700"
          >
            Complete
          </button>
        );
      case 'COMPLETED':
        return (
          <button
            type="button"
            onClick={() =>
              setDialog({
                bookingId: b.id,
                title: 'Mark Ready for Delivery',
                description: `Notify customer that ${b.vehicle.vehicleNumber} is ready for pickup?`,
                confirmLabel: 'Ready for Delivery',
                showRemarks: true,
                fn: adminApi.markReadyForDelivery,
              })
            }
            className="rounded bg-cyan-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-cyan-700"
          >
            Ready
          </button>
        );
      case 'READY_FOR_DELIVERY':
        return (
          <button
            type="button"
            onClick={() =>
              setDialog({
                bookingId: b.id,
                title: 'Record Pickup & Deliver Vehicle',
                description: `Record actual pickup timestamp and mark ${b.vehicle.vehicleNumber} as delivered?`,
                confirmLabel: 'Mark Delivered',
                showRemarks: true,
                fn: adminApi.deliverVehicle,
              })
            }
            className="rounded bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            Deliver
          </button>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Booking Management</h2>
          <p className="text-sm text-slate-500">
            Search by plate or reference, sort, filter, and manage every service stage.
          </p>
        </div>
        <button type="button" onClick={loadBookings} className="btn-secondary">
          <RefreshCw className="h-4 w-4" /> Refresh
        </button>
      </div>

      {/* Filters & Sorting */}
      <div className="card grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-6">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={vehicleNumber}
            onChange={(e) => setVehicleNumber(e.target.value.toUpperCase())}
            placeholder="Vehicle Plate..."
            className="input-field pl-9 font-mono uppercase"
          />
        </div>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={bookingReference}
            onChange={(e) => setBookingReference(e.target.value.toUpperCase())}
            placeholder="Booking Ref..."
            className="input-field pl-9 font-mono uppercase"
          />
        </div>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="input-field"
        />
        <div className="relative">
          <Filter className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="input-field pl-9"
          >
            {STATUSES.map((s) => (
              <option key={s || 'ALL'} value={s}>
                {s ? s.replace(/_/g, ' ') : 'All Statuses'}
              </option>
            ))}
          </select>
        </div>
        <select
          value={`${sortBy}:${sortDir}`}
          onChange={(e) => {
            const [sb, sd] = e.target.value.split(':');
            setSortBy(sb);
            setSortDir(sd);
          }}
          className="input-field"
        >
          <option value="createdAt:desc">Newest Created</option>
          <option value="createdAt:asc">Oldest Created</option>
          <option value="bookingDate:asc">Booking Date (Asc)</option>
          <option value="bookingDate:desc">Booking Date (Desc)</option>
          <option value="estimatedTotal:desc">Highest Estimate</option>
        </select>
        <button
          type="button"
          onClick={() => {
            setVehicleNumber('');
            setBookingReference('');
            setDate('');
            setStatus('');
            setSortBy('createdAt');
            setSortDir('desc');
          }}
          className="btn-secondary"
        >
          Reset
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>
      )}

      {/* Full Bookings Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-xs">
            <thead className="bg-slate-50 text-left font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-3 py-3">Booking ID</th>
                <th className="px-3 py-3">Vehicle No.</th>
                <th className="px-3 py-3">Type / Model</th>
                <th className="px-3 py-3">Services</th>
                <th className="px-3 py-3">Date</th>
                <th className="px-3 py-3">Exp. Drop-off</th>
                <th className="px-3 py-3">Act. Drop-off</th>
                <th className="px-3 py-3">Exp. Pickup</th>
                <th className="px-3 py-3">Act. Pickup</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-3 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {loading ? (
                <tr>
                  <td colSpan={11} className="px-4 py-8 text-center text-slate-500">
                    Loading bookings...
                  </td>
                </tr>
              ) : pagedBookings.length === 0 ? (
                <tr>
                  <td colSpan={11} className="px-4 py-8 text-center text-slate-500">
                    No bookings match the selected filters.
                  </td>
                </tr>
              ) : (
                pagedBookings.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50">
                    <td className="px-3 py-3 font-mono font-semibold text-slate-900">
                      #{b.id}
                      <div className="text-[11px] font-normal text-slate-500">{b.bookingReference}</div>
                    </td>
                    <td className="px-3 py-3 font-mono font-bold text-slate-900">{b.vehicle.vehicleNumber}</td>
                    <td className="px-3 py-3 text-slate-700">
                      <span className="font-semibold">{b.vehicle.vehicleType}</span>
                      <div className="text-slate-500">
                        {b.vehicle.brand} {b.vehicle.model}
                      </div>
                    </td>
                    <td className="max-w-[180px] px-3 py-3 text-slate-700">
                      {b.services.map((s) => s.serviceName).join(', ')}
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap text-slate-700">{formatDate(b.bookingDate)}</td>
                    <td className="px-3 py-3 whitespace-nowrap text-slate-600">
                      {formatDateTime(b.expectedDropoffAt)}
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap text-slate-800">
                      {formatDateTime(b.actualReceivedAt)}
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap text-slate-600">
                      {formatDateTime(b.expectedPickupAt)}
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap text-slate-800">
                      {formatDateTime(b.actualDeliveredAt)}
                    </td>
                    <td className="px-3 py-3">
                      <StatusBadge status={b.status} />
                    </td>
                    <td className="px-3 py-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {renderQuickActions(b)}
                        <Link
                          to={`/admin/bookings/${b.id}`}
                          className="inline-flex items-center gap-1 rounded border border-slate-200 px-2 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          <Eye className="h-3.5 w-3.5" /> Details
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
          <span>
            Showing {pagedBookings.length} of {bookings.length} bookings (Page {page} of {totalPages})
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1 font-semibold disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" /> Prev
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1 font-semibold disabled:opacity-40"
            >
              Next <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={!!dialog}
        title={dialog?.title}
        description={dialog?.description}
        confirmLabel={dialog?.confirmLabel}
        confirmVariant={dialog?.confirmVariant || 'primary'}
        showRemarks={dialog?.showRemarks}
        remarksRequired={dialog?.remarksRequired}
        loading={actionLoading}
        onConfirm={executeQuickAction}
        onCancel={() => setDialog(null)}
      />
    </div>
  );
}
