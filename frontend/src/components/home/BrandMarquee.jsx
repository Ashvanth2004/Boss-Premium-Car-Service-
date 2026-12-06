const BRANDS = [
  'TOYOTA',
  'HONDA',
  'HYUNDAI',
  'MARUTI SUZUKI',
  'BMW',
  'MERCEDES-BENZ',
  'AUDI',
  'VOLKSWAGEN',
];

export default function BrandMarquee() {
  const repeated = [...BRANDS, ...BRANDS];

  return (
    <section className="overflow-hidden border-t border-white/10 bg-charcoal py-10">
      <div className="mx-auto mb-5 max-w-7xl px-4 text-center sm:px-6 lg:px-8">
        <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-neutral-400">
          OEM &amp; Multi-Brand Service Compatibility
        </p>
      </div>

      <div className="marquee-wrap relative overflow-hidden">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-20 bg-gradient-to-r from-charcoal to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-20 bg-gradient-to-l from-charcoal to-transparent" />

        <div className="marquee-track items-center gap-10 px-5">
          {repeated.map((brand, idx) => (
            <div
              key={`${brand}-${idx}`}
              className="group flex cursor-default items-center gap-2.5 rounded-xl border border-white/10 bg-charcoalLight/70 px-6 py-3 transition hover:border-racing/60"
            >
              <span className="h-2 w-2 rounded-full bg-neutral-600 transition group-hover:bg-racing" />
              <span className="font-display text-xl font-black italic tracking-wider text-neutral-400 transition group-hover:text-racing">
                {brand}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
