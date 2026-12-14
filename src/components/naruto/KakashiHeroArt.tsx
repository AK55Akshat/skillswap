export function KakashiHeroArt({ className = '' }: { className?: string }) {
  return (
    <div
      className={`animate-character-enter relative flex items-center justify-center ${className}`}
      aria-hidden="true"
    >
      {/* Subtle electric blue chakra aura */}
      <div
        className="absolute h-56 w-56 rounded-full opacity-45 sm:h-64 sm:w-64"
        style={{
          background:
            'radial-gradient(circle, rgba(56,189,248,0.34) 0%, rgba(99,102,241,0.16) 48%, transparent 74%)',
        }}
      />

      <svg
        viewBox="0 0 320 330"
        fill="none"
        className="relative z-10 h-60 w-60 drop-shadow-[0_14px_26px_rgba(15,23,42,0.55)] sm:h-72 sm:w-72"
      >
        <defs>
          <linearGradient id="kakashi-hair" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F8FAFC" />
            <stop offset="55%" stopColor="#CBD5E1" />
            <stop offset="100%" stopColor="#94A3B8" />
          </linearGradient>
          <linearGradient id="kakashi-vest" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#4D7C5F" />
            <stop offset="100%" stopColor="#2F523D" />
          </linearGradient>
          <linearGradient id="kakashi-suit" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1E293B" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>
          <linearGradient id="headband-metal" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E2E8F0" />
            <stop offset="50%" stopColor="#94A3B8" />
            <stop offset="100%" stopColor="#64748B" />
          </linearGradient>
          <radialGradient id="chakra-orb" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#E0F2FE" />
            <stop offset="45%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#6366F1" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Subtle chakra rings behind character */}
        <circle
          cx="162"
          cy="160"
          r="116"
          stroke="#38BDF8"
          strokeOpacity="0.22"
          strokeWidth="1.5"
          strokeDasharray="6 8"
        />
        <circle
          cx="162"
          cy="160"
          r="95"
          stroke="#6366F1"
          strokeOpacity="0.25"
          strokeWidth="1.2"
        />

        {/* Shoulders & Ninja Uniform */}
        <path
          d="M72 316 C78 242 108 214 160 214 C212 214 242 242 248 316 Z"
          fill="url(#kakashi-suit)"
        />
        {/* Olive Tactical Vest */}
        <path
          d="M90 316 L102 222 C122 212 198 212 218 222 L230 316 Z"
          fill="url(#kakashi-vest)"
        />
        {/* High Vest Collar */}
        <path
          d="M114 218 L126 192 L194 192 L206 218 Z"
          fill="#3B664B"
        />
        {/* Vest Pockets & Zip Seam */}
        <line
          x1="160"
          y1="218"
          x2="160"
          y2="316"
          stroke="#1E3A2A"
          strokeWidth="2.5"
        />
        <rect
          x="114"
          y="252"
          width="32"
          height="24"
          rx="4"
          fill="#3B664B"
          stroke="#264332"
          strokeWidth="1.5"
        />
        <rect
          x="174"
          y="252"
          width="32"
          height="24"
          rx="4"
          fill="#3B664B"
          stroke="#264332"
          strokeWidth="1.5"
        />
        {/* Red spiral sleeve patch */}
        <circle cx="91" cy="272" r="10" fill="#DC2626" fillOpacity="0.9" />
        <path
          d="M91 267 C95 267 96 272 91 273 C87 273 87 268 91 267"
          stroke="#FCA5A5"
          strokeWidth="1.6"
          fill="none"
        />

        {/* Neck & Mask Base */}
        <rect x="142" y="182" width="36" height="28" rx="10" fill="#1E293B" />

        {/* Spiky Silver-White Hair Back Layer */}
        <path
          d="M96 142 L74 96 L114 104 L98 54 L138 78 L156 26 L180 74 L222 44 L212 94 L254 88 L224 134 L234 156 L96 156 Z"
          fill="url(#kakashi-hair)"
        />

        {/* Face Shape */}
        <path
          d="M118 118 C118 88 202 88 202 118 L200 162 C198 186 178 198 160 198 C142 198 122 186 120 162 Z"
          fill="#FDE2CC"
        />

        {/* Dark Lower Face Mask */}
        <path
          d="M120 150 Q160 142 200 150 L198 166 C195 188 176 200 160 200 C144 200 125 188 122 166 Z"
          fill="#1E293B"
        />
        <path
          d="M124 154 Q160 147 196 154"
          stroke="#334155"
          strokeWidth="1.5"
        />

        {/* Calm Friendly Right Eye (Viewer Left) */}
        <path
          d="M132 135 Q142 126 152 135"
          stroke="#0F172A"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <ellipse cx="142" cy="138" rx="6" ry="3.6" fill="#0F172A" />
        <circle cx="140.5" cy="137" r="1.4" fill="#F8FAFC" />

        {/* Slanted Shinobi Headband Covering Left Eye */}
        <path
          d="M112 110 L206 125 L202 146 L110 128 Z"
          fill="#1E293B"
          stroke="#0F172A"
          strokeWidth="1.5"
        />
        {/* Metallic Headband Plate */}
        <rect
          x="136"
          y="112"
          width="50"
          height="20"
          rx="4"
          transform="rotate(9 161 122)"
          fill="url(#headband-metal)"
          stroke="#475569"
          strokeWidth="1.2"
        />
        {/* Leaf-inspired spiral emblem */}
        <path
          d="M161 118 C165 118 166 124 161 125 C157 125 157 120 161 120 M165 123 L169 125"
          stroke="#1E293B"
          strokeWidth="1.5"
          strokeLinecap="round"
          fill="none"
        />

        {/* Front Hair Spikes Overlapping Headband */}
        <path
          d="M110 112 L94 78 L130 96 L146 56 L166 96 L196 64 L196 106 L222 104 L204 124 L176 112 L152 116 L128 110 Z"
          fill="url(#kakashi-hair)"
        />

        {/* Raised Hand Holding Gentle Blue Chakra */}
        <path
          d="M214 236 L248 206 L258 220 L224 256 Z"
          fill="#1E293B"
        />
        <circle cx="256" cy="202" r="12" fill="#FDE2CC" />
        <circle cx="258" cy="176" r="34" fill="url(#chakra-orb)" />
        <circle cx="258" cy="176" r="9" fill="#E0F2FE" />
        <path
          d="M240 168 Q258 152 276 172 M242 186 Q260 198 275 178"
          stroke="#38BDF8"
          strokeWidth="1.8"
          strokeLinecap="round"
          fill="none"
        />

        {/* Two drifting orange autumn leaves near Kakashi */}
        <path
          d="M72 178 C77 170 84 172 86 178 C81 180 78 184 72 178 Z"
          fill="#F97316"
          fillOpacity="0.9"
        />
        <path
          d="M266 112 C271 104 278 106 280 112 C275 114 272 118 266 112 Z"
          fill="#FB923C"
          fillOpacity="0.85"
        />
      </svg>
    </div>
  );
}
