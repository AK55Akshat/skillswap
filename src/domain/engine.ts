import {
  MAX_ACTIVE_BOOKINGS,
  SEVEN_DAYS_MS,
  TWO_HOURS_MS,
} from './seed.ts';
import type {
  AppState,
  Booking,
  CreateOfferInput,
  DifficultyLevel,
  EngineResult,
  Member,
  SkillCategory,
  SkillOffer,
  TimeSlot,
  Transaction,
} from './types.ts';

export const VALID_CATEGORIES: readonly SkillCategory[] = [
  'Programming',
  'Design',
  'Data & AI',
  'Math & Science',
  'Languages',
  'Career Prep',
];

export const VALID_DIFFICULTIES: readonly DifficultyLevel[] = [
  'Beginner',
  'Intermediate',
  'Advanced',
];

const MINUTE_MS = 60 * 1000;

export function getMemberBalance(
  state: Pick<AppState, 'transactions'>,
  memberId: string
): number {
  return state.transactions.reduce(
    (sum, tx) => (tx.memberId === memberId ? sum + tx.amount : sum),
    0
  );
}

export function getMemberTransactions(
  state: Pick<AppState, 'transactions'>,
  memberId: string
): Transaction[] {
  return state.transactions
    .filter((tx) => tx.memberId === memberId)
    .sort((a, b) => b.createdAt - a.createdAt);
}

export function reconcileMemberWallet(state: AppState, memberId: string) {
  const memberTxs = state.transactions.filter((tx) => tx.memberId === memberId);
  let initialGrant = 0;
  let totalSpent = 0;
  let totalRefunded = 0;
  let totalEarned = 0;
  let ledgerSum = 0;

  for (const tx of memberTxs) {
    ledgerSum += tx.amount;
    if (tx.type === 'initial_grant') initialGrant += tx.amount;
    if (tx.type === 'booking_debit') totalSpent += Math.abs(tx.amount);
    if (tx.type === 'cancellation_refund') totalRefunded += tx.amount;
    if (tx.type === 'mentor_earning') totalEarned += tx.amount;
  }

  const balance = getMemberBalance(state, memberId);
  const expectedFromBuckets =
    initialGrant - totalSpent + totalRefunded + totalEarned;

  return {
    balance,
    initialGrant,
    totalSpent,
    totalRefunded,
    totalEarned,
    ledgerSum,
    transactionCount: memberTxs.length,
    isReconciled: balance === ledgerSum && ledgerSum === expectedFromBuckets,
  };
}

export function getActiveLearnerBookings(
  state: Pick<AppState, 'bookings'>,
  learnerId: string
): Booking[] {
  return state.bookings.filter(
    (b) => b.learnerId === learnerId && b.status === 'Booked'
  );
}

export function getOfferAvailability(
  state: Pick<AppState, 'slots'>,
  offerId: string,
  now = Date.now()
) {
  const futureSlots = state.slots
    .filter((slot) => slot.offerId === offerId && slot.startTime > now)
    .sort((a, b) => a.startTime - b.startTime);

  const availableSlots = futureSlots.filter(
    (slot) => slot.bookedByBookingId === null
  );

  return {
    futureSlots,
    availableSlots,
    availableCount: availableSlots.length,
    isFullyBooked: availableSlots.length === 0,
  };
}

function intervalsOverlap(
  aStart: number,
  aEnd: number,
  bStart: number,
  bEnd: number
): boolean {
  return aStart < bEnd && bStart < aEnd;
}

function nextUniqueId(
  prefix: string,
  seqStart: number,
  existingIds: Set<string>
): { id: string; nextSeq: number } {
  let seq = seqStart;
  while (existingIds.has(`${prefix}-${seq}`)) {
    seq += 1;
  }
  const id = `${prefix}-${seq}`;
  existingIds.add(id);
  return { id, nextSeq: seq + 1 };
}

