import { AlertCircle, ArrowLeft, CheckCircle2, Clock } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { extractErrorMessage } from '../../api/axiosClient';
import { publicApi } from '../../api/publicApi';
import { useBookingFlow } from '../../context/BookingFlowContext';
import { formatCurrency } from '../../utils/formatters';

export default function BookingForm() {
  const { flowState, setLatestConfirmation } = useBookingFlow();
  const navigate = useNavigate();

  const [centers, setCenters] = useState([]);
  const [slots, setSlots] = useState([]);
  const [selectedSlotId, setSelectedSlotId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');

  const todayStr = new Date().toISOString().split('T')[0];

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {
      serviceCenterId: '',
      bookingDate: todayStr,
      dropoffTime: '09:00',
      pickupTime: '17:00',
      customerContact: flowState.vehicle.customerContact || '',
      notes: '',
    },
  });

  const watchedCenterId = watch('serviceCenterId');
  const watchedDate = watch('bookingDate');
  const dropoffTime = watch('dropoffTime');

  useEffect(() => {
    if (!flowState.vehicleNumber || flowState.selectedServices.length === 0) {
      navigate('/lookup', { replace: true });
      return;
    }
    publicApi
      .listServiceCenters()
      .then((list) => {
        setCenters(list);
        if (list.length > 0 && !watchedCenterId) {
          setValue('serviceCenterId', String(list[0].id));
        }
      })
      .catch(() => {});
  }, [flowState.vehicleNumber, flowState.selectedServices.length, navigate, setValue, watchedCenterId]);

  useEffect(() => {
    if (!watchedDate) return;
    const centerIdParam = watchedCenterId ? Number(watchedCenterId) : undefined;
    publicApi
      .getSlots(centerIdParam, watchedDate)
      .then((data) => {
        setSlots(data);
        const firstOpen = data.find((s) => s.available);
        if (firstOpen) {
          setSelectedSlotId(String(firstOpen.id));
          setValue('dropoffTime', firstOpen.startTime);
        } else {
          setSelectedSlotId('');
        }
      })
      .catch(() => setSlots([]));
  }, [watchedCenterId, watchedDate, setValue]);

  const activeCenter = centers.find((c) => String(c.id) === String(watchedCenterId)) || centers[0];

  const handleSlotSelect = (slot) => {
    if (!slot.available) return;
    setSelectedSlotId(String(slot.id));
    setValue('dropoffTime', slot.startTime);
  };

  const onSubmit = async (data) => {
    setApiError('');
    setSubmitting(true);

    const payload = {
      vehicleNumber: flowState.vehicleNumber,
      vehicleType: flowState.vehicle.vehicleType,
      brand: flowState.vehicle.brand,
      model: flowState.vehicle.model,
      manufactureYear: flowState.vehicle.manufactureYear || null,
      color: flowState.vehicle.color || null,
      customerName: flowState.vehicle.customerName || null,
      customerContact: data.customerContact || flowState.vehicle.customerContact || null,
      serviceCenterId: data.serviceCenterId ? Number(data.serviceCenterId) : null,
      slotId: selectedSlotId ? Number(selectedSlotId) : null,
      serviceIds: flowState.selectedServices.map((s) => s.id),
      bookingDate: data.bookingDate,
      expectedDropoffAt: `${data.bookingDate}T${data.dropoffTime}:00`,
      expectedPickupAt: `${data.bookingDate}T${data.pickupTime}:00`,
      notes: data.notes || null,
    };

    try {
      const booking = await publicApi.createBooking(payload);
      setLatestConfirmation(booking);
      navigate('/confirmation');
    } catch (err) {
      setApiError(extractErrorMessage(err, 'Could not complete booking. Please review your details.'));
    } finally {
      setSubmitting(false);
    }
  };

  const estimatedTotal = flowState.selectedServices.reduce((sum, s) => sum + Number(s.basePrice), 0);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <span className="text-xs font-bold uppercase tracking-[0.18em] text-racing">Step 4 of 4</span>
        <h1 className="mt-1 font-display text-3xl font-black uppercase italic text-white">
          Confirm Drop-off &amp; Booking Details
        </h1>
        <p className="mt-1 text-sm text-neutral-400">
          Choose your preferred date, arrival slot, and pickup time for{' '}
          <strong className="text-white">
            {flowState.vehicleNumber} ({flowState.vehicle.brand} {flowState.vehicle.model})
          </strong>
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <form onSubmit={handleSubmit(onSubmit)} className="card space-y-5 p-6 lg:col-span-2">
          {apiError && (
            <div className="flex items-start gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{apiError}</span>
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-400">
              Service Center
            </label>
            <select {...register('serviceCenterId')} className="input-field">
              {centers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} — {c.city} (Hours: {c.openingTime}–{c.closingTime})
                </option>
              ))}
            </select>
            {activeCenter && (
              <p className="mt-1 text-xs text-neutral-400">
                Operating Hours: <strong className="text-white">{activeCenter.openingTime} – {activeCenter.closingTime}</strong> •{' '}
                {activeCenter.address}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-400">
              Booking Date *
            </label>
            <input
              type="date"
              min={todayStr}
              {...register('bookingDate', { required: 'Booking date is required.' })}
              className="input-field sm:max-w-xs"
            />
            {errors.bookingDate && <p className="mt-1 text-xs text-rose-400">{errors.bookingDate.message}</p>}
          </div>

          {slots.length > 0 && (
            <div>
              <label className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-neutral-400">
                <Clock className="h-3.5 w-3.5 text-racing" /> Available Drop-off Slots
              </label>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {slots.map((slot) => {
                  const active = String(slot.id) === String(selectedSlotId);
                  return (
                    <button
                      key={slot.id}
                      type="button"
                      disabled={!slot.available}
                      onClick={() => handleSlotSelect(slot)}
                      className={`flex items-center justify-between rounded-lg border px-3.5 py-2.5 text-left text-xs transition ${
                        !slot.available
                          ? 'cursor-not-allowed border-white/5 bg-black/30 text-neutral-600'
                          : active
                          ? 'border-racing bg-racing/15 text-white ring-2 ring-racing/30'
                          : 'border-white/15 bg-black/50 text-neutral-300 hover:border-racing/60'
                      }`}
                    >
                      <span className="font-semibold">
                        {slot.startTime} – {slot.endTime}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          slot.available ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
                        }`}
                      >
                        {slot.available ? `${slot.availableSpots} left` : 'Full'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-400">
                Expected Drop-off Time *
              </label>
              <input
                type="time"
                {...register('dropoffTime', { required: 'Drop-off time is required.' })}
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-400">
                Expected Pickup Time *
              </label>
              <input
                type="time"
                {...register('pickupTime', {
                  required: 'Pickup time is required.',
                  validate: (val) =>
                    val > dropoffTime || 'Pickup time must be after drop-off time.',
                })}
                className="input-field"
              />
              {errors.pickupTime && <p className="mt-1 text-xs text-rose-400">{errors.pickupTime.message}</p>}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-400">
              Customer Contact Number (Optional)
            </label>
            <input
              type="tel"
              placeholder="+91-9876543210"
              {...register('customerContact')}
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-400">
              Additional Service Notes
            </label>
            <textarea
              rows={3}
              placeholder="Describe any unusual noise, dashboard warning lights, or special requests..."
              {...register('notes')}
              className="input-field"
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            <button type="button" onClick={() => navigate('/services')} className="btn-secondary">
              <ArrowLeft className="h-4 w-4" /> Back
            </button>
            <button type="submit" disabled={submitting} className="btn-primary">
              <CheckCircle2 className="h-4 w-4" />
              {submitting ? 'Submitting Booking...' : 'Submit Booking'}
            </button>
          </div>
        </form>

        <aside className="card h-fit p-6">
          <h2 className="text-base font-bold text-white">Booking Summary</h2>
          <div className="mt-4 space-y-2 border-b border-white/10 pb-4 text-sm">
            <div className="flex justify-between">
              <span className="text-neutral-400">Vehicle</span>
              <span className="font-mono font-semibold text-racing">{flowState.vehicleNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-400">Model</span>
              <span className="font-medium text-white">
                {flowState.vehicle.brand} {flowState.vehicle.model}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-400">Type</span>
              <span className="font-medium text-white">{flowState.vehicle.vehicleType}</span>
            </div>
          </div>

          <div className="mt-4 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">Selected Services</p>
            {flowState.selectedServices.map((s) => (
              <div key={s.id} className="flex justify-between text-sm">
                <span className="text-neutral-300">{s.name}</span>
                <span className="font-medium text-white">{formatCurrency(s.basePrice)}</span>
              </div>
            ))}
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4">
            <span className="text-sm font-semibold text-white">Estimated Total</span>
            <span className="font-display text-2xl font-black italic text-racing">
              {formatCurrency(estimatedTotal)}
            </span>
          </div>
          <p className="mt-2 text-[11px] text-neutral-400">
            Taxes (GST) are calculated on final invoice after service completion.
          </p>
        </aside>
      </div>
    </div>
  );
}
