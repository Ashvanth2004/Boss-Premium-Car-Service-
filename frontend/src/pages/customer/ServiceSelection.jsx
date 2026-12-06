import { ArrowLeft, ArrowRight, Check, Clock } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { extractErrorMessage } from '../../api/axiosClient';
import { publicApi } from '../../api/publicApi';
import { useBookingFlow } from '../../context/BookingFlowContext';
import { formatCurrency } from '../../utils/formatters';

export default function ServiceSelection() {
  const { flowState, setSelectedServices } = useBookingFlow();
  const navigate = useNavigate();

  const [services, setServices] = useState([]);
  const [selectedIds, setSelectedIds] = useState(() =>
    flowState.selectedServices.map((s) => s.id)
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!flowState.vehicleNumber) {
      navigate('/lookup', { replace: true });
      return;
    }
    setLoading(true);
    publicApi
      .listServices(flowState.vehicle.vehicleType)
      .then((list) => setServices(list))
      .catch((err) => setError(extractErrorMessage(err, 'Failed to load services.')))
      .finally(() => setLoading(false));
  }, [flowState.vehicleNumber, flowState.vehicle.vehicleType, navigate]);

  const toggleService = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const chosenServices = services.filter((s) => selectedIds.includes(s.id));
  const totalPrice = chosenServices.reduce((sum, s) => sum + Number(s.basePrice), 0);
  const totalMinutes = chosenServices.reduce((sum, s) => sum + Number(s.estimatedDurationMinutes), 0);

  const handleContinue = () => {
    if (chosenServices.length === 0) return;
    setSelectedServices(chosenServices);
    navigate('/book');
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-racing">Step 3 of 4</span>
          <h1 className="mt-1 font-display text-3xl font-black uppercase italic text-white">Select Services</h1>
          <p className="mt-1 text-sm text-neutral-400">
            Showing services compatible with{' '}
            <strong className="text-white">
              {flowState.vehicleNumber} ({flowState.vehicle.vehicleType})
            </strong>
          </p>
        </div>
        <div className="rounded-xl border border-racing/40 bg-racing/10 px-4 py-2.5 text-right">
          <p className="text-xs font-medium text-racing">Estimated Total ({chosenServices.length} selected)</p>
          <p className="font-display text-2xl font-black italic text-white">{formatCurrency(totalPrice)}</p>
        </div>
      </div>

      {error && (
        <div className="mb-6 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
          {error}
        </div>
      )}

      {loading ? (
        <div className="card p-10 text-center text-sm text-neutral-400">Loading available services...</div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {services.map((service) => {
            const isSelected = selectedIds.includes(service.id);
            return (
              <button
                key={service.id}
                type="button"
                onClick={() => toggleService(service.id)}
                className={`card flex flex-col justify-between p-5 text-left transition ${
                  isSelected
                    ? 'border-racing ring-2 ring-racing/30'
                    : 'hover:border-white/30'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-black/60 px-2 py-0.5 font-mono text-[11px] font-semibold text-neutral-400">
                        {service.code}
                      </span>
                      <span className="rounded bg-racing/15 px-2 py-0.5 text-[11px] font-bold text-racing">
                        {service.vehicleType}
                      </span>
                    </div>
                    <h3 className="mt-2 text-base font-bold text-white">{service.name}</h3>
                    <p className="mt-1 text-sm text-neutral-400">{service.description}</p>
                  </div>
                  <div
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                      isSelected
                        ? 'border-racing bg-racing text-black'
                        : 'border-white/25 bg-black/40'
                    }`}
                  >
                    {isSelected && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-neutral-400">
                    <Clock className="h-3.5 w-3.5" /> ~{service.estimatedDurationMinutes} mins
                  </span>
                  <span className="font-display text-xl font-black italic text-racing">
                    {formatCurrency(service.basePrice)}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 sm:flex-row">
        <button type="button" onClick={() => navigate('/vehicle-details')} className="btn-secondary">
          <ArrowLeft className="h-4 w-4" /> Vehicle Details
        </button>

        <div className="flex items-center gap-4">
          <span className="text-xs text-neutral-400">Est. total duration: {totalMinutes} mins</span>
          <button
            type="button"
            onClick={handleContinue}
            disabled={chosenServices.length === 0}
            className="btn-primary"
          >
            Schedule Drop-off &amp; Pickup <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