export function validateBookingEligibility(
  state: AppState,
  params: {
    learnerId: string;
    offerId: string;
    slotId: string;
    now?: number;
  }
): { ok: true; offer: SkillOffer; slot: TimeSlot } | { ok: false; message: string } {
  const now = params.now ?? Date.now();
  const learner = state.members.find((m) => m.id === params.learnerId);
  if (!learner) {
    return { ok: false, message: 'Selected member was not found.' };
  }

  const offer = state.offers.find((o) => o.id === params.offerId);
  if (!offer) {
    return { ok: false, message: 'Skill offer was not found.' };
  }

  const slot = state.slots.find(
    (s) => s.id === params.slotId && s.offerId === offer.id
  );
  if (!slot) {
    return { ok: false, message: 'Selected time slot was not found for this offer.' };
  }

  if (offer.mentorId === params.learnerId) {
    return { ok: false, message: 'You cannot book your own skill offer.' };
  }

  if (slot.startTime <= now) {
    return { ok: false, message: 'Cannot book a time slot that is in the past.' };
  }

  if (slot.bookedByBookingId !== null) {
    return { ok: false, message: 'This time slot is already booked.' };
  }

  const balance = getMemberBalance(state, params.learnerId);
  if (balance < offer.creditCost) {
    return {
      ok: false,
      message: `Insufficient credits. This session costs ${offer.creditCost} credits, and you have ${balance}.`,
    };
  }

  const activeBookings = getActiveLearnerBookings(state, params.learnerId);
  if (activeBookings.length >= MAX_ACTIVE_BOOKINGS) {
    return {
      ok: false,
      message: `You already have ${MAX_ACTIVE_BOOKINGS} active bookings. Complete or cancel one before booking another.`,
    };
  }

  const slotsById = new Map(state.slots.map((s) => [s.id, s]));
  for (const active of activeBookings) {
    const existingSlot = slotsById.get(active.slotId);
    if (
      existingSlot &&
      intervalsOverlap(
        slot.startTime,
        slot.endTime,
        existingSlot.startTime,
        existingSlot.endTime
      )
    ) {
      return {
        ok: false,
        message: `This time slot overlaps with your existing active booking (${active.id}).`,
      };
    }
  }

  return { ok: true, offer, slot };
}

export function bookSession(
  state: AppState,
  params: {
    learnerId: string;
    offerId: string;
    slotId: string;
    now?: number;
  }
): EngineResult<Booking> {
  const now = params.now ?? Date.now();
  const validation = validateBookingEligibility(state, { ...params, now });
  if (!validation.ok) {
    return { ok: false, state, message: validation.message };
  }

  const { offer, slot } = validation;
  const bookingIds = new Set(state.bookings.map((b) => b.id));
  const txIds = new Set(state.transactions.map((t) => t.id));
  const allocBooking = nextUniqueId('BK', state.nextSequence, bookingIds);
  const allocTx = nextUniqueId('TX', allocBooking.nextSeq, txIds);
  const bookingId = allocBooking.id;
  const txId = allocTx.id;

  const booking: Booking = {
    id: bookingId,
    offerId: offer.id,
    slotId: slot.id,
    learnerId: params.learnerId,
    mentorId: offer.mentorId,
    creditAmount: offer.creditCost,
    status: 'Booked',
    createdAt: now,
    cancelledAt: null,
    completedAt: null,
    refundAmount: null,
    rating: null,
    ratedAt: null,
  };

  const debitTx: Transaction = {
    id: txId,
    memberId: params.learnerId,
    type: 'booking_debit',
    amount: -offer.creditCost,
    description: `Booked "${offer.title}" (${bookingId})`,
    relatedBookingId: bookingId,
    relatedOfferId: offer.id,
    createdAt: now,
  };

  const nextState: AppState = {
    ...state,
    slots: state.slots.map((s) =>
      s.id === slot.id ? { ...s, bookedByBookingId: bookingId } : s
    ),
    bookings: [...state.bookings, booking],
    transactions: [...state.transactions, debitTx],
    nextSequence: allocTx.nextSeq,
  };

  return {
    ok: true,
    state: nextState,
    message: `Session booked! Booking ID: ${bookingId} (${offer.creditCost} credits deducted).`,
    data: booking,
  };
}

