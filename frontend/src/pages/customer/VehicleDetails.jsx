import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { useBookingFlow } from '../../context/BookingFlowContext';

export default function VehicleDetails() {
  const { flowState, updateVehicleDetails } = useBookingFlow();
  const navigate = useNavigate();

  useEffect(() => {
    if (!flowState.vehicleNumber) {
      navigate('/lookup', { replace: true });
    }
  }, [flowState.vehicleNumber, navigate]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      vehicleType: flowState.vehicle.vehicleType || 'CAR',
      brand: flowState.vehicle.brand || '',
      model: flowState.vehicle.model || '',
      manufactureYear: flowState.vehicle.manufactureYear || '',
      color: flowState.vehicle.color || '',
      customerName: flowState.vehicle.customerName || '',
      customerContact: flowState.vehicle.customerContact || '',
    },
  });

  const onSubmit = (data) => {
    updateVehicleDetails({
      ...data,
      manufactureYear: data.manufactureYear ? Number(data.manufactureYear) : null,
    });
    navigate('/services');
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <span className="text-xs font-bold uppercase tracking-[0.18em] text-racing">Step 2 of 4</span>
        <h1 className="mt-1 font-display text-3xl font-black uppercase italic text-white">
          Vehicle Details — <span className="font-mono text-racing">{flowState.vehicleNumber}</span>
        </h1>
        <p className="mt-1 text-sm text-neutral-400">
          {flowState.vehicleExists
            ? 'Review your saved vehicle details and optionally update your contact info.'
            : 'Provide your vehicle specifications so we can tailor the available services.'}
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="card space-y-5 p-6 sm:p-8">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-400">
              Vehicle Type *
            </label>
            <select
              {...register('vehicleType', { required: 'Vehicle type is required.' })}
              disabled={flowState.vehicleExists}
              className="input-field disabled:opacity-60"
            >
              <option value="CAR">Car</option>
              <option value="BIKE">Bike</option>
            </select>
            {errors.vehicleType && <p className="mt-1 text-xs text-rose-400">{errors.vehicleType.message}</p>}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-400">
              Vehicle Brand *
            </label>
            <input
              type="text"
              placeholder="e.g., Honda, Maruti, Royal Enfield"
              disabled={flowState.vehicleExists}
              {...register('brand', { required: 'Vehicle brand is required.' })}
              className="input-field disabled:opacity-60"
            />
            {errors.brand && <p className="mt-1 text-xs text-rose-400">{errors.brand.message}</p>}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-400">
              Vehicle Model *
            </label>
            <input
              type="text"
              placeholder="e.g., City, Swift, Classic 350"
              disabled={flowState.vehicleExists}
              {...register('model', { required: 'Vehicle model is required.' })}
              className="input-field disabled:opacity-60"
            />
            {errors.model && <p className="mt-1 text-xs text-rose-400">{errors.model.message}</p>}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-400">
              Manufacture Year
            </label>
            <input
              type="number"
              placeholder="e.g., 2022"
              disabled={flowState.vehicleExists}
              {...register('manufactureYear', {
                min: { value: 1950, message: 'Year must be 1950 or later.' },
                max: { value: 2100, message: 'Invalid year.' },
              })}
              className="input-field disabled:opacity-60"
            />
            {errors.manufactureYear && (
              <p className="mt-1 text-xs text-rose-400">{errors.manufactureYear.message}</p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-400">
              Vehicle Color
            </label>
            <input
              type="text"
              placeholder="e.g., Pearl White"
              disabled={flowState.vehicleExists}
              {...register('color')}
              className="input-field disabled:opacity-60"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-400">
              Owner / Driver Name (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g., Rahul Verma"
              {...register('customerName')}
              className="input-field"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-400">
            Contact Phone Number (Optional)
          </label>
          <input
            type="tel"
            placeholder="e.g., +91-9876543210"
            {...register('customerContact')}
            className="input-field"
          />
          <p className="mt-1 text-xs text-neutral-400">
            Used only for service status updates on this booking. No customer account is created.
          </p>
        </div>

        <div className="flex items-center justify-between pt-4">
          <button type="button" onClick={() => navigate('/lookup')} className="btn-secondary">
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
          <button type="submit" className="btn-primary">
            Continue to Services <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
