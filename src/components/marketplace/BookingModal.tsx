import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Calendar, CheckCircle2, Clock, Coins, X } from 'lucide-react';
import { useApp } from '../../context/AppContext.tsx';
import {
  getActiveLearnerBookings,
  getOfferAvailability,
  validateBookingEligibility,
} from '../../domain/engine.ts';
import { MAX_ACTIVE_BOOKINGS } from '../../domain/seed.ts';
import type { Booking, Member, SkillOffer } from '../../domain/types.ts';
import { formatSlotRange } from '../../utils/format.ts';

export function BookingModal({
  offer,
  mentor,
  onClose,
}: {
  offer: SkillOffer | null;
  mentor: Member | undefined;
  onClose: () => void;
}) {
  const { state, activeMember, activeBalance, bookSession } = useApp();
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  useEffect(() => {
    setSelectedSlotId(null);
    setErrorMessage(null);
    setConfirmedBooking(null);
  }, [offer?.id]);

  useEffect(() => {
    if (!offer) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [offer, onClose]);

  if (!offer) return null;

  const availability = getOfferAvailability(state, offer.id);
  const activeCount = getActiveLearnerBookings(state, activeMember.id).length;

  const handleConfirm = () => {
    if (!selectedSlotId) {
      setErrorMessage('Please select an available time slot first.');
      return;
    }

    const result = bookSession(offer.id, selectedSlotId);
    if (result.ok && result.data) {
      setConfirmedBooking(result.data);
      setErrorMessage(null);
    } else {
      setErrorMessage(result.message);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/45 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-stone-200 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="text-xs font-medium text-emerald-700">
              {offer.category} · {offer.difficulty}
            </span>
            <h2
              id="booking-modal-title"
              className="mt-0.5 text-lg font-semibold text-stone-900"
            >
              {offer.title}
            </h2>
            <p className="mt-0.5 text-xs text-stone-500">
              Mentored by {mentor?.name ?? 'Student Mentor'} ·{' '}
              {offer.durationMinutes} min · {offer.creditCost} credit
              {offer.creditCost === 1 ? '' : 's'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking modal"
            className="rounded-lg p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {confirmedBooking ? (
          <div className="mt-6 space-y-4">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
                <div>
                  <p className="text-sm font-semibold text-emerald-900">
                    Session Booked Successfully
                  </p>
                  <p className="mt-1 text-xs text-emerald-800">
                    Unique Booking ID:{' '}
                    <span className="font-mono font-bold">
                      {confirmedBooking.id}
                    </span>
                  </p>
                  <p className="mt-1 text-xs text-emerald-800">
                    {confirmedBooking.creditAmount} credit(s) deducted from{' '}
                    {activeMember.name}&apos;s wallet.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50"
              >
                Back to Marketplace
              </button>
              <Link
                to="/sessions"
                onClick={onClose}
                className="rounded-lg bg-emerald-700 px-4 py-2 text-center text-sm font-medium text-white hover:bg-emerald-800"
              >
                Go to My Sessions
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            <div className="grid grid-cols-2 gap-2.5 rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs">
              <div className="flex items-center gap-2 text-stone-700">
                <Coins className="h-4 w-4 text-emerald-700" />
                <span>
                  Your balance: <strong>{activeBalance} cr</strong>
                </span>
              </div>
              <div className="flex items-center gap-2 text-stone-700">
                <Clock className="h-4 w-4 text-sky-700" />
                <span>
                  Active bookings:{' '}
                  <strong>
                    {activeCount}/{MAX_ACTIVE_BOOKINGS}
                  </strong>
                </span>
              </div>
            </div>

            <div>
              <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold tracking-wide text-stone-600 uppercase">
                <Calendar className="h-3.5 w-3.5" />
                Select an Available Slot (Next 7 Days)
              </h3>

              {availability.availableSlots.length === 0 ? (
                <div className="rounded-xl border border-dashed border-stone-300 p-4 text-center text-sm text-stone-600">
                  All future slots for this skill are currently booked.
                </div>
              ) : (
                <div className="space-y-2">
                  {availability.availableSlots.map((slot) => {
                    const check = validateBookingEligibility(state, {
                      learnerId: activeMember.id,
                      offerId: offer.id,
                      slotId: slot.id,
                    });
                    const isSelected = selectedSlotId === slot.id;

                    return (
                      <button
                        key={slot.id}
                        type="button"
                        onClick={() => {
                          setSelectedSlotId(slot.id);
                          setErrorMessage(check.ok ? null : check.message);
                        }}
                        className={`w-full rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                          isSelected
                            ? check.ok
                              ? 'border-emerald-600 bg-emerald-50/70 ring-1 ring-emerald-600'
                              : 'border-rose-400 bg-rose-50/70 ring-1 ring-rose-400'
                            : 'border-stone-200 bg-white hover:border-stone-300 hover:bg-stone-50'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-medium text-stone-900">
                            {formatSlotRange(slot.startTime, slot.endTime)}
                          </span>
                          <span
                            className={`text-xs font-medium ${
                              check.ok ? 'text-emerald-700' : 'text-rose-700'
                            }`}
                          >
                            {check.ok ? 'Eligible' : 'Unavailable'}
                          </span>
                        </div>
                        {!check.ok ? (
                          <p className="mt-1 text-xs text-rose-700">
                            {check.message}
                          </p>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {errorMessage ? (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-800"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                <span>{errorMessage}</span>
              </div>
            ) : null}

            <div className="flex flex-col-reverse gap-2 border-t border-stone-100 pt-4 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={availability.availableSlots.length === 0}
                onClick={handleConfirm}
                className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-stone-200 disabled:text-stone-400"
              >
                Confirm Booking ({offer.creditCost} cr)
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
