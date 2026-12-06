export function BossEmblemSvg({ className = 'h-12 w-12' }) {
  return (
    <svg viewBox="0 0 120 112" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="bossGold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFE65C" />
          <stop offset="50%" stopColor="#FFD000" />
          <stop offset="100%" stopColor="#D49B00" />
        </linearGradient>
      </defs>
      {/* Gear behind shield */}
      <circle cx="60" cy="56" r="34" fill="none" stroke="#4b5563" strokeWidth="6" strokeDasharray="8 6" />
      {/* Outer Shield */}
      <path
        d="M14 20 L60 8 L106 20 L99 72 C95 90 77 101 60 106 C43 101 25 90 21 72 Z"
        fill="#141416"
        stroke="url(#bossGold)"
        strokeWidth="3.5"
      />
      <path
        d="M19 24 L60 14 L101 24 L95 70 C91 85 75 95 60 100 C45 95 29 85 25 70 Z"
        fill="none"
        stroke="#FFFFFF"
        strokeOpacity="0.25"
        strokeWidth="1.2"
      />
      {/* Crown & Wing */}
      <path d="M22 36 L34 34 L31 41 L20 40 Z" fill="url(#bossGold)" />
      <path d="M35 33 L39 27 L43 32 L47 26 L50 33 L50 38 L35 38 Z" fill="url(#bossGold)" />
      {/* Sports Car Silhouette */}
      <path
        d="M34 44 C44 33 62 30 82 33 C92 34 99 39 103 44 L97 46 C87 42 74 40 60 40 C48 40 39 42 34 44 Z"
        fill="url(#bossGold)"
      />
      <path
        d="M46 41 C54 34 68 33 82 36"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      {/* BOSS */}
      <text
        x="60"
        y="65"
        textAnchor="middle"
        fill="url(#bossGold)"
        fontFamily="Barlow Condensed, sans-serif"
        fontWeight="900"
        fontStyle="italic"
        fontSize="26"
        letterSpacing="1.5"
      >
        BOSS
      </text>
      {/* CAR SERVICES */}
      <text
        x="60"
        y="78"
        textAnchor="middle"
        fill="#FFFFFF"
        fontFamily="Barlow Condensed, sans-serif"
        fontWeight="800"
        fontStyle="italic"
        fontSize="10.5"
        letterSpacing="1.3"
      >
        CAR SERVICES
      </text>
      {/* Wrench at bottom */}
      <path
        d="M43 87 L77 87 M41 84 C38 84 37 89 41 90 M79 84 C82 84 83 89 79 90"
        stroke="#9ca3af"
        strokeWidth="3.2"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

export default function BossLogo({ compact = false }) {
  return (
    <div className="flex items-center gap-2.5 group">
      <BossEmblemSvg className={compact ? 'h-10 w-10 transition-transform group-hover:scale-105' : 'h-12 w-12 transition-transform group-hover:scale-105'} />
      <div className="leading-none">
        <span className="block font-display text-2xl font-black italic tracking-wide text-racing">
          BOSS
        </span>
        <span className="block text-[10px] font-bold uppercase tracking-[0.22em] text-white">
          CAR SERVICES
        </span>
      </div>
    </div>
  );
}
