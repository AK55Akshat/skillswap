import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarCheck2,
  Clock,
  Coins,
  Star,
  User,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { calculateCancellationRefund } from '../domain/engine.ts';
import type { Booking, BookingStatus } from '../domain/types.ts';
import { formatDateTime, formatSlotRange } from '../utils/format.ts';
import { ConfirmDialog } from '../components/shared/ConfirmDialog.tsx';
import { EmptyState } from '../components/shared/EmptyState.tsx';
import { StatusBadge } from '../components/shared/StatusBadge.tsx';

const STATUS_BADGE: Record<BookingStatus, 'sky' | 'emerald' | 'stone'> = {
  Booked: 'sky',
  Completed: 'emerald',
  Cancelled: 'stone',
};

export function MySessionsPage() {
  const { state, activeMember, cancelBooking, rateBooking } = useApp();
  const [activeTab, setActiveTab] = useState<BookingStatus>('Booked');
  const [pendingCancel, setPendingCancel] = useState<{
    booking: Booking;
    offerTitle: string;
    refundAmount: number;
    isFullRefund: boolean;
  } | null>(null);
  const [draftRatings, setDraftRatings] = useState<Record<string, number>>({});

  useEffect(() => {
    setPendingCancel(null);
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

  const memberBookings = useMemo(() => {
    return state.bookings
      .filter((b) => b.learnerId === activeMember.id)
      .map((booking) => ({
        booking,
        offer: offersById.get(booking.offerId),
        slot: slotsById.get(booking.slotId),
        mentor: membersById.get(booking.mentorId),
      }))
      .sort((a, b) => (b.slot?.startTime ?? 0) - (a.slot?.startTime ?? 0));
  }, [activeMember.id, membersById, offersById, slotsById, state.bookings]);

  const counts = useMemo(
    () => ({
      Booked: memberBookings.filter((x) => x.booking.status === 'Booked')
        .length,
      Completed: memberBookings.filter((x) => x.booking.status === 'Completed')
        .length,
      Cancelled: memberBookings.filter((x) => x.booking.status === 'Cancelled')
        .length,
    }),
    [memberBookings]
  );

  const visibleBookings = memberBookings.filter(
    (item) => item.booking.status === activeTab
  );

  const tabs: { status: BookingStatus; label: string }[] = [
    { status: 'Booked', label: 'Upcoming' },
    { status: 'Completed', label: 'Completed' },
    { status: 'Cancelled', label: 'Cancelled' },
  ];

  return (
    <div className="space-y-6">
      {/* Status Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white p-3 shadow-2xs">
        <div className="flex flex-wrap gap-2" role="tablist">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.status;
            return (
              <button
                key={tab.status}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.status)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-emerald-700 text-white'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200/70'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                    isActive
                      ? 'bg-emerald-800 text-emerald-100'
                      : 'bg-white text-stone-600'
                  }`}
                >
                  {counts[tab.status]}
                </span>
              </button>
            );
          })}
        </div>

        <p className="px-2 text-xs text-stone-500">
          Cancellation policy: 100% refund ≥ 2h before start · 50% rounded down
          &lt; 2h
        </p>
      </div>

      {/* Session List */}
      {visibleBookings.length === 0 ? (
        <EmptyState
          icon={CalendarCheck2}
          title={`No ${activeTab.toLowerCase()} sessions`}
          description={
            activeTab === 'Booked'
              ? 'You have no upcoming sessions booked right now. Explore the Marketplace to schedule one.'
              : `No ${activeTab.toLowerCase()} sessions found for ${activeMember.name}.`
          }
          action={
            activeTab === 'Booked' ? (
              <Link
                to="/marketplace"
                className="inline-block rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800"
              >
                Browse Marketplace
              </Link>
            ) : undefined
          }
        />
      ) : (
        <div className="space-y-4">
          {visibleBookings.map(({ booking, offer, slot, mentor }) => {
            const selectedStar = draftRatings[booking.id] ?? 5;
            const refundPreview = slot
              ? calculateCancellationRefund(
                  booking.creditAmount,
                  slot.startTime
                )
              : null;

            return (
              <article
                key={booking.id}
                className="rounded-2xl border border-stone-200 bg-white p-5 shadow-2xs"
              >
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-stone-100 px-2 py-0.5 font-mono text-xs font-semibold text-stone-700">
                        {booking.id}
                      </span>
                      <StatusBadge variant={STATUS_BADGE[booking.status]}>
                        {booking.status}
                      </StatusBadge>
                      {offer ? (
                        <StatusBadge variant="neutral">
                          {offer.category}
                        </StatusBadge>
                      ) : null}
                    </div>

                    <h3 className="text-base font-semibold text-stone-900">
                      {offer?.title ?? 'Skill Session'}
                    </h3>

                    <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-stone-600">
                      <span className="inline-flex items-center gap-1.5">
                        <User className="h-3.5 w-3.5 text-stone-400" />
                        Mentor: <strong>{mentor?.name ?? 'Unknown'}</strong>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-stone-400" />
                        {slot
                          ? formatSlotRange(slot.startTime, slot.endTime)
                          : 'Slot unavailable'}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Coins className="h-3.5 w-3.5 text-emerald-700" />
                        Paid: <strong>{booking.creditAmount} cr</strong>
                      </span>
                    </div>

                    {booking.status === 'Cancelled' &&
                    booking.refundAmount !== null ? (
                      <p className="text-xs text-stone-500">
                        Cancelled on{' '}
                        {booking.cancelledAt
                          ? formatDateTime(booking.cancelledAt)
                          : '—'}{' '}
                        · Refunded{' '}
                        <strong className="text-stone-800">
                          {booking.refundAmount} credit
                          {booking.refundAmount === 1 ? '' : 's'}
                        </strong>
                      </p>
                    ) : null}

                    {booking.status === 'Completed' && booking.completedAt ? (
                      <p className="text-xs text-stone-500">
                        Completed on {formatDateTime(booking.completedAt)}
                      </p>
                    ) : null}
                  </div>

                  {/* Actions per status */}
                  <div className="shrink-0">
                    {booking.status === 'Booked' && refundPreview ? (
                      <div className="flex flex-col items-start gap-2 md:items-end">
                        <button
                          type="button"
                          onClick={() =>
                            setPendingCancel({
                              booking,
                              offerTitle: offer?.title ?? booking.offerId,
                              refundAmount: refundPreview.refundAmount,
                              isFullRefund: refundPreview.isFullRefund,
                            })
                          }
                          className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Cancel Session
                        </button>
                        <span className="text-[11px] text-stone-500">
                          Est. refund: {refundPreview.refundAmount} cr (
                          {refundPreview.isFullRefund
                            ? '100% refund'
                            : '50% rounded down'}
                          )
                        </span>
                      </div>
                    ) : null}

                    {booking.status === 'Completed' ? (
                      booking.rating !== null ? (
                        <div className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                          Rated {booking.rating} / 5
                        </div>
                      ) : (
                        <div className="flex flex-col gap-2 rounded-xl border border-stone-200 bg-stone-50 p-3 sm:flex-row sm:items-center">
                          <div
                            className="flex items-center gap-1"
                            role="group"
                            aria-label={`Rate ${offer?.title ?? 'session'}`}
                          >
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                type="button"
                                onClick={() =>
                                  setDraftRatings((prev) => ({
                                    ...prev,
                                    [booking.id]: star,
                                  }))
                                }
                                aria-label={`Select ${star} star${
                                  star === 1 ? '' : 's'
                                }`}
                                className="rounded p-1 transition-transform hover:scale-110"
                              >
                                <Star
                                  className={`h-4 w-4 ${
                                    star <= selectedStar
                                      ? 'fill-amber-400 text-amber-500'
                                      : 'text-stone-300'
                                  }`}
                                />
                              </button>
                            ))}
                          </div>
                          <button
                            type="button"
                            onClick={() => rateBooking(booking.id, selectedStar)}
                            className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-800"
                          >
                            Submit {selectedStar}/5
                          </button>
                        </div>
                      )
                    ) : null}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={pendingCancel !== null}
        title="Cancel this booked session?"
        description={
          pendingCancel ? (
            <div className="space-y-2">
              <p>
                You are cancelling{' '}
                <strong>{pendingCancel.offerTitle}</strong> (
                <span className="font-mono">{pendingCancel.booking.id}</span>).
              </p>
              <div className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs text-stone-700">
                <p>
                  Original payment:{' '}
                  <strong>{pendingCancel.booking.creditAmount} credits</strong>
                </p>
                <p className="mt-1">
                  Refund amount:{' '}
                  <strong className="text-emerald-700">
                    {pendingCancel.refundAmount} credit
                    {pendingCancel.refundAmount === 1 ? '' : 's'}
                  </strong>{' '}
                  (
                  {pendingCancel.isFullRefund
                    ? '100% refund — cancelled at least 2 hours before start'
                    : '50% rounded down — cancelled less than 2 hours before start'}
                  )
                </p>
                <p className="mt-1 text-stone-500">
                  The time slot will be reopened for other learners.
                </p>
              </div>
            </div>
          ) : null
        }
        confirmLabel={
          pendingCancel
            ? `Cancel & Refund ${pendingCancel.refundAmount} cr`
            : 'Confirm'
        }
        confirmTone="danger"
        onConfirm={() => {
          if (pendingCancel) {
            cancelBooking(pendingCancel.booking.id);
            setPendingCancel(null);
          }
        }}
        onCancel={() => setPendingCancel(null)}
      />
    </div>
  );
}