export function calculateCancellationRefund(
  creditAmount: number,
  slotStartTime: number,
  now = Date.now()
): { refundAmount: number; isFullRefund: boolean } {
  const msUntilStart = slotStartTime - now;
  const isFullRefund = msUntilStart >= TWO_HOURS_MS;
  const refundAmount = isFullRefund
    ? creditAmount
    : Math.floor(creditAmount * 0.5);
  return { refundAmount, isFullRefund };
}

export function canCompleteBooking(
  booking: Pick<Booking, 'status' | 'mentorId'>,
  slot: Pick<TimeSlot, 'startTime'> | undefined,
  actorMemberId: string,
  now = Date.now()
): { allowed: boolean; reason?: string } {
  if (booking.mentorId !== actorMemberId) {
    return {
      allowed: false,
      reason: 'Only the mentor for this offer can mark the session completed.',
    };
  }
  if (booking.status !== 'Booked') {
    return {
      allowed: false,
      reason: `Only sessions with Booked status can be completed (current: ${booking.status}).`,
    };
  }
  if (!slot) {
    return { allowed: false, reason: 'Associated time slot was not found.' };
  }
  if (now < slot.startTime) {
    return {
      allowed: false,
      reason: 'Available only after the scheduled session start time.',
    };
  }
  return { allowed: true };
}

export function cancelBooking(
  state: AppState,
  params: {
    bookingId: string;
    actorMemberId: string;
    now?: number;
  }
): EngineResult<{ booking: Booking; refundAmount: number }> {
  const now = params.now ?? Date.now();
  const booking = state.bookings.find((b) => b.id === params.bookingId);
  if (!booking) {
    return { ok: false, state, message: 'Booking was not found.' };
  }

  if (booking.learnerId !== params.actorMemberId) {
    return {
      ok: false,
      state,
      message: 'Only the learner who booked this session can cancel it.',
    };
  }

  if (booking.status === 'Completed') {
    return {
      ok: false,
      state,
      message: 'Completed sessions cannot be cancelled.',
    };
  }

  if (booking.status === 'Cancelled') {
    return {
      ok: false,
      state,
      message: 'This booking has already been cancelled.',
    };
  }

  const slot = state.slots.find((s) => s.id === booking.slotId);
  if (!slot) {
    return { ok: false, state, message: 'Associated time slot was not found.' };
  }

  const offer = state.offers.find((o) => o.id === booking.offerId);
  const { refundAmount, isFullRefund } = calculateCancellationRefund(
    booking.creditAmount,
    slot.startTime,
    now
  );

  const updatedBooking: Booking = {
    ...booking,
    status: 'Cancelled',
    cancelledAt: now,
    refundAmount,
  };

  const txIds = new Set(state.transactions.map((t) => t.id));
  const allocTx = nextUniqueId('TX', state.nextSequence, txIds);
  const txId = allocTx.id;
  const refundTx: Transaction = {
    id: txId,
    memberId: booking.learnerId,
    type: 'cancellation_refund',
    amount: refundAmount,
    description: isFullRefund
      ? `Full cancellation refund for "${offer?.title ?? booking.offerId}" (${booking.id})`
      : `50% late cancellation refund (rounded down) for "${offer?.title ?? booking.offerId}" (${booking.id})`,
    relatedBookingId: booking.id,
    relatedOfferId: booking.offerId,
    createdAt: now,
  };

  const nextState: AppState = {
    ...state,
    slots: state.slots.map((s) =>
      s.id === slot.id ? { ...s, bookedByBookingId: null } : s
    ),
    bookings: state.bookings.map((b) =>
      b.id === booking.id ? updatedBooking : b
    ),
    transactions: [...state.transactions, refundTx],
    nextSequence: allocTx.nextSeq,
  };

  return {
    ok: true,
    state: nextState,
    message: isFullRefund
      ? `Booking ${booking.id} cancelled. Full refund of ${refundAmount} credits issued and slot reopened.`
      : `Booking ${booking.id} cancelled (< 2h notice). ${refundAmount} credit(s) refunded (50% rounded down) and slot reopened.`,
    data: { booking: updatedBooking, refundAmount },
  };
}

