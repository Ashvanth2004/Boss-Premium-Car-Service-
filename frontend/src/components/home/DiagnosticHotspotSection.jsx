import { AlertTriangle, ArrowRight, Crosshair, X } from 'lucide-react';
import { useState } from 'react';
import { formatCurrency } from '../../utils/formatters';

const HOTSPOTS = [
  {
    id: 'engine',
    label: 'Engine Bay',
    x: '24%',
    y: '54%',
    codeMatch: 'CAR-GEN-SVC',
    packageTitle: 'Engine Tuning & Periodic Care',
    startingPrice: 3499,
    signs: ['Check Engine light illuminated', 'Rough idle vibration or knocking', 'Sluggish throttle acceleration'],
  },
  {
    id: 'brakes',
    label: 'Braking System',
    x: '20%',
    y: '73%',
    codeMatch: 'CAR-BRAKE',
    packageTitle: 'Brake & Rotor Overhaul',
    startingPrice: 2499,
    signs: ['Grinding or squealing noise on braking', 'Steering vibration when slowing down', 'Spongy or soft brake pedal'],
  },
  {
    id: 'suspension',
    label: 'Suspension & Tires',
    x: '78%',
    y: '73%',
    codeMatch: 'CAR-ALIGN',
    packageTitle: 'Laser Alignment & Suspension Check',
    startingPrice: 1299,
    signs: ['Vehicle pulling left or right', 'Uneven tire shoulder wear', 'Clunking sound over speed bumps'],
  },
  {
    id: 'battery',
    label: 'Battery & Electricals',
    x: '46%',
    y: '46%',
    codeMatch: 'ALL-DIAG',
    packageTitle: 'OBD-II & Electrical Diagnostics',
    startingPrice: 799,
    signs: ['Slow engine cranking on cold start', 'Flickering cabin or dashboard lights', 'Alternator voltage warning'],
  },
  {
    id: 'headlights',
    label: 'Exterior & Headlights',
    x: '10%',
    y: '58%',
    codeMatch: 'ALL-DETAIL',
    packageTitle: 'Headlight Restoration & Detailing',
    startingPrice: 899,
    signs: ['Hazy, oxidized or yellowed lenses', 'Reduced night-time beam throw', 'Swirl marks & dull clearcoat'],
  },
];

