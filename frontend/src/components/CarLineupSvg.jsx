export default function CarLineupSvg() {
  return (
    <div className="relative z-20 mx-auto mt-8 w-full max-w-5xl px-2 sm:mt-10">
      <div className="car-shadow pointer-events-none absolute -bottom-3 left-1/2 h-10 w-[92%] -translate-x-1/2 rounded-full bg-black/90 blur-xl sm:h-14" />

      <div className="relative flex items-end justify-center">
        {/* LEFT FLANKING SPORTS CAR */}
        <div className="car-left relative z-10 -mr-[10%] mb-2 w-[34%] sm:-mr-[9%] sm:mb-4 sm:w-[32%]">
          <svg
            viewBox="0 0 360 190"
            className="h-auto w-full drop-shadow-[0_18px_24px_rgba(0,0,0,0.85)]"
            aria-label="Red Sports Car Left"
          >
            <defs>
              <linearGradient id="redBodyL" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FF5A2C" />
                <stop offset="50%" stopColor="#E62B00" />
                <stop offset="100%" stopColor="#8A1200" />
              </linearGradient>
              <linearGradient id="glassDark" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#3a4454" />
                <stop offset="50%" stopColor="#141820" />
                <stop offset="100%" stopColor="#07080a" />
              </linearGradient>
            </defs>
            <rect x="28" y="132" width="46" height="44" rx="10" fill="#111" />
            <rect x="268" y="128" width="44" height="40" rx="10" fill="#0d0d0d" />
            <path d="M22 152 L288 152 L298 140 L18 142 Z" fill="#151515" />
            <path
              d="M20 144 C18 118 32 95 66 86 L124 52 C152 40 218 40 250 54 L298 86 C322 96 334 116 332 142 L292 148 L36 148 Z"
              fill="url(#redBodyL)"
            />
            <path d="M84 84 L132 56 C160 48 214 48 242 58 L272 84 Z" fill="url(#glassDark)" />
            <path d="M80 88 L64 128 M248 88 L260 124" stroke="rgba(255,255,255,0.22)" strokeWidth="2" fill="none" />
            <path d="M90 128 L230 128 L222 146 L98 146 Z" fill="#121212" />
            <path d="M36 126 L80 128 L76 144 L34 142 Z" fill="#121212" />
            <path d="M240 128 L284 124 L280 142 L244 144 Z" fill="#121212" />
            <path d="M40 106 L82 114 L74 122 L34 116 Z" fill="#FFFFFF" opacity="0.92" />
            <path d="M242 114 L286 106 L288 116 L248 122 Z" fill="#FFFFFF" opacity="0.88" />
            <ellipse cx="58" cy="114" rx="22" ry="7" fill="#FFF4C2" opacity="0.45" />
          </svg>
        </div>

        {/* CENTER HERO SPORTS CAR (Signature Racing Yellow) */}
        <div className="car-center relative z-30 w-[56%] sm:w-[50%]">
          <svg
            viewBox="0 0 520 260"
            className="h-auto w-full overflow-visible drop-shadow-[0_26px_36px_rgba(0,0,0,0.95)]"
            aria-label="Boss Car Services Yellow Supercar"
          >
            <defs>
              <linearGradient id="yellowBody" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#FFE64D" />
                <stop offset="45%" stopColor="#FFD000" />
                <stop offset="85%" stopColor="#D9A300" />
                <stop offset="100%" stopColor="#8C6200" />
              </linearGradient>
              <linearGradient id="windshieldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#4e596e" />
                <stop offset="40%" stopColor="#191e27" />
                <stop offset="100%" stopColor="#07080b" />
              </linearGradient>
              <radialGradient id="beamGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
                <stop offset="35%" stopColor="#FFF5B8" stopOpacity="0.7" />
                <stop offset="100%" stopColor="#FFD000" stopOpacity="0" />
              </radialGradient>
            </defs>

            <rect x="44" y="182" width="66" height="62" rx="14" fill="#0d0d0d" />
            <rect x="410" y="182" width="66" height="62" rx="14" fill="#0d0d0d" />

            <path d="M88 104 L62 98 C56 97 56 108 64 110 L90 112 Z" fill="#FFD000" />
            <path d="M432 104 L458 98 C464 97 464 108 456 110 L430 112 Z" fill="#FFD000" />

            <path d="M36 218 L484 218 L472 232 L48 232 Z" fill="#141414" />

            <path
              d="M34 212 C30 174 44 142 86 126 L136 74 C166 56 354 56 384 74 L434 126 C476 142 490 174 486 212 L462 222 L58 222 Z"
              fill="url(#yellowBody)"
            />

            <path
              d="M108 122 L152 76 C188 64 332 64 368 76 L412 122 C350 112 170 112 108 122 Z"
              fill="url(#windshieldGrad)"
            />
            <path d="M158 80 L235 74 L195 114 L126 116 Z" fill="#FFFFFF" opacity="0.1" />

            <path d="M138 128 L162 176 M382 128 L358 176" stroke="rgba(120,80,0,0.45)" strokeWidth="2.5" fill="none" />
            <path d="M210 132 L310 132 L298 144 L222 144 Z" fill="#141414" opacity="0.8" />

            <path d="M148 184 L372 184 L356 216 L164 216 Z" fill="#101012" />
            <path d="M158 194 L362 194 M162 204 L358 204" stroke="#242428" strokeWidth="2" />
            <path d="M54 182 L132 186 L126 212 L52 208 Z" fill="#101012" />
            <path d="M466 182 L388 186 L394 212 L468 208 Z" fill="#101012" />

            <polygon points="260,156 268,162 265,172 260,175 255,172 252,162" fill="#111111" stroke="#FFFFFF" strokeWidth="1" />

            <path d="M62 144 L132 158 L118 172 L56 160 Z" fill="#151518" />
            <path d="M458 144 L388 158 L402 172 L464 160 Z" fill="#151518" />

            <path d="M66 150 L124 161 L118 167 L62 156 Z" fill="#FFFFFF" />
            <path d="M454 150 L396 161 L402 167 L458 156 Z" fill="#FFFFFF" />

            <g className="headlight-beam">
              <ellipse cx="94" cy="158" rx="68" ry="26" fill="url(#beamGrad)" />
              <ellipse cx="426" cy="158" rx="68" ry="26" fill="url(#beamGrad)" />
            </g>
          </svg>
        </div>

        {/* RIGHT FLANKING SPORTS CAR */}
        <div className="car-right relative z-10 -ml-[10%] mb-2 w-[34%] sm:-ml-[9%] sm:mb-4 sm:w-[32%]">
          <svg
            viewBox="0 0 360 190"
            className="h-auto w-full -scale-x-100 drop-shadow-[0_18px_24px_rgba(0,0,0,0.85)]"
            aria-label="Red Sports Car Right"
          >
            <rect x="28" y="132" width="46" height="44" rx="10" fill="#111" />
            <rect x="268" y="128" width="44" height="40" rx="10" fill="#0d0d0d" />
            <path d="M22 152 L288 152 L298 140 L18 142 Z" fill="#151515" />
            <path
              d="M20 144 C18 118 32 95 66 86 L124 52 C152 40 218 40 250 54 L298 86 C322 96 334 116 332 142 L292 148 L36 148 Z"
              fill="url(#redBodyL)"
            />
            <path d="M84 84 L132 56 C160 48 214 48 242 58 L272 84 Z" fill="url(#glassDark)" />
            <path d="M80 88 L64 128 M248 88 L260 124" stroke="rgba(255,255,255,0.22)" strokeWidth="2" fill="none" />
            <path d="M90 128 L230 128 L222 146 L98 146 Z" fill="#121212" />
            <path d="M36 126 L80 128 L76 144 L34 142 Z" fill="#121212" />
            <path d="M240 128 L284 124 L280 142 L244 144 Z" fill="#121212" />
            <path d="M40 106 L82 114 L74 122 L34 116 Z" fill="#FFFFFF" opacity="0.92" />
            <path d="M242 114 L286 106 L288 116 L248 122 Z" fill="#FFFFFF" opacity="0.88" />
            <ellipse cx="58" cy="114" rx="22" ry="7" fill="#FFF4C2" opacity="0.45" />
          </svg>
        </div>
      </div>
    </div>
  );
}
