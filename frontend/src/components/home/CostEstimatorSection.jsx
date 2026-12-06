import { ArrowDownRight, Calculator, Check, Clock, Wrench } from 'lucide-react';
import { useState } from 'react';
import { formatCurrency } from '../../utils/formatters';

const SEGMENTS = [
  { id: 'HATCHBACK', label: 'Hatchback', multiplier: 0.9 },
  { id: 'SEDAN', label: 'Sedan', multiplier: 1.0 },
  { id: 'SUV', label: 'SUV / MUV', multiplier: 1.2 },
  { id: 'LUXURY', label: 'Luxury / Performance', multiplier: 1.55 },
];

const FUELS = [
  { id: 'PETROL', label: 'Petrol', multiplier: 1.0 },
  { id: 'DIESEL', label: 'Diesel', multiplier: 1.12 },
  { id: 'EV', label: 'EV / Hybrid', multiplier: 0.92 },
];

const ESTIMATOR_SERVICES = [
  {
    key: 'periodic',
    codeMatch: 'CAR-GEN-SVC',
    label: 'Periodic Maintenance',
    basePrice: 3499,
    mins: 150,
    consumables: ['Full Synthetic Engine Oil', 'OEM Oil & Air Filters', 'Coolant & Brake Fluid Top-Up'],
  },
  {
    key: 'diagnostics',
    codeMatch: 'ALL-DIAG',
    label: 'Engine Diagnostics',
    basePrice: 799,
    mins: 45,
    consumables: ['OBD-II ECU Fault Report', 'Battery Load & Alternator Health Check'],
  },
  {
    key: 'brakes',
    codeMatch: 'CAR-BRAKE',
    label: 'Brake Overhaul',
    basePrice: 2499,
    mins: 110,
    consumables: ['Front/Rear Pad Resurfacing', 'DOT-4 Brake Fluid Bleed & Rotor Check'],
  },
  {
    key: 'alignment',
    codeMatch: 'CAR-ALIGN',
    label: 'Wheel Alignment',
    basePrice: 1299,
    mins: 60,
    consumables: ['4-Wheel Laser Calibration', 'Dynamic Rim Weight Balancing'],
  },
  {
    key: 'ac',
    codeMatch: 'CAR-AC-SVC',
    label: 'AC Service',
    basePrice: 1999,
    mins: 90,
    consumables: ['R134a Refrigerant Recharge', 'Cabin Filter Sanitization & Leak Test'],
  },
];

