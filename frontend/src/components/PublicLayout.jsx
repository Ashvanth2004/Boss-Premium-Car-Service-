import { CalendarCheck, Menu, MessageCircle, Phone, Search, ShieldCheck, Siren, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import BossLogo, { BossEmblemSvg } from './BossLogo';
import RpmScrollBar from './RpmScrollBar';
import TrackVehicleModal from './TrackVehicleModal';

export default function PublicLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [navMounted, setNavMounted] = useState(false);
  const [footerLit, setFooterLit] = useState(false);
  const [trackModalOpen, setTrackModalOpen] = useState(false);
  const [fabOpen, setFabOpen] = useState(false);

  const footerRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const t = setTimeout(() => setNavMounted(true), 80);
    const onScroll = () => setScrolled(window.scrollY > 72);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      clearTimeout(t);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  useEffect(() => {
    const el = footerRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setFooterLit(true);
      return;
    }
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setFooterLit(true);
          obs.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  /**
   * Clicking the top-left Boss Car Services logo or Home button always returns
   * the user to the original Hero state at the top of the landing page.
   */
  const handleGoOriginalHome = (e) => {
    e.preventDefault();
    setMobileOpen(false);
    setTrackModalOpen(false);
    setFabOpen(false);

    if (window.location.hash) {
      window.history.replaceState(null, '', '/');
    }
    if (location.pathname !== '/') {
      navigate('/');
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
    window.dispatchEvent(new CustomEvent('boss:reset-home'));
  };

  const scrollToSchedule = () => {
    setMobileOpen(false);
    if (location.pathname === '/') {
      document.getElementById('schedule')?.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate('/lookup');
    }
  };

  const navLinkClass = ({ isActive }) =>
    `nav-link-racing text-xs uppercase tracking-[0.14em] font-semibold transition-colors ${
      isActive ? 'is-active text-racing' : 'text-neutral-300 hover:text-racing'
    }`;

  return (
    <div className="flex min-h-screen flex-col bg-charcoal pb-16 text-white md:pb-0">
      <RpmScrollBar />

      {/* Section 2: Sticky Glass Shift Navbar (Top-Left Boss Logo + Nav Links) */}
      <header
        className={`sticky top-0 z-40 transition-all duration-300 ease-out ${
          navMounted ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0'
        } ${
          scrolled
            ? 'border-b border-racing/45 bg-black/85 shadow-[0_8px_32px_rgba(0,0,0,0.65)] backdrop-blur-xl'
            : 'border-b border-white/10 bg-black/55 backdrop-blur-md'
        }`}
      >
        <div
          className={`mx-auto flex max-w-7xl items-center justify-between px-4 transition-all duration-300 sm:px-6 lg:px-8 ${
            scrolled ? 'h-16' : 'h-20'
          }`}
        >
          {/* Top-Left Corner Boss Car Services Logo (Resets to Original State) */}
          <a
            href="/"
            onClick={handleGoOriginalHome}
            aria-label="Boss Car Services Home"
            className="shrink-0 focus:outline-none"
          >
            <BossLogo compact={scrolled} />
          </a>

          {/* Desktop Navigation Links */}
          <nav className="hidden items-center gap-5 lg:gap-6 md:flex">
            <a
              href="/"
              onClick={handleGoOriginalHome}
              className={`nav-link-racing text-xs font-semibold uppercase tracking-[0.14em] transition-colors ${
                location.pathname === '/' ? 'is-active text-racing' : 'text-neutral-300 hover:text-racing'
              }`}
            >
              Home
            </a>
            <a
              href="/#estimator"
              className="nav-link-racing text-xs font-semibold uppercase tracking-[0.14em] text-neutral-300 transition-colors hover:text-racing"
            >
              Estimator
            </a>
            <a
              href="/#services"
              className="nav-link-racing text-xs font-semibold uppercase tracking-[0.14em] text-neutral-300 transition-colors hover:text-racing"
            >
              Pricing
            </a>
            <NavLink to="/lookup" className={navLinkClass}>
              Book Service
            </NavLink>
            <button
              type="button"
              onClick={() => setTrackModalOpen(true)}
              className="btn-ignition inline-flex items-center gap-1.5 rounded-lg border border-racing/50 bg-racing/15 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-racing transition hover:bg-racing hover:text-black"
            >
              <Search className="h-3.5 w-3.5" />
              Track Vehicle
            </button>
            <Link
              to="/admin/login"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-neutral-200 transition hover:border-racing hover:text-racing"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin
            </Link>
          </nav>

          {/* Mobile Controls */}
          <div className="flex items-center gap-2 md:hidden">
            <button
              type="button"
              onClick={() => setTrackModalOpen(true)}
              className="rounded-lg border border-racing/50 bg-racing/15 px-2.5 py-2 text-[11px] font-bold uppercase text-racing"
            >
              Track
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="rounded-lg border border-white/15 bg-white/5 p-2 text-white hover:border-racing/50 hover:text-racing"
              aria-label="Toggle Menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown */}
        {mobileOpen && (
          <div className="space-y-3 border-t border-white/10 bg-charcoalLight px-6 py-4 text-sm md:hidden">
            <a href="/" onClick={handleGoOriginalHome} className="block py-1 font-semibold text-white hover:text-racing">
              Home (Original View)
            </a>
            <a href="/#estimator" onClick={() => setMobileOpen(false)} className="block py-1 text-neutral-300 hover:text-racing">
              Cost Estimator
            </a>
            <a href="/#services" onClick={() => setMobileOpen(false)} className="block py-1 text-neutral-300 hover:text-racing">
              Services &amp; Packages
            </a>
            <a href="/#schedule" onClick={() => setMobileOpen(false)} className="block py-1 text-neutral-300 hover:text-racing">
              Schedule Appointment
            </a>
            <NavLink to="/lookup" onClick={() => setMobileOpen(false)} className="block py-1 font-semibold text-racing">
              Full Booking Wizard
            </NavLink>
            <NavLink to="/status" onClick={() => setMobileOpen(false)} className="block py-1 text-neutral-300 hover:text-racing">
              Status &amp; History Page
            </NavLink>
            <Link to="/admin/login" onClick={() => setMobileOpen(false)} className="block py-1 text-xs font-bold uppercase text-racing">
              Admin Portal →
            </Link>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      {/* Section 7: Footer with Tail-Light Illumination */}
      <footer ref={footerRef} className="relative overflow-hidden border-t border-white/10 bg-black py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 sm:flex-row sm:px-6 lg:px-8">
          <a
            href="/"
            onClick={handleGoOriginalHome}
            className={`relative flex items-center gap-3 transition-all duration-700 ease-out ${
              footerLit ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
            }`}
          >
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute -inset-3 rounded-full bg-racing/25 blur-xl transition-opacity duration-1000 ${
                footerLit ? 'opacity-100' : 'opacity-0'
              }`}
            />
            <BossEmblemSvg className="relative z-10 h-11 w-11" />
            <div className="relative z-10 leading-none">
              <span className="font-display text-xl font-black italic tracking-wide text-racing">BOSS</span>
              <span className="ml-1.5 text-xs font-bold uppercase tracking-[0.2em] text-white">
                CAR SERVICES
              </span>
              <p className="mt-1 text-[11px] text-neutral-500">
                © {new Date().getFullYear()} Boss Car Services • No customer registration required
              </p>
            </div>
          </a>

          <div
            className={`flex flex-wrap items-center justify-center gap-5 text-xs font-semibold uppercase tracking-wider text-neutral-400 transition-all delay-150 duration-500 ease-out ${
              footerLit ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
            }`}
          >
            <a href="/" onClick={handleGoOriginalHome} className="nav-link-racing hover:text-racing">
              Home
            </a>
            <a href="/#about" className="nav-link-racing hover:text-racing">
              About
            </a>
            <a href="/#estimator" className="nav-link-racing hover:text-racing">
              Estimator
            </a>
            <a href="/#services" className="nav-link-racing hover:text-racing">
              Packages
            </a>
            <a href="/#contact" className="nav-link-racing hover:text-racing">
              Contact
            </a>
            <button
              type="button"
              onClick={() => setTrackModalOpen(true)}
              className="nav-link-racing uppercase hover:text-racing"
            >
              Track Vehicle
            </button>
          </div>
        </div>
      </footer>

      {/* Discreet Collapsible Emergency Breakdown & WhatsApp FAB */}
      <div className="fixed bottom-20 right-4 z-40 flex flex-col items-end gap-2 md:bottom-6">
        {fabOpen && (
          <div className="flex flex-col gap-2 rounded-2xl border border-white/15 bg-charcoalLight/95 p-2.5 shadow-2xl backdrop-blur-md">
            <a
              href="tel:18001234567"
              className="flex items-center gap-2.5 rounded-xl bg-rose-600 px-3.5 py-2.5 text-xs font-bold text-white transition hover:bg-rose-500"
            >
              <Siren className="h-4 w-4" /> 24/7 Emergency Towing
            </a>
            <a
              href="https://wa.me/918040001100?text=Hello%20Boss%20Car%20Services%2C%20I%20need%20assistance%20with%20a%20vehicle%20service."
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2.5 rounded-xl bg-emerald-600 px-3.5 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-500"
            >
              <MessageCircle className="h-4 w-4" /> WhatsApp Service Desk
            </a>
          </div>
        )}
        <button
          type="button"
          onClick={() => setFabOpen((prev) => !prev)}
          aria-label="Emergency Dispatch and WhatsApp Help"
          className="btn-ignition flex h-12 w-12 items-center justify-center rounded-full border border-racing/60 bg-charcoalLight text-racing shadow-[0_8px_28px_rgba(0,0,0,0.7)] hover:bg-racing hover:text-black"
        >
          {fabOpen ? <X className="h-5 w-5" /> : <Siren className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile-First Thumb Navigation Bar (< 768px) */}
      <div className="fixed bottom-0 left-0 right-0 z-40 grid grid-cols-2 gap-2 border-t border-white/15 bg-black/95 px-3 py-2.5 backdrop-blur-xl md:hidden">
        <a
          href="tel:18001234567"
          className="flex items-center justify-center gap-2 rounded-lg border border-white/20 bg-charcoalLight py-2.5 text-xs font-bold uppercase tracking-wider text-white"
        >
          <Phone className="h-4 w-4 text-racing" /> Call Workshop
        </a>
        <button
          type="button"
          onClick={scrollToSchedule}
          className="flex items-center justify-center gap-2 rounded-lg bg-racing py-2.5 text-xs font-black uppercase tracking-wider text-black"
        >
          <CalendarCheck className="h-4 w-4" /> Book Service
        </button>
      </div>

      {/* Live Job Card Tracker Modal */}
      <TrackVehicleModal open={trackModalOpen} onClose={() => setTrackModalOpen(false)} />
    </div>
  );
}