export function completeBooking(
  state: AppState,
  params: {
    bookingId: string;
    actorMemberId: string;
    now?: number;
  }
): EngineResult<Booking> {
  const now = params.now ?? Date.now();
  const booking = state.bookings.find((b) => b.id === params.bookingId);
  if (!booking) {
    return { ok: false, state, message: 'Booking was not found.' };
  }

  const slot = state.slots.find((s) => s.id === booking.slotId);
  const check = canCompleteBooking(booking, slot, params.actorMemberId, now);
  if (!check.allowed) {
    return {
      ok: false,
      state,
      message: check.reason ?? 'Unable to complete this booking.',
    };
  }

  const alreadyCredited = state.transactions.some(
    (tx) =>
      tx.type === 'mentor_earning' && tx.relatedBookingId === booking.id
  );
  if (alreadyCredited) {
    return {
      ok: false,
      state,
      message: 'Mentor credits have already been awarded for this booking.',
    };
  }

  const offer = state.offers.find((o) => o.id === booking.offerId);
  const updatedBooking: Booking = {
    ...booking,
    status: 'Completed',
    completedAt: now,
  };

  const txIds = new Set(state.transactions.map((t) => t.id));
  const allocTx = nextUniqueId('TX', state.nextSequence, txIds);
  const txId = allocTx.id;
  const earningTx: Transaction = {
    id: txId,
    memberId: booking.mentorId,
    type: 'mentor_earning',
    amount: booking.creditAmount,
    description: `Completed mentoring "${offer?.title ?? booking.offerId}" (${booking.id})`,
    relatedBookingId: booking.id,
    relatedOfferId: booking.offerId,
    createdAt: now,
  };

  const nextState: AppState = {
    ...state,
    bookings: state.bookings.map((b) =>
      b.id === booking.id ? updatedBooking : b
    ),
    transactions: [...state.transactions, earningTx],
    nextSequence: allocTx.nextSeq,
  };

  return {
    ok: true,
    state: nextState,
    message: `Session ${booking.id} marked completed! ${booking.creditAmount} credits added to your wallet.`,
    data: updatedBooking,
  };
}

export function rateBooking(
  state: AppState,
  params: {
    bookingId: string;
    actorMemberId: string;
    rating: number;
    now?: number;
  }
): EngineResult<Booking> {
  const now = params.now ?? Date.now();
  const booking = state.bookings.find((b) => b.id === params.bookingId);
  if (!booking) {
    return { ok: false, state, message: 'Booking was not found.' };
  }

  if (booking.learnerId !== params.actorMemberId) {
    return {
      ok: false,
      state,
      message: 'Only the learner who attended this session can rate it.',
    };
  }

  if (booking.status !== 'Completed') {
    return {
      ok: false,
      state,
      message: 'You can rate a session only after it is marked Completed.',
    };
  }

  if (booking.rating !== null) {
    return {
      ok: false,
      state,
      message: 'You have already submitted a rating for this session.',
    };
  }

  if (
    !Number.isInteger(params.rating) ||
    params.rating < 1 ||
    params.rating > 5
  ) {
    return {
      ok: false,
      state,
      message: 'Rating must be a whole number between 1 and 5.',
    };
  }

  const updatedBooking: Booking = {
    ...booking,
    rating: params.rating,
    ratedAt: now,
  };

  const nextBookings = state.bookings.map((b) =>
    b.id === booking.id ? updatedBooking : b
  );

  const ratedOfferBookings = nextBookings.filter(
    (b) => b.offerId === booking.offerId && b.rating !== null
  );
  const ratingCount = ratedOfferBookings.length;
  const ratingAverage =
    ratingCount === 0
      ? 0
      : Number(
          (
            ratedOfferBookings.reduce((sum, b) => sum + (b.rating ?? 0), 0) /
            ratingCount
          ).toFixed(2)
        );

  const nextState: AppState = {
    ...state,
    bookings: nextBookings,
    offers: state.offers.map((offer) =>
      offer.id === booking.offerId
        ? { ...offer, ratingAverage, ratingCount }
        : offer
    ),
  };

  return {
    ok: true,
    state: nextState,
    message: `Thanks for rating this session ${params.rating}/5!`,
    data: updatedBooking,
  };
}

