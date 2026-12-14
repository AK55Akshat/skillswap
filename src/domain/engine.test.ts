import assert from 'node:assert/strict';
import test from 'node:test';
import {
  bookSession,
  cancelBooking,
  completeBooking,
  createOffer,
  getMemberBalance,
  getMentorDashboardStats,
  getOfferAvailability,
  rateBooking,
  reconcileMemberWallet,
  switchMember,
} from './engine.ts';
import {
  createDemoSeedState,
  MAX_ACTIVE_BOOKINGS,
  SEVEN_DAYS_MS,
  TWO_HOURS_MS,
} from './seed.ts';
import {
  loadAppState,
  resetDemoAppState,
  saveAppState,
  STORAGE_KEY,
} from '../storage/persistence.ts';

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;

test('seed data provides 5 members, >=12 offers, valid slots, and reconciled wallets', () => {
  const now = Date.UTC(2026, 11, 14, 9, 0, 0);
  const state = createDemoSeedState(now);

  assert.equal(state.members.length, 5);
  assert.ok(state.offers.length >= 12);

  for (const member of state.members) {
    assert.equal(member.startingCreditGrant, 10);
    const summary = reconcileMemberWallet(state, member.id);
    assert.equal(summary.isReconciled, true);
    assert.equal(summary.initialGrant, 10);
  }

  for (const offer of state.offers) {
    assert.ok(offer.creditCost >= 1 && offer.creditCost <= 5);
    assert.ok(offer.durationMinutes === 30 || offer.durationMinutes === 60);
  }

  // Verify open future slots are all within 7 days
  for (const slot of state.slots) {
    if (slot.bookedByBookingId === null) {
      assert.ok(slot.startTime > now);
      assert.ok(slot.startTime <= now + SEVEN_DAYS_MS);
    }
  }

  // off-08 should start Fully Booked
  const off08Availability = getOfferAvailability(state, 'off-08', now);
  assert.equal(off08Availability.isFullyBooked, true);
});

test('booking enforces all validation guards and deducts credits immediately', () => {
  const now = Date.UTC(2026, 11, 14, 9, 0, 0);
  let state = createDemoSeedState(now);

  // 1. Reject self-booking (Aarav owns off-01)
  const selfAttempt = bookSession(state, {
    learnerId: 'mem-aarav',
    offerId: 'off-01',
    slotId: 'slt-0101',
    now,
  });
  assert.equal(selfAttempt.ok, false);

  // 2. Reject past slot (slt-0901 is -4d)
  const pastAttempt = bookSession(state, {
    learnerId: 'mem-dev',
    offerId: 'off-04',
    slotId: 'slt-0901',
    now,
  });
  assert.equal(pastAttempt.ok, false);

  // 3. Reject occupied future slot (slt-0905 is booked by BK-0905)
  const occupiedAttempt = bookSession(state, {
    learnerId: 'mem-dev',
    offerId: 'off-08',
    slotId: 'slt-0905',
    now,
  });
  assert.equal(occupiedAttempt.ok, false);

  // 4. Reject insufficient credits (Liam has 4 credits, off-11 costs 5)
  const poorAttempt = bookSession(state, {
    learnerId: 'mem-liam',
    offerId: 'off-11',
    slotId: 'slt-1101',
    now,
  });
  assert.equal(poorAttempt.ok, false);

  // 5. Reject overlapping session (Liam has BK-0906 at +50m..+80m; slt-1001 is +45m..+75m)
  const overlapAttempt = bookSession(state, {
    learnerId: 'mem-liam',
    offerId: 'off-10',
    slotId: 'slt-1001',
    now,
  });
  assert.equal(overlapAttempt.ok, false);

  // 6. Successful booking deducts credits & enforces max 3 active bookings
  // Dev starts with 10 credits and 0 active bookings
  const b1 = bookSession(state, {
    learnerId: 'mem-dev',
    offerId: 'off-02', // 1 credit
    slotId: 'slt-0201',
    now,
  });
  assert.equal(b1.ok, true);
  state = b1.state;
  assert.equal(getMemberBalance(state, 'mem-dev'), 9);

  const b2 = bookSession(state, {
    learnerId: 'mem-dev',
    offerId: 'off-05', // 2 credits
    slotId: 'slt-0501',
    now,
  });
  assert.equal(b2.ok, true);
  state = b2.state;

  const b3 = bookSession(state, {
    learnerId: 'mem-dev',
    offerId: 'off-09', // 2 credits
    slotId: 'slt-0912',
    now,
  });
  assert.equal(b3.ok, true);
  state = b3.state;

  const activeCount = state.bookings.filter(
    (b) => b.learnerId === 'mem-dev' && b.status === 'Booked'
  ).length;
  assert.equal(activeCount, MAX_ACTIVE_BOOKINGS);

  // 4th active booking must be rejected
  const b4 = bookSession(state, {
    learnerId: 'mem-dev',
    offerId: 'off-10',
    slotId: 'slt-1002',
    now,
  });
  assert.equal(b4.ok, false);
  assert.equal(reconcileMemberWallet(state, 'mem-dev').isReconciled, true);
});

