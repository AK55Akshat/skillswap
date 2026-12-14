import type { ReactNode } from 'react';

type BadgeVariant =
  | 'neutral'
  | 'emerald'
  | 'sky'
  | 'amber'
  | 'rose'
  | 'stone';

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  neutral: 'bg-stone-100 text-stone-700 border-stone-200',
  emerald: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  sky: 'bg-sky-50 text-sky-800 border-sky-200',
  amber: 'bg-amber-50 text-amber-800 border-amber-200',
  rose: 'bg-rose-50 text-rose-800 border-rose-200',
  stone: 'bg-stone-200/80 text-stone-700 border-stone-300',
};

export function StatusBadge({
  variant = 'neutral',
  children,
}: {
  variant?: BadgeVariant;
  children: ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${VARIANT_CLASSES[variant]}`}
    >
      {children}
    </span>
  );
}