export function createOffer(
  state: AppState,
  input: CreateOfferInput,
  now = Date.now()
): EngineResult<SkillOffer> {
  const mentor = state.members.find((m) => m.id === input.mentorId);
  if (!mentor) {
    return { ok: false, state, message: 'Mentor account was not found.' };
  }

  const title = input.title.trim();
  const description = input.description.trim();

  if (title.length < 3 || title.length > 100) {
    return {
      ok: false,
      state,
      message: 'Skill title must be between 3 and 100 characters.',
    };
  }

  if (description.length < 10 || description.length > 500) {
    return {
      ok: false,
      state,
      message: 'Description must be between 10 and 500 characters.',
    };
  }

  if (!VALID_CATEGORIES.includes(input.category)) {
    return { ok: false, state, message: 'Please choose a valid category.' };
  }

  if (!VALID_DIFFICULTIES.includes(input.difficulty)) {
    return {
      ok: false,
      state,
      message: 'Please choose a valid difficulty level.',
    };
  }

  if (input.durationMinutes !== 30 && input.durationMinutes !== 60) {
    return {
      ok: false,
      state,
      message: 'Session duration must be 30 or 60 minutes.',
    };
  }

  if (
    !Number.isInteger(input.creditCost) ||
    input.creditCost < 1 ||
    input.creditCost > 5
  ) {
    return {
      ok: false,
      state,
      message: 'Credit cost must be a whole number between 1 and 5.',
    };
  }

  if (!Array.isArray(input.slotStartTimes) || input.slotStartTimes.length < 1) {
    return {
      ok: false,
      state,
      message: 'Please provide at least one available future time slot.',
    };
  }

  const sortedStarts = [...input.slotStartTimes].sort((a, b) => a - b);
  const durationMs = input.durationMinutes * MINUTE_MS;

  for (let i = 0; i < sortedStarts.length; i += 1) {
    const start = sortedStarts[i];
    if (!Number.isFinite(start)) {
      return { ok: false, state, message: 'One or more slot dates are invalid.' };
    }
    if (start <= now) {
      return {
        ok: false,
        state,
        message: 'All offer slots must be scheduled in the future.',
      };
    }
    if (start > now + SEVEN_DAYS_MS) {
      return {
        ok: false,
        state,
        message: 'All offer slots must be within the next 7 days.',
      };
    }
    if (i > 0) {
      const prevStart = sortedStarts[i - 1];
      if (intervalsOverlap(prevStart, prevStart + durationMs, start, start + durationMs)) {
        return {
          ok: false,
          state,
          message: 'Offer slots cannot overlap with each other.',
        };
      }
    }
  }

  const offerIds = new Set(state.offers.map((o) => o.id));
  const slotIds = new Set(state.slots.map((s) => s.id));
  const allocOffer = nextUniqueId('off', state.nextSequence, offerIds);
  let seq = allocOffer.nextSeq;
  const offerId = allocOffer.id;

  const newOffer: SkillOffer = {
    id: offerId,
    mentorId: input.mentorId,
    title,
    description,
    category: input.category,
    difficulty: input.difficulty,
    durationMinutes: input.durationMinutes,
    creditCost: input.creditCost,
    ratingAverage: 0,
    ratingCount: 0,
    createdAt: now,
  };

  const newSlots: TimeSlot[] = sortedStarts.map((startTime) => {
    const allocSlot = nextUniqueId('slt', seq, slotIds);
    seq = allocSlot.nextSeq;
    return {
      id: allocSlot.id,
      offerId,
      startTime,
      endTime: startTime + durationMs,
      bookedByBookingId: null,
    };
  });

  const nextState: AppState = {
    ...state,
    offers: [newOffer, ...state.offers],
    slots: [...state.slots, ...newSlots],
    nextSequence: seq,
  };

  return {
    ok: true,
    state: nextState,
    message: `Published "${title}" with ${newSlots.length} available slot(s).`,
    data: newOffer,
  };
}

