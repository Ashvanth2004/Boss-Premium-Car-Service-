import { useEffect, useState } from 'react';
import { BossEmblemSvg } from './BossLogo';

const ARC_LENGTH = 490;
const LOADER_DURATION = 1800;

export default function BossPreloader({ onHeroReveal, onComplete }) {
  const [percent, setPercent] = useState(0);
  const [exiting, setExiting] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    setPercent(0);
    setExiting(false);
    setHidden(false);

    let rafId;
    let t1;
    let t2;
    let t3;
    const startTime = performance.now();

    const step = (now) => {
      const elapsed = now - startTime;
      const raw = Math.min(elapsed / LOADER_DURATION, 1);
      const eased = 1 - Math.pow(1 - raw, 2.5);
      setPercent(Math.round(eased * 100));

      if (raw < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        t1 = setTimeout(() => {
          setExiting(true);
          t2 = setTimeout(() => {
            onHeroReveal?.();
          }, 120);
          t3 = setTimeout(() => {
            setHidden(true);
            onComplete?.();
          }, 820);
        }, 120);
      }
    };

    rafId = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [onHeroReveal, onComplete]);

  const statusText =
    percent >= 85 ? 'Ignition Ready' : percent > 35 ? 'Revving Systems' : 'Starting Engine';
  const dashOffset = ARC_LENGTH - (ARC_LENGTH * percent) / 100;

  return (
    <div
      id="preloader"
      role="status"
      aria-live="polite"
      aria-label="Loading Boss Car Services"
      className={`transition-shutter ${exiting ? 'exiting' : ''} ${hidden ? 'is-hidden' : ''}`}
    >
      {/* Garage Shutter Slats */}
      <div className="shutter-container">
        <div className="shutter-slat carbon-bg" />
        <div className="shutter-slat carbon-bg" />
        <div className="shutter-slat carbon-bg" />
        <div className="shutter-slat carbon-bg" />
        <div className="shutter-slat carbon-bg" />
      </div>

      {/* Center RPM Tachometer */}
      <div className="loader-core flex flex-col items-center justify-center px-6">
        <div className="relative flex h-64 w-64 items-center justify-center sm:h-72 sm:w-72">
          <svg viewBox="0 0 260 260" className="h-full w-full overflow-visible">
            <defs>
              <linearGradient id="rpmGrad" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#FFD000" />
                <stop offset="70%" stopColor="#FFE65C" />
                <stop offset="100%" stopColor="#FF4D00" />
              </linearGradient>
              <filter id="neonGlow" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            <circle cx="130" cy="130" r="118" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="1.5" />
            <circle cx="130" cy="130" r="96" fill="rgba(10,10,10,0.85)" stroke="rgba(255,208,0,0.14)" strokeWidth="1" />

            <circle
              cx="130"
              cy="130"
              r="108"
              fill="none"
              stroke="rgba(255,255,255,0.1)"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray="490 680"
              transform="rotate(140 130 130)"
            />

            <circle
              cx="130"
              cy="130"
              r="108"
              fill="none"
              stroke="url(#rpmGrad)"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray="490 680"
              strokeDashoffset={dashOffset}
              transform="rotate(140 130 130)"
              filter="url(#neonGlow)"
            />

            <g stroke="rgba(255,255,255,0.35)" strokeWidth="2">
              <line x1="130" y1="30" x2="130" y2="40" transform="rotate(-130 130 130)" />
              <line x1="130" y1="30" x2="130" y2="38" transform="rotate(-97.5 130 130)" />
              <line x1="130" y1="30" x2="130" y2="40" transform="rotate(-65 130 130)" />
              <line x1="130" y1="30" x2="130" y2="38" transform="rotate(-32.5 130 130)" />
              <line x1="130" y1="30" x2="130" y2="40" transform="rotate(0 130 130)" />
              <line x1="130" y1="30" x2="130" y2="38" transform="rotate(32.5 130 130)" />
              <line x1="130" y1="30" x2="130" y2="40" transform="rotate(65 130 130)" />
              <line x1="130" y1="30" x2="130" y2="38" transform="rotate(97.5 130 130)" stroke="#FFD000" />
              <line x1="130" y1="30" x2="130" y2="40" transform="rotate(130 130 130)" stroke="#FF4D00" />
            </g>
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <div className="emblem-pulse mb-1.5">
              <BossEmblemSvg className="h-16 w-16" />
            </div>

            <div className="flex items-baseline gap-0.5 font-display font-black italic tracking-tight">
              <span className="text-4xl leading-none text-white">{percent}</span>
              <span className="text-lg text-racing">%</span>
            </div>
            <span className="mt-1 text-[10px] font-semibold uppercase tracking-[0.25em] text-neutral-400">
              {statusText}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
