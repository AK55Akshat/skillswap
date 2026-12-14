import { useEffect, useState } from 'react';

const AUTUMN_LEAVES = [
  { left: '7%', delay: '0s', duration: '18s', scale: 0.9, color: '#F97316' },
  { left: '19%', delay: '-6s', duration: '21s', scale: 0.75, color: '#FB923C' },
  { left: '34%', delay: '-11s', duration: '19s', scale: 0.85, color: '#EA580C' },
  { left: '51%', delay: '-3s', duration: '23s', scale: 0.8, color: '#F97316' },
  { left: '67%', delay: '-14s', duration: '20s', scale: 0.95, color: '#F59E0B' },
  { left: '81%', delay: '-8s', duration: '17s', scale: 0.7, color: '#FB923C' },
  { left: '92%', delay: '-15s', duration: '22s', scale: 0.85, color: '#F97316' },
];

const CHAKRA_MOTES = [
  { left: '12%', bottom: '18%', delay: '0s', duration: '8s', color: '#38BDF8', size: 4 },
  { left: '24%', bottom: '10%', delay: '-3s', duration: '9.5s', color: '#6366F1', size: 5 },
  { left: '39%', bottom: '24%', delay: '-5s', duration: '7.5s', color: '#38BDF8', size: 3 },
  { left: '54%', bottom: '12%', delay: '-1.5s', duration: '10s', color: '#818CF8', size: 4 },
  { left: '68%', bottom: '20%', delay: '-4s', duration: '8.5s', color: '#38BDF8', size: 5 },
  { left: '79%', bottom: '15%', delay: '-6.5s', duration: '9s', color: '#6366F1', size: 3 },
  { left: '88%', bottom: '28%', delay: '-2.2s', duration: '7.8s', color: '#38BDF8', size: 4 },
];