export function switchMember(
  state: AppState,
  memberId: string
): EngineResult<Member> {
  const member = state.members.find((m) => m.id === memberId);
  if (!member) {
    return { ok: false, state, message: 'Selected member was not found.' };
  }

  if (state.activeMemberId === memberId) {
    return {
      ok: true,
      state,
      message: `Switched to ${member.name}.`,
      data: member,
    };
  }

  return {
    ok: true,
    state: { ...state, activeMemberId: memberId },
    message: `Switched active member to ${member.name}.`,
    data: member,
  };
}

export interface MentorOfferBreakdown {
  offerId: string;
  offerTitle: string;
  creditsEarned: number;
  sessionsCompleted: number;
}

export interface MentorDashboardStats {
  totalSessionsTaught: number;
  totalCreditsEarned: number;
  paidOutSessionsCount: number;
  averageCreditsPerSession: number;
  upcomingSessionsCount: number;
  readyToCompleteCount: number;
  expectedUpcomingCredits: number;
  activeSkillOffersCount: number;
  totalPublishedOffersCount: number;
  earningsHistory: Transaction[];
  offerEarningsBreakdown: MentorOfferBreakdown[];
}

export function getMentorDashboardStats(
  state: AppState,
  mentorId: string,
  now = Date.now()
): MentorDashboardStats {
  const slotsById = new Map(state.slots.map((s) => [s.id, s]));
  const offersById = new Map(state.offers.map((o) => [o.id, o]));

  const mentorBookings = state.bookings.filter((b) => b.mentorId === mentorId);
  const totalSessionsTaught = mentorBookings.filter(
    (b) => b.status === 'Completed'
  ).length;

  let upcomingSessionsCount = 0;
  let readyToCompleteCount = 0;
  let expectedUpcomingCredits = 0;

  for (const booking of mentorBookings) {
    if (booking.status !== 'Booked') continue;
    expectedUpcomingCredits += booking.creditAmount;
    const slot = slotsById.get(booking.slotId);
    if (slot && slot.startTime > now) {
      upcomingSessionsCount += 1;
    } else {
      readyToCompleteCount += 1;
    }
  }

  const earningsHistory = state.transactions
    .filter((tx) => tx.memberId === mentorId && tx.type === 'mentor_earning')
    .sort((a, b) => b.createdAt - a.createdAt);

  const totalCreditsEarned = earningsHistory.reduce(
    (sum, tx) => sum + tx.amount,
    0
  );
  const paidOutSessionsCount = earningsHistory.length;
  const averageCreditsPerSession =
    paidOutSessionsCount > 0
      ? Number((totalCreditsEarned / paidOutSessionsCount).toFixed(1))
      : 0;

  const myOffers = state.offers.filter((offer) => offer.mentorId === mentorId);
  const activeSkillOffersCount = myOffers.filter(
    (offer) => getOfferAvailability(state, offer.id, now).availableCount > 0
  ).length;

  const breakdownMap = new Map<string, MentorOfferBreakdown>();
  for (const tx of earningsHistory) {
    const offerId = tx.relatedOfferId ?? 'unknown';
    const existing = breakdownMap.get(offerId);
    if (existing) {
      existing.creditsEarned += tx.amount;
      existing.sessionsCompleted += 1;
    } else {
      breakdownMap.set(offerId, {
        offerId,
        offerTitle: offersById.get(offerId)?.title ?? 'Skill Session',
        creditsEarned: tx.amount,
        sessionsCompleted: 1,
      });
    }
  }

  const offerEarningsBreakdown = Array.from(breakdownMap.values()).sort(
    (a, b) => b.creditsEarned - a.creditsEarned
  );

  return {
    totalSessionsTaught,
    totalCreditsEarned,
    paidOutSessionsCount,
    averageCreditsPerSession,
    upcomingSessionsCount,
    readyToCompleteCount,
    expectedUpcomingCredits,
    activeSkillOffersCount,
    totalPublishedOffersCount: myOffers.length,
    earningsHistory,
    offerEarningsBreakdown,
  };
}
