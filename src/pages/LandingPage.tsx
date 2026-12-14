import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CalendarCheck2,
  Clock,
  Coins,
  Compass,
  GraduationCap,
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
import { KakashiHeroArt } from '../components/naruto/KakashiHeroArt.tsx';
import { SharinganMark } from '../components/naruto/SharinganMark.tsx';
import { AnimatedNumber } from '../components/shared/AnimatedNumber.tsx';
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
      {/* Kakashi Cinematic Hero */}
      <section className="relative overflow-hidden rounded-2xl border border-indigo-400/35 bg-gradient-to-br from-[#101827]/95 via-[#151C2B]/95 to-[#1E1B4B]/90 p-6 text-[#F8FAFC] shadow-[0_18px_45px_rgba(15,23,42,0.45)] sm:p-8">
        <div className="grid items-center gap-6 md:grid-cols-12">
          <div className="space-y-5 md:col-span-7">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/35 bg-indigo-500/20 px-3 py-1 text-xs font-semibold text-sky-200">
                <SharinganMark size={15} spin="none" />
                <span>Hidden Leaf Academy</span>
              </div>

              <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-[#F97316]/15 px-3 py-1 text-xs text-amber-200">
                <span className="font-medium text-amber-300/90">Roll No:</span>
                <span
                  data-testid="participant-roll-number"
                  className="font-mono font-bold tracking-wide text-[#F8FAFC]"
                >
                  {PARTICIPANT_ROLL_NUMBER}
                </span>
              </div>
            </div>

            <div className="space-y-2.5">
              <h2 className="text-2xl font-extrabold tracking-tight text-[#F8FAFC] sm:text-3xl lg:text-4xl">
                WELCOME TO THE HIDDEN LEAF ACADEMY
              </h2>
              <p className="text-base font-medium text-sky-200/95 sm:text-lg">
                Learn a skill. Share your knowledge. Grow together.
              </p>
              <p className="max-w-xl text-sm leading-relaxed text-slate-300">
                Welcome back, <strong className="text-white">{activeMember.name}</strong>.
                Every student starts with 10 Chakra Credits—book 1-on-1 training
                sessions from peers or teach on Mentor Desk to earn more.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/marketplace"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#38BDF8] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_6px_20px_rgba(56,189,248,0.32)] transition-all duration-150 hover:brightness-110 active:scale-[0.98]"
              >
                <span>Explore Skills</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/mentor"
                className="inline-flex items-center gap-2 rounded-xl border border-[#F97316]/60 bg-[#F97316]/15 px-5 py-2.5 text-sm font-semibold text-amber-100 transition-all duration-150 hover:bg-[#F97316]/25 active:scale-[0.98]"
              >
                <span>Become a Mentor</span>
              </Link>
              <div className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-[#101827]/80 px-3.5 py-2 text-xs font-semibold text-sky-200">
                <Coins className="h-4 w-4 text-[#38BDF8]" />
                <span>
                  Balance: <AnimatedNumber value={activeBalance} /> cr
                </span>
              </div>
            </div>
          </div>

          <div className="flex justify-center md:col-span-5 md:justify-end">
            <KakashiHeroArt />
          </div>
        </div>
      </section>

      {/* Teach -> Earn Credits -> Learn (Readable Light Card) */}
      <section className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC]/95 p-5 text-slate-900 shadow-lg shadow-slate-950/20">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-slate-900">
            How SkillSwap Works
          </h3>
          <span className="text-xs text-slate-500">
            Simple peer-to-peer time banking
          </span>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-slate-900">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">
                1
              </span>
              Teach a Skill
            </div>
            <p className="text-xs leading-relaxed text-slate-600">
              Publish a 30 or 60-minute session on Mentor Desk with open time
              slots over the next 7 days.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-slate-900">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">
                2
              </span>
              Earn Time Credits
            </div>
            <p className="text-xs leading-relaxed text-slate-600">
              Mark sessions finished after they start to earn 1–5 Chakra
              Credits straight into your wallet.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-slate-900">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">
                3
              </span>
              Learn from Peers
            </div>
            <p className="text-xs leading-relaxed text-slate-600">
              Browse the Mission Board, reserve an open slot in one click, and
              rate your mentor afterward.
            </p>
          </div>
        </div>
      </section>

      {/* Active Member & Quick Stats */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC]/95 p-4 text-slate-900 shadow-md shadow-slate-950/15">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Active Shinobi</span>
            <UserCheck className="h-4 w-4 text-slate-400" />
          </div>
          <p className="mt-2 truncate text-base font-semibold text-slate-900">
            {activeMember.name}
          </p>
          <p className="mt-1 truncate text-xs text-slate-500">
            {activeMember.headline}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC]/95 p-4 text-slate-900 shadow-md shadow-slate-950/15">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Chakra Credits</span>
            <Coins className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
            <AnimatedNumber value={activeBalance} />{' '}
            <span className="text-sm font-normal text-slate-500">credits</span>
          </p>
          <p className="mt-1 text-xs text-indigo-600">
            +{activeWalletSummary.totalEarned} earned · -
            {activeWalletSummary.totalSpent} spent
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC]/95 p-4 text-slate-900 shadow-md shadow-slate-950/15">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Training Bookings</span>
            <CalendarCheck2 className="h-4 w-4 text-sky-600" />
          </div>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
            {upcomingBookings.length}{' '}
            <span className="text-sm font-normal text-slate-500">
              / {MAX_ACTIVE_BOOKINGS} max
            </span>
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Active booked sessions
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC]/95 p-4 text-slate-900 shadow-md shadow-slate-950/15">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Open Missions</span>
            <BookOpen className="h-4 w-4 text-orange-500" />
          </div>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
            {totalOpenOffers}{' '}
            <span className="text-sm font-normal text-slate-500">
              of {state.offers.length}
            </span>
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Skills open in the next 7 days
          </p>
        </div>
      </section>

      {/* Quick Actions */}
      <section>
        <h3 className="mb-3 text-sm font-semibold text-slate-200">
          Quick Actions
        </h3>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Link
            to="/marketplace"
            className="group rounded-2xl border border-slate-200/80 bg-[#F8FAFC]/95 p-4 text-slate-900 shadow-md shadow-slate-950/15 transition-all duration-150 hover:-translate-y-0.5 hover:border-sky-400 hover:shadow-[0_8px_24px_rgba(56,189,248,0.2)]"
          >
            <div className="flex items-center justify-between">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <Compass className="h-4.5 w-4.5" />
              </div>
              <ArrowRight className="h-4 w-4 text-slate-400 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-indigo-600" />
            </div>
            <p className="mt-3 text-sm font-semibold text-slate-900">
              Mission Board
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Search {state.offers.length} student skills and book a slot.
            </p>
          </Link>

          <Link
            to="/wallet"
            className="group rounded-2xl border border-slate-200/80 bg-[#F8FAFC]/95 p-4 text-slate-900 shadow-md shadow-slate-950/15 transition-all duration-150 hover:-translate-y-0.5 hover:border-sky-400 hover:shadow-[0_8px_24px_rgba(56,189,248,0.2)]"
          >
            <div className="flex items-center justify-between">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <Wallet className="h-4.5 w-4.5" />
              </div>
              <ArrowRight className="h-4 w-4 text-slate-400 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-indigo-600" />
            </div>
            <p className="mt-3 text-sm font-semibold text-slate-900">
              Chakra Credits
            </p>
            <p className="mt-1 text-xs text-slate-600">
              View your {activeBalance} credits and ledger history.
            </p>
          </Link>

          <Link
            to="/sessions"
            className="group rounded-2xl border border-slate-200/80 bg-[#F8FAFC]/95 p-4 text-slate-900 shadow-md shadow-slate-950/15 transition-all duration-150 hover:-translate-y-0.5 hover:border-sky-400 hover:shadow-[0_8px_24px_rgba(56,189,248,0.2)]"
          >
            <div className="flex items-center justify-between">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <CalendarCheck2 className="h-4.5 w-4.5" />
              </div>
              <ArrowRight className="h-4 w-4 text-slate-400 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-indigo-600" />
            </div>
            <p className="mt-3 text-sm font-semibold text-slate-900">
              Training Sessions
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Manage upcoming bookings, cancellations, and ratings.
            </p>
          </Link>

          <Link
            to="/mentor"
            className="group rounded-2xl border border-slate-200/80 bg-[#F8FAFC]/95 p-4 text-slate-900 shadow-md shadow-slate-950/15 transition-all duration-150 hover:-translate-y-0.5 hover:border-orange-300 hover:shadow-[0_8px_24px_rgba(249,115,22,0.18)]"
          >
            <div className="flex items-center justify-between">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-50 text-[#F97316]">
                <GraduationCap className="h-4.5 w-4.5" />
              </div>
              <ArrowRight className="h-4 w-4 text-slate-400 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[#F97316]" />
            </div>
            <p className="mt-3 text-sm font-semibold text-slate-900">
              Become a Sensei
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Publish a new skill offer or complete classes to earn.
            </p>
          </Link>
        </div>
      </section>

      {/* Two-Column Summaries */}
      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC]/95 p-5 text-slate-900 shadow-lg shadow-slate-950/20">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Your Upcoming Sessions
              </h3>
              <p className="text-xs text-slate-500">
                Training sessions booked by {activeMember.name}
              </p>
            </div>
            <Link
              to="/sessions"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              View all →
            </Link>
          </div>

          {upcomingBookings.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-5 text-center">
              <p className="text-sm font-medium text-slate-700">
                No upcoming sessions yet
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Explore the Marketplace to book a class with your{' '}
                {activeBalance} credits.
              </p>
            </div>
          ) : (
            <ul className="space-y-3">
              {upcomingBookings.slice(0, 3).map(({ booking, offer, slot, mentor }) => (
                <li
                  key={booking.id}
                  className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] font-semibold text-slate-500">
                        {booking.id}
                      </span>
                      <StatusBadge variant="indigo">{booking.status}</StatusBadge>
                    </div>
                    <p className="mt-1 truncate text-sm font-medium text-slate-900">
                      {offer?.title}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-600">
                      <Clock className="h-3.5 w-3.5 text-slate-400" />
                      {slot ? formatSlotRange(slot.startTime, slot.endTime) : ''}
                    </p>
                  </div>
                  <div className="shrink-0 text-left sm:text-right">
                    <span className="block text-xs font-medium text-slate-700">
                      Sensei: {mentor?.name}
                    </span>
                    <span className="text-xs text-slate-500">
                      {booking.creditAmount} credits paid
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC]/95 p-5 text-slate-900 shadow-lg shadow-slate-950/20">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Available Skills to Learn
              </h3>
              <p className="text-xs text-slate-500">
                Open sessions taught by Academy peers
              </p>
            </div>
            <Link
              to="/marketplace"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Browse all →
            </Link>
          </div>

          {availableOffers.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-5 text-center">
              <p className="text-sm font-medium text-slate-700">
                No external offers open right now
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Switch demo members or publish a new offer on Mentor Desk.
              </p>
            </div>
          ) : (
            <ul className="space-y-3">
              {availableOffers.map(({ offer, mentor, availability }) => (
                <li
                  key={offer.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900">
                      {offer.title}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-slate-600">
                      {mentor?.name} · {offer.category} · {offer.difficulty} ·{' '}
                      {offer.durationMinutes}m
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <span className="block text-sm font-semibold text-indigo-600">
                      {offer.creditCost} cr
                    </span>
                    <span className="text-[11px] text-slate-500">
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
