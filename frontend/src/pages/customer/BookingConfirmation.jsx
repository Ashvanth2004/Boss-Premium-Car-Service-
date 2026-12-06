import { Calendar, CheckCircle2, Copy, Search } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import StatusBadge from '../../components/StatusBadge';
import { useBookingFlow } from '../../context/BookingFlowContext';
import { formatCurrency, formatDate, formatDateTime } from '../../utils/formatters';

export default function BookingConfirmation() {
  const { flowState, resetFlow } = useBookingFlow();
  const booking = flowState.latestConfirmation;
  const [copied, setCopied] = useState(false);

  if (!booking) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="text-xl font-bold text-white">No recent booking found</h1>
        <p className="mt-2 text-sm text-neutral-400">
          Start a new service booking or track an existing booking using your reference number.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link to="/lookup" className="btn-primary">
            Book Service
          </Link>
          <Link to="/status" className="btn-secondary">
            Track Status
          </Link>
        </div>
      </div>
    );
  }

  const copyRef = () => {
    navigator.clipboard?.writeText(booking.bookingReference);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="card overflow-hidden">
        <div className="bg-racing px-6 py-8 text-center text-black">
          <CheckCircle2 className="mx-auto h-12 w-12" />
          <h1 className="mt-3 font-display text-3xl font-black uppercase italic">Booking Confirmed!</h1>
          <p className="mt-1 text-sm font-medium text-black/80">
            Save your booking reference number below to track service progress at any time.
          </p>

          <div className="mt-5 inline-flex items-center gap-3 rounded-xl bg-black px-5 py-3 text-racing shadow-lg">
            <span className="font-mono text-xl font-bold tracking-wider">{booking.bookingReference}</span>
            <button
              type="button"
              onClick={copyRef}
              className="rounded-lg bg-white/10 p-1.5 text-white transition hover:bg-white/20"
              title="Copy reference"
            >
              <Copy className="h-4 w-4" />
            </button>
          </div>
          {copied && <p className="mt-2 text-xs font-bold text-black">Copied to clipboard!</p>}
        </div>

        <div className="space-y-6 p-6 sm:p-8">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-lg border border-white/10 bg-black/40 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">Vehicle</p>
              <p className="mt-1 font-mono text-base font-bold text-white">
                {booking.vehicle.vehicleNumber}
              </p>
              <p className="text-sm text-neutral-300">
                {booking.vehicle.brand} {booking.vehicle.model} ({booking.vehicle.vehicleType})
              </p>
            </div>

            <div className="rounded-lg border border-white/10 bg-black/40 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">Current Status</p>
              <div className="mt-2">
                <StatusBadge status={booking.status} />
              </div>
              <p className="mt-2 text-xs text-neutral-400">
                Center: {booking.serviceCenter?.name || 'Boss Car Services Hub'}
              </p>
            </div>
          </div>

          <div className="grid gap-4 rounded-lg border border-white/10 bg-black/40 p-4 sm:grid-cols-3">
            <div>
              <p className="text-xs font-medium text-neutral-400">Booking Date</p>
              <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-white">
                <Calendar className="h-4 w-4 text-racing" /> {formatDate(booking.bookingDate)}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-neutral-400">Expected Drop-off</p>
              <p className="mt-1 text-sm font-semibold text-white">
                {formatDateTime(booking.expectedDropoffAt)}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-neutral-400">Expected Pickup</p>
              <p className="mt-1 text-sm font-semibold text-white">
                {formatDateTime(booking.expectedPickupAt)}
              </p>
            </div>
          </div>

          <div>
            <h2 className="text-sm font-bold text-white">Booked Services</h2>
            <div className="mt-2 divide-y divide-white/10 rounded-lg border border-white/10">
              {booking.services.map((s) => (
                <div key={s.serviceId} className="flex items-center justify-between px-4 py-3 text-sm">
                  <span className="font-medium text-neutral-200">{s.serviceName}</span>
                  <span className="font-semibold text-white">{formatCurrency(s.unitPrice)}</span>
                </div>
              ))}
              <div className="flex items-center justify-between bg-black/50 px-4 py-3 text-sm font-bold">
                <span>Estimated Base Total</span>
                <span className="text-racing">{formatCurrency(booking.estimatedTotal)}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap justify-between gap-3 pt-2">
            <Link to="/lookup" onClick={resetFlow} className="btn-secondary">
              Book Another Vehicle
            </Link>
            <Link to={`/status?ref=${encodeURIComponent(booking.bookingReference)}`} className="btn-primary">
              <Search className="h-4 w-4" /> Track Live Status
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
