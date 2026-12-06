import { useEffect, useRef } from 'react';

/**
 * 3px top viewport RPM Scroll Progress Bar.
 * Uses GPU-only transform (scaleX + translateX) synced via requestAnimationFrame.
 */
export default function RpmScrollBar() {
  const fillRef = useRef(null);
  const tipRef = useRef(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;

    const updateBar = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;

      if (fillRef.current) {
        fillRef.current.style.transform = `scaleX(${progress})`;
      }
      if (tipRef.current) {
        const vw = window.innerWidth;
        const x = Math.max(0, progress * vw - 18);
        tipRef.current.style.transform = `translateX(${x}px)`;
        tipRef.current.style.opacity = progress > 0.01 ? String(0.55 + progress * 0.45) : '0';
      }
      rafId = 0;
    };

    const onScroll = () => {
      if (prefersReduced) {
        updateBar();
        return;
      }
      if (!rafId) {
        rafId = requestAnimationFrame(updateBar);
      }
    };

    updateBar();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', updateBar, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', updateBar);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 right-0 top-0 z-[90] h-[3px] bg-white/5"
    >
      <div
        ref={fillRef}
        className="h-full w-full origin-left bg-gradient-to-r from-racingDark via-racing to-[#FFF3B0]"
        style={{ transform: 'scaleX(0)', willChange: 'transform' }}
      />
      <div
        ref={tipRef}
        className="absolute left-0 top-0 h-[3px] w-5 rounded-full bg-white shadow-[0_0_12px_#FFD000,0_0_24px_#FFD000]"
        style={{ opacity: 0, transform: 'translateX(0px)', willChange: 'transform, opacity' }}
      />
    </div>
  );
}