test('cancellation applies >=2h 100% and <2h floor(50%) refunds, reopens slot, and blocks completed sessions', () => {
  const now = Date.UTC(2026, 11, 14, 9, 0, 0);
  const state = createDemoSeedState(now);

  // Full refund (>= 2 hours before start): BK-0905 (Aarav, 2 credits, +26h)
  const aaravBefore = getMemberBalance(state, 'mem-aarav');
  const fullCancel = cancelBooking(state, {
    bookingId: 'BK-0905',
    actorMemberId: 'mem-aarav',
    now,
  });
  assert.equal(fullCancel.ok, true);
  assert.equal(fullCancel.data?.refundAmount, 2);
  assert.equal(getMemberBalance(fullCancel.state, 'mem-aarav'), aaravBefore + 2);

  // Slot slt-0905 must be reopened
  const reopenedSlot = fullCancel.state.slots.find((s) => s.id === 'slt-0905');
  assert.equal(reopenedSlot?.bookedByBookingId, null);

  // 50% rounded-down refund (< 2 hours before start): BK-0906 (Liam, 3 credits, +50m)
  const liamBefore = getMemberBalance(state, 'mem-liam');
  const lateCancel = cancelBooking(state, {
    bookingId: 'BK-0906',
    actorMemberId: 'mem-liam',
    now,
  });
  assert.equal(lateCancel.ok, true);
  assert.equal(lateCancel.data?.refundAmount, 1); // Math.floor(3 * 0.5) = 1
  assert.equal(getMemberBalance(lateCancel.state, 'mem-liam'), liamBefore + 1);

  // Exact 2h boundary check -> 100% refund
  const slot0906 = state.slots.find((s) => s.id === 'slt-0906')!;
  const boundaryCancel = cancelBooking(state, {
    bookingId: 'BK-0906',
    actorMemberId: 'mem-liam',
    now: slot0906.startTime - TWO_HOURS_MS,
  });
  assert.equal(boundaryCancel.ok, true);
  assert.equal(boundaryCancel.data?.refundAmount, 3);

  // Cannot cancel an already completed booking (BK-0902)
  const cancelCompleted = cancelBooking(state, {
    bookingId: 'BK-0902',
    actorMemberId: 'mem-aarav',
    now,
  });
  assert.equal(cancelCompleted.ok, false);
});

