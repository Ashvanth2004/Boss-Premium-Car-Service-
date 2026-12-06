import { Award, ShieldCheck, Truck, Wrench } from 'lucide-react';

const GUARANTEES = [
  {
    icon: ShieldCheck,
    title: '100% Genuine OEM Parts',
    subtitle: 'Factory-spec components & lubricants',
  },
  {
    icon: Award,
    title: '6-Month / 5,000 km Warranty',
    subtitle: 'Backed on all mechanical & labour work',
  },
  {
    icon: Wrench,
    title: 'Certified Master Technicians',
    subtitle: 'OBD-II & multi-brand specialists',
  },
  {
    icon: Truck,
    title: 'Free Pickup & Drop-off',
    subtitle: 'Doorstep valet within service radius',
  },
];

export default function GuaranteeBar() {
  return (
    <section className="border-t border-white/10 bg-black py-8">
      <div className="mx-auto grid max-w-7xl gap-4 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        {GUARANTEES.map((g) => {
          const Icon = g.icon;
          return (
            <div
              key={g.title}
              className="flex items-center gap-3.5 rounded-xl border border-white/10 bg-charcoalLight/80 px-4 py-3.5"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-racing/15 text-racing">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-white">{g.title}</p>
                <p className="mt-0.5 text-[11px] text-neutral-400">{g.subtitle}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
