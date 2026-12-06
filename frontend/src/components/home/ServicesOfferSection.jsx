import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ChevronDown, ChevronUp } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { MOTION_CONFIG } from '../../config/motionConfig';
import { formatCurrency } from '../../utils/formatters';

gsap.registerPlugin(ScrollTrigger);

const CORE_CARDS = [
  {
    key: 'diagnostics',
    codeMatch: 'ALL-DIAG',
    fallbackTitle: 'Diagnostics & Checkup',
    fallbackDesc: 'Full computerized ECU fault-code scanning, battery health & alternator load test.',
    fallbackPrice: 799,
    fallbackMins: 45,
    cardClass: 'service-card-diagnostics',
  },
  {
    key: 'engine',
    codeMatch: 'CAR-GEN-SVC',
    fallbackTitle: 'Engine Repair & Tuning',
    fallbackDesc: 'Complete engine inspection, timing calibration, cooling check, and 40-point tune-up.',
    fallbackPrice: 3499,
    fallbackMins: 180,
    cardClass: 'service-card-engine',
  },
  {
    key: 'oil',
    codeMatch: 'BIKE-GEN-SVC',
    fallbackTitle: 'Oil, Lube & Filters',
    fallbackDesc: 'Synthetic oil replacement, oil/air filter swap, fluid top-up, and chain lubrication.',
    fallbackPrice: 999,
    fallbackMins: 90,
    cardClass: 'service-card-oil',
  },
  {
    key: 'tires',
    codeMatch: 'CAR-ALIGN',
    fallbackTitle: 'Tires & Brake Service',
    fallbackDesc: 'Laser wheel alignment, dynamic balancing, brake pad inspection & rotor overhaul.',
    fallbackPrice: 1299,
    fallbackMins: 60,
    cardClass: 'service-card-tires',
  },
];

function CoreCardVisual({ cardKey }) {
  if (cardKey === 'diagnostics') {
    return (
      <div className="relative flex h-14 w-14 items-center justify-center overflow-hidden rounded-xl border border-racing/30 bg-black/70">
        <svg viewBox="0 0 48 48" className="h-9 w-9 text-racing" fill="none" stroke="currentColor" strokeWidth="2.2">
          <rect x="10" y="6" width="28" height="36" rx="4" />
          <path d="M16 16h16M16 24h10M16 32h14" strokeLinecap="round" />
          <circle cx="33" cy="24" r="2.5" fill="#FFD000" />
        </svg>
        {/* Horizontal neon-yellow laser scan line */}
        <div
          aria-hidden="true"
          className="diag-laser pointer-events-none absolute left-1 right-1 h-[2px] bg-racing shadow-[0_0_10px_#FFD000,0_0_18px_#FFF3B0]"
        />
      </div>
    );
  }

  if (cardKey === 'engine') {
    return (
      <div className="relative flex h-14 w-14 items-center justify-center">
        <div
          aria-hidden="true"
          className="engine-underglow pointer-events-none absolute inset-0 rounded-full bg-amber-500/45 blur-md"
        />
        <div className="engine-icon-wrap relative z-10 flex h-14 w-14 items-center justify-center rounded-xl border border-racing/30 bg-black/70">
          <svg viewBox="0 0 48 48" className="h-9 w-9 text-racing" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path d="M14 14h20v6l4 3v11H10V23l4-3v-6Z" strokeLinejoin="round" />
            <path d="M18 10h12M24 10v4M18 27h12" strokeLinecap="round" />
            <circle cx="24" cy="27" r="4" fill="#FFD000" fillOpacity="0.25" />
          </svg>
        </div>
      </div>
    );
  }

  if (cardKey === 'oil') {
    return (
      <div className="relative z-10 flex h-14 w-14 items-center justify-center rounded-xl border border-racing/30 bg-black/70">
        <svg viewBox="0 0 48 48" className="h-9 w-9 text-racing" fill="none" stroke="currentColor" strokeWidth="2.2">
          <path d="M24 7C24 7 13 20 13 28a11 11 0 0 0 22 0C35 20 24 7 24 7Z" fill="#FFD000" fillOpacity="0.2" />
          <path d="M20 30a4 4 0 0 0 4 4" strokeLinecap="round" />
        </svg>
      </div>
    );
  }

  // Tires & Brake Service
  return (
    <div className="relative flex h-14 w-16 items-center justify-center">
      <div
        aria-hidden="true"
        className="tire-shadow pointer-events-none absolute bottom-0.5 h-2 w-10 rounded-full bg-black/80 opacity-60 blur-[2px]"
      />
      <div className="tire-graphic relative z-10 flex h-12 w-12 items-center justify-center rounded-full border-2 border-racing/50 bg-black/80">
        <svg viewBox="0 0 48 48" className="h-10 w-10 text-racing" fill="none" stroke="currentColor" strokeWidth="2.2">
          <circle cx="24" cy="24" r="17" strokeWidth="4" />
          <circle cx="24" cy="24" r="7" />
          <path d="M24 7v10M24 31v10M7 24h10M31 24h10" strokeLinecap="round" />
        </svg>
      </div>
    </div>
  );
}