test('completion requires start time elapsed, credits mentor once, and unlocks 1-5 rating once', () => {
  const now = Date.UTC(2026, 11, 14, 9, 0, 0);
  let state = createDemoSeedState(now);

  // Cannot complete future session BK-0905 (+26h) before start
  const earlyComplete = completeBooking(state, {
    bookingId: 'BK-0905',
    actorMemberId: 'mem-liam',
    now,
  });
  assert.equal(earlyComplete.ok, false);

  // Complete past-start session BK-0903 (Aarav mentor, 4 credits, -75m)
  const aaravBefore = getMemberBalance(state, 'mem-aarav');
  const completed = completeBooking(state, {
    bookingId: 'BK-0903',
    actorMemberId: 'mem-aarav',
    now,
  });
  assert.equal(completed.ok, true);
  state = completed.state;
  assert.equal(getMemberBalance(state, 'mem-aarav'), aaravBefore + 4);

  // Double completion rejected (mentor credited only once)
  const doubleComplete = completeBooking(state, {
    bookingId: 'BK-0903',
    actorMemberId: 'mem-aarav',
    now,
  });
  assert.equal(doubleComplete.ok, false);
  assert.equal(getMemberBalance(state, 'mem-aarav'), aaravBefore + 4);

  // Rating validation on BK-0902 (Completed & unrated for Aarav)
  const invalidLow = rateBooking(state, {
    bookingId: 'BK-0902',
    actorMemberId: 'mem-aarav',
    rating: 0,
    now,
  });
  assert.equal(invalidLow.ok, false);

  const invalidHigh = rateBooking(state, {
    bookingId: 'BK-0902',
    actorMemberId: 'mem-aarav',
    rating: 6,
    now,
  });
  assert.equal(invalidHigh.ok, false);

  // Cannot rate a Booked session (BK-0905)
  const uncompletedRate = rateBooking(state, {
    bookingId: 'BK-0905',
    actorMemberId: 'mem-aarav',
    rating: 5,
    now,
  });
  assert.equal(uncompletedRate.ok, false);

  // Valid rating succeeds and updates offer average
  const validRate = rateBooking(state, {
    bookingId: 'BK-0902',
    actorMemberId: 'mem-aarav',
    rating: 4,
    now,
  });
  assert.equal(validRate.ok, true);
  state = validRate.state;
  const off12 = state.offers.find((o) => o.id === 'off-12');
  assert.equal(off12?.ratingAverage, 4);
  assert.equal(off12?.ratingCount, 1);

  // Second rating on same booking fails
  const secondRate = rateBooking(state, {
    bookingId: 'BK-0902',
    actorMemberId: 'mem-aarav',
    rating: 5,
    now,
  });
  assert.equal(secondRate.ok, false);
});

test('createOffer validates fields and slots, and switchMember updates active member', () => {
  const now = Date.UTC(2026, 11, 14, 9, 0, 0);
  let state = createDemoSeedState(now);

  // Reject empty title & invalid credit cost & missing slots
  const badTitle = createOffer(
    state,
    {
      mentorId: 'mem-aarav',
      title: '  ',
      description: 'Valid detailed description here.',
      category: 'Programming',
      difficulty: 'Beginner',
      durationMinutes: 30,
      creditCost: 2,
      slotStartTimes: [now + 2 * HOUR_MS],
    },
    now
  );
  assert.equal(badTitle.ok, false);

  const badCost = createOffer(
    state,
    {
      mentorId: 'mem-aarav',
      title: 'Valid Offer Title',
      description: 'Valid detailed description here.',
      category: 'Programming',
      difficulty: 'Beginner',
      durationMinutes: 30,
      creditCost: 6,
      slotStartTimes: [now + 2 * HOUR_MS],
    },
    now
  );
  assert.equal(badCost.ok, false);

  const pastSlot = createOffer(
    state,
    {
      mentorId: 'mem-aarav',
      title: 'Valid Offer Title',
      description: 'Valid detailed description here.',
      category: 'Programming',
      difficulty: 'Beginner',
      durationMinutes: 30,
      creditCost: 2,
      slotStartTimes: [now - MINUTE_MS],
    },
    now
  );
  assert.equal(pastSlot.ok, false);

  const validOffer = createOffer(
    state,
    {
      mentorId: 'mem-aarav',
      title: 'Tailwind v4 Rapid Prototyping',
      description: 'Learn utility-first layout and responsive tokens in 30 minutes.',
      category: 'Design',
      difficulty: 'Beginner',
      durationMinutes: 30,
      creditCost: 2,
      slotStartTimes: [now + 3 * HOUR_MS, now + 26 * HOUR_MS],
    },
    now
  );
  assert.equal(validOffer.ok, true);
  state = validOffer.state;
  assert.equal(state.offers.length, 15);

  const switched = switchMember(state, 'mem-priya');
  assert.equal(switched.ok, true);
  assert.equal(switched.state.activeMemberId, 'mem-priya');
});

