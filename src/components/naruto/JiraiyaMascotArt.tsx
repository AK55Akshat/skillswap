import { useState } from 'react';
import jiraiyaMascotImg from '../../assets/jiraiya-mascot.jpg';

export function JiraiyaMascotArt({
  size = 44,
  className = '',
}: {
  size?: number;
  className?: string;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  if (!imgFailed) {
    return (
      <span
        style={{ width: size, height: size }}
        className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#101827] ring-2 ring-[#F97316]/60 shadow-[0_0_14px_rgba(99,102,241,0.4)] ${className}`}
      >
        <img
          src={jiraiyaMascotImg}
          alt="Jiraiya Sensei 3D mascot"
          width={size}
          height={size}
          loading="lazy"
          decoding="async"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover object-top"
        />
      </span>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 rounded-full ring-2 ring-[#F97316]/60 ${className}`}
    >
      <circle cx="60" cy="60" r="60" fill="#101827" />
      <path
        d="M22 86 L12 58 L28 54 L16 32 L38 36 L44 12 L60 28 L76 12 L82 36 L104 32 L92 54 L108 58 L98 86 Z"
        fill="#E2E8F0"
      />
      <path
        d="M24 114 C28 90 42 82 60 82 C78 82 92 90 96 114 Z"
        fill="#DC2626"
      />
      <ellipse cx="60" cy="60" rx="22" ry="23" fill="#FCD3B0" />
      <path
        d="M36 44 Q60 39 84 44 L83 52 Q60 47 37 52 Z"
        fill="#DC2626"
      />
      <rect x="45" y="37" width="30" height="15" rx="4" fill="#CBD5E1" />
      <circle cx="51" cy="59" r="3" fill="#0F172A" />
      <circle cx="69" cy="59" r="3" fill="#0F172A" />
      <path
        d="M52 70 Q60 76 68 70"
        stroke="#9A3412"
        strokeWidth="2.2"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}
