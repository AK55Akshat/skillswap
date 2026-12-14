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
    <article className="flex h-full flex-col justify-between rounded-2xl border border-stone-200 bg-white p-5 shadow-2xs transition-colors hover:border-stone-300">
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
            <StatusBadge variant="emerald">
              {availableSlotsCount} slot{availableSlotsCount === 1 ? '' : 's'}{' '}
              open
            </StatusBadge>
          )}
        </div>

        <h3 className="text-base leading-snug font-semibold text-stone-900">
          {offer.title}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-stone-600">
          {offer.description}
        </p>
      </div>

      <div className="mt-5 space-y-4 border-t border-stone-100 pt-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <span
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold text-white ${
                mentor?.avatarColor ?? 'bg-stone-600'
              }`}
            >
              {mentor?.initials ?? '??'}
            </span>
            <span className="truncate text-xs font-medium text-stone-700">
              {mentor?.name ?? 'Student Mentor'}
            </span>
          </div>

          <div className="flex items-center gap-1 text-xs font-medium text-stone-700">
            <Star
              className={`h-3.5 w-3.5 ${
                offer.ratingCount > 0
                  ? 'fill-amber-400 text-amber-500'
                  : 'text-stone-300'
              }`}
            />
            {offer.ratingCount > 0 ? (
              <span>
                {offer.ratingAverage.toFixed(1)}{' '}
                <span className="text-stone-400">({offer.ratingCount})</span>
              </span>
            ) : (
              <span className="text-stone-400">New</span>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-stone-600">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-stone-400" />
            {offer.durationMinutes} min
          </span>
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5 text-stone-400" />
            {availableSlotsCount} open
          </span>
          <span className="inline-flex items-center gap-1 font-semibold text-stone-900">
            <Coins className="h-3.5 w-3.5 text-emerald-700" />
            {offer.creditCost} credit{offer.creditCost === 1 ? '' : 's'}
          </span>
        </div>

        <button
          type="button"
          disabled={bookingDisabled}
          onClick={onBook}
          className={`w-full rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
            bookingDisabled
              ? 'cursor-not-allowed border border-stone-200 bg-stone-100 text-stone-400'
              : 'bg-emerald-700 text-white hover:bg-emerald-800'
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
