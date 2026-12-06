import { ArrowRight, CheckCircle2, Star } from 'lucide-react';
import { useState } from 'react';
import { formatCurrency } from '../../utils/formatters';

const FUEL_TABS = [
  { id: 'PETROL', label: 'Petrol' },
  { id: 'DIESEL', label: 'Diesel' },
  { id: 'EV', label: 'EV / Hybrid' },
];

const TIERS = [
  {
    id: 'basic',
    name: 'Basic Care',
    badge: null,
    highlighted: false,
    codeMatches: ['ALL-DIAG'],
    prices: { PETROL: 2499, DIESEL: 2999, EV: 1999 },
    checklists: {
      PETROL: [
        'Engine oil & OEM oil filter replacement',
        'Coolant, brake & windshield fluid top-ups',
        'Air filter cleaning & pressure check',
        '20-point safety & underbody check',
      ],
      DIESEL: [
        'Turbo-grade diesel engine oil & filter swap',
        'Fuel-water separator drain & fluid top-ups',
        'High-flow air filter cleaning',
        '20-point safety & glow-plug check',
      ],
      EV: [
        'High-voltage battery SOH diagnostic scan',
        'Thermal coolant & reduction gear oil check',
        'Cabin HEPA filter cleaning',
        '20-point regenerative brake & tire check',
      ],
    },
  },
  {
    id: 'pro',
    name: 'Boss Pro Service',
    badge: 'Most Popular',
    highlighted: true,
    codeMatches: ['CAR-GEN-SVC', 'ALL-DIAG'],
    prices: { PETROL: 4299, DIESEL: 4999, EV: 3499 },
    checklists: {
      PETROL: [
        'Everything in Basic Care',
        'Full OBD-II computerized ECU diagnostics',
        'Front & rear brake pad inspection/cleaning',
        '4-wheel balancing & cabin filter replacement',
      ],
      DIESEL: [
        'Everything in Basic Care',
        'Full OBD-II DPF & injector diagnostics',
        'Brake pad & rotor wear calibration',
        '4-wheel balancing & cabin filter replacement',
      ],
      EV: [
        'Everything in Basic Care',
        'Full inverter, BMS & ECU fault scan',
        'Caliper lubrication & brake fluid moisture test',
        '4-wheel balancing & cabin filter replacement',
      ],
    },
  },
  {
    id: 'overhaul',
    name: 'Complete Overhaul',
    badge: 'Flagship',
    highlighted: false,
    codeMatches: ['CAR-GEN-SVC', 'CAR-BRAKE', 'CAR-AC-SVC', 'ALL-DETAIL'],
    prices: { PETROL: 7499, DIESEL: 8499, EV: 5999 },
    checklists: {
      PETROL: [
        'Comprehensive bumper-to-bumper inspection',
        'Throttle body cleaning & coolant flush',
        'Transmission health & AC sanitization',
        'Exterior foam wash & wax polish',
      ],
      DIESEL: [
        'Comprehensive bumper-to-bumper inspection',
        'EGR/intake decarbonization & coolant flush',
        'Transmission fluid & AC sanitization',
        'Exterior foam wash & wax polish',
      ],
      EV: [
        'Comprehensive chassis & HV harness inspection',
        'Battery thermal loop flush & calibration',
        'AC cooling recharge & cabin sanitization',
        'Exterior foam wash & wax polish',
      ],
    },
  },
];

export default function PricingPackagesSection({ services, onSelectPackage }) {
  const [fuel, setFuel] = useState('PETROL');

  const handleChoose = (tier) => {
    const matchedIds = tier.codeMatches
      .map((code) => services.find((s) => s.code === code)?.id)
      .filter(Boolean);

    onSelectPackage({
      serviceIds: matchedIds,
      vehicleType: 'CAR',
      notes: `Selected ${tier.name} (${fuel} package)`,
    });
  };

  return (
    <section className="border-t border-white/10 bg-charcoal py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-6 text-center md:flex-row md:text-left">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-racing">
              3-Tier Maintenance Packages
            </span>
            <h2 className="mt-2 font-display text-4xl font-black uppercase italic text-white sm:text-5xl">
              Transparent <span className="text-racing">Pricing Table</span>
            </h2>
          </div>

          {/* Petrol / Diesel / EV Switcher */}
          <div
            className="inline-flex rounded-xl border border-white/15 bg-black/70 p-1"
            role="tablist"
            aria-label="Select Fuel Type"
          >
            {FUEL_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={fuel === tab.id}
                onClick={() => setFuel(tab.id)}
                className={`rounded-lg px-4 py-2 text-xs font-bold uppercase tracking-wider transition ${
                  fuel === tab.id
                    ? 'bg-racing text-black'
                    : 'text-neutral-300 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {TIERS.map((tier) => (
            <div
              key={tier.id}
              className={`card relative flex flex-col justify-between p-6 sm:p-7 ${
                tier.highlighted
                  ? 'border-2 border-racing shadow-[0_0_40px_rgba(255,208,0,0.18)]'
                  : 'border-white/10'
              }`}
            >
              {tier.badge && (
                <span
                  className={`absolute right-5 top-5 inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-black uppercase tracking-wider ${
                    tier.highlighted
                      ? 'bg-racing text-black'
                      : 'border border-white/20 bg-white/10 text-white'
                  }`}
                >
                  {tier.highlighted && <Star className="h-3 w-3 fill-black" />}
                  {tier.badge}
                </span>
              )}

              <div>
                <h3 className="font-display text-2xl font-black uppercase italic text-white">
                  {tier.name}
                </h3>
                <p className="mt-1 text-xs text-neutral-400">Tailored for {fuel} vehicles</p>

                <div className="mt-4 flex items-baseline gap-1.5">
                  <span className="font-display text-4xl font-black italic text-racing">
                    {formatCurrency(tier.prices[fuel])}
                  </span>
                  <span className="text-xs text-neutral-400">+ GST</span>
                </div>

                <ul className="mt-6 space-y-3 border-t border-white/10 pt-5 text-xs text-neutral-200">
                  {tier.checklists[fuel].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-racing" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => handleChoose(tier)}
                className={`btn-ignition mt-7 flex w-full items-center justify-center gap-2 rounded-xl py-3 text-xs font-black uppercase tracking-wider ${
                  tier.highlighted
                    ? 'bg-racing text-black'
                    : 'border border-white/20 bg-white/5 text-white hover:border-racing hover:bg-racing hover:text-black'
                }`}
              >
                Select {tier.name} <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