export default function ServicesOfferSection({ services, loading }) {
  const sectionRef = useRef(null);
  const cardsGridRef = useRef(null);
  const extraGridRef = useRef(null);
  const [expanded, setExpanded] = useState(false);

  // Hydraulic Lift Entrance for the 4 core service cards
  useEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const cards = cardsGridRef.current?.querySelectorAll('.hydraulic-card');
        if (!cards || cards.length === 0) return;

        gsap.fromTo(
          cards,
          { y: 64, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: MOTION_CONFIG.services.liftDuration,
            stagger: MOTION_CONFIG.services.liftStagger,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: cardsGridRef.current,
              start: 'top 82%',
              once: true,
            },
          }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // Staggered pop-in when "Load All Services" expands
  useEffect(() => {
    if (!expanded || !extraGridRef.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const extras = extraGridRef.current.querySelectorAll('.extra-service-card');
    if (extras.length === 0) return;

    gsap.fromTo(
      extras,
      { scale: 0.9, y: 20, opacity: 0 },
      {
        scale: 1,
        y: 0,
        opacity: 1,
        duration: 0.45,
        stagger: MOTION_CONFIG.services.extraPopStagger,
        ease: 'back.out(1.4)',
      }
    );
  }, [expanded]);

  const resolvedCore = CORE_CARDS.map((cfg) => {
    const match = services.find((s) => s.code === cfg.codeMatch);
    return {
      ...cfg,
      id: match?.id,
      title: match?.name || cfg.fallbackTitle,
      description: match?.description || cfg.fallbackDesc,
      price: match?.basePrice ?? cfg.fallbackPrice,
      duration: match?.estimatedDurationMinutes ?? cfg.fallbackMins,
      vehicleType: match?.vehicleType || 'ALL',
    };
  });

  const coreCodes = new Set(CORE_CARDS.map((c) => c.codeMatch));
  const extraServices = services.filter((s) => !coreCodes.has(s.code));

  return (
    <section
      id="services"
      ref={sectionRef}
      className="border-t border-white/10 bg-charcoal py-20 sm:py-24"
    >
      <div id="pricing" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-racing">
              Precision Workshop Menu
            </span>
            <h2 className="mt-2 font-display text-4xl font-black uppercase italic text-white sm:text-5xl">
              Services We <span className="text-racing">Offer</span>
            </h2>
          </div>
          <Link to="/lookup" className="btn-primary btn-ignition">
            Book Service Now <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* 4 Core Cards with Hydraulic Lift & Unique Hover Interactions */}
        <div ref={cardsGridRef} className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {resolvedCore.map((card) => (
            <div
              key={card.key}
              className={`hydraulic-card card ${card.cardClass} relative flex flex-col justify-between overflow-hidden p-6 transition-colors duration-300`}
              style={{ willChange: 'transform, opacity' }}
            >
              {/* Liquid Yellow Fill Overlay for Oil Card */}
              {card.key === 'oil' && (
                <div
                  aria-hidden="true"
                  className="oil-liquid-fill pointer-events-none absolute inset-0 z-0 bg-racing"
                />
              )}

              <div className="relative z-10">
                <div className="flex items-start justify-between gap-3">
                  <CoreCardVisual cardKey={card.key} />
                  <span className="oil-invert-badge rounded-full bg-racing/15 px-2.5 py-0.5 text-[11px] font-bold text-racing transition-colors">
                    {card.vehicleType}
                  </span>
                </div>

                <h3 className="oil-invert-text mt-5 text-lg font-bold text-white transition-colors">
                  {card.title}
                </h3>
                <p className="oil-invert-sub mt-2 text-xs leading-relaxed text-neutral-400 transition-colors">
                  {card.description}
                </p>
              </div>

              <div className="relative z-10 mt-6 border-t border-white/10 pt-4">
                <div className="flex items-center justify-between">
                  <span className="oil-invert-sub text-xs text-neutral-400 transition-colors">
                    ~{card.duration} mins
                  </span>
                  <span className="oil-invert-text font-display text-2xl font-black italic text-racing transition-colors">
                    {formatCurrency(card.price)}
                  </span>
                </div>
                <Link
                  to="/lookup"
                  className="btn-ignition mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg bg-white/10 py-2 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-racing hover:text-black"
                >
                  Select Service <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* Expandable Additional Live Catalog Services */}
        {expanded && !loading && extraServices.length > 0 && (
          <div ref={extraGridRef} className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {extraServices.map((svc) => (
              <div
                key={svc.id}
                className="extra-service-card card flex flex-col justify-between p-5 transition hover:border-racing/60"
                style={{ willChange: 'transform, opacity' }}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded bg-black/60 px-2 py-0.5 font-mono text-[11px] font-semibold text-neutral-400">
                      {svc.code}
                    </span>
                    <span className="rounded-full bg-racing/15 px-2.5 py-0.5 text-[11px] font-bold text-racing">
                      {svc.vehicleType}
                    </span>
                  </div>
                  <h3 className="mt-3 text-base font-bold text-white">{svc.name}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-neutral-400">{svc.description}</p>
                </div>
                <div className="mt-5 border-t border-white/10 pt-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-neutral-400">~{svc.estimatedDurationMinutes} mins</span>
                    <span className="font-display text-2xl font-black italic text-racing">
                      {formatCurrency(svc.basePrice)}
                    </span>
                  </div>
                  <Link
                    to="/lookup"
                    className="btn-ignition mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg bg-white/5 py-2 text-xs font-semibold text-white transition hover:bg-racing hover:text-black"
                  >
                    Book Service <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}

        {extraServices.length > 0 && (
          <div className="mt-8 text-center">
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              className="btn-secondary btn-ignition px-6 py-3 text-xs uppercase tracking-wider"
            >
              {expanded ? (
                <>
                  Show Core Services Only <ChevronUp className="h-4 w-4" />
                </>
              ) : (
                <>
                  Load All Services ({extraServices.length} More) <ChevronDown className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
