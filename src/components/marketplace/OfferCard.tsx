import { Calendar, Clock, Coins, Star } from 'lucide-react';
import type { Member, SkillOffer } from '../../domain/types.ts';
import { StatusBadge } from '../shared/StatusBadge.tsx';

const DIFFICULTY_VARIANT = {
  Beginner: 'emerald',
  Intermediate: 'sky',
  Advanced: 'amber',
} as const;

export function OfferCard({
  offer,
  mentor,
  availableSlotsCount,
  isOwnOffer,
  onBook,
}: {
  offer: SkillOffer;
  mentor: Member | undefined;
  availableSlotsCount: number;
  isOwnOffer: boolean;
  onBook: () => void;
}) {
  const isFullyBooked = availableSlotsCount === 0;
  const bookingDisabled = isOwnOffer || isFullyBooked;

  return (
    <article className="flex h-full flex-col justify-between rounded-2xl border border-slate-200/80 bg-[#F8FAFC]/95 p-5 text-slate-900 shadow-md shadow-slate-950/15 transition-all duration-150 hover:-translate-y-0.5 hover:border-sky-400/70 hover:shadow-[0_12px_28px_rgba(56,189,248,0.18)]">
      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <StatusBadge variant="neutral">{offer.category}</StatusBadge>
            <StatusBadge variant={DIFFICULTY_VARIANT[offer.difficulty]}>
              {offer.difficulty}
            </StatusBadge>
          </div>

          {isOwnOffer ? (
            <StatusBadge variant="stone">Your Offer</StatusBadge>
          ) : isFullyBooked ? (
            <StatusBadge variant="rose">Fully Booked</StatusBadge>
          ) : (
            <StatusBadge variant="indigo">
              {availableSlotsCount} slot{availableSlotsCount === 1 ? '' : 's'}{' '}
              open
            </StatusBadge>
          )}
        </div>

        <h3 className="text-base leading-snug font-semibold text-slate-900">
          {offer.title}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-600">
          {offer.description}
        </p>
      </div>

      <div className="mt-5 space-y-4 border-t border-slate-200/70 pt-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <span
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold text-white ${
                mentor?.avatarColor ?? 'bg-slate-600'
              }`}
            >
              {mentor?.initials ?? '??'}
            </span>
            <span className="truncate text-xs font-medium text-slate-700">
              {mentor?.name ?? 'Academy Mentor'}
            </span>
          </div>

          <div className="flex items-center gap-1 text-xs font-medium text-slate-700">
            <Star
              className={`h-3.5 w-3.5 ${
                offer.ratingCount > 0
                  ? 'fill-amber-400 text-amber-500'
                  : 'text-slate-300'
              }`}
            />
            {offer.ratingCount > 0 ? (
              <span>
                {offer.ratingAverage.toFixed(1)}{' '}
                <span className="text-slate-400">({offer.ratingCount})</span>
              </span>
            ) : (
              <span className="text-slate-400">New</span>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-slate-600">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-slate-400" />
            {offer.durationMinutes} min
          </span>
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5 text-slate-400" />
            {availableSlotsCount} open
          </span>
          <span className="inline-flex items-center gap-1 font-semibold text-slate-900">
            <Coins className="h-3.5 w-3.5 text-indigo-600" />
            {offer.creditCost} credit{offer.creditCost === 1 ? '' : 's'}
          </span>
        </div>

        <button
          type="button"
          disabled={bookingDisabled}
          onClick={onBook}
          className={`w-full rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-150 ${
            bookingDisabled
              ? 'cursor-not-allowed border border-slate-200 bg-slate-100 text-slate-400'
              : 'bg-indigo-600 text-white shadow-2xs hover:bg-indigo-700 active:scale-[0.98]'
          }`}
        >
          {isOwnOffer
            ? 'Your Own Offer'
            : isFullyBooked
              ? 'Fully Booked'
              : 'Book Session'}
        </button>
      </div>
    </article>
  );
}