test('end-to-end workflow: create offer, book, cancel & rebook reopened slot, complete after start, rate, and reconcile all wallets', () => {
  const now = Date.UTC(2026, 11, 14, 9, 0, 0);
  let state = createDemoSeedState(now);

  // 1. Maya creates a new 30-min, 2-credit offer with 1 slot 4 hours ahead
  const slotTime = now + 4 * HOUR_MS;
  const offerRes = createOffer(
    state,
    {
      mentorId: 'mem-maya',
      title: 'Docker Compose Workshop',
      description: 'Multi-container local development setups for student teams.',
      category: 'Programming',
      difficulty: 'Intermediate',
      durationMinutes: 30,
      creditCost: 2,
      slotStartTimes: [slotTime],
    },
    now
  );
  assert.equal(offerRes.ok, true);
  state = offerRes.state;
  const createdOffer = offerRes.data!;
  const createdSlot = state.slots.find((s) => s.offerId === createdOffer.id)!;

  // 2. Dev books Maya's new slot
  const devBook = bookSession(state, {
    learnerId: 'mem-dev',
    offerId: createdOffer.id,
    slotId: createdSlot.id,
    now,
  });
  assert.equal(devBook.ok, true);
  state = devBook.state;
  const devBooking = devBook.data!;
  assert.equal(getMemberBalance(state, 'mem-dev'), 8);
  assert.equal(getOfferAvailability(state, createdOffer.id, now).isFullyBooked, true);

  // 3. Dev cancels >= 2h before start -> 100% refund & slot reopens; cancelling twice fails
  const cancelRes = cancelBooking(state, {
    bookingId: devBooking.id,
    actorMemberId: 'mem-dev',
    now,
  });
  assert.equal(cancelRes.ok, true);
  assert.equal(cancelRes.data?.refundAmount, 2);
  state = cancelRes.state;
  assert.equal(getMemberBalance(state, 'mem-dev'), 10);
  assert.equal(getOfferAvailability(state, createdOffer.id, now).isFullyBooked, false);

  const doubleCancel = cancelBooking(state, {
    bookingId: devBooking.id,
    actorMemberId: 'mem-dev',
    now,
  });
  assert.equal(doubleCancel.ok, false);

  // 4. Aarav books the reopened slot
  const aaravBook = bookSession(state, {
    learnerId: 'mem-aarav',
    offerId: createdOffer.id,
    slotId: createdSlot.id,
    now,
  });
  assert.equal(aaravBook.ok, true);
  state = aaravBook.state;
  const aaravBooking = aaravBook.data!;

  // 5. Maya cannot complete before start, succeeds right at/after start
  const earlyComplete = completeBooking(state, {
    bookingId: aaravBooking.id,
    actorMemberId: 'mem-maya',
    now: slotTime - MINUTE_MS,
  });
  assert.equal(earlyComplete.ok, false);

  const mayaBefore = getMemberBalance(state, 'mem-maya');
  const validComplete = completeBooking(state, {
    bookingId: aaravBooking.id,
    actorMemberId: 'mem-maya',
    now: slotTime + MINUTE_MS,
  });
  assert.equal(validComplete.ok, true);
  state = validComplete.state;
  assert.equal(getMemberBalance(state, 'mem-maya'), mayaBefore + 2);

  // 6. Aarav rates 5/5 once; second rating rejected
  const rateRes = rateBooking(state, {
    bookingId: aaravBooking.id,
    actorMemberId: 'mem-aarav',
    rating: 5,
    now: slotTime + 40 * MINUTE_MS,
  });
  assert.equal(rateRes.ok, true);
  state = rateRes.state;
  const updatedOffer = state.offers.find((o) => o.id === createdOffer.id)!;
  assert.equal(updatedOffer.ratingAverage, 5);
  assert.equal(updatedOffer.ratingCount, 1);

  // 7. All 5 member wallets remain strictly reconciled
  for (const member of state.members) {
    assert.equal(reconcileMemberWallet(state, member.id).isReconciled, true);
  }
});

