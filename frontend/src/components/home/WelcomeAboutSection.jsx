import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CheckCircle2 } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { MOTION_CONFIG } from '../../config/motionConfig';

gsap.registerPlugin(ScrollTrigger);

export default function WelcomeAboutSection() {
  const sectionRef = useRef(null);
  const wrenchRef = useRef(null);
  const wipeContentRef = useRef(null);
  const scannerBarRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // 1. Wrench Torque Scroll-Scrub: rotates clockwise & scales cleanly on scroll
        gsap.fromTo(
          wrenchRef.current,
          {
            rotate: -4,
            scale: MOTION_CONFIG.about.wrenchStartScale,
          },
          {
            rotate: MOTION_CONFIG.about.wrenchRotationDeg,
            scale: MOTION_CONFIG.about.wrenchEndScale,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 80%',
              end: 'bottom 25%',
              scrub: 0.65,
            },
          }
        );

        // 2. Diagnostic Line Wipe: vertical yellow scanner bar sweeps left-to-right revealing text
        const wipeTl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 72%',
            once: true,
          },
        });

        wipeTl
          .fromTo(
            scannerBarRef.current,
            { xPercent: 0, opacity: 1 },
            {
              xPercent: 100,
              opacity: 0,
              duration: MOTION_CONFIG.about.scannerDuration,
              ease: 'power3.inOut',
            },
            0
          )
          .fromTo(
            wipeContentRef.current,
            { clipPath: 'inset(0 100% 0 0)', opacity: 0.2 },
            {
              clipPath: 'inset(0 0% 0 0)',
              opacity: 1,
              duration: MOTION_CONFIG.about.scannerDuration,
              ease: 'power3.inOut',
            },
            0
          );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative overflow-hidden border-t border-white/10 bg-charcoalLight py-20 sm:py-24"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
        {/* Left: Mechanic's Hand & Torque Wrench Scroll-Scrub Artwork */}
        <div className="relative flex items-center justify-center">
          <div className="carbon-bg relative flex h-80 w-full max-w-md items-center justify-center overflow-hidden rounded-2xl border border-white/10 shadow-2xl sm:h-96">
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-racing/10 via-transparent to-black/60" />

            {/* Hex Bolt Anchor */}
            <svg viewBox="0 0 360 320" className="h-full w-full p-6" aria-label="Mechanic wrench tightening bolt">
              <defs>
                <linearGradient id="chromeSteel" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#F3F4F6" />
                  <stop offset="45%" stopColor="#9CA3AF" />
                  <stop offset="100%" stopColor="#374151" />
                </linearGradient>
                <linearGradient id="gloveDark" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#262626" />
                  <stop offset="100%" stopColor="#0D0D0D" />
                </linearGradient>
              </defs>

              {/* Engine plate mount + stationary hex bolt */}
              <circle cx="130" cy="150" r="56" fill="#111113" stroke="rgba(255,208,0,0.25)" strokeWidth="2" />
              <circle cx="130" cy="150" r="40" fill="none" stroke="rgba(255,255,255,0.08)" strokeDasharray="6 6" strokeWidth="2" />
              <polygon
                points="130,126 151,138 151,162 130,174 109,162 109,138"
                fill="#FFD000"
                stroke="#111"
                strokeWidth="3"
              />
              <circle cx="130" cy="150" r="10" fill="#161616" />

              {/* Scrubbed Rotating Wrench + Mechanic Hand Group */}
              <g ref={wrenchRef} style={{ transformOrigin: '130px 150px', willChange: 'transform' }}>
                {/* Wrench Jaw & Chrome Shaft */}
                <path
                  d="M112 128 C122 114 146 116 154 134 L292 200 C306 207 302 228 286 226 L144 166 C126 178 104 168 104 146 L122 152 L134 142 L116 134 Z"
                  fill="url(#chromeSteel)"
                  stroke="#111"
                  strokeWidth="2"
                />
                {/* Yellow Torque Ring Accent */}
                <rect x="208" y="168" width="14" height="24" rx="4" transform="rotate(26 215 180)" fill="#FFD000" />
                {/* Mechanic Gloved Hand */}
                <path
                  d="M224 156 C244 144 274 154 294 176 L326 204 L298 242 L252 222 C230 212 216 184 224 156 Z"
                  fill="url(#gloveDark)"
                  stroke="#FFD000"
                  strokeOpacity="0.45"
                  strokeWidth="2"
                />
                {/* Knuckle Guard Stripe */}
                <path d="M242 168 L280 188" stroke="#FFD000" strokeWidth="4" strokeLinecap="round" />
              </g>
            </svg>

            <div className="absolute bottom-4 left-4 rounded-lg border border-racing/30 bg-black/80 px-3 py-1.5 backdrop-blur">
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-racing">
                Torque Spec • Precision Calibrated
              </span>
            </div>
          </div>
        </div>

        {/* Right: Diagnostic Line Wipe Content */}
        <div className="relative overflow-hidden">
          {/* Glowing Vertical Yellow Scanner Bar */}
          <div
            ref={scannerBarRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20"
            style={{ willChange: 'transform, opacity' }}
          >
            <div className="h-full w-1 bg-racing shadow-[0_0_24px_#FFD000,0_0_48px_#FFD000]" />
          </div>

          <div ref={wipeContentRef} style={{ willChange: 'clip-path, opacity' }}>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-racing">
              Welcome to Boss Car Services
            </span>
            <h2 className="mt-2 font-display text-4xl font-black uppercase italic leading-none text-white sm:text-5xl">
              Engineered Care For Every <span className="text-racing">Mile</span>
            </h2>
            <p className="mt-5 text-sm leading-relaxed text-neutral-300 sm:text-base">
              We combine factory-grade OBD diagnostics, certified master technicians, and transparent slot scheduling.
              Enter your vehicle registration number, choose your services, and track every bay milestone in real time—with
              zero customer accounts required.
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {[
                'Zero customer registration needed',
                'Separate planned vs. actual bay times',
                'Pessimistic slot capacity protection',
                'Immutable service & invoice history',
              ].map((item) => (
                <div key={item} className="flex items-center gap-2.5 rounded-lg border border-white/10 bg-black/40 px-3.5 py-2.5 text-xs font-medium text-neutral-200">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-racing" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