export default function CostEstimatorSection({ services, onLockEstimate }) {
  const [segment, setSegment] = useState('SEDAN');
  const [fuel, setFuel] = useState('PETROL');
  const [checked, setChecked] = useState(['periodic']);

  const toggleService = (key) => {
    setChecked((prev) =>
      prev.includes(key)
        ? prev.length > 1
          ? prev.filter((k) => k !== key)
          : prev
        : [...prev, key]
    );
  };

  const segObj = SEGMENTS.find((s) => s.id === segment);
  const fuelObj = FUELS.find((f) => f.id === fuel);
  const selectedItems = ESTIMATOR_SERVICES.filter((item) => checked.includes(item.key));

  const rawPrice = selectedItems.reduce((sum, item) => sum + item.basePrice, 0);
  const scaledMin = Math.round((rawPrice * segObj.multiplier * fuelObj.multiplier) / 100) * 100;
  const scaledMax = Math.round((scaledMin * 1.15) / 100) * 100;

  const totalMins = selectedItems.reduce((sum, item) => sum + item.mins, 0);
  const minHours = Math.max(1, Math.floor(totalMins / 60));
  const maxHours = Math.max(minHours + 1, Math.ceil((totalMins + 30) / 60));

  const consumables = selectedItems.flatMap((i) => i.consumables);

  const handleLock = () => {
    const matchedIds = selectedItems
      .map((item) => services.find((s) => s.code === item.codeMatch)?.id)
      .filter(Boolean);

    onLockEstimate({
      serviceIds: matchedIds,
      vehicleType: 'CAR',
      notes: `Estimator locked: ${segObj.label} (${fuelObj.label}) — ${selectedItems
        .map((i) => i.label)
        .join(', ')}`,
    });
  };

  return (
    <section id="estimator" className="border-t border-white/10 bg-charcoalLight py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-racing">
            <Calculator className="h-3.5 w-3.5" /> Interactive Transparent Pricing
          </span>
          <h2 className="mt-2 font-display text-4xl font-black uppercase italic text-white sm:text-5xl">
            Instant Service Cost &amp; <span className="text-racing">Turnaround Estimator</span>
          </h2>
          <p className="mt-2 text-sm text-neutral-400">
            Configure your vehicle segment, fuel type, and services to preview bay turnaround time and parts included.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* 3-Step Interactive Configurator */}
          <div className="card space-y-7 p-6 sm:p-8 lg:col-span-7">
            {/* Step 1 */}
            <div>
              <p className="mb-3 text-xs font-bold uppercase tracking-wider text-racing">
                1. Select Vehicle Segment
              </p>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {SEGMENTS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSegment(s.id)}
                    className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
                      segment === s.id
                        ? 'border-racing bg-racing text-black'
                        : 'border-white/15 bg-black/50 text-neutral-300 hover:border-racing/50'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Step 2 */}
            <div>
              <p className="mb-3 text-xs font-bold uppercase tracking-wider text-racing">
                2. Choose Fuel / Powertrain
              </p>
              <div className="grid grid-cols-3 gap-2.5">
                {FUELS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFuel(f.id)}
                    className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
                      fuel === f.id
                        ? 'border-racing bg-racing text-black'
                        : 'border-white/15 bg-black/50 text-neutral-300 hover:border-racing/50'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Step 3 */}
            <div>
              <p className="mb-3 text-xs font-bold uppercase tracking-wider text-racing">
                3. Check Required Services
              </p>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {ESTIMATOR_SERVICES.map((svc) => {
                  const active = checked.includes(svc.key);
                  return (
                    <button
                      key={svc.key}
                      type="button"
                      onClick={() => toggleService(svc.key)}
                      className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left text-xs font-semibold transition ${
                        active
                          ? 'border-racing bg-racing/15 text-white'
                          : 'border-white/10 bg-black/40 text-neutral-300 hover:border-white/30'
                      }`}
                    >
                      <span>{svc.label}</span>
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-md border ${
                          active
                            ? 'border-racing bg-racing text-black'
                            : 'border-white/25 bg-black/50'
                        }`}
                      >
                        {active && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Dynamic Output Console */}
          <div className="card flex flex-col justify-between border-racing/40 bg-black p-6 sm:p-8 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <span className="text-xs font-bold uppercase tracking-wider text-neutral-400">
                  Live Workshop Estimate
                </span>
                <span className="rounded-full bg-racing/15 px-3 py-1 text-[11px] font-bold text-racing">
                  {segObj.label} • {fuelObj.label}
                </span>
              </div>

              <div className="mt-5">
                <p className="text-xs text-neutral-400">Estimated Price Range</p>
                <p className="mt-1 font-display text-4xl font-black italic text-racing sm:text-5xl">
                  {formatCurrency(scaledMin)} – {formatCurrency(scaledMax)}
                </p>
              </div>

              <div className="mt-4 flex items-center gap-2 rounded-xl border border-white/10 bg-charcoalLight px-4 py-3">
                <Clock className="h-4 w-4 text-racing" />
                <span className="text-xs text-neutral-300">
                  Estimated Bay Turnaround:{' '}
                  <strong className="text-white">
                    {minHours}–{maxHours} Hours
                  </strong>
                </span>
              </div>

              <div className="mt-5">
                <p className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-neutral-400">
                  <Wrench className="h-3.5 w-3.5 text-racing" /> Included Parts &amp; Consumables
                </p>
                <ul className="space-y-1.5 text-xs text-neutral-300">
                  {consumables.map((c) => (
                    <li key={c} className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-racing" />
                      <span>{c}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLock}
              className="btn-ignition mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-racing py-3.5 text-sm font-black uppercase tracking-wider text-black"
            >
              Lock Estimate &amp; Book Slot <ArrowDownRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
