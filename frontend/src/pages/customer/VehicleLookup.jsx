import { AlertCircle, ArrowRight, Car, History, Lock, Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { extractErrorMessage } from '../../api/axiosClient';
import { publicApi } from '../../api/publicApi';
import StatusBadge from '../../components/StatusBadge';
import { useBookingFlow } from '../../context/BookingFlowContext';
import { formatCurrency, formatDate } from '../../utils/formatters';

export default function VehicleLookup() {
  const [searchParams] = useSearchParams();
  const initialPlate = searchParams.get('v') || '';
  const [vehicleNumber, setVehicleNumber] = useState(initialPlate);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const [verifyRef, setVerifyRef] = useState('');
  const [history, setHistory] = useState([]);
  const [historyUnlocked, setHistoryUnlocked] = useState(false);
  const [historyError, setHistoryError] = useState('');

  const { setLookupResult } = useBookingFlow();
  const navigate = useNavigate();

  const performLookup = async (rawPlate) => {
    const cleaned = rawPlate.trim();
    if (!cleaned) {
      setError('Please enter your vehicle registration number.');
      return;
    }
    setLoading(true);
    setError('');
    setHistory([]);
    setHistoryUnlocked(false);
    setHistoryError('');
    try {
      const lookup = await publicApi.lookupVehicle(cleaned);
      setResult(lookup);
      setLookupResult(lookup);
    } catch (err) {
      setResult(null);
      setError(extractErrorMessage(err, 'Unable to verify vehicle number.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialPlate) {
      performLookup(initialPlate);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialPlate]);

  const handleSubmit = (e) => {
    e.preventDefault();
    performLookup(vehicleNumber);
  };

  const handleUnlockHistory = async (e) => {
    e.preventDefault();
    if (!result?.vehicleNumber || !verifyRef.trim()) return;
    setHistoryError('');
    try {
      const hist = await publicApi.getVehicleHistory(result.vehicleNumber, verifyRef.trim());
      setHistory(hist);
      setHistoryUnlocked(true);
    } catch (err) {
      setHistoryUnlocked(false);
      setHistory([]);
      setHistoryError(extractErrorMessage(err, 'Invalid booking reference for this vehicle.'));
    }
  };

  const handleContinue = () => {
    if (!result) return;
    if (result.exists) {
      navigate('/services');
    } else {
      navigate('/vehicle-details');
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <span className="text-xs font-bold uppercase tracking-[0.18em] text-racing">Step 1 of 4</span>
        <h1 className="mt-1 font-display text-3xl font-black uppercase italic text-white sm:text-4xl">
          Vehicle Registration Lookup
        </h1>
        <p className="mt-1 text-sm text-neutral-400">
          Enter your vehicle registration number to check existing records or register a new vehicle for servicing.
        </p>
      </div>

      <div className="card p-6">
        <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Car className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-racing" />
            <input
              type="text"
              value={vehicleNumber}
              onChange={(e) => setVehicleNumber(e.target.value.toUpperCase())}
              placeholder="e.g., MH12AB1234"
              className="input-field pl-11 font-semibold uppercase tracking-wider"
            />
          </div>
          <button type="submit" disabled={loading} className="btn-primary sm:px-6">
            <Search className="h-4 w-4" />
            {loading ? 'Checking...' : 'Check Vehicle'}
          </button>
        </form>

        {error && (
          <div className="mt-4 flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {result && (
        <div className="mt-6 space-y-6">
          {result.exists ? (
            <>
              <div className="card border-emerald-500/40 bg-emerald-950/20 p-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div>
                    <span className="inline-flex rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
                      Existing Vehicle Found
                    </span>
                    <h2 className="mt-2 text-xl font-bold text-white">
                      {result.vehicle.vehicleNumber} — {result.vehicle.brand} {result.vehicle.model}
                    </h2>
                    <p className="mt-1 text-sm text-neutral-300">
                      Type: <strong className="text-white">{result.vehicle.vehicleType}</strong>
                      {result.vehicle.manufactureYear ? ` • Year: ${result.vehicle.manufactureYear}` : ''}
                      {result.vehicle.color ? ` • Color: ${result.vehicle.color}` : ''}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => navigate('/vehicle-details')}
                      className="btn-secondary"
                    >
                      Update Contact Info
                    </button>
                    <button type="button" onClick={handleContinue} className="btn-primary">
                      Select Services <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="card p-6">
                <div className="flex items-center gap-2">
                  <Lock className="h-4 w-4 text-racing" />
                  <h3 className="text-base font-bold text-white">Authorized Service History</h3>
                </div>
                <p className="mt-1 text-xs text-neutral-400">
                  For privacy protection, enter any prior booking reference for this vehicle to view previous service records.
                </p>
                <form onSubmit={handleUnlockHistory} className="mt-3 flex flex-col gap-2 sm:flex-row">
                  <input
                    type="text"
                    value={verifyRef}
                    onChange={(e) => setVerifyRef(e.target.value.toUpperCase())}
                    placeholder="Enter Booking Reference (e.g., AC-20261206-ABC123)"
                    className="input-field flex-1 font-mono uppercase"
                  />
                  <button type="submit" className="btn-secondary">
                    <History className="h-4 w-4" /> Verify &amp; View
                  </button>
                </form>

                {historyError && (
                  <p className="mt-2 text-xs text-rose-400">{historyError}</p>
                )}

                {historyUnlocked && (
                  <div className="mt-4 divide-y divide-white/10 border-t border-white/10 pt-2">
                    {history.map((item) => (
                      <div key={item.bookingReference} className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center">
                        <div>
                          <p className="text-sm font-semibold text-white">
                            {item.bookingReference} • {formatDate(item.bookingDate)}
                          </p>
                          <p className="text-xs text-neutral-400">
                            {item.services.map((s) => s.serviceName).join(', ')}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-sm font-semibold text-racing">
                            {formatCurrency(item.invoiceTotal || item.estimatedTotal)}
                          </span>
                          <StatusBadge status={item.status} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="card border-racing/40 bg-racing/5 p-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <span className="inline-flex rounded-full bg-racing/20 px-2.5 py-0.5 text-xs font-semibold text-racing">
                    New Vehicle
                  </span>
                  <h2 className="mt-2 font-mono text-xl font-bold text-white">{result.vehicleNumber}</h2>
                  <p className="mt-1 text-sm text-neutral-300">
                    No prior records found for this registration number. Let&apos;s add your vehicle details.
                  </p>
                </div>
                <button type="button" onClick={handleContinue} className="btn-primary">
                  Add Vehicle Details <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
