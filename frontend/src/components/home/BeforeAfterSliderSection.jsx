import { MoveHorizontal, Sparkles } from 'lucide-react';
import { useRef, useState } from 'react';

const CASES = [
  {
    id: 'headlight',
    tab: 'Headlight Restoration',
    vehicle: '2018 BMW 320d • Headlight Lens & Clearcoat Restoration',
    turnaround: 'Turnaround: 90 Minutes',
    beforeLabel: 'Oxidized / Yellowed Lens',
    afterLabel: 'Crystal Optical Clarity',
    beforeTone: 'from-amber-950/70 via-stone-800 to-neutral-900',
    afterTone: 'from-slate-900 via-zinc-900 to-black',
  },
  {
    id: 'ceramic',
    tab: 'Ceramic Paint Correction',
    vehicle: '2021 Hyundai Creta • 3-Stage Paint Correction & 9H Ceramic',
    turnaround: 'Turnaround: 6 Hours',
    beforeLabel: 'Swirl Marks & Dull Oxidation',
    afterLabel: 'Mirror 9H Hydrophobic Gloss',
    beforeTone: 'from-neutral-800 via-stone-900 to-black',
    afterTone: 'from-zinc-900 via-slate-900 to-black',
  },
  {
    id: 'engine',
    tab: 'Engine Bay Detailing',
    vehicle: '2020 Honda City • Steam Degreasing & Dressing',
    turnaround: 'Turnaround: 75 Minutes',
    beforeLabel: 'Grease & Carbon Buildup',
    afterLabel: 'Factory Showroom Bay',
    beforeTone: 'from-stone-900 via-neutral-800 to-black',
    afterTone: 'from-zinc-900 via-neutral-900 to-black',
  },
];

export default function BeforeAfterSliderSection() {
  const [activeCaseId, setActiveCaseId] = useState('headlight');
  const [position, setPosition] = useState(52);
  const containerRef = useRef(null);
  const draggingRef = useRef(false);

  const current = CASES.find((c) => c.id === activeCaseId) || CASES[0];

  const updateFromClientX = (clientX) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.max(6, Math.min(94, Math.round(pct))));
  };

  return (
    <section className="border-t border-white/10 bg-charcoalLight py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-racing">
              <Sparkles className="h-3.5 w-3.5" /> Visual Workshop Proof
            </span>
            <h2 className="mt-2 font-display text-4xl font-black uppercase italic text-white sm:text-5xl">
              Before &amp; After <span className="text-racing">Restoration</span>
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {CASES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setActiveCaseId(c.id)}
                className={`rounded-lg px-3.5 py-2 text-xs font-bold uppercase tracking-wider transition ${
                  activeCaseId === c.id
                    ? 'bg-racing text-black'
                    : 'border border-white/15 bg-black/50 text-neutral-300 hover:border-racing/50'
                }`}
              >
                {c.tab}
              </button>
            ))}
          </div>
        </div>

        {/* Interactive Drag Comparison Viewport */}
        <div
          ref={containerRef}
          onPointerDown={(e) => {
            draggingRef.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            updateFromClientX(e.clientX);
          }}
          onPointerMove={(e) => {
            if (!draggingRef.current) return;
            updateFromClientX(e.clientX);
          }}
          onPointerUp={() => {
            draggingRef.current = false;
          }}
          className="relative h-72 w-full cursor-ew-resize select-none overflow-hidden rounded-2xl border border-white/15 bg-black shadow-2xl touch-none sm:h-96"
        >
          {/* AFTER Layer (Full width base) */}
          <div className={`absolute inset-0 flex items-center justify-center bg-gradient-to-br ${current.afterTone}`}>
            <svg viewBox="0 0 800 360" className="h-full w-full" aria-hidden="true">
              <defs>
                <radialGradient id="cleanBeam" cx="35%" cy="52%" r="55%">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
                  <stop offset="40%" stopColor="#FFD000" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#000000" stopOpacity="0" />
                </radialGradient>
              </defs>
              {/* Crisp restored assembly visual */}
              <path
                d="M120 220 C160 140 310 105 560 120 C650 126 700 165 710 225 C610 245 240 248 120 220 Z"
                fill="#181a20"
                stroke="#FFD000"
                strokeWidth="3"
              />
              <ellipse cx="320" cy="182" rx="95" ry="42" fill="url(#cleanBeam)" />
              <path d="M190 198 L440 164 L415 198 Z" fill="#FFFFFF" opacity="0.88" />
              <circle cx="560" cy="182" r="28" fill="#FFD000" opacity="0.22" stroke="#FFD000" strokeWidth="2" />
            </svg>
            <span className="absolute right-4 top-4 rounded-full bg-racing px-3 py-1 text-[11px] font-black uppercase tracking-wider text-black">
              After • {current.afterLabel}
            </span>
          </div>

          {/* BEFORE Layer (Clipped via GPU clip-path) */}
          <div
            className={`absolute inset-0 flex items-center justify-center bg-gradient-to-br ${current.beforeTone}`}
            style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
          >
            <svg viewBox="0 0 800 360" className="h-full w-full opacity-80" aria-hidden="true">
              <path
                d="M120 220 C160 140 310 105 560 120 C650 126 700 165 710 225 C610 245 240 248 120 220 Z"
                fill="#292524"
                stroke="#78716c"
                strokeWidth="2.5"
              />
              {/* Haze / oxidation / swirl overlay */}
              <ellipse cx="320" cy="182" rx="110" ry="48" fill="#a8a29e" opacity="0.35" />
              <path d="M210 165 Q310 145 430 185 M240 205 Q350 180 460 210" stroke="#d6d3d1" strokeOpacity="0.4" strokeWidth="3" fill="none" />
            </svg>
            <span className="absolute left-4 top-4 rounded-full border border-white/20 bg-black/80 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-neutral-300">
              Before • {current.beforeLabel}
            </span>
          </div>

          {/* Draggable Vertical Yellow Divider */}
          <div
            className="pointer-events-none absolute inset-y-0 z-20 w-[3px] bg-racing shadow-[0_0_18px_#FFD000]"
            style={{ left: `${position}%`, transform: 'translateX(-50%)' }}
          >
            <div className="absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-black bg-racing text-black shadow-lg">
              <MoveHorizontal className="h-5 w-5" />
            </div>
          </div>
        </div>

        {/* Accessible Range Control + Caption */}
        <div className="mt-4 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-bold text-white">{current.vehicle}</p>
            <p className="text-xs font-semibold text-racing">{current.turnaround}</p>
          </div>
          <label className="flex items-center gap-3 text-xs text-neutral-400">
            <span>Compare</span>
            <input
              type="range"
              min="6"
              max="94"
              value={position}
              onChange={(e) => setPosition(Number(e.target.value))}
              aria-label="Before and after comparison position"
              className="accent-racing"
            />
          </label>
        </div>
      </div>
    </section>
  );
}