export default function DiagnosticHotspotSection({ services, onSelectDiagnostic }) {
  const [activeId, setActiveId] = useState('brakes');

  const activeSpot = HOTSPOTS.find((h) => h.id === activeId);
  const matchedService = activeSpot
    ? services.find((s) => s.code === activeSpot.codeMatch)
    : null;

  const handleBook = () => {
    if (!activeSpot) return;
    onSelectDiagnostic({
      serviceIds: matchedService ? [matchedService.id] : [],
      vehicleType: 'CAR',
      notes: `Diagnostic hotspot selected: ${activeSpot.label} (${activeSpot.packageTitle})`,
    });
  };

  return (
    <section className="border-t border-white/10 bg-charcoal py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-racing">
            <Crosshair className="h-3.5 w-3.5" /> Interactive Vehicle Schematic
          </span>
          <h2 className="mt-2 font-display text-4xl font-black uppercase italic text-white sm:text-5xl">
            Vehicle Diagnostic <span className="text-racing">Hotspot Map</span>
          </h2>
          <p className="mt-2 text-sm text-neutral-400">
            Tap any pulsing yellow assembly node to inspect common warning signs and recommended packages.
          </p>
        </div>

        <div className="grid items-center gap-8 lg:grid-cols-12">
          {/* Side-Profile Car Schematic */}
          <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0a0b0e] p-4 sm:p-8 lg:col-span-7">
            {/* Blueprint Grid */}
            <div
              className="pointer-events-none absolute inset-0 opacity-20"
              style={{
                backgroundImage:
                  'linear-gradient(to right, rgba(255,208,0,0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,208,0,0.18) 1px, transparent 1px)',
                backgroundSize: '36px 36px',
              }}
            />

            <div className="relative mx-auto aspect-[16/8] w-full max-w-2xl">
              {/* Dark-mode Side Profile SVG Schematic */}
              <svg viewBox="0 0 800 360" className="h-full w-full" aria-label="Vehicle Diagnostic Schematic">
                {/* Ground Line */}
                <line x1="30" y1="300" x2="770" y2="300" stroke="rgba(255,208,0,0.35)" strokeWidth="2" />

                {/* Car Side Silhouette */}
                <path
                  d="M75 245 C72 205 90 180 140 168 L245 148 L345 92 C400 78 525 78 595 108 L695 162 C730 172 745 198 742 242 L705 256 L110 256 Z"
                  fill="#16181f"
                  stroke="#FFD000"
                  strokeOpacity="0.6"
                  strokeWidth="2.5"
                />
                {/* Cabin Windows */}
                <path
                  d="M275 148 L355 104 C405 94 510 94 570 116 L630 148 Z"
                  fill="#0b0d12"
                  stroke="rgba(255,255,255,0.25)"
                  strokeWidth="1.5"
                />
                {/* Front & Rear Wheels */}
                <circle cx="190" cy="256" r="46" fill="#0d0d0d" stroke="#FFD000" strokeOpacity="0.5" strokeWidth="3" />
                <circle cx="190" cy="256" r="24" fill="#1e2028" />
                <circle cx="620" cy="256" r="46" fill="#0d0d0d" stroke="#FFD000" strokeOpacity="0.5" strokeWidth="3" />
                <circle cx="620" cy="256" r="24" fill="#1e2028" />
                {/* Headlight Beam */}
                <polygon points="78,200 18,185 18,220" fill="#FFD000" fillOpacity="0.3" />
              </svg>

              {/* Pulsing Yellow Hotspot Nodes */}
              {HOTSPOTS.map((spot) => {
                const isActive = activeId === spot.id;
                return (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => setActiveId(spot.id)}
                    style={{ left: spot.x, top: spot.y }}
                    aria-label={`Inspect ${spot.label}`}
                    className="group absolute -translate-x-1/2 -translate-y-1/2 focus:outline-none"
                  >
                    <span className="hotspot-ring absolute inset-0 rounded-full border-2 border-racing" />
                    <span
                      className={`relative flex h-7 w-7 items-center justify-center rounded-full border-2 transition ${
                        isActive
                          ? 'scale-110 border-white bg-racing text-black shadow-[0_0_20px_#FFD000]'
                          : 'border-racing bg-black/90 text-racing hover:scale-110'
                      }`}
                    >
                      <span className="h-2.5 w-2.5 rounded-full bg-current" />
                    </span>
                    <span className="pointer-events-none absolute left-1/2 top-8 hidden -translate-x-1/2 whitespace-nowrap rounded bg-black/90 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white group-hover:block sm:block">
                      {spot.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Floating Diagnostic Detail Card */}
          <div className="lg:col-span-5">
            {activeSpot ? (
              <div className="card relative border-racing/50 p-6 sm:p-7">
                <button
                  type="button"
                  onClick={() => setActiveId(null)}
                  className="absolute right-4 top-4 rounded-lg p-1.5 text-neutral-400 hover:bg-white/10 hover:text-white"
                  aria-label="Close diagnostic detail"
                >
                  <X className="h-4 w-4" />
                </button>

                <span className="inline-flex items-center gap-1.5 rounded-full bg-racing/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-racing">
                  Assembly Selected
                </span>
                <h3 className="mt-3 font-display text-3xl font-black uppercase italic text-white">
                  {activeSpot.label}
                </h3>

                <div className="mt-4 space-y-2">
                  <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-neutral-400">
                    <AlertTriangle className="h-3.5 w-3.5 text-amber-400" /> Common Warning Signs
                  </p>
                  <ul className="space-y-1.5 text-xs text-neutral-300">
                    {activeSpot.signs.map((sign) => (
                      <li key={sign} className="flex items-center gap-2 rounded-lg bg-black/40 px-3 py-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-racing" />
                        <span>{sign}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-5 rounded-xl border border-white/10 bg-black/50 p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                    Recommended Package
                  </p>
                  <div className="mt-1 flex items-baseline justify-between gap-2">
                    <p className="text-sm font-bold text-white">
                      {matchedService?.name || activeSpot.packageTitle}
                    </p>
                    <p className="font-display text-2xl font-black italic text-racing">
                      From {formatCurrency(matchedService?.basePrice ?? activeSpot.startingPrice)}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleBook}
                  className="btn-primary btn-ignition mt-5 w-full py-3 text-xs uppercase tracking-wider"
                >
                  Book This Inspection <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="card p-8 text-center">
                <p className="text-sm text-neutral-400">
                  Select any pulsing yellow node on the schematic to inspect symptoms and pricing.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