export function HiddenLeafBackdrop() {
  const [isHidden, setIsHidden] = useState(false);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const onVisibilityChange = () => setIsHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () =>
      document.removeEventListener('visibilitychange', onVisibilityChange);
  }, []);

  return (
    <div
      data-paused={isHidden ? 'true' : 'false'}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-gradient-to-b from-[#101827] via-[#151C2B] to-[#0B111E]"
    >
      {/* Gentle atmospheric light rays */}
      <div
        className="absolute -top-32 left-1/4 h-[520px] w-[420px] -rotate-12 opacity-20"
        style={{
          background:
            'linear-gradient(180deg, rgba(56,189,248,0.28) 0%, rgba(99,102,241,0.08) 55%, transparent 100%)',
        }}
      />
      <div
        className="absolute -top-24 right-1/5 h-[480px] w-[360px] rotate-12 opacity-15"
        style={{
          background:
            'linear-gradient(180deg, rgba(249,115,22,0.22) 0%, rgba(99,102,241,0.06) 55%, transparent 100%)',
        }}
      />

      {/* Subtle chakra energy wave arcs */}
      <svg
        viewBox="0 0 1200 400"
        preserveAspectRatio="none"
        className="animate-wave-pulse absolute top-12 left-0 h-72 w-full"
      >
        <path
          d="M0 240 Q300 160 600 220 T1200 180"
          fill="none"
          stroke="#38BDF8"
          strokeOpacity="0.14"
          strokeWidth="1.5"
        />
        <path
          d="M0 280 Q320 210 640 265 T1200 230"
          fill="none"
          stroke="#6366F1"
          strokeOpacity="0.16"
          strokeWidth="1.5"
        />
      </svg>

      {/* Slow-moving cinematic clouds */}
      <svg
        viewBox="0 0 1440 260"
        preserveAspectRatio="none"
        className="animate-cloud-slow absolute top-8 -left-16 h-44 w-[112%] opacity-20"
      >
        <path
          d="M60 150 C120 110 210 112 260 142 C305 110 385 115 420 148 L460 155 L20 155 Z"
          fill="#94A3B8"
        />
        <path
          d="M680 120 C750 78 860 80 925 116 C975 88 1060 92 1105 125 L1145 130 L640 130 Z"
          fill="#64748B"
        />
      </svg>

      <svg
        viewBox="0 0 1440 240"
        preserveAspectRatio="none"
        className="animate-cloud-reverse absolute top-28 -left-12 h-36 w-[110%] opacity-15"
      >
        <path
          d="M280 130 C340 94 430 96 485 124 C535 98 615 104 650 132 L680 138 L240 138 Z"
          fill="#38BDF8"
        />
        <path
          d="M980 145 C1045 108 1140 112 1190 140 C1235 116 1310 122 1345 148 L1380 154 L940 154 Z"
          fill="#6366F1"
        />
      </svg>

      {/* Hidden Leaf horizon & academy roofs */}
      <svg
        viewBox="0 0 1440 320"
        preserveAspectRatio="none"
        className="absolute bottom-0 left-0 h-56 w-full opacity-55 sm:h-72"
      >
        {/* Distant mountain ridges */}
        <path
          d="M0 240 L190 135 L390 205 L610 115 L860 195 L1080 125 L1290 190 L1440 145 L1440 320 L0 320 Z"
          fill="#162033"
        />
        {/* Mid valley treeline & rooftops */}
        <path
          d="M0 265 Q160 230 320 258 T640 245 T960 256 T1280 242 L1440 254 L1440 320 L0 320 Z"
          fill="#0F172A"
        />
        {/* Academy pagoda roof silhouettes */}
        <path
          d="M170 250 L230 220 L290 250 L275 250 L275 278 L185 278 L185 250 Z"
          fill="#0B1120"
        />
        <path
          d="M1085 245 L1160 208 L1235 245 L1215 245 L1215 282 L1105 282 L1105 245 Z"
          fill="#0B1120"
        />
        {/* Subtle warm lantern lights */}
        <circle cx="212" cy="262" r="2.5" fill="#F97316" fillOpacity="0.85" />
        <circle cx="248" cy="262" r="2.5" fill="#F97316" fillOpacity="0.7" />
        <circle cx="1142" cy="262" r="3" fill="#F97316" fillOpacity="0.85" />
        <circle cx="1178" cy="262" r="3" fill="#F59E0B" fillOpacity="0.75" />
      </svg>

      {/* Floating autumn leaves */}
      {AUTUMN_LEAVES.map((leaf, index) => (
        <svg
          key={index}
          width={Math.round(18 * leaf.scale)}
          height={Math.round(18 * leaf.scale)}
          viewBox="0 0 24 24"
          fill="none"
          style={
            {
              left: leaf.left,
              top: '-24px',
              '--leaf-duration': leaf.duration,
              '--leaf-delay': leaf.delay,
            } as React.CSSProperties
          }
          className="animate-leaf-float absolute"
        >
          <path
            d="M12 2C14.5 6.5 18.5 7.5 21 10.5C17.8 11.4 16.8 13.8 17.4 17.5C14.3 15.8 12.8 16.5 12 21C11.2 16.5 9.7 15.8 6.6 17.5C7.2 13.8 6.2 11.4 3 10.5C5.5 7.5 9.5 6.5 12 2Z"
            fill={leaf.color}
            fillOpacity="0.78"
          />
        </svg>
      ))}

      {/* Subtle glowing chakra particles */}
      {CHAKRA_MOTES.map((mote, index) => (
        <span
          key={index}
          style={
            {
              left: mote.left,
              bottom: mote.bottom,
              width: `${mote.size}px`,
              height: `${mote.size}px`,
              backgroundColor: mote.color,
              boxShadow: `0 0 10px ${mote.color}`,
              '--chakra-duration': mote.duration,
              '--chakra-delay': mote.delay,
            } as React.CSSProperties
          }
          className="animate-chakra-rise absolute rounded-full opacity-0"
        />
      ))}
    </div>
  );
}
