import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AlertCircle, Check, Clock, MessageCircle, Phone, Truck } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { extractErrorMessage } from '../../api/axiosClient';
import { publicApi } from '../../api/publicApi';
import { MOTION_CONFIG } from '../../config/motionConfig';

gsap.registerPlugin(ScrollTrigger);

export default function ScheduleAppointmentSection({ services, prefill }) {
  const sectionRef = useRef(null);
  const consoleRef = useRef(null);
  const headlightsRef = useRef(null);

  const [submitState, setSubmitState] = useState('idle'); // 'idle' | 'submitting' | 'confirmed'
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [apiError, setApiError] = useState('');

  const [selectedServiceIds, setSelectedServiceIds] = useState([]);
  const [slots, setSlots] = useState([]);
  const [selectedSlotId, setSelectedSlotId] = useState('');
  const [pickupDropoff, setPickupDropoff] = useState(false);

  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      vehicleNumber: '',
      vehicleType: 'CAR',
      brandModel: '',
      customerName: '',
      customerContact: '',
      bookingDate: tomorrow,
      dropoffTime: '09:30',
      pickupTime: '16:30',
      notes: '',
    },
  });

  const selectedVehicleType = watch('vehicleType');
  const watchedDate = watch('bookingDate');

  const filteredServices = services.filter(
    (s) => s.vehicleType === 'ALL' || s.vehicleType === selectedVehicleType
  );

  // Default to first service once catalog loads
  useEffect(() => {
    if (services.length > 0 && selectedServiceIds.length === 0) {
      setSelectedServiceIds([services[0].id]);
    }
  }, [services, selectedServiceIds.length]);

  // Apply prefill handoff from Cost Estimator, Hotspots, or Pricing Packages
  useEffect(() => {
    if (!prefill) return;
    if (prefill.vehicleType) setValue('vehicleType', prefill.vehicleType);
    if (prefill.serviceIds && prefill.serviceIds.length > 0) {
      setSelectedServiceIds(prefill.serviceIds);
    }
    if (prefill.notes) setValue('notes', prefill.notes);
    setSubmitState('idle');
  }, [prefill, setValue]);

  // Fetch live slot availability for selected date
  useEffect(() => {
    if (!watchedDate) return;
    publicApi
      .getSlots(null, watchedDate)
      .then((list) => {
        setSlots(list);
        const firstOpen = list.find((s) => s.available);
        if (firstOpen) {
          setSelectedSlotId(String(firstOpen.id));
          setValue('dropoffTime', firstOpen.startTime);
        } else {
          setSelectedSlotId('');
        }
      })
      .catch(() => setSlots([]));
  }, [watchedDate, setValue]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 76%',
            once: true,
          },
        });

        tl.fromTo(
          consoleRef.current,
          { x: 84, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: MOTION_CONFIG.appointment.panelSlideDuration,
            ease: 'power4.out',
          },
          0
        ).fromTo(
          headlightsRef.current,
          { opacity: 0.15, scale: 0.88 },
          {
            opacity: 0.9,
            scale: 1.08,
            duration: 1.1,
            ease: 'power2.out',
          },
          0.15
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const toggleChip = (id) => {
    setSelectedServiceIds((prev) =>
      prev.includes(id)
        ? prev.length > 1
          ? prev.filter((item) => item !== id)
          : prev
        : [...prev, id]
    );
  };

  const handleSlotPick = (slot) => {
    if (!slot.available) return;
    setSelectedSlotId(String(slot.id));
    setValue('dropoffTime', slot.startTime);
  };

  const onSubmit = async (data) => {
    setApiError('');
    if (selectedServiceIds.length === 0) {
      setApiError('Please select at least one service chip.');
      return;
    }

    setSubmitState('submitting');

    const parts = data.brandModel.trim().split(/\s+/);
    const brand = parts[0] || 'Custom';
    const model = parts.slice(1).join(' ') || 'Standard';
    const notePrefix = pickupDropoff ? '[Pickup & Drop-off Requested] ' : '';

    try {
      const booking = await publicApi.createBooking({
        vehicleNumber: data.vehicleNumber,
        vehicleType: data.vehicleType,
        brand,
        model,
        customerName: data.customerName,
        customerContact: data.customerContact,
        slotId: selectedSlotId ? Number(selectedSlotId) : null,
        serviceIds: selectedServiceIds,
        bookingDate: data.bookingDate,
        expectedDropoffAt: `${data.bookingDate}T${data.dropoffTime}:00`,
        expectedPickupAt: `${data.bookingDate}T${data.pickupTime}:00`,
        notes: `${notePrefix}${data.notes || ''}`.trim() || null,
      });

      setConfirmedBooking(booking);
      setSubmitState('confirmed');
    } catch (err) {
      setApiError(extractErrorMessage(err, 'Unable to schedule appointment. Check your details.'));
      setSubmitState('idle');
    }
  };

  const whatsappUrl = confirmedBooking
    ? `https://wa.me/918040001100?text=${encodeURIComponent(
        `Hello Boss Car Services! Confirming my booking ${confirmedBooking.bookingReference} for vehicle ${confirmedBooking.vehicle.vehicleNumber} on ${confirmedBooking.bookingDate}.`
      )}`
    : '#';

  return (
    <section
      id="schedule"
      ref={sectionRef}
      className="relative overflow-hidden border-t border-white/10 bg-charcoalLight py-20 sm:py-24"
    >
      {/* Background Garage Silhouette & Yellow Car Headlights */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          ref={headlightsRef}
          className="absolute -left-20 top-1/2 h-80 w-[44rem] -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_35%_50%,rgba(255,208,0,0.28),rgba(255,208,0,0.06)_50%,transparent_75%)] blur-2xl"
          style={{ willChange: 'transform, opacity' }}
        />
        <svg viewBox="0 0 600 280" className="absolute -left-16 bottom-6 w-[520px] opacity-25" aria-hidden="true">
          <path
            d="M30 220 C35 165 65 130 120 115 L195 68 C240 50 380 52 430 78 L495 120 C540 138 558 175 552 220 Z"
            fill="#0A0A0C"
            stroke="#FFD000"
            strokeOpacity="0.35"
            strokeWidth="2"
          />
          <ellipse cx="120" cy="165" rx="34" ry="12" fill="#FFD000" opacity="0.7" />
          <ellipse cx="455" cy="165" rx="34" ry="12" fill="#FFD000" opacity="0.7" />
        </svg>
      </div>

      <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Left Info + Interactive Phone Callout */}
        <div className="lg:col-span-5">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-racing">
            Express Bay Reservation
          </span>
          <h2 className="mt-2 font-display text-4xl font-black uppercase italic leading-none text-white sm:text-5xl">
            Schedule Your <span className="text-racing">Appointment</span>
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-neutral-300">
            Select your services, pick an available arrival slot, and lock your bay instantly using just your vehicle
            registration number.
          </p>

          <a
            href="tel:18001234567"
            className="phone-call-trigger group mt-7 inline-flex items-center gap-3.5 rounded-xl border border-white/15 bg-black/60 px-5 py-3.5 transition hover:border-racing/70"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-racing text-black">
              <Phone className="phone-wobble-icon h-5 w-5" />
            </div>
            <div>
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                24/7 Service Advisor
              </span>
              <span className="font-display text-2xl font-black italic tracking-wide text-white transition-colors group-hover:text-racing">
                Call us 1-800-123-4567
              </span>
            </div>
          </a>
        </div>

        {/* Right: Smart Multi-Field Appointment Console */}
        <div className="lg:col-span-7">
          <div
            ref={consoleRef}
            className="rounded-2xl bg-white p-6 text-slate-900 shadow-[0_24px_60px_rgba(0,0,0,0.75)] sm:p-8"
            style={{ willChange: 'transform, opacity' }}
          >
            <div className="mb-5 flex items-center justify-between border-b border-slate-200 pb-4">
              <div>
                <h3 className="font-display text-2xl font-black uppercase italic text-slate-900">
                  Smart Appointment Console
                </h3>
                <p className="text-xs text-slate-500">Live slot capacity &amp; instant Job Card generation</p>
              </div>
              <span className="rounded-full bg-racing px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-black">
                No Login
              </span>
            </div>

            {submitState === 'confirmed' && confirmedBooking ? (
              <div className="space-y-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-600 text-white">
                    <Check className="h-6 w-6" />
                  </span>
                  <div>
                    <p className="text-lg font-extrabold text-emerald-950">Appointment Confirmed ✓</p>
                    <p className="font-mono text-sm font-bold text-emerald-700">
                      Booking Ref: {confirmedBooking.bookingReference}
                    </p>
                  </div>
                </div>

                <div className="grid gap-3 rounded-xl border border-emerald-200 bg-white p-4 text-xs sm:grid-cols-3">
                  <div>
                    <span className="text-slate-500">Vehicle</span>
                    <p className="font-mono font-bold text-slate-900">{confirmedBooking.vehicle.vehicleNumber}</p>
                  </div>
                  <div>
                    <span className="text-slate-500">Date &amp; Slot</span>
                    <p className="font-bold text-slate-900">
                      {confirmedBooking.bookingDate} {confirmedBooking.slotWindow ? `(${confirmedBooking.slotWindow})` : ''}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500">Services</span>
                    <p className="font-bold text-slate-900">
                      {confirmedBooking.services.map((s) => s.serviceName).join(', ')}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3">
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-emerald-700"
                  >
                    <MessageCircle className="h-4 w-4" /> Send Details via WhatsApp
                  </a>
                  <Link
                    to={`/status?ref=${encodeURIComponent(confirmedBooking.bookingReference)}`}
                    className="inline-flex items-center justify-center rounded-xl bg-charcoal px-4 py-3 text-xs font-bold uppercase tracking-wider text-racing hover:bg-black"
                  >
                    Track Live
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      reset();
                      setConfirmedBooking(null);
                      setSubmitState('idle');
                    }}
                    className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Book Another
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                {apiError && (
                  <div className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{apiError}</span>
                  </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Vehicle Number *
                    </label>
                    <div className="dash-input-wrap">
                      <input
                        type="text"
                        placeholder="MH12AB1234"
                        {...register('vehicleNumber', { required: 'Vehicle number is required.' })}
                        className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2.5 font-mono text-sm font-bold uppercase text-slate-900 focus:bg-white focus:outline-none"
                      />
                    </div>
                    {errors.vehicleNumber && (
                      <p className="mt-1 text-[11px] text-rose-600">{errors.vehicleNumber.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Type &amp; Car Make / Model *
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      <div className="dash-input-wrap">
                        <select
                          {...register('vehicleType')}
                          className="w-full rounded-lg border border-slate-300 bg-slate-50 px-2 py-2.5 text-xs font-bold text-slate-900 focus:bg-white focus:outline-none"
                        >
                          <option value="CAR">Car</option>
                          <option value="BIKE">Bike</option>
                        </select>
                      </div>
                      <div className="dash-input-wrap col-span-2">
                        <input
                          type="text"
                          placeholder="e.g., Hyundai Creta"
                          {...register('brandModel', { required: 'Make & model is required.' })}
                          className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 focus:bg-white focus:outline-none"
                        />
                      </div>
                    </div>
                    {errors.brandModel && (
                      <p className="mt-1 text-[11px] text-rose-600">{errors.brandModel.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Your Name *
                    </label>
                    <div className="dash-input-wrap">
                      <input
                        type="text"
                        placeholder="Full Name"
                        {...register('customerName', { required: 'Name is required.' })}
                        className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:outline-none"
                      />
                    </div>
                    {errors.customerName && (
                      <p className="mt-1 text-[11px] text-rose-600">{errors.customerName.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Phone Number *
                    </label>
                    <div className="dash-input-wrap">
                      <input
                        type="tel"
                        placeholder="+91-9876543210"
                        {...register('customerContact', { required: 'Phone is required.' })}
                        className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:outline-none"
                      />
                    </div>
                    {errors.customerContact && (
                      <p className="mt-1 text-[11px] text-rose-600">{errors.customerContact.message}</p>
                    )}
                  </div>
                </div>

                {/* Selectable Service Chips */}
                <div>
                  <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Select Services ({selectedServiceIds.length} chosen)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {filteredServices.map((svc) => {
                      const active = selectedServiceIds.includes(svc.id);
                      return (
                        <button
                          key={svc.id}
                          type="button"
                          onClick={() => toggleChip(svc.id)}
                          className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                            active
                              ? 'border-black bg-racing text-black shadow-sm'
                              : 'border-slate-300 bg-slate-50 text-slate-700 hover:border-slate-400'
                          }`}
                        >
                          {active ? '✓ ' : '+ '}
                          {svc.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Date & Live Slot Picker */}
                <div className="grid gap-3 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Booking Date *
                    </label>
                    <div className="dash-input-wrap">
                      <input
                        type="date"
                        min={tomorrow}
                        {...register('bookingDate')}
                        className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Expected Drop-off
                    </label>
                    <div className="dash-input-wrap">
                      <input
                        type="time"
                        {...register('dropoffTime')}
                        className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Expected Pickup
                    </label>
                    <div className="dash-input-wrap">
                      <input
                        type="time"
                        {...register('pickupTime')}
                        className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {slots.length > 0 && (
                  <div>
                    <p className="mb-1.5 flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <Clock className="h-3.5 w-3.5 text-amber-600" /> Available Bay Slots (08:00 – 20:00)
                    </p>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {slots.map((slot) => {
                        const active = String(slot.id) === String(selectedSlotId);
                        return (
                          <button
                            key={slot.id}
                            type="button"
                            disabled={!slot.available}
                            onClick={() => handleSlotPick(slot)}
                            className={`rounded-lg border px-2.5 py-2 text-center text-[11px] font-bold transition ${
                              !slot.available
                                ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 line-through'
                                : active
                                ? 'border-black bg-racing text-black'
                                : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400'
                            }`}
                          >
                            <div>{slot.startTime}–{slot.endTime}</div>
                            <div className="text-[10px] font-medium opacity-80">
                              {slot.available ? `${slot.availableSpots} spots` : 'Full'}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Pickup & Drop-off Toggle + Notes */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <button
                    type="button"
                    onClick={() => setPickupDropoff((prev) => !prev)}
                    className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                      pickupDropoff
                        ? 'border-black bg-racing/30 text-slate-900'
                        : 'border-slate-300 bg-slate-50 text-slate-600'
                    }`}
                  >
                    <Truck className="h-4 w-4" />
                    Pickup &amp; Drop-off Required? {pickupDropoff ? 'YES (Free Valet)' : 'No'}
                  </button>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Service Message / Notes
                  </label>
                  <div className="dash-input-wrap">
                    <textarea
                      rows={2}
                      placeholder="Brake check, AC cooling issue, unusual sound..."
                      {...register('notes')}
                      className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitState === 'submitting'}
                  className="btn-ignition flex w-full items-center justify-center gap-2.5 rounded-xl bg-racing py-3.5 text-sm font-black uppercase tracking-wider text-black shadow-lg disabled:opacity-80"
                >
                  {submitState === 'submitting' ? (
                    <>
                      <svg
                        viewBox="0 0 24 24"
                        className="h-5 w-5 animate-spin text-black"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                      >
                        <circle cx="12" cy="12" r="9" strokeOpacity="0.25" />
                        <path d="M12 3a9 9 0 0 1 9 9" strokeLinecap="round" />
                      </svg>
                      Locking Service Bay...
                    </>
                  ) : (
                    'Submit Appointment'
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
