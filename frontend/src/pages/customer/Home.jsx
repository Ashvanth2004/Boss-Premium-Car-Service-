import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Car, CheckCircle2, ExternalLink, Search, Star } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { publicApi } from '../../api/publicApi';
import BossPreloader from '../../components/BossPreloader';
import CarLineupSvg from '../../components/CarLineupSvg';
import BeforeAfterSliderSection from '../../components/home/BeforeAfterSliderSection';
import BrandMarquee from '../../components/home/BrandMarquee';
import ContactMapSection from '../../components/home/ContactMapSection';
import CostEstimatorSection from '../../components/home/CostEstimatorSection';
import DiagnosticHotspotSection from '../../components/home/DiagnosticHotspotSection';
import GuaranteeBar from '../../components/home/GuaranteeBar';
import PricingPackagesSection from '../../components/home/PricingPackagesSection';
import ScheduleAppointmentSection from '../../components/home/ScheduleAppointmentSection';
import ServicesOfferSection from '../../components/home/ServicesOfferSection';
import WelcomeAboutSection from '../../components/home/WelcomeAboutSection';

gsap.registerPlugin(ScrollTrigger);

// Resets on every browser page refresh/reload so Garage Shutter intro plays every reload
let playedThisPageLoad = false;

export default function Home() {
  const [plate, setPlate] = useState('');
  const [refCode, setRefCode] = useState('');
  const [services, setServices] = useState([]);
  const [centers, setCenters] = useState([]);
  const [servicesLoading, setServicesLoading] = useState(true);
  const [bookingPrefill, setBookingPrefill] = useState(null);
  const navigate = useNavigate();

  const heroSectionRef = useRef(null);
  const parallaxBgRef = useRef(null);

  const [showPreloader, setShowPreloader] = useState(() => !playedThisPageLoad);
  const [heroAnimate, setHeroAnimate] = useState(() => playedThisPageLoad);
  const [homeResetKey, setHomeResetKey] = useState(0);

  useEffect(() => {
    if (!playedThisPageLoad) {
      if (window.location.hash) {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    }
  }, []);

  // Reset Home to its exact original state whenever user clicks top-left Boss logo or Home button
  useEffect(() => {
    const handleResetHome = () => {
      setPlate('');
      setRefCode('');
      setBookingPrefill(null);
      setHomeResetKey((k) => k + 1);
      setHeroAnimate(false);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => setHeroAnimate(true));
      });
    };
    window.addEventListener('boss:reset-home', handleResetHome);
    return () => window.removeEventListener('boss:reset-home', handleResetHome);
  }, []);

  useEffect(() => {
    Promise.all([publicApi.listServices(), publicApi.listServiceCenters()])
      .then(([svcList, centerList]) => {
        setServices(svcList);
        setCenters(centerList);
      })
      .catch(() => {})
      .finally(() => setServicesLoading(false));
  }, []);

  // Global Scroll-Linked Parallax on Hero Background Silhouettes
  useEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        if (!parallaxBgRef.current || !heroSectionRef.current) return;
        gsap.to(parallaxBgRef.current, {
          yPercent: 18,
          ease: 'none',
          scrollTrigger: {
            trigger: heroSectionRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      });
    }, heroSectionRef);

    return () => ctx.revert();
  }, []);

  const handleHeroReveal = useCallback(() => {
    setHeroAnimate(true);
    playedThisPageLoad = true;
  }, []);

  const handlePreloaderComplete = useCallback(() => {
    setShowPreloader(false);
  }, []);

  const handoffToSchedule = (payload) => {
    setBookingPrefill({ ...payload, ts: Date.now() });
    document.getElementById('schedule')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handlePlateSearch = (e) => {
    e.preventDefault();
    if (!plate.trim()) {
      navigate('/lookup');
      return;
    }
    navigate(`/lookup?v=${encodeURIComponent(plate.trim().toUpperCase())}`);
  };

  const handleRefSearch = (e) => {
    e.preventDefault();
    if (!refCode.trim()) {
      navigate('/status');
      return;
    }
    navigate(`/status?ref=${encodeURIComponent(refCode.trim().toUpperCase())}`);
  };

  return (
    <div className="relative bg-charcoal text-white">
      {showPreloader && (
        <BossPreloader
          onHeroReveal={handleHeroReveal}
          onComplete={handlePreloaderComplete}
        />
      )}

      {/* SECTION 1: HERO OPENING */}
      <section
        id="hero-root"
        ref={heroSectionRef}
        className={`relative flex min-h-[calc(100vh-5rem)] w-full flex-col justify-between overflow-hidden bg-charcoal ${
          heroAnimate ? 'hero-animate' : ''
        }`}
      >
        <div
          ref={parallaxBgRef}
          className="hero-bg-layer hero-backdrop pointer-events-none absolute inset-0 z-0"
          style={{ willChange: 'transform, opacity' }}
        >
          <svg className="h-full w-full opacity-30" preserveAspectRatio="none" viewBox="0 0 1440 900" aria-hidden="true">
            <defs>
              <linearGradient id="horizonGlow" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FFD000" stopOpacity="0" />
                <stop offset="52%" stopColor="#FFD000" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#0d0d0d" stopOpacity="0.92" />
              </linearGradient>
            </defs>
            <path d="M0 440 Q220 350 480 410 T960 390 T1440 430 L1440 900 L0 900 Z" fill="#121316" />
            <path
              d="M110 535 C120 505 155 488 210 485 L270 460 C310 448 395 450 430 468 L470 492 C495 500 508 518 505 535 Z"
              fill="#0a0a0c"
              opacity="0.7"
            />
            <path
              d="M950 530 C960 500 995 482 1050 480 L1110 456 C1150 445 1235 446 1270 465 L1310 488 C1335 496 1348 514 1345 530 Z"
              fill="#0a0a0c"
              opacity="0.7"
            />
            <rect y="430" width="1440" height="470" fill="url(#horizonGlow)" />
            <polygon points="0,560 1440,560 1440,900 0,900" fill="#101012" opacity="0.85" />
          </svg>
        </div>

        <div className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center overflow-hidden">
          <div className="diagonal-band-wrap h-44 w-[150vw] translate-y-24 bg-racing shadow-[0_0_80px_rgba(255,208,0,0.28)] sm:h-56 sm:translate-y-28 md:h-64">
            <div
              className="h-full w-full opacity-10"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(90deg, #000 0px, #000 2px, transparent 2px, transparent 10px)',
              }}
            />
          </div>
        </div>

        <div className="relative z-20 mx-auto flex w-full max-w-7xl flex-1 flex-col items-center justify-center px-4 pb-8 pt-8 text-center sm:px-6 sm:pt-10">
          <div className="relative z-20 mx-auto max-w-4xl">
            <h1 className="select-none font-display font-black uppercase italic leading-[0.86] tracking-tight">
              <span className="reveal-mask block">
                <span className="reveal-text reveal-text-1 text-[clamp(4.2rem,12vw,8rem)] text-racing drop-shadow-[0_10px_28px_rgba(0,0,0,0.75)]">
                  Repair
                </span>
              </span>
              <span className="reveal-mask -mt-2 block sm:-mt-4">
                <span className="reveal-text reveal-text-2 text-[clamp(2.2rem,6.5vw,4.4rem)]">
                  <span className="text-white drop-shadow-[0_6px_18px_rgba(0,0,0,0.85)]">your</span>
                  <span className="ml-2 text-racing drop-shadow-[0_6px_18px_rgba(0,0,0,0.85)]">car.</span>
                </span>
              </span>
            </h1>

            <p className="hero-sub-item hero-sub-1 mx-auto mt-4 inline-block max-w-2xl rounded-xl border border-white/10 bg-black/75 px-4 py-2.5 text-xs leading-relaxed text-neutral-200 backdrop-blur-sm sm:text-sm md:text-base">
              <strong className="font-semibold text-racing">Boss Car Services</strong> — Specialists in maintenance,
              diagnostics &amp; performance repairs for cars and bikes.{' '}
              <span className="text-neutral-300">No account registration required.</span>
            </p>

            <div className="hero-sub-item hero-sub-2 mx-auto mt-6 grid w-full max-w-3xl gap-3 rounded-2xl border border-white/15 bg-black/80 p-3.5 shadow-2xl backdrop-blur-md sm:grid-cols-2">
              <form onSubmit={handlePlateSearch} className="flex gap-2">
                <div className="dash-input-wrap relative flex-1">
                  <Car className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-racing" />
                  <input
                    type="text"
                    value={plate}
                    onChange={(e) => setPlate(e.target.value.toUpperCase())}
                    placeholder="Vehicle No. (e.g., MH12AB1234)"
                    className="w-full rounded-lg border border-white/15 bg-charcoalLight py-2.5 pl-9 pr-3 text-xs font-semibold uppercase tracking-wider text-white placeholder:font-normal placeholder:normal-case placeholder:text-neutral-500 focus:outline-none sm:text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="btn-ignition inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-racing px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-black"
                >
                  Book Now <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </form>

              <form onSubmit={handleRefSearch} className="flex gap-2">
                <div className="dash-input-wrap relative flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                  <input
                    type="text"
                    value={refCode}
                    onChange={(e) => setRefCode(e.target.value.toUpperCase())}
                    placeholder="Booking Ref (AC-...)"
                    className="w-full rounded-lg border border-white/15 bg-charcoalLight py-2.5 pl-9 pr-3 font-mono text-xs uppercase text-white placeholder:font-sans placeholder:normal-case placeholder:text-neutral-500 focus:outline-none sm:text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="btn-ignition inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-white/20 bg-white/5 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:border-racing hover:text-racing"
                >
                  Track
                </button>
              </form>
            </div>
          </div>

          <CarLineupSvg />
        </div>
      </section>

      {/* SECTION 3: WELCOME / ABOUT */}
      <WelcomeAboutSection />

      {/* WORKSHOP AUTHORITY & WARRANTY GUARANTEES BAR */}
      <GuaranteeBar />

      {/* OEM & MULTI-BRAND COMPATIBILITY MARQUEE */}
      <BrandMarquee />

      {/* INSTANT SERVICE COST & TURNAROUND ESTIMATOR */}
      <CostEstimatorSection key={`est-${homeResetKey}`} services={services} onLockEstimate={handoffToSchedule} />

      {/* INTERACTIVE VEHICLE DIAGNOSTIC HOTSPOT MAP */}
      <DiagnosticHotspotSection key={`hot-${homeResetKey}`} services={services} onSelectDiagnostic={handoffToSchedule} />

      {/* BEFORE & AFTER RESTORATION COMPARISON SLIDER */}
      <BeforeAfterSliderSection key={`ba-${homeResetKey}`} />

      {/* SECTION 4: SERVICES WE OFFER (4 Animated Cards + Expandable Catalog) */}
      <ServicesOfferSection key={`svc-${homeResetKey}`} services={services} loading={servicesLoading} />

      {/* 3-TIER TRANSPARENT MAINTENANCE PACKAGES (Petrol / Diesel / EV) */}
      <PricingPackagesSection key={`pkg-${homeResetKey}`} services={services} onSelectPackage={handoffToSchedule} />

      {/* SECTION 5: SMART MULTI-FIELD APPOINTMENT CONSOLE */}
      <ScheduleAppointmentSection key={`sched-${homeResetKey}`} services={services} prefill={bookingPrefill} />

      {/* SECTION 6: CONTACT & DARK-THEME GEOLOCATION MAP */}
      <ContactMapSection center={centers[0]} />

      {/* VERIFIED CUSTOMER REVIEWS & VEHICLE TAGS */}
      <section id="testimonials" className="border-t border-white/10 bg-charcoalLight py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-4 text-center md:flex-row md:text-left">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-racing">
                Verified Workshop Ratings
              </span>
              <h2 className="mt-2 font-display text-4xl font-black uppercase italic text-white">
                4.9 / 5.0 <span className="text-racing">Across 350+ Serviced Vehicles</span>
              </h2>
            </div>
            <a
              href="https://www.google.com/maps"
              target="_blank"
              rel="noreferrer"
              className="btn-secondary text-xs uppercase tracking-wider"
            >
              Read Google Reviews <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              {
                name: 'Arjun S.',
                vehicleTag: 'Hyundai Creta – Full Clutch & Suspension Rebuild',
                quote:
                  'Booked in 60 seconds with just my plate number. Real-time 5-stage tracker and exact pickup time made it effortless.',
              },
              {
                name: 'Meera K.',
                vehicleTag: 'Honda City – Brake Rotor & OBD-II Diagnostics',
                quote:
                  'Transparent estimate upfront and itemized PDF invoice with genuine OEM parts breakdown after completion.',
              },
              {
                name: 'Rohan V.',
                vehicleTag: 'BMW 320d – 9H Ceramic & Periodic Overhaul',
                quote:
                  'Love that all previous service visits stay logged under my vehicle number without needing another password.',
              },
            ].map((t) => (
              <div key={t.name} className="card flex flex-col justify-between p-6">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex gap-1 text-racing">
                      {[...Array(5)].map((_, idx) => (
                        <Star key={idx} className="h-4 w-4 fill-racing" />
                      ))}
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                      <CheckCircle2 className="h-3 w-3" /> Verified Service
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-neutral-300">&ldquo;{t.quote}&rdquo;</p>
                </div>

                <div className="mt-5 border-t border-white/10 pt-3">
                  <p className="text-xs font-bold text-white">{t.name}</p>
                  <p className="mt-0.5 text-[11px] font-semibold text-racing">{t.vehicleTag}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
