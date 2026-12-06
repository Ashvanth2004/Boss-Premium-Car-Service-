import { AlertCircle, Clock, Lock, Search, Wrench } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { extractErrorMessage } from '../../api/axiosClient';
import { publicApi } from '../../api/publicApi';
import StatusBadge from '../../components/StatusBadge';
import { formatCurrency, formatDate, formatDateTime } from '../../utils/formatters';

export default function BookingStatus() {
  const [searchParams] = useSearchParams();
  const initialRef = searchParams.get('ref') || '';

  const [mode, setMode] = useState('reference');
  const [query, setQuery] = useState(initialRef);
  const [verifyRef, setVerifyRef] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [statusData, setStatusData] = useState(null);
  const [vehicleHistory, setVehicleHistory] = useState([]);

  const fetchByReference = async (ref) => {
    setLoading(true);
    setError('');
    setVehicleHistory([]);
    try {
      const data = await publicApi.getBookingStatus(ref.trim());
      setStatusData(data);
    } catch (err) {
      setStatusData(null);
      setError(extractErrorMessage(err, 'Booking not found.'));
    } finally {
      setLoading(false);
    }
  };

  const fetchByVehicle = async (plate, ref) => {
    if (!ref.trim()) {
      setError('A valid booking reference for this vehicle is required to unlock service history.');
      return;
    }
    setLoading(true);
    setError('');
    setStatusData(null);
    try {
      const list = await publicApi.getVehicleHistory(plate.trim(), ref.trim());
      setVehicleHistory(list);
      if (list.length === 0) {
        setError('No service bookings found for this vehicle number.');
      }
    } catch (err) {
      setVehicleHistory([]);
      setError(extractErrorMessage(err, 'Verification failed or vehicle history unavailable.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialRef) {
      fetchByReference(initialRef);
    }
  }, [initialRef]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    if (mode === 'reference') {
      fetchByReference(query);
    } else {
      fetchByVehicle(query, verifyRef);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6">
        <span className="text-xs font-bold uppercase tracking-[0.18em] text-racing">Live Bay Tracker</span>
        <h1 className="mt-1 font-display text-3xl font-black uppercase italic text-white sm:text-4xl">
          Track Service Status &amp; History
        </h1>
        <p className="mt-1 text-sm text-neutral-400">
          Look up real-time status by booking reference, or verify ownership to view complete vehicle service history.
        </p>
      </div>

      <div className="card p-6">
        <div className="mb-4 flex gap-2 border-b border-white/10 pb-3">
          <button
            type="button"
            onClick={() => {
              setMode('reference');
              setQuery('');
              setError('');
            }}
            className={`rounded-lg px-3.5 py-2 text-xs font-bold uppercase tracking-wider ${
              mode === 'reference' ? 'bg-racing text-black' : 'text-neutral-300 hover:bg-white/5'
            }`}
          >
            Track by Booking Reference
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('vehicle');
              setQuery('');
              setError('');
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold uppercase tracking-wider ${
              mode === 'vehicle' ? 'bg-racing text-black' : 'text-neutral-300 hover:bg-white/5'
            }`}
          >
            <Lock className="h-3.5 w-3.5" /> Authorized Vehicle History
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value.toUpperCase())}
            placeholder={
              mode === 'reference'
                ? 'Booking Reference (e.g., AC-20261206-ABC123)'
                : 'Vehicle Number (e.g., MH12AB1234)'
            }
            className="input-field flex-1 font-mono uppercase"
          />
          {mode === 'vehicle' && (
            <input
              type="text"
              value={verifyRef}
              onChange={(e) => setVerifyRef(e.target.value.toUpperCase())}
              placeholder="Verify Booking Ref (AC-...)"
              className="input-field flex-1 font-mono uppercase"
            />
          )}
          <button type="submit" disabled={loading} className="btn-primary">
            <Search className="h-4 w-4" />
            {loading ? 'Searching...' : 'Search'}
          </button>
        </form>

        {error && (
          <div className="mt-4 flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {statusData && (
        <div className="mt-6 space-y-6">
          <div className="card p-6">
            <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-4 sm:flex-row sm:items-center">
              <div>
                <p className="font-mono text-lg font-bold text-racing">{statusData.bookingReference}</p>
                <p className="text-sm text-neutral-300">
                  {statusData.vehicleNumber} • {statusData.vehicleBrandModel} ({statusData.vehicleType})
                  {statusData.slotWindow ? ` • Slot: ${statusData.slotWindow}` : ''}
                </p>
              </div>
              <StatusBadge status={statusData.status} />
            </div>

            {statusData.rejectionReason && (
              <div className="mt-4 rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-sm text-rose-300">
                <strong>Rejection Reason:</strong> {statusData.rejectionReason}
              </div>
            )}

            {statusData.progressNotes && (
              <div className="mt-4 rounded-lg border border-purple-500/40 bg-purple-500/10 p-3 text-sm text-purple-200">
                <strong>Latest Workshop Note:</strong> {statusData.progressNotes}
              </div>
            )}

            {statusData.sparePartsUsed && (
              <div className="mt-3 rounded-lg border border-white/10 bg-black/40 p-3 text-xs text-neutral-300">
                <strong>Replaced Parts:</strong> {statusData.sparePartsUsed}
              </div>
            )}

            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="rounded-lg border border-white/10 bg-black/40 p-3.5 text-sm">
                <p className="text-xs font-medium text-neutral-400">Assigned Mechanic</p>
                <p className="mt-1 flex items-center gap-1.5 font-semibold text-white">
                  <Wrench className="h-4 w-4 text-racing" />
                  {statusData.assignedMechanicName || 'Pending Assignment'}
                </p>
              </div>
              <div className="rounded-lg border border-white/10 bg-black/40 p-3.5 text-sm">
                <p className="text-xs font-medium text-neutral-400">Expected Drop-off / Pickup</p>
                <p className="mt-1 text-xs font-semibold text-white">
                  {formatDateTime(statusData.expectedDropoffAt)}
                </p>
                <p className="text-xs text-neutral-400">→ {formatDateTime(statusData.expectedPickupAt)}</p>
              </div>
              <div className="rounded-lg border border-white/10 bg-black/40 p-3.5 text-sm">
                <p className="text-xs font-medium text-neutral-400">Invoice / Estimate</p>
                {statusData.invoiceNumber ? (
                  <div className="mt-1">
                    <p className="font-semibold text-racing">
                      {statusData.invoiceNumber} — {formatCurrency(statusData.invoiceTotal)}
                    </p>
                    <div className="mt-1">
                      <StatusBadge status={statusData.paymentStatus} />
                    </div>
                  </div>
                ) : (
                  <p className="mt-1 font-semibold text-racing">
                    Est. {formatCurrency(statusData.estimatedTotal)}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-5 grid gap-3 border-t border-white/10 pt-4 text-xs sm:grid-cols-4">
              <div>
                <span className="text-neutral-400">Actual Received</span>
                <p className="mt-0.5 font-semibold text-white">{formatDateTime(statusData.actualReceivedAt)}</p>
              </div>
              <div>
                <span className="text-neutral-400">Service Started</span>
                <p className="mt-0.5 font-semibold text-white">{formatDateTime(statusData.actualServiceStartAt)}</p>
              </div>
              <div>
                <span className="text-neutral-400">Service Completed</span>
                <p className="mt-0.5 font-semibold text-white">
                  {formatDateTime(statusData.actualServiceCompletionAt)}
                </p>
              </div>
              <div>
                <span className="text-neutral-400">Delivered</span>
                <p className="mt-0.5 font-semibold text-white">{formatDateTime(statusData.actualDeliveredAt)}</p>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-white">
              <Clock className="h-4 w-4 text-racing" /> Service Audit Timeline
            </h2>
            <ol className="space-y-4 border-l-2 border-white/15 pl-5">
              {statusData.timeline.map((event) => (
                <li key={event.id} className="relative">
                  <span className="absolute -left-[25px] top-1 h-2.5 w-2.5 rounded-full bg-racing ring-4 ring-charcoalLight" />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <StatusBadge status={event.newStatus} />
                    <span className="text-xs text-neutral-400">{formatDateTime(event.changedAt)}</span>
                  </div>
                  <p className="mt-1 text-sm text-neutral-300">{event.remarks}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}

      {vehicleHistory.length > 0 && (
        <div className="mt-6 space-y-4">
          {vehicleHistory.map((b) => (
            <div key={b.bookingReference} className="card p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('reference');
                      setQuery(b.bookingReference);
                      fetchByReference(b.bookingReference);
                    }}
                    className="font-mono text-base font-bold text-racing hover:underline"
                  >
                    {b.bookingReference}
                  </button>
                  <p className="text-xs text-neutral-400">
                    Booking Date: {formatDate(b.bookingDate)} • {b.services.map((s) => s.serviceName).join(', ')}
                  </p>
                  {b.sparePartsUsed && (
                    <p className="mt-1 text-xs text-neutral-300">Parts: {b.sparePartsUsed}</p>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold text-white">
                    {formatCurrency(b.invoiceTotal || b.estimatedTotal)}
                  </span>
                  <StatusBadge status={b.status} />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
