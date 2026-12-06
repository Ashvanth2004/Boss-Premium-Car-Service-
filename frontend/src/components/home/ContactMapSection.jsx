import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Clock, ExternalLink, Mail, MapPin, Phone } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { MOTION_CONFIG } from '../../config/motionConfig';

gsap.registerPlugin(ScrollTrigger);

function computeOperatingStatus(openingStr = '08:00', closingStr = '20:00') {
  const now = new Date();
  const [openH, openM] = openingStr.split(':').map(Number);
  const [closeH, closeM] = closingStr.split(':').map(Number);
  const currentMins = now.getHours() * 60 + now.getMinutes();
  const openMins = openH * 60 + (openM || 0);
  const closeMins = closeH * 60 + (closeM || 0);
  const isOpen = currentMins >= openMins && currentMins < closeMins;

  const format12h = (h, m) => {
    const suffix = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 || 12;
    return `${h12}:${String(m || 0).padStart(2, '0')} ${suffix}`;
  };

  return {
    isOpen,
    label: isOpen
      ? `Open Now – Closes at ${format12h(closeH, closeM)}`
      : `Closed – Opens Tomorrow at ${format12h(openH, openM)}`,
  };
}

export default function ContactMapSection({ center }) {
  const sectionRef = useRef(null);
  const checklistRef = useRef(null);

  const openTime = center?.openingTime || '08:00';
  const closeTime = center?.closingTime || '20:00';
  const status = computeOperatingStatus(openTime, closeTime);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const items = checklistRef.current?.querySelectorAll('.checklist-item');
        const icons = checklistRef.current?.querySelectorAll('.checklist-icon');
        if (!items || items.length === 0) return;

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: checklistRef.current,
            start: 'top 80%',
            once: true,
          },
        });

        tl.fromTo(
          items,
          { x: 48, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: MOTION_CONFIG.contact.checklistDuration,
            stagger: MOTION_CONFIG.contact.checklistStagger,
            ease: 'power3.out',
          },
          0
        ).fromTo(
          icons,
          { scale: 0.4, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            duration: 0.4,
            stagger: MOTION_CONFIG.contact.checklistStagger,
            ease: 'back.out(2)',
          },
          0.1
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const addressText = center
    ? `${center.address}, ${center.city}`
    : '142 Motorway Avenue, Industrial Estate, Bengaluru';

  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${center?.name || 'Boss Car Services'} ${addressText}`
  )}`;

  const contactItems = [
    {
      icon: Mail,
      label: 'Workshop Email',
      value: center?.email || 'central@autocare.local',
    },
    {
      icon: Phone,
      label: 'Direct Bay Desk',
      value: center?.phone || '+91-80-4000-1100',
    },
    {
      icon: MapPin,
      label: 'Hub Address',
      value: addressText,
    },
    {
      icon: Clock,
      label: 'Operating Hours',
      value: `Mon–Sun: ${openTime} – ${closeTime}`,
      liveStatus: status,
    },
  ];

  return (
    <section id="contact" ref={sectionRef} className="border-t border-white/10 bg-charcoal py-20 sm:py-24">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
        {/* Left: Custom #111111 Dark Geolocation Map + GPS Radar Ping */}
        <div className="relative flex h-96 flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-[#111111] p-5 shadow-2xl">
          <svg
            viewBox="0 0 600 400"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            <g stroke="#262933" strokeWidth="1.5" fill="none">
              <path d="M0 70 H600 M0 150 H600 M0 230 H600 M0 310 H600" />
              <path d="M90 0 V400 M190 0 V400 M300 0 V400 M410 0 V400 M510 0 V400" />
              <path d="M0 350 L600 55" stroke="#FFD000" strokeOpacity="0.26" strokeWidth="3.5" />
              <path d="M120 0 L430 400" stroke="#323644" strokeWidth="3" />
            </g>
          </svg>

          {/* Top Coordinates Pill */}
          <div className="relative z-10 flex items-center justify-between">
            <span className="rounded-lg border border-white/15 bg-black/85 px-3 py-1 font-mono text-[11px] text-neutral-300 backdrop-blur">
              12.9716° N, 77.5946° E
            </span>
            <a
              href={mapsUrl}
              target="_blank"
              rel="noreferrer"
              className="btn-ignition inline-flex items-center gap-1.5 rounded-lg bg-racing px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-black"
            >
              Open in Google Maps <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          {/* Center Pin + Concentric GPS Radar Ping */}
          <div className="relative z-10 my-auto flex flex-col items-center">
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <span className="radar-ring absolute h-20 w-20 rounded-full border-2 border-racing/70" />
              <span className="radar-ring radar-ring-2 absolute h-20 w-20 rounded-full border-2 border-racing/60" />
              <span className="radar-ring radar-ring-3 absolute h-20 w-20 rounded-full border-2 border-racing/50" />
            </div>
            <div className="relative flex h-12 w-12 items-center justify-center rounded-full border-2 border-black bg-racing text-black shadow-[0_0_25px_rgba(255,208,0,0.85)]">
              <MapPin className="h-6 w-6 stroke-[2.5]" />
            </div>
            <span className="mt-2 rounded-lg border border-racing/40 bg-black/90 px-3 py-1 font-display text-sm font-bold uppercase italic tracking-wider text-racing">
              {center?.name || 'Boss Car Services Hub'}
            </span>
          </div>

          {/* Bottom Address Overlay */}
          <div className="relative z-10 rounded-xl border border-white/10 bg-black/85 px-4 py-3 backdrop-blur">
            <p className="text-xs font-bold text-white">{center?.name || 'Boss Car Services Hub'}</p>
            <p className="text-[11px] text-neutral-400">{addressText}</p>
          </div>
        </div>

        {/* Right: Inspection Checklist Stagger + Live Operating Status Pill */}
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-racing">
            Locate The Garage
          </span>
          <h2 className="mt-2 font-display text-4xl font-black uppercase italic text-white sm:text-5xl">
            Contact &amp; <span className="text-racing">Inspection Desk</span>
          </h2>
          <p className="mt-3 text-sm text-neutral-400">
            Drop by our service hub or verify live workshop hours before driving in.
          </p>

          <div ref={checklistRef} className="mt-8 space-y-4">
            {contactItems.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="checklist-item flex items-center gap-4 rounded-xl border border-white/10 bg-charcoalLight p-4"
                  style={{ willChange: 'transform, opacity' }}
                >
                  <div
                    className="checklist-icon flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-racing text-black"
                    style={{ willChange: 'transform, opacity' }}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="flex-1">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                      {item.label}
                    </p>
                    <p className="text-sm font-semibold text-white">{item.value}</p>
                    {item.liveStatus && (
                      <div className="mt-1.5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/60 px-3 py-1 text-[11px] font-bold">
                        <span
                          className={`h-2 w-2 rounded-full ${
                            item.liveStatus.isOpen
                              ? 'animate-pulse bg-emerald-400 shadow-[0_0_8px_#34d399]'
                              : 'bg-amber-400'
                          }`}
                        />
                        <span className={item.liveStatus.isOpen ? 'text-emerald-300' : 'text-amber-300'}>
                          {item.liveStatus.label}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
