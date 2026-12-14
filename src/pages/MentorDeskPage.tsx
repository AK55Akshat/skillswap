import { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Coins,
  Flame,
  GraduationCap,
  Layers,
  Plus,
  Sparkles,
  Star,
  TrendingUp,
  User,
} from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import {
  canCompleteBooking,
  getMentorDashboardStats,
  getOfferAvailability,
} from '../domain/engine.ts';
import type { Booking, BookingStatus } from '../domain/types.ts';
import {
  formatDateTime,
  formatSessionDateParts,
  formatTimeUntilSession,
} from '../utils/format.ts';
import { TeachSkillModal } from '../components/mentor/TeachSkillModal.tsx';
import { SharinganMark } from '../components/naruto/SharinganMark.tsx';
import { AnimatedNumber } from '../components/shared/AnimatedNumber.tsx';
import { ConfirmDialog } from '../components/shared/ConfirmDialog.tsx';
import { EmptyState } from '../components/shared/EmptyState.tsx';
import { StatusBadge } from '../components/shared/StatusBadge.tsx';

type SessionFilter = 'All' | 'Upcoming' | 'Completed' | 'Cancelled';

const SESSION_STATUS_LABEL: Record<BookingStatus, string> = {
  Booked: 'Upcoming',
  Completed: 'Completed',
  Cancelled: 'Cancelled',
};

const SESSION_STATUS_BADGE: Record<
  BookingStatus,
  'indigo' | 'emerald' | 'stone'
> = {
  Booked: 'indigo',
  Completed: 'emerald',
  Cancelled: 'stone',
};

