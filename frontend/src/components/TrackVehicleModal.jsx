import { AlertCircle, CheckCircle2, ClipboardList, Clock, Search, Wrench, X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { extractErrorMessage } from '../api/axiosClient';
import { publicApi } from '../api/publicApi';
import { formatDateTime } from '../utils/formatters';
import StatusBadge from './StatusBadge';

const FIVE_STAGES = [
  { key: 1, label: 'Vehicle Checked In' },
  { key: 2, label: 'Multi-Point Inspection' },
  { key: 3, label: 'Parts & Repair in Progress' },
  { key: 4, label: 'Quality Road Test' },
  { key: 5, label: 'Ready for Delivery' },
];

function resolveStageIndex(status) {
  switch (status) {
    case 'PENDING':
      return 0;
    case 'CONFIRMED':
      return 1;
    case 'VEHICLE_RECEIVED':
      return 2;
    case 'IN_PROGRESS':
      return 3;
    case 'COMPLETED':
      return 4;
    case 'READY_FOR_DELIVERY':
    case 'DELIVERED':
      return 5;
    default:
      return 0;
  }
}

export default function TrackVehicleModal({ open, onClose }) {
  const [jobRef, setJobRef] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [statusData, setStatusData] = useState(null);

  if (!open) return null;

  const handleTrack = async (e) => {
    e.preventDefault();
    if (!jobRef.trim()) return;
    setLoading(true);
    setError('');
    try {
      const data = await publicApi.getBookingStatus(jobRef.trim());
      setStatusData(data);
    } catch (err) {
      setStatusData(null);
      setError(extractErrorMessage(err, 'Job card / booking reference not found.'));
    } finally {
      setLoading(false);
    }
  };

  const activeStage = statusData ? resolveStageIndex(statusData.status) : 0;

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Live Job Card & Service Status Tracker"
    >
      <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/15 bg-charcoalLight p-6 text-white shadow-2xl sm:p-8">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-2 text-neutral-400 hover:bg-white/10 hover:text-white"
          aria-label="Close tracker modal"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-racing text-black">
            <ClipboardList className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-2xl font-black uppercase italic text-white sm:text-3xl">
              Live Job Card <span className="text-racing">Tracker</span>
            </h2>
            <p className="text-xs text-neutral-400">
              Enter your Job Card / Booking Reference ID to inspect real-time workshop bay progress.
            </p>
          </div>
        </div>

        <form onSubmit={handleTrack} className="mt-5 flex flex-col gap-2.5 sm:flex-row">
          <div className="dash-input-wrap relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-racing" />
            <input
              type="text"
              value={jobRef}
              onChange={(e) => setJobRef(e.target.value.toUpperCase())}
              placeholder="Enter Job Card / Booking Ref (e.g., AC-20261206-ABC123)"
              className="w-full rounded-lg border border-white/15 bg-black/70 py-2.5 pl-10 pr-3 font-mono text-sm uppercase text-white placeholder:font-sans placeholder:normal-case placeholder:text-neutral-500 focus:outline-none"
            />
          </div>
          <button type="submit" disabled={loading} className="btn-primary btn-ignition px-5">
            {loading ? 'Checking...' : 'Track Job Card'}
          </button>
        </form>

        {error && (
          <div className="mt-4 flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-300">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {statusData && (
          <div className="mt-6 space-y-5 border-t border-white/10 pt-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-mono text-lg font-bold text-racing">{statusData.bookingReference}</p>
                <p className="text-xs text-neutral-300">
                  {statusData.vehicleNumber} • {statusData.vehicleBrandModel} ({statusData.vehicleType})
                </p>
              </div>
              <StatusBadge status={statusData.status} />
            </div>

            {/* 5-Stage Progress Stepper */}
            <div className="rounded-xl border border-white/10 bg-black/50 p-4">
              <p className="mb-3 text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                5-Stage Service Bay Progress
              </p>
              <div className="grid gap-2.5 sm:grid-cols-5">
                {FIVE_STAGES.map((stage) => {
                  const done = activeStage >= stage.key;
                  const current = activeStage === stage.key;
                  return (
                    <div
                      key={stage.key}
                      className={`rounded-lg border p-2.5 text-center transition ${
                        current
                          ? 'border-racing bg-racing/15 text-white'
                          : done
                          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                          : 'border-white/10 bg-white/5 text-neutral-500'
                      }`}
                    >
                      <div className="mx-auto mb-1.5 flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold">
                        {done ? (
                          <CheckCircle2 className={`h-5 w-5 ${current ? 'text-racing' : 'text-emerald-400'}`} />
                        ) : (
                          <span className="flex h-5 w-5 items-center justify-center rounded-full border border-neutral-600 text-[10px]">
                            {stage.key}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] font-semibold leading-tight">{stage.label}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Inspection Notes Box */}
            <div className="grid gap-3 rounded-xl border border-racing/30 bg-racing/5 p-4 sm:grid-cols-2">
              <div>
                <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-racing">
                  <Wrench className="h-3.5 w-3.5" /> Assigned Lead Technician
                </p>
                <p className="mt-1 text-sm font-bold text-white">
                  {statusData.assignedMechanicName || 'Assigning Bay Specialist'}
                </p>
                <p className="mt-2 text-xs text-neutral-300">
                  <strong>Inspection Notes:</strong>{' '}
                  {statusData.progressNotes || 'Standard multi-point inspection scheduled.'}
                </p>
              </div>
              <div>
                <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-racing">
                  <Clock className="h-3.5 w-3.5" /> Estimated Pickup Time
                </p>
                <p className="mt-1 text-sm font-bold text-white">
                  {formatDateTime(statusData.expectedPickupAt)}
                </p>
                {statusData.sparePartsUsed && (
                  <p className="mt-2 text-xs text-neutral-300">
                    <strong>Parts Replaced:</strong> {statusData.sparePartsUsed}
                  </p>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <Link
                to={`/status?ref=${encodeURIComponent(statusData.bookingReference)}`}
                onClick={onClose}
                className="btn-secondary text-xs"
              >
                Open Full Timeline Page
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
