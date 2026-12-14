import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CalendarPlus,
  CheckCircle2,
  Clock,
  Coins,
  GraduationCap,
  Plus,
  Star,
  Trash2,
  User,
} from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import {
  canCompleteBooking,
  getOfferAvailability,
  VALID_CATEGORIES,
  VALID_DIFFICULTIES,
} from '../domain/engine.ts';
import { SEVEN_DAYS_MS } from '../domain/seed.ts';
import type {
  Booking,
  BookingStatus,
  DifficultyLevel,
  SessionDuration,
  SkillCategory,
} from '../domain/types.ts';
import { formatSlotRange, toDateTimeLocalValue } from '../utils/format.ts';
import { ConfirmDialog } from '../components/shared/ConfirmDialog.tsx';
import { EmptyState } from '../components/shared/EmptyState.tsx';
import { StatusBadge } from '../components/shared/StatusBadge.tsx';

const HOUR_MS = 60 * 60 * 1000;

const BOOKING_STATUS_BADGE: Record<
  BookingStatus,
  'sky' | 'emerald' | 'stone'
> = {
  Booked: 'sky',
  Completed: 'emerald',
  Cancelled: 'stone',
};

export function MentorDeskPage() {
  const { state, activeMember, createOffer, completeBooking } = useApp();

  // Create Offer form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<SkillCategory>('Programming');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('Beginner');
  const [durationMinutes, setDurationMinutes] = useState<SessionDuration>(30);
  const [creditCostInput, setCreditCostInput] = useState<string>('2');
  const [slotInput, setSlotInput] = useState(() =>
    toDateTimeLocalValue(Date.now() + 4 * HOUR_MS)
  );
  const [slotTimestamps, setSlotTimestamps] = useState<number[]>([]);
  const [formError, setFormError] = useState<string | null>(null);

  // Confirm completion dialog state
  const [pendingComplete, setPendingComplete] = useState<{
    booking: Booking;
    offerTitle: string;
    learnerName: string;
  } | null>(null);

  useEffect(() => {
    setFormError(null);
    setPendingComplete(null);
  }, [activeMember.id]);

  const membersById = useMemo(
    () => new Map(state.members.map((m) => [m.id, m])),
    [state.members]
  );
  const offersById = useMemo(
    () => new Map(state.offers.map((o) => [o.id, o])),
    [state.offers]
  );
  const slotsById = useMemo(
    () => new Map(state.slots.map((s) => [s.id, s])),
    [state.slots]
  );

  const myOffers = useMemo(
    () => state.offers.filter((offer) => offer.mentorId === activeMember.id),
    [activeMember.id, state.offers]
  );

  const receivedBookings = useMemo(() => {
    return state.bookings
      .filter((b) => b.mentorId === activeMember.id)
      .map((booking) => ({
        booking,
        offer: offersById.get(booking.offerId),
        slot: slotsById.get(booking.slotId),
        learner: membersById.get(booking.learnerId),
      }))
      .sort((a, b) => (a.slot?.startTime ?? 0) - (b.slot?.startTime ?? 0));
  }, [activeMember.id, membersById, offersById, slotsById, state.bookings]);

  const addSlotTimestamp = (timestamp: number) => {
    const now = Date.now();
    if (!Number.isFinite(timestamp)) {
      setFormError('Please select a valid date and time.');
      return;
    }
    if (timestamp <= now) {
      setFormError('Slot start time must be in the future.');
      return;
    }
    if (timestamp > now + SEVEN_DAYS_MS) {
      setFormError('Slot start time must be within the next 7 days.');
      return;
    }
    const durationMs = durationMinutes * 60 * 1000;
    const overlaps = slotTimestamps.some(
      (existing) =>
        timestamp < existing + durationMs && existing < timestamp + durationMs
    );
    if (overlaps) {
      setFormError('This slot overlaps with another slot you already added.');
      return;
    }
    setFormError(null);
    setSlotTimestamps((prev) => [...prev, timestamp].sort((a, b) => a - b));
  };

  const handleAddInputSlot = () => {
    const parsed = new Date(slotInput).getTime();
    addSlotTimestamp(parsed);
  };

  const handleAddPresetSlot = (offsetHours: number) => {
    const rounded = Math.ceil((Date.now() + offsetHours * HOUR_MS) / (15 * 60 * 1000)) * (15 * 60 * 1000);
    addSlotTimestamp(rounded);
  };

  const handleSubmitOffer = (event: FormEvent) => {
    event.preventDefault();
    const parsedCost =
      creditCostInput.trim() === '' ? NaN : Number(creditCostInput);
    const result = createOffer({
      title,
      description,
      category,
      difficulty,
      durationMinutes,
      creditCost: parsedCost,
      slotStartTimes: slotTimestamps,
    });

    if (!result.ok) {
      setFormError(result.message);
      return;
    }

    setFormError(null);
    setTitle('');
    setDescription('');
    setCategory('Programming');
    setDifficulty('Beginner');
    setDurationMinutes(30);
    setCreditCostInput('2');
    setSlotTimestamps([]);
    setSlotInput(toDateTimeLocalValue(Date.now() + 4 * HOUR_MS));
  };

  const minDateTime = toDateTimeLocalValue(Date.now() + 5 * 60 * 1000);
  const maxDateTime = toDateTimeLocalValue(Date.now() + SEVEN_DAYS_MS);

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left: Create Skill Offer Form */}
      <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-2xs lg:col-span-5">
        <div className="mb-4 flex items-center gap-2">
          <CalendarPlus className="h-5 w-5 text-emerald-700" />
          <div>
            <h2 className="text-base font-semibold text-stone-900">
              Create Skill Offer
            </h2>
            <p className="text-xs text-stone-500">
              Publishing as {activeMember.name}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmitOffer} className="space-y-4">
          <div>
            <label
              htmlFor="offer-title"
              className="mb-1 block text-xs font-medium text-stone-700"
            >
              Skill Title
            </label>
            <input
              id="offer-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Intro to PostgreSQL Joins"
              className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm text-stone-900 focus:border-emerald-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="offer-description"
              className="mb-1 block text-xs font-medium text-stone-700"
            >
              Description
            </label>
            <textarea
              id="offer-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What will a student learn in this session?"
              className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm text-stone-900 focus:border-emerald-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="offer-category"
                className="mb-1 block text-xs font-medium text-stone-700"
              >
                Category
              </label>
              <select
                id="offer-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as SkillCategory)}
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm text-stone-800 focus:border-emerald-600 focus:bg-white focus:outline-none"
              >
                {VALID_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="offer-difficulty"
                className="mb-1 block text-xs font-medium text-stone-700"
              >
                Difficulty
              </label>
              <select
                id="offer-difficulty"
                value={difficulty}
                onChange={(e) =>
                  setDifficulty(e.target.value as DifficultyLevel)
                }
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm text-stone-800 focus:border-emerald-600 focus:bg-white focus:outline-none"
              >
                {VALID_DIFFICULTIES.map((diff) => (
                  <option key={diff} value={diff}>
                    {diff}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="offer-duration"
                className="mb-1 block text-xs font-medium text-stone-700"
              >
                Duration
              </label>
              <select
                id="offer-duration"
                value={durationMinutes}
                onChange={(e) =>
                  setDurationMinutes(Number(e.target.value) as SessionDuration)
                }
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm text-stone-800 focus:border-emerald-600 focus:bg-white focus:outline-none"
              >
                <option value={30}>30 minutes</option>
                <option value={60}>60 minutes</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="offer-cost"
                className="mb-1 block text-xs font-medium text-stone-700"
              >
                Credit Cost (1–5)
              </label>
              <input
                id="offer-cost"
                type="number"
                min={1}
                max={5}
                step={1}
                value={creditCostInput}
                onChange={(e) => setCreditCostInput(e.target.value)}
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm text-stone-900 focus:border-emerald-600 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* Slot Builder */}
          <div className="rounded-xl border border-stone-200 bg-stone-50/80 p-3.5">
            <label
              htmlFor="offer-slot-picker"
              className="mb-1.5 block text-xs font-semibold text-stone-700"
            >
              Available Time Slots (Next 7 Days)
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                id="offer-slot-picker"
                type="datetime-local"
                min={minDateTime}
                max={maxDateTime}
                value={slotInput}
                onChange={(e) => setSlotInput(e.target.value)}
                className="min-w-0 flex-1 rounded-lg border border-stone-200 bg-white px-2.5 py-2 text-xs text-stone-900 focus:border-emerald-600 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddInputSlot}
                className="inline-flex items-center justify-center gap-1 rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-stone-800 hover:bg-stone-100"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Slot
              </button>
            </div>

            <div className="mt-2 flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => handleAddPresetSlot(3)}
                className="rounded-md border border-stone-200 bg-white px-2 py-1 text-[11px] font-medium text-stone-600 hover:bg-stone-100"
              >
                +3 hrs
              </button>
              <button
                type="button"
                onClick={() => handleAddPresetSlot(24)}
                className="rounded-md border border-stone-200 bg-white px-2 py-1 text-[11px] font-medium text-stone-600 hover:bg-stone-100"
              >
                +1 day
              </button>
              <button
                type="button"
                onClick={() => handleAddPresetSlot(48)}
                className="rounded-md border border-stone-200 bg-white px-2 py-1 text-[11px] font-medium text-stone-600 hover:bg-stone-100"
              >
                +2 days
              </button>
            </div>

            {slotTimestamps.length === 0 ? (
              <p className="mt-2.5 text-xs text-stone-500">
                Add at least one future time slot before publishing.
              </p>
            ) : (
              <ul className="mt-3 space-y-1.5">
                {slotTimestamps.map((ts) => (
                  <li
                    key={ts}
                    className="flex items-center justify-between gap-2 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs text-stone-800"
                  >
                    <span>
                      {formatSlotRange(ts, ts + durationMinutes * 60 * 1000)}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setSlotTimestamps((prev) =>
                          prev.filter((item) => item !== ts)
                        )
                      }
                      aria-label="Remove slot"
                      className="rounded p-1 text-stone-400 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {formError ? (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <span>{formError}</span>
            </div>
          ) : null}

          <button
            type="submit"
            className="w-full rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-800"
          >
            Publish Skill Offer
          </button>
        </form>
      </section>

      {/* Right: Bookings Received + My Offers */}
      <div className="space-y-6 lg:col-span-7">
        <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-2xs">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-stone-900">
                Bookings Received
              </h2>
              <p className="text-xs text-stone-500">
                Sorted by session start time · Complete sessions after start to
                earn credits
              </p>
            </div>
            <StatusBadge variant="neutral">
              {receivedBookings.length} total
            </StatusBadge>
          </div>

          {receivedBookings.length === 0 ? (
            <EmptyState
              icon={GraduationCap}
              title="No bookings received yet"
              description="When students book slots on your offers, they will appear here sorted by start time."
            />
          ) : (
            <div className="space-y-3">
              {receivedBookings.map(({ booking, offer, slot, learner }) => {
                const completionCheck = canCompleteBooking(
                  booking,
                  slot,
                  activeMember.id
                );

                return (
                  <article
                    key={booking.id}
                    className="rounded-xl border border-stone-200 bg-stone-50/60 p-4"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded bg-white px-2 py-0.5 font-mono text-xs font-semibold text-stone-700 ring-1 ring-stone-200">
                            {booking.id}
                          </span>
                          <StatusBadge
                            variant={BOOKING_STATUS_BADGE[booking.status]}
                          >
                            {booking.status}
                          </StatusBadge>
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                            <Coins className="h-3.5 w-3.5" />+
                            {booking.creditAmount} cr
                          </span>
                        </div>

                        <h3 className="truncate text-sm font-semibold text-stone-900">
                          {offer?.title ?? booking.offerId}
                        </h3>

                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-stone-600">
                          <span className="inline-flex items-center gap-1">
                            <User className="h-3.5 w-3.5 text-stone-400" />
                            Learner:{' '}
                            <strong>{learner?.name ?? 'Unknown'}</strong>
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5 text-stone-400" />
                            {slot
                              ? formatSlotRange(slot.startTime, slot.endTime)
                              : 'Slot unavailable'}
                          </span>
                        </div>
                      </div>

                      <div className="shrink-0">
                        {booking.status === 'Booked' ? (
                          <div className="flex flex-col items-start gap-1 sm:items-end">
                            <button
                              type="button"
                              disabled={!completionCheck.allowed}
                              onClick={() =>
                                setPendingComplete({
                                  booking,
                                  offerTitle: offer?.title ?? booking.offerId,
                                  learnerName: learner?.name ?? 'Learner',
                                })
                              }
                              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                                completionCheck.allowed
                                  ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                                  : 'cursor-not-allowed border border-stone-200 bg-stone-100 text-stone-400'
                              }`}
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Mark as Completed
                            </button>
                            {!completionCheck.allowed &&
                            completionCheck.reason ? (
                              <span className="max-w-52 text-[11px] text-stone-500 sm:text-right">
                                {completionCheck.reason}
                              </span>
                            ) : null}
                          </div>
                        ) : booking.status === 'Completed' ? (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                            <CheckCircle2 className="h-4 w-4" />
                            Credits earned
                          </span>
                        ) : (
                          <span className="text-xs text-stone-500">
                            Cancelled by learner
                          </span>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* My Published Offers */}
        <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-2xs">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-stone-900">
              My Published Offers ({myOffers.length})
            </h2>
            <span className="text-xs text-stone-500">
              Owned by {activeMember.name}
            </span>
          </div>

          {myOffers.length === 0 ? (
            <p className="text-sm text-stone-500">
              You have not published any offers yet. Use the form to create one.
            </p>
          ) : (
            <ul className="divide-y divide-stone-100">
              {myOffers.map((offer) => {
                const availability = getOfferAvailability(state, offer.id);
                return (
                  <li
                    key={offer.id}
                    className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-stone-900">
                        {offer.title}
                      </p>
                      <p className="text-xs text-stone-500">
                        {offer.category} · {offer.difficulty} ·{' '}
                        {offer.durationMinutes}m · {offer.creditCost} cr
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {offer.ratingCount > 0 ? (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-stone-700">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                          {offer.ratingAverage.toFixed(1)}
                        </span>
                      ) : null}
                      <StatusBadge
                        variant={
                          availability.isFullyBooked ? 'rose' : 'emerald'
                        }
                      >
                        {availability.isFullyBooked
                          ? 'Fully Booked'
                          : `${availability.availableCount} open`}
                      </StatusBadge>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      <ConfirmDialog
        open={pendingComplete !== null}
        title="Mark session as completed?"
        description={
          pendingComplete ? (
            <p>
              Confirm that{' '}
              <strong>{pendingComplete.offerTitle}</strong> with{' '}
              <strong>{pendingComplete.learnerName}</strong> (
              <span className="font-mono">{pendingComplete.booking.id}</span>)
              has taken place.{' '}
              <strong className="text-emerald-700">
                +{pendingComplete.booking.creditAmount} credit(s)
              </strong>{' '}
              will be credited to your wallet immediately.
            </p>
          ) : null
        }
        confirmLabel={
          pendingComplete
            ? `Complete & Earn +${pendingComplete.booking.creditAmount} cr`
            : 'Confirm'
        }
        onConfirm={() => {
          if (pendingComplete) {
            completeBooking(pendingComplete.booking.id);
            setPendingComplete(null);
          }
        }}
        onCancel={() => setPendingComplete(null)}
      />
    </div>
  );
}
