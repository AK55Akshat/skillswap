export function SharinganMark({
  size = 18,
  spin = 'none',
  className = '',
}: {
  size?: number;
  spin?: 'slow' | 'fast' | 'none';
  className?: string;
}) {
  const spinClass =
    spin === 'fast'
      ? 'animate-sharingan-fast'
      : spin === 'slow'
        ? 'animate-sharingan-spin'
        : '';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <defs>
        <radialGradient id="sharingan-iris" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#991B1B" />
          <stop offset="55%" stopColor="#DC2626" />
          <stop offset="92%" stopColor="#B91C1C" />
          <stop offset="100%" stopColor="#450A0A" />
        </radialGradient>
      </defs>

      <circle
        cx="32"
        cy="32"
        r="29"
        fill="url(#sharingan-iris)"
        stroke="#1E293B"
        strokeWidth="3"
      />

      <g className={spinClass} style={{ transformOrigin: '32px 32px' }}>
        <circle
          cx="32"
          cy="32"
          r="17"
          stroke="#18181B"
          strokeWidth="1.8"
          strokeOpacity="0.85"
        />

        {[0, 120, 240].map((angle) => (
          <g key={angle} transform={`rotate(${angle} 32 32)`}>
            <circle cx="32" cy="15" r="3.4" fill="#09090B" />
            <path
              d="M32 11.7C35.2 11.8 36.9 14.3 35.6 16.9C34.9 14.9 33.4 14.2 31.5 14.4Z"
              fill="#09090B"
            />
          </g>
        ))}
      </g>

      <circle cx="32" cy="32" r="5.5" fill="#09090B" />
      <circle cx="29.8" cy="29.8" r="1.4" fill="#FCA5A5" fillOpacity="0.7" />
    </svg>
  );
}
