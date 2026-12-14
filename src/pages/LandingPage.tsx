import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CalendarCheck2,
  Clock,
  Coins,
  Compass,
  GraduationCap,
  Sparkles,
  UserCheck,
  Wallet,
} from 'lucide-react';
import { PARTICIPANT_ROLL_NUMBER } from '../config/constants.ts';
import { useApp } from '../context/AppContext.tsx';
import {
  getActiveLearnerBookings,
  getOfferAvailability,
} from '../domain/engine.ts';
import { MAX_ACTIVE_BOOKINGS } from '../domain/seed.ts';
import { formatSlotRange } from '../utils/format.ts';
import { StatusBadge } from '../components/shared/StatusBadge.tsx';

export function LandingPage() {
  const { state, activeMember, activeBalance, activeWalletSummary } = useApp();

  const membersById = new Map(state.members.map((m) => [m.id, m]));
  const offersById = new Map(state.offers.map((o) => [o.id, o]));
  const slotsById = new Map(state.slots.map((s) => [s.id, s]));

  const upcomingBookings = getActiveLearnerBookings(state, activeMember.id)
    .map((booking) => ({
      booking,
      offer: offersById.get(booking.offerId),
      slot: slotsById.get(booking.slotId),
      mentor: membersById.get(booking.mentorId),
    }))
    .filter((item) => item.offer && item.slot)
    .sort((a, b) => (a.slot?.startTime ?? 0) - (b.slot?.startTime ?? 0));

  const availableOffers = state.offers
    .map((offer) => ({
      offer,
      mentor: membersById.get(offer.mentorId),
      availability: getOfferAvailability(state, offer.id),
    }))
    .filter(
      (item) =>
        !item.availability.isFullyBooked &&
        item.offer.mentorId !== activeMember.id
    )
    .slice(0, 4);

  const totalOpenOffers = state.offers.filter(
    (offer) => !getOfferAvailability(state, offer.id).isFullyBooked
  ).length;

  return (
    <div className="space-y-6">
      {/* Welcome & Roll Number Banner */}
      <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-2xs">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="max-w-2xl space-y-2">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">
              <Sparkles className="h-3.5 w-3.5" />
              Peer-to-Peer Student Time Banking
            </div>
            <h2 className="text-2xl font-semibold tracking-tight text-stone-900 sm:text-3xl">
              Welcome to SkillSwap, {activeMember.name.split(' ')[0]}
            </h2>
            <p className="text-sm leading-relaxed text-stone-600 sm:text-base">
              Learn practical skills from fellow students without spending money.
              Every member starts with 10 time credits—teach sessions you know
              to earn more credits, and spend them to book 1-on-1 help.
            </p>
          </div>

          <div className="shrink-0 rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-left md:text-right">
            <span className="block text-[11px] font-semibold tracking-wider text-stone-500 uppercase">
              Participant Roll Number
            </span>
            <span
              data-testid="participant-roll-number"
              className="mt-0.5 block font-mono text-lg font-bold tracking-tight text-stone-900"
            >
              {PARTICIPANT_ROLL_NUMBER}
            </span>
          </div>
        </div>

        {/* Teach -> Earn Credits -> Learn */}
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-stone-200/80 bg-stone-50/70 p-4">
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-stone-900">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-700 text-xs font-bold text-white">
                1
              </span>
              Teach a Skill
            </div>
            <p className="text-xs leading-relaxed text-stone-600">
              Publish a 30 or 60-minute session on Mentor Desk and open time
              slots across the next 7 days.
            </p>
          </div>

          <div className="rounded-xl border border-stone-200/80 bg-stone-50/70 p-4">
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-stone-900">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-700 text-xs font-bold text-white">
                2
              </span>
              Earn Time Credits
            </div>
            <p className="text-xs leading-relaxed text-stone-600">
              Mark completed sessions after their start time to receive 1–5
              credits straight into your reconciled wallet.
            </p>
          </div>

          <div className="rounded-xl border border-stone-200/80 bg-stone-50/70 p-4">
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-stone-900">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-700 text-xs font-bold text-white">
                3
              </span>
              Learn from Peers
            </div>
            <p className="text-xs leading-relaxed text-stone-600">
              Browse the Marketplace, book an open slot, and rate completed
              mentors to help other students choose.
            </p>
          </div>
        </div>
      </section>

      {/* Active Member & Quick Stats */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-medium text-stone-500">
            <span>Active Member</span>
            <UserCheck className="h-4 w-4 text-stone-400" />
          </div>
          <p className="mt-2 truncate text-base font-semibold text-stone-900">
            {activeMember.name}
          </p>
          <p className="mt-1 truncate text-xs text-stone-500">
            {activeMember.headline}
          </p>
        </div>

        <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-medium text-stone-500">
            <span>Credit Balance</span>
            <Coins className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-stone-900">
            {activeBalance}{' '}
            <span className="text-sm font-normal text-stone-500">credits</span>
          </p>
          <p className="mt-1 text-xs text-emerald-700">
            {activeWalletSummary.totalEarned} earned ·{' '}
            {activeWalletSummary.totalSpent} spent
          </p>
        </div>

        <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-medium text-stone-500">
            <span>Active Bookings</span>
            <CalendarCheck2 className="h-4 w-4 text-sky-600" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-stone-900">
            {upcomingBookings.length}{' '}
            <span className="text-sm font-normal text-stone-500">
              / {MAX_ACTIVE_BOOKINGS} max
            </span>
          </p>
          <p className="mt-1 text-xs text-stone-500">
            Booked sessions awaiting completion
          </p>
        </div>

        <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-medium text-stone-500">
            <span>Open Marketplace Skills</span>
            <BookOpen className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-stone-900">
            {totalOpenOffers}{' '}
            <span className="text-sm font-normal text-stone-500">
              of {state.offers.length}
            </span>
          </p>
          <p className="mt-1 text-xs text-stone-500">
            Offers with open 7-day slots
          </p>
        </div>
      </section>

      {/* Quick Navigation Cards */}
      <section>
        <h3 className="mb-3 text-sm font-semibold text-stone-900">
          Quick Navigation
        </h3>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Link
            to="/marketplace"
            className="group rounded-xl border border-stone-200 bg-white p-4 transition-colors hover:border-emerald-300 hover:bg-emerald-50/30"
          >
            <div className="flex items-center justify-between">
              <Compass className="h-5 w-5 text-emerald-700" />
              <ArrowRight className="h-4 w-4 text-stone-400 transition-transform group-hover:translate-x-0.5 group-hover:text-emerald-700" />
            </div>
            <p className="mt-3 text-sm font-semibold text-stone-900">
              Browse Marketplace
            </p>
            <p className="mt-1 text-xs text-stone-600">
              Search {state.offers.length} peer offers by category, level, or
              cost.
            </p>
          </Link>

          <Link
            to="/wallet"
            className="group rounded-xl border border-stone-200 bg-white p-4 transition-colors hover:border-emerald-300 hover:bg-emerald-50/30"
          >
            <div className="flex items-center justify-between">
              <Wallet className="h-5 w-5 text-emerald-700" />
              <ArrowRight className="h-4 w-4 text-stone-400 transition-transform group-hover:translate-x-0.5 group-hover:text-emerald-700" />
            </div>
            <p className="mt-3 text-sm font-semibold text-stone-900">
              Credit Wallet
            </p>
            <p className="mt-1 text-xs text-stone-600">
              Inspect your {activeBalance}-credit balance and full ledger.
            </p>
          </Link>

          <Link
            to="/sessions"
            className="group rounded-xl border border-stone-200 bg-white p-4 transition-colors hover:border-emerald-300 hover:bg-emerald-50/30"
          >
            <div className="flex items-center justify-between">
              <CalendarCheck2 className="h-5 w-5 text-emerald-700" />
              <ArrowRight className="h-4 w-4 text-stone-400 transition-transform group-hover:translate-x-0.5 group-hover:text-emerald-700" />
            </div>
            <p className="mt-3 text-sm font-semibold text-stone-900">
              My Sessions
            </p>
            <p className="mt-1 text-xs text-stone-600">
              Manage upcoming bookings, cancellations, and mentor ratings.
            </p>
          </Link>

          <Link
            to="/mentor"
            className="group rounded-xl border border-stone-200 bg-white p-4 transition-colors hover:border-emerald-300 hover:bg-emerald-50/30"
          >
            <div className="flex items-center justify-between">
              <GraduationCap className="h-5 w-5 text-emerald-700" />
              <ArrowRight className="h-4 w-4 text-stone-400 transition-transform group-hover:translate-x-0.5 group-hover:text-emerald-700" />
            </div>
            <p className="mt-3 text-sm font-semibold text-stone-900">
              Mentor Desk
            </p>
            <p className="mt-1 text-xs text-stone-600">
              Publish a new skill offer or complete sessions to earn credits.
            </p>
          </Link>
        </div>
      </section>

      {/* Two-Column Summaries */}
      <section className="grid gap-6 lg:grid-cols-2">
        {/* Upcoming Sessions Summary */}
        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-2xs">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-stone-900">
                Your Upcoming Sessions
              </h3>
              <p className="text-xs text-stone-500">
                Active learner bookings for {activeMember.name}
              </p>
            </div>
            <Link
              to="/sessions"
              className="text-xs font-medium text-emerald-700 hover:text-emerald-800"
            >
              View all →
            </Link>
          </div>

          {upcomingBookings.length === 0 ? (
            <div className="rounded-xl border border-dashed border-stone-200 bg-stone-50/60 p-5 text-center">
              <p className="text-sm font-medium text-stone-700">
                No upcoming booked sessions
              </p>
              <p className="mt-1 text-xs text-stone-500">
                Head to the Marketplace to book a session using your{' '}
                {activeBalance} credits.
              </p>
            </div>
          ) : (
            <ul className="space-y-3">
              {upcomingBookings.slice(0, 3).map(({ booking, offer, slot, mentor }) => (
                <li
                  key={booking.id}
                  className="flex flex-col gap-2 rounded-xl border border-stone-200/80 bg-stone-50/60 p-3.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] font-semibold text-stone-500">
                        {booking.id}
                      </span>
                      <StatusBadge variant="sky">{booking.status}</StatusBadge>
                    </div>
                    <p className="mt-1 truncate text-sm font-medium text-stone-900">
                      {offer?.title}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-xs text-stone-600">
                      <Clock className="h-3.5 w-3.5 text-stone-400" />
                      {slot ? formatSlotRange(slot.startTime, slot.endTime) : ''}
                    </p>
                  </div>
                  <div className="shrink-0 text-left sm:text-right">
                    <span className="block text-xs font-medium text-stone-700">
                      Mentor: {mentor?.name}
                    </span>
                    <span className="text-xs text-stone-500">
                      {booking.creditAmount} credits paid
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Available Skills Summary */}
        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-2xs">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-stone-900">
                Available Skills to Learn
              </h3>
              <p className="text-xs text-stone-500">
                Ready to book from other students right now
              </p>
            </div>
            <Link
              to="/marketplace"
              className="text-xs font-medium text-emerald-700 hover:text-emerald-800"
            >
              Explore marketplace →
            </Link>
          </div>

          {availableOffers.length === 0 ? (
            <div className="rounded-xl border border-dashed border-stone-200 bg-stone-50/60 p-5 text-center">
              <p className="text-sm font-medium text-stone-700">
                No external offers currently open
              </p>
              <p className="mt-1 text-xs text-stone-500">
                Switch demo members or create new offers on Mentor Desk.
              </p>
            </div>
          ) : (
            <ul className="space-y-3">
              {availableOffers.map(({ offer, mentor, availability }) => (
                <li
                  key={offer.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-stone-200/80 bg-stone-50/60 p-3.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-stone-900">
                      {offer.title}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-stone-600">
                      {mentor?.name} · {offer.category} · {offer.difficulty} ·{' '}
                      {offer.durationMinutes}m
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <span className="block text-sm font-semibold text-emerald-700">
                      {offer.creditCost} cr
                    </span>
                    <span className="text-[11px] text-stone-500">
                      {availability.availableCount} slot
                      {availability.availableCount === 1 ? '' : 's'}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