export function MentorDeskPage() {
  const { state, activeMember, completeBooking } = useApp();

  const [sessionFilter, setSessionFilter] = useState<SessionFilter>('All');
  const [teachModalOpen, setTeachModalOpen] = useState(false);
  const [pendingComplete, setPendingComplete] = useState<{
    booking: Booking;
    offerTitle: string;
    learnerName: string;
  } | null>(null);

  useEffect(() => {
    setPendingComplete(null);
    setTeachModalOpen(false);
    setSessionFilter('All');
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

  const stats = useMemo(
    () => getMentorDashboardStats(state, activeMember.id),
    [activeMember.id, state]
  );

  const myOffers = useMemo(
    () => state.offers.filter((offer) => offer.mentorId === activeMember.id),
    [activeMember.id, state.offers]
  );

  const offerBookingCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const booking of state.bookings) {
      if (booking.mentorId !== activeMember.id) continue;
      if (booking.status === 'Cancelled') continue;
      counts.set(booking.offerId, (counts.get(booking.offerId) ?? 0) + 1);
    }
    return counts;
  }, [activeMember.id, state.bookings]);

  const teachingSessions = useMemo(() => {
    return state.bookings
      .filter((b) => b.mentorId === activeMember.id)
      .map((booking) => ({
        booking,
        offer: offersById.get(booking.offerId),
        slot: slotsById.get(booking.slotId),
        learner: membersById.get(booking.learnerId),
      }))
      .sort((a, b) => {
        // Prioritize Upcoming (Booked) sessions first, sorted earliest-first; then others newest-first
        const aBooked = a.booking.status === 'Booked';
        const bBooked = b.booking.status === 'Booked';
        if (aBooked !== bBooked) return aBooked ? -1 : 1;
        if (aBooked && bBooked) {
          return (a.slot?.startTime ?? 0) - (b.slot?.startTime ?? 0);
        }
        return (b.slot?.startTime ?? 0) - (a.slot?.startTime ?? 0);
      });
  }, [activeMember.id, membersById, offersById, slotsById, state.bookings]);

  const filterCounts = useMemo(
    () => ({
      All: teachingSessions.length,
      Upcoming: teachingSessions.filter((s) => s.booking.status === 'Booked')
        .length,
      Completed: teachingSessions.filter(
        (s) => s.booking.status === 'Completed'
      ).length,
      Cancelled: teachingSessions.filter(
        (s) => s.booking.status === 'Cancelled'
      ).length,
    }),
    [teachingSessions]
  );

  const filteredSessions = useMemo(() => {
    if (sessionFilter === 'All') return teachingSessions;
    const statusTarget: BookingStatus =
      sessionFilter === 'Upcoming'
        ? 'Booked'
        : sessionFilter === 'Completed'
          ? 'Completed'
          : 'Cancelled';
    return teachingSessions.filter(
      (item) => item.booking.status === statusTarget
    );
  }, [sessionFilter, teachingSessions]);

  const maxBreakdownCredits = useMemo(
    () =>
      Math.max(
        1,
        ...stats.offerEarningsBreakdown.map((item) => item.creditsEarned)
      ),
    [stats.offerEarningsBreakdown]
  );

  const filters: SessionFilter[] = [
    'All',
    'Upcoming',
    'Completed',
    'Cancelled',
  ];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="rounded-2xl border border-indigo-400/30 bg-[#151C2B]/90 px-5 py-5 text-[#F8FAFC] shadow-lg shadow-slate-950/25">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#F97316] to-[#EA580C] text-white shadow-[0_0_18px_rgba(249,115,22,0.35)]">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold tracking-tight text-[#F8FAFC] sm:text-xl">
                  My Mentor Desk
                </h2>
                <span className="hidden rounded-full border border-sky-400/35 bg-indigo-500/20 px-2.5 py-0.5 text-[11px] font-medium text-sky-200 sm:inline-flex">
                  Sensei Dashboard
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-300 sm:text-sm">
                Your teaching journey, sessions and earnings in one place.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setTeachModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#38BDF8] px-4 py-2 text-xs font-semibold text-white shadow-[0_4px_16px_rgba(56,189,248,0.28)] transition-all duration-150 hover:brightness-110 active:scale-[0.98]"
          >
            <Plus className="h-4 w-4" />
            <span>Teach a Skill</span>
          </button>
        </div>
      </section>

      {/* 4 Animated Statistics Cards */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="group rounded-2xl border border-indigo-400/25 bg-[#151C2B]/95 p-5 text-[#F8FAFC] shadow-md shadow-slate-950/20 transition-all duration-150 hover:-translate-y-0.5 hover:border-[#38BDF8]/60 hover:shadow-[0_10px_28px_rgba(56,189,248,0.18)]">
          <div className="flex items-center justify-between text-xs font-medium text-slate-300">
            <span>Total Sessions Taught</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-400/25">
              <Award className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-bold tracking-tight text-white">
            <AnimatedNumber value={stats.totalSessionsTaught} />
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Completed classes as Sensei
          </p>
        </div>

        <div className="group rounded-2xl border border-indigo-400/25 bg-[#151C2B]/95 p-5 text-[#F8FAFC] shadow-md shadow-slate-950/20 transition-all duration-150 hover:-translate-y-0.5 hover:border-[#38BDF8]/60 hover:shadow-[0_10px_28px_rgba(56,189,248,0.18)]">
          <div className="flex items-center justify-between text-xs font-medium text-slate-300">
            <span>Total Credits Earned</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/15 text-[#38BDF8] ring-1 ring-sky-400/30">
              <Coins className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-bold tracking-tight text-white">
            +<AnimatedNumber value={stats.totalCreditsEarned} />{' '}
            <span className="text-sm font-normal text-slate-400">cr</span>
          </p>
          <p className="mt-1 text-xs text-sky-300/90">
            Verified from ledger payouts
          </p>
        </div>

        <div className="group rounded-2xl border border-indigo-400/25 bg-[#151C2B]/95 p-5 text-[#F8FAFC] shadow-md shadow-slate-950/20 transition-all duration-150 hover:-translate-y-0.5 hover:border-indigo-400/70 hover:shadow-[0_10px_28px_rgba(99,102,241,0.22)]">
          <div className="flex items-center justify-between text-xs font-medium text-slate-300">
            <span>Upcoming Sessions</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/20 text-indigo-300 ring-1 ring-indigo-400/30">
              <Calendar className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-bold tracking-tight text-white">
            <AnimatedNumber value={stats.upcomingSessionsCount} />
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {stats.readyToCompleteCount > 0
              ? `+ ${stats.readyToCompleteCount} awaiting completion`
              : 'Future confirmed bookings'}
          </p>
        </div>

        <div className="group rounded-2xl border border-indigo-400/25 bg-[#151C2B]/95 p-5 text-[#F8FAFC] shadow-md shadow-slate-950/20 transition-all duration-150 hover:-translate-y-0.5 hover:border-[#F97316]/60 hover:shadow-[0_10px_28px_rgba(249,115,22,0.18)]">
          <div className="flex items-center justify-between text-xs font-medium text-slate-300">
            <span>Active Skill Offers</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F97316]/15 text-amber-300 ring-1 ring-[#F97316]/30">
              <BookOpen className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-bold tracking-tight text-white">
            <AnimatedNumber value={stats.activeSkillOffersCount} />
          </p>
          <p className="mt-1 text-xs text-slate-400">
            of {stats.totalPublishedOffersCount} published offer
            {stats.totalPublishedOffersCount === 1 ? '' : 's'}
          </p>
        </div>
      </section>

      {/* Prominent "Ready to become a Sensei?" CTA Card */}
      <section className="relative overflow-hidden rounded-2xl border border-[#38BDF8]/40 bg-gradient-to-r from-[#101827] via-[#151C2B] to-[#1E1B4B] p-6 text-[#F8FAFC] shadow-[0_14px_38px_rgba(56,189,248,0.14)]">
        {/* Subtle chakra energy accents */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 -right-12 h-44 w-44 rounded-full opacity-35"
          style={{
            background:
              'radial-gradient(circle, rgba(56,189,248,0.45) 0%, rgba(99,102,241,0.18) 55%, transparent 75%)',
          }}
        />
        <span
          aria-hidden="true"
          className="animate-chakra-rise pointer-events-none absolute right-24 bottom-2 h-2 w-2 rounded-full bg-[#38BDF8]"
        />
        <span
          aria-hidden="true"
          className="animate-chakra-rise pointer-events-none absolute right-40 bottom-4 h-1.5 w-1.5 rounded-full bg-[#F97316] [animation-delay:1.8s]"
        />

        <div className="relative flex flex-col items-start justify-between gap-5 md:flex-row md:items-center">
          <div className="flex items-start gap-4">
            <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#F97316]/40 bg-[#F97316]/15 text-[#F97316] shadow-inner sm:flex">
              <Flame className="h-6 w-6" />
            </div>
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[#F97316]/40 bg-[#F97316]/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-200">
                <Sparkles className="h-3 w-3" />
                <span>Mentor Recruitment</span>
              </div>
              <h3 className="text-xl font-bold tracking-tight text-white">
                Ready to become a Sensei?
              </h3>
              <p className="max-w-xl text-sm text-slate-300">
                Share your knowledge with the Hidden Leaf community and earn
                Chakra Credits.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setTeachModalOpen(true)}
            className="inline-flex shrink-0 items-center gap-2.5 rounded-xl border border-sky-300/40 bg-gradient-to-r from-[#6366F1] via-indigo-500 to-[#38BDF8] px-6 py-3 text-sm font-bold text-white shadow-[0_8px_24px_rgba(99,102,241,0.4)] transition-all duration-150 hover:-translate-y-0.5 hover:brightness-110 active:scale-[0.98]"
          >
            <SharinganMark size={16} spin="none" />
            <span>+ Teach a Skill</span>
          </button>
        </div>
      </section>

      {/* Main Two-Column Grid: My Teaching Sessions + My Chakra Earnings */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* My Teaching Sessions */}
        <section className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC]/95 p-5 text-slate-900 shadow-lg shadow-slate-950/20 lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                My Teaching Sessions
              </h3>
              <p className="text-xs text-slate-500">
                All learner bookings for {activeMember.name}&apos;s offers
              </p>
            </div>

            <div
              className="inline-flex flex-wrap gap-1 rounded-xl bg-slate-200/75 p-1"
              role="tablist"
              aria-label="Filter teaching sessions"
            >
              {filters.map((filter) => {
                const isActive = sessionFilter === filter;
                return (
                  <button
                    key={filter}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSessionFilter(filter)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-all duration-150 active:scale-[0.98] ${
                      isActive
                        ? 'bg-white text-slate-900 shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <span>{filter}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                        isActive
                          ? 'bg-indigo-50 text-indigo-700'
                          : 'bg-white/70 text-slate-600'
                      }`}
                    >
                      {filterCounts[filter]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div key={sessionFilter} className="animate-page-enter">
            {filteredSessions.length === 0 ? (
              <EmptyState
                icon={GraduationCap}
                title={
                  teachingSessions.length === 0
                    ? 'No teaching sessions yet'
                    : `No ${sessionFilter.toLowerCase()} teaching sessions`
                }
                description={
                  teachingSessions.length === 0
                    ? 'Publish your first skill offer to start mentoring fellow students and earning Chakra Credits.'
                    : `Switch filters or publish a new skill offer to attract more learners.`
                }
                action={
                  <button
                    type="button"
                    onClick={() => setTeachModalOpen(true)}
                    className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition-all duration-150 hover:bg-indigo-700 active:scale-[0.98]"
                  >
                    + Teach a Skill
                  </button>
                }
              />
            ) : (
              <div className="space-y-3">
                {filteredSessions.map(({ booking, offer, slot, learner }) => {
                  const completionCheck = canCompleteBooking(
                    booking,
                    slot,
                    activeMember.id
                  );
                  const dateParts = slot
                    ? formatSessionDateParts(slot.startTime)
                    : null;
                  const countdown = slot
                    ? formatTimeUntilSession(slot.startTime)
                    : null;
                  const isUpcoming = booking.status === 'Booked';

                  return (
                    <article
                      key={booking.id}
                      className={`rounded-xl border p-4 transition-all duration-150 ${
                        isUpcoming
                          ? 'border-indigo-200 bg-white shadow-sm hover:-translate-y-0.5 hover:border-indigo-400'
                          : 'border-slate-200 bg-white/85 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0 space-y-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700">
                              {booking.id}
                            </span>
                            <StatusBadge
                              variant={SESSION_STATUS_BADGE[booking.status]}
                            >
                              {isUpcoming ? (
                                <span className="mr-0.5 inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-indigo-600" />
                              ) : null}
                              {SESSION_STATUS_LABEL[booking.status]}
                            </StatusBadge>
                            {isUpcoming && countdown ? (
                              <span
                                className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                                  countdown.isPastOrStarted
                                    ? 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
                                    : 'bg-sky-50 text-sky-700 ring-1 ring-sky-200'
                                }`}
                              >
                                {countdown.label}
                              </span>
                            ) : null}
                          </div>

                          <h4 className="truncate text-sm font-semibold text-slate-900">
                            {offer?.title ?? booking.offerId}
                          </h4>

                          <div className="grid gap-x-4 gap-y-1 text-xs text-slate-600 sm:grid-cols-2">
                            <span className="inline-flex items-center gap-1.5">
                              <User className="h-3.5 w-3.5 text-slate-400" />
                              Learner:{' '}
                              <strong className="text-slate-800">
                                {learner?.name ?? 'Unknown'}
                              </strong>
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                              <Coins className="h-3.5 w-3.5 text-indigo-600" />
                              Credits:{' '}
                              <strong className="text-emerald-700">
                                +{booking.creditAmount} cr
                              </strong>
                            </span>
                            {dateParts ? (
                              <>
                                <span className="inline-flex items-center gap-1.5">
                                  <Calendar className="h-3.5 w-3.5 text-slate-400" />
                                  {dateParts.weekday}, {dateParts.date}
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                  <Clock className="h-3.5 w-3.5 text-slate-400" />
                                  {dateParts.time} ·{' '}
                                  {offer?.durationMinutes ?? 60} min
                                </span>
                              </>
                            ) : null}
                          </div>
                        </div>

                        <div className="shrink-0 sm:text-right">
                          {isUpcoming ? (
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
                                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all duration-150 ${
                                  completionCheck.allowed
                                    ? 'bg-indigo-600 text-white shadow-2xs hover:bg-indigo-700 active:scale-[0.98]'
                                    : 'cursor-not-allowed border border-slate-200 bg-slate-100 text-slate-400'
                                }`}
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                Mark as Completed
                              </button>
                              {!completionCheck.allowed &&
                              completionCheck.reason ? (
                                <span className="max-w-48 text-[11px] text-slate-500">
                                  {completionCheck.reason}
                                </span>
                              ) : null}
                            </div>
                          ) : booking.status === 'Completed' ? (
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                              <CheckCircle2 className="h-4 w-4" />
                              Paid +{booking.creditAmount} cr
                            </span>
                          ) : (
                            <span className="text-xs text-slate-500">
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
          </div>
        </section>

        {/* My Chakra Earnings */}
        <section className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC]/95 p-5 text-slate-900 shadow-lg shadow-slate-950/20 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                My Chakra Earnings
              </h3>
              <p className="text-xs text-slate-500">
                Sourced directly from your transaction ledger
              </p>
            </div>
            <TrendingUp className="h-5 w-5 text-indigo-600" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-200 bg-white p-3.5">
              <span className="text-[11px] font-medium text-slate-500">
                Total Earned
              </span>
              <p className="mt-1 text-2xl font-bold text-emerald-700">
                +<AnimatedNumber value={stats.totalCreditsEarned} />{' '}
                <span className="text-xs font-normal text-slate-500">cr</span>
              </p>
              <span className="text-[11px] text-slate-500">
                {stats.paidOutSessionsCount} paid session
                {stats.paidOutSessionsCount === 1 ? '' : 's'}
              </span>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-3.5">
              <span className="text-[11px] font-medium text-slate-500">
                Avg per Session
              </span>
              <p className="mt-1 text-2xl font-bold text-slate-900">
                {stats.averageCreditsPerSession}{' '}
                <span className="text-xs font-normal text-slate-500">cr</span>
              </p>
              <span className="text-[11px] text-slate-500">
                Pending booked: +{stats.expectedUpcomingCredits} cr
              </span>
            </div>
          </div>

          {/* Visual Breakdown by Skill Offer */}
          <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4">
            <h4 className="mb-3 text-xs font-semibold tracking-wide text-slate-600 uppercase">
              Earnings by Skill
            </h4>
            {stats.offerEarningsBreakdown.length === 0 ? (
              <p className="text-xs text-slate-500">
                Complete a teaching session to see your earnings breakdown.
              </p>
            ) : (
              <ul className="space-y-3">
                {stats.offerEarningsBreakdown.map((item) => {
                  const pct = Math.round(
                    (item.creditsEarned / maxBreakdownCredits) * 100
                  );
                  return (
                    <li key={item.offerId} className="space-y-1">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="truncate font-medium text-slate-800">
                          {item.offerTitle}
                        </span>
                        <span className="shrink-0 font-semibold text-emerald-700">
                          +{item.creditsEarned} cr ({item.sessionsCompleted}×)
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          style={{ width: `${pct}%` }}
                          className="h-full rounded-full bg-gradient-to-r from-[#6366F1] to-[#38BDF8] transition-all duration-500"
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Recent Earnings History */}
          <div className="mt-4">
            <h4 className="mb-2 text-xs font-semibold tracking-wide text-slate-600 uppercase">
              Recent Earnings History
            </h4>
            {stats.earningsHistory.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-white p-4 text-center text-xs text-slate-500">
                No mentor payouts recorded yet.
              </div>
            ) : (
              <ul className="divide-y divide-slate-200/70 rounded-xl border border-slate-200 bg-white px-3.5">
                {stats.earningsHistory.slice(0, 5).map((tx) => (
                  <li
                    key={tx.id}
                    className="flex items-center justify-between gap-3 py-2.5 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-slate-800">
                        {tx.description}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {formatDateTime(tx.createdAt)}
                        {tx.relatedBookingId
                          ? ` · ${tx.relatedBookingId}`
                          : ''}
                      </p>
                    </div>
                    <span className="shrink-0 font-semibold text-emerald-700">
                      +{tx.amount} cr
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>

      {/* My Skill Offers */}
      <section className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC]/95 p-5 text-slate-900 shadow-lg shadow-slate-950/20">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Layers className="h-4.5 w-4.5 text-indigo-600" />
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                My Skill Offers
              </h3>
              <p className="text-xs text-slate-500">
                Skills currently published by {activeMember.name}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setTeachModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-all duration-150 hover:border-indigo-300 hover:text-indigo-700 active:scale-[0.98]"
          >
            <Plus className="h-3.5 w-3.5" />
            New Offer
          </button>
        </div>

        {myOffers.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="No published skill offers yet"
            description="Click '+ Teach a Skill' to publish your first session and open slots for the next 7 days."
            action={
              <button
                type="button"
                onClick={() => setTeachModalOpen(true)}
                className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                + Teach a Skill
              </button>
            }
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {myOffers.map((offer) => {
              const availability = getOfferAvailability(state, offer.id);
              const bookingCount = offerBookingCounts.get(offer.id) ?? 0;

              return (
                <article
                  key={offer.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 transition-all duration-150 hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-sm"
                >
                  <div>
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5">
                      <StatusBadge variant="neutral">
                        {offer.category}
                      </StatusBadge>
                      <StatusBadge
                        variant={availability.isFullyBooked ? 'rose' : 'indigo'}
                      >
                        {availability.isFullyBooked
                          ? 'Fully Booked'
                          : `${availability.availableCount} slot${
                              availability.availableCount === 1 ? '' : 's'
                            } open`}
                      </StatusBadge>
                    </div>

                    <h4 className="text-sm font-semibold text-slate-900">
                      {offer.title}
                    </h4>
                    <p className="mt-1 line-clamp-2 text-xs text-slate-600">
                      {offer.description}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-600">
                    <span>
                      {offer.difficulty} · {offer.durationMinutes}m
                    </span>
                    <div className="flex items-center gap-3">
                      <span>
                        <strong>{bookingCount}</strong> booking
                        {bookingCount === 1 ? '' : 's'}
                      </span>
                      {offer.ratingCount > 0 ? (
                        <span className="inline-flex items-center gap-0.5 font-medium text-slate-700">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                          {offer.ratingAverage.toFixed(1)}
                        </span>
                      ) : null}
                      <span className="font-semibold text-indigo-600">
                        {offer.creditCost} cr
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <TeachSkillModal
        open={teachModalOpen}
        onClose={() => setTeachModalOpen(false)}
      />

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
              took place.{' '}
              <strong className="text-emerald-700">
                +{pendingComplete.booking.creditAmount} credit(s)
              </strong>{' '}
              will be added to your wallet right away.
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