test('getMentorDashboardStats accurately derives stats and ledger earnings without counting cancelled or uncompleted sessions', () => {
  const now = Date.UTC(2026, 11, 14, 9, 0, 0);
  let state = createDemoSeedState(now);

  // Aarav initial stats: BK-0908 completed (+5 cr), BK-0903 booked at -75m (awaiting completion)
  const aaravInitial = getMentorDashboardStats(state, 'mem-aarav', now);
  assert.equal(aaravInitial.totalSessionsTaught, 1);
  assert.equal(aaravInitial.totalCreditsEarned, 5);
  assert.equal(aaravInitial.paidOutSessionsCount, 1);
  assert.equal(aaravInitial.upcomingSessionsCount, 0);
  assert.equal(aaravInitial.readyToCompleteCount, 1);
  assert.equal(aaravInitial.expectedUpcomingCredits, 4);
  assert.equal(aaravInitial.activeSkillOffersCount, 3);
  assert.equal(aaravInitial.totalPublishedOffersCount, 3);

  // Complete BK-0903 (+4 cr) -> taught=2, earned=9, avg=4.5
  const completed = completeBooking(state, {
    bookingId: 'BK-0903',
    actorMemberId: 'mem-aarav',
    now,
  });
  assert.equal(completed.ok, true);
  state = completed.state;

  const aaravAfterComplete = getMentorDashboardStats(state, 'mem-aarav', now);
  assert.equal(aaravAfterComplete.totalSessionsTaught, 2);
  assert.equal(aaravAfterComplete.totalCreditsEarned, 9);
  assert.equal(aaravAfterComplete.paidOutSessionsCount, 2);
  assert.equal(aaravAfterComplete.averageCreditsPerSession, 4.5);
  assert.equal(aaravAfterComplete.expectedUpcomingCredits, 0);
  assert.equal(aaravAfterComplete.offerEarningsBreakdown.length, 2);

  // Liam initial stats: off-06 & off-07 open (2 active), off-08 fully booked (0 open)
  // BK-0904 at -90m (ready to complete), BK-0905 at +26h (future upcoming)
  const liamStats = getMentorDashboardStats(state, 'mem-liam', now);
  assert.equal(liamStats.totalSessionsTaught, 0);
  assert.equal(liamStats.totalCreditsEarned, 0);
  assert.equal(liamStats.upcomingSessionsCount, 1);
  assert.equal(liamStats.readyToCompleteCount, 1);
  assert.equal(liamStats.activeSkillOffersCount, 2);
  assert.equal(liamStats.totalPublishedOffersCount, 3);

  // If Aarav cancels BK-0905, Liam's upcoming count drops to 0, off-08 reopens (3 active), and earned stays 0
  const cancelled = cancelBooking(state, {
    bookingId: 'BK-0905',
    actorMemberId: 'mem-aarav',
    now,
  });
  assert.equal(cancelled.ok, true);
  const liamAfterCancel = getMentorDashboardStats(cancelled.state, 'mem-liam', now);
  assert.equal(liamAfterCancel.totalSessionsTaught, 0);
  assert.equal(liamAfterCancel.totalCreditsEarned, 0);
  assert.equal(liamAfterCancel.upcomingSessionsCount, 0);
  assert.equal(liamAfterCancel.activeSkillOffersCount, 3);
});

test('persistence saves mutations across reloads and only resets when resetDemoAppState is called', () => {
  const store = new Map<string, string>();
  const originalWindow = (globalThis as { window?: unknown }).window;

  (globalThis as { window: unknown }).window = {
    localStorage: {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, val: string) => {
        store.set(key, val);
      },
      removeItem: (key: string) => {
        store.delete(key);
      },
    },
  };

  try {
    const initial = loadAppState();
    assert.ok(store.has(STORAGE_KEY));
    assert.equal(initial.activeMemberId, 'mem-aarav');

    const switched = switchMember(initial, 'mem-maya');
    assert.equal(switched.ok, true);
    saveAppState(switched.state);

    // Simulated browser refresh should preserve activeMemberId === 'mem-maya'
    const reloaded = loadAppState();
    assert.equal(reloaded.activeMemberId, 'mem-maya');

    // Explicit reset restores initial demo state
    const reset = resetDemoAppState();
    assert.equal(reset.activeMemberId, 'mem-aarav');
    assert.equal(loadAppState().activeMemberId, 'mem-aarav');
  } finally {
    if (originalWindow === undefined) {
      delete (globalThis as { window?: unknown }).window;
    } else {
      (globalThis as { window: unknown }).window = originalWindow;
    }
  }
});
