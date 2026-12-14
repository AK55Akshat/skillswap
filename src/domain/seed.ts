import type {
  AppState,
  Booking,
  Member,
  SkillOffer,
  TimeSlot,
  Transaction,
} from './types.ts';

export const SCHEMA_VERSION = 1;
export const STARTING_CREDITS = 10;
export const MAX_ACTIVE_BOOKINGS = 3;
export const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
export const TWO_HOURS_MS = 2 * 60 * 60 * 1000;

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

function roundToMinute(timestamp: number): number {
  return Math.floor(timestamp / MINUTE_MS) * MINUTE_MS;
}

export function createDemoSeedState(now = Date.now()): AppState {
  const baseNow = roundToMinute(now);

  const members: Member[] = [
    {
      id: 'mem-aarav',
      name: 'Aarav Mehta',
      initials: 'AM',
      avatarColor: 'bg-emerald-600',
      headline: 'CS & Systems Senior · React, TypeScript & Algorithms',
      startingCreditGrant: STARTING_CREDITS,
    },
    {
      id: 'mem-priya',
      name: 'Priya Nair',
      initials: 'PN',
      avatarColor: 'bg-sky-600',
      headline: 'Product Design Junior · Figma, Design Systems & UX',
      startingCreditGrant: STARTING_CREDITS,
    },
    {
      id: 'mem-liam',
      name: 'Liam Chen',
      initials: 'LC',
      avatarColor: 'bg-amber-600',
      headline: 'Applied Math Sophomore · Linear Algebra, Probability & Calculus',
      startingCreditGrant: STARTING_CREDITS,
    },
    {
      id: 'mem-maya',
      name: 'Maya Alvarez',
      initials: 'MA',
      avatarColor: 'bg-violet-600',
      headline: 'Cloud & Backend Senior · Docker, SQL & Spanish',
      startingCreditGrant: STARTING_CREDITS,
    },
    {
      id: 'mem-dev',
      name: 'Dev Kapoor',
      initials: 'DK',
      avatarColor: 'bg-rose-600',
      headline: 'Data Science Senior · Python, RAG & Technical Interviews',
      startingCreditGrant: STARTING_CREDITS,
    },
  ];

  const offers: SkillOffer[] = [
    {
      id: 'off-01',
      mentorId: 'mem-aarav',
      title: 'React & TypeScript State Architecture',
      description:
        'Clean patterns for Context, reducers, derived state, and avoiding race conditions in React apps.',
      category: 'Programming',
      difficulty: 'Intermediate',
      durationMinutes: 60,
      creditCost: 4,
      ratingAverage: 0,
      ratingCount: 0,
      createdAt: baseNow - 6 * DAY_MS,
    },
    {
      id: 'off-02',
      mentorId: 'mem-aarav',
      title: 'Git Branching & Pull Request Hygiene',
      description:
        'Hands-on walkthrough of rebasing, resolving merge conflicts, and writing clear team PRs.',
      category: 'Programming',
      difficulty: 'Beginner',
      durationMinutes: 30,
      creditCost: 1,
      ratingAverage: 0,
      ratingCount: 0,
      createdAt: baseNow - 6 * DAY_MS,
    },
    {
      id: 'off-03',
      mentorId: 'mem-aarav',
      title: 'Dynamic Programming Interview Drills',
      description:
        'Break down state transitions, memoization vs tabulation, and common OA problem patterns.',
      category: 'Programming',
      difficulty: 'Advanced',
      durationMinutes: 60,
      creditCost: 5,
      ratingAverage: 5,
      ratingCount: 1,
      createdAt: baseNow - 7 * DAY_MS,
    },
    {
      id: 'off-04',
      mentorId: 'mem-priya',
      title: 'Figma Auto-Layout & Token Systems',
      description:
        'Build responsive components with spacing scales, variants, and developer-ready handoff.',
      category: 'Design',
      difficulty: 'Intermediate',
      durationMinutes: 60,
      creditCost: 3,
      ratingAverage: 5,
      ratingCount: 1,
      createdAt: baseNow - 6 * DAY_MS,
    },
    {
      id: 'off-05',
      mentorId: 'mem-priya',
      title: 'Portfolio Case Study Critique',
      description:
        'Structured 30-minute review of your UI/UX project storytelling, hierarchy, and visual polish.',
      category: 'Design',
      difficulty: 'Beginner',
      durationMinutes: 30,
      creditCost: 2,
      ratingAverage: 0,
      ratingCount: 0,
      createdAt: baseNow - 5 * DAY_MS,
    },
    {
      id: 'off-06',
      mentorId: 'mem-liam',
      title: 'Probability & Bayesian Intuition',
      description:
        'Master conditional probability, Bayes theorem, and expectation with intuitive visual problems.',
      category: 'Math & Science',
      difficulty: 'Intermediate',
      durationMinutes: 60,
      creditCost: 3,
      ratingAverage: 0,
      ratingCount: 0,
      createdAt: baseNow - 5 * DAY_MS,
    },
    {
      id: 'off-07',
      mentorId: 'mem-liam',
      title: 'Linear Algebra for Machine Learning',
      description:
        'Connect eigenvalues, SVD, projections, and matrix calculus directly to ML embeddings.',
      category: 'Math & Science',
      difficulty: 'Advanced',
      durationMinutes: 60,
      creditCost: 4,
      ratingAverage: 0,
      ratingCount: 0,
      createdAt: baseNow - 5 * DAY_MS,
    },
    {
      id: 'off-08',
      mentorId: 'mem-liam',
      title: 'Calculus Exam Problem-Solving Clinic',
      description:
        'Targeted practice on integration techniques, series convergence, and optimization proofs.',
      category: 'Math & Science',
      difficulty: 'Beginner',
      durationMinutes: 30,
      creditCost: 2,
      ratingAverage: 0,
      ratingCount: 0,
      createdAt: baseNow - 4 * DAY_MS,
    },
    {
      id: 'off-09',
      mentorId: 'mem-maya',
      title: 'Docker & CI/CD Basics for Hackathons',
      description:
        'Containerize a full-stack app cleanly and automate linting and build checks in 30 minutes.',
      category: 'Programming',
      difficulty: 'Intermediate',
      durationMinutes: 30,
      creditCost: 2,
      ratingAverage: 4,
      ratingCount: 1,
      createdAt: baseNow - 5 * DAY_MS,
    },
    {
      id: 'off-10',
      mentorId: 'mem-maya',
      title: 'Conversational Spanish Practice',
      description:
        'Relaxed 30-minute speaking drill focused on everyday phrases, pronunciation, and confidence.',
      category: 'Languages',
      difficulty: 'Beginner',
      durationMinutes: 30,
      creditCost: 1,
      ratingAverage: 0,
      ratingCount: 0,
      createdAt: baseNow - 4 * DAY_MS,
    },
    {
      id: 'off-11',
      mentorId: 'mem-maya',
      title: 'SQL Query Optimization & Indexing',
      description:
        'Read EXPLAIN plans, design composite indexes, and eliminate N+1 bottlenecks.',
      category: 'Data & AI',
      difficulty: 'Advanced',
      durationMinutes: 60,
      creditCost: 5,
      ratingAverage: 0,
      ratingCount: 0,
      createdAt: baseNow - 4 * DAY_MS,
    },
    {
      id: 'off-12',
      mentorId: 'mem-dev',
      title: 'Pandas & Exploratory Data Analysis',
      description:
        'Clean messy CSV datasets, handle missing values, and build crisp analytical summaries.',
      category: 'Data & AI',
      difficulty: 'Beginner',
      durationMinutes: 30,
      creditCost: 2,
      ratingAverage: 0,
      ratingCount: 0,
      createdAt: baseNow - 3 * DAY_MS,
    },
    {
      id: 'off-13',
      mentorId: 'mem-dev',
      title: 'Technical Resume & Behavioral Mock',
      description:
        'Sharpen impact bullets and practice STAR stories for internship and new-grad interviews.',
      category: 'Career Prep',
      difficulty: 'Intermediate',
      durationMinutes: 30,
      creditCost: 3,
      ratingAverage: 0,
      ratingCount: 0,
      createdAt: baseNow - 3 * DAY_MS,
    },
    {
      id: 'off-14',
      mentorId: 'mem-dev',
      title: 'Prompt Engineering & RAG Workflows',
      description:
        'Design retrieval chunking, evaluation harnesses, and reliable structured LLM outputs.',
      category: 'Data & AI',
      difficulty: 'Intermediate',
      durationMinutes: 60,
      creditCost: 4,
      ratingAverage: 0,
      ratingCount: 0,
      createdAt: baseNow - 2 * DAY_MS,
    },
  ];

  const offerDurationById = new Map<string, number>(
    offers.map((offer) => [offer.id, offer.durationMinutes])
  );

  const makeSlot = (
    id: string,
    offerId: string,
    offsetMs: number,
    bookedByBookingId: string | null = null
  ): TimeSlot => {
    const startTime = baseNow + offsetMs;
    const durationMinutes = offerDurationById.get(offerId) ?? 60;
    return {
      id,
      offerId,
      startTime,
      endTime: startTime + durationMinutes * MINUTE_MS,
      bookedByBookingId,
    };
  };

  const slots: TimeSlot[] = [
    // Past / active demo slots backing the initial demo bookings
    makeSlot('slt-0901', 'off-04', -4 * DAY_MS, 'BK-0901'),
    makeSlot('slt-0902', 'off-12', -1 * DAY_MS, 'BK-0902'),
    makeSlot('slt-0903', 'off-01', -75 * MINUTE_MS, 'BK-0903'),
    makeSlot('slt-0904', 'off-06', -90 * MINUTE_MS, 'BK-0904'),
    makeSlot('slt-0905', 'off-08', 26 * HOUR_MS, 'BK-0905'), // off-08 becomes Fully Booked
    makeSlot('slt-0906', 'off-13', 50 * MINUTE_MS, 'BK-0906'), // < 2h window for 50% refund demo
    makeSlot('slt-0907', 'off-09', -3 * DAY_MS, 'BK-0907'),
    makeSlot('slt-0908', 'off-03', -5 * DAY_MS, 'BK-0908'),

    // Future open slots across the next 7 days
    makeSlot('slt-0101', 'off-01', 3 * HOUR_MS),
    makeSlot('slt-0102', 'off-01', 1 * DAY_MS + 4 * HOUR_MS),
    makeSlot('slt-0103', 'off-01', 3 * DAY_MS + 2 * HOUR_MS),

    makeSlot('slt-0201', 'off-02', 55 * MINUTE_MS),
    makeSlot('slt-0202', 'off-02', 1 * DAY_MS + 6 * HOUR_MS),
    makeSlot('slt-0203', 'off-02', 4 * DAY_MS + 3 * HOUR_MS),

    makeSlot('slt-0301', 'off-03', 5 * HOUR_MS),
    makeSlot('slt-0302', 'off-03', 2 * DAY_MS + 5 * HOUR_MS),
    makeSlot('slt-0303', 'off-03', 5 * DAY_MS + 2 * HOUR_MS),

    makeSlot('slt-0401', 'off-04', 75 * MINUTE_MS),
    makeSlot('slt-0402', 'off-04', 1 * DAY_MS + 3 * HOUR_MS),
    makeSlot('slt-0403', 'off-04', 4 * DAY_MS + 5 * HOUR_MS),

    makeSlot('slt-0501', 'off-05', 4 * HOUR_MS),
    makeSlot('slt-0502', 'off-05', 2 * DAY_MS + 2 * HOUR_MS),
    makeSlot('slt-0503', 'off-05', 6 * DAY_MS + 1 * HOUR_MS),

    makeSlot('slt-0601', 'off-06', 6 * HOUR_MS),
    makeSlot('slt-0602', 'off-06', 2 * DAY_MS + 4 * HOUR_MS),
    makeSlot('slt-0603', 'off-06', 5 * DAY_MS + 3 * HOUR_MS),

    makeSlot('slt-0701', 'off-07', 1 * DAY_MS + 2 * HOUR_MS),
    makeSlot('slt-0702', 'off-07', 3 * DAY_MS + 6 * HOUR_MS),
    makeSlot('slt-0703', 'off-07', 6 * DAY_MS + 4 * HOUR_MS),

    // off-08 intentionally has only slt-0905 (booked) so it demonstrates "Fully Booked"

    makeSlot('slt-0911', 'off-09', 80 * MINUTE_MS),
    makeSlot('slt-0912', 'off-09', 2 * DAY_MS + 1 * HOUR_MS),
    makeSlot('slt-0913', 'off-09', 4 * DAY_MS + 6 * HOUR_MS),

    makeSlot('slt-1001', 'off-10', 45 * MINUTE_MS),
    makeSlot('slt-1002', 'off-10', 1 * DAY_MS + 5 * HOUR_MS),
    makeSlot('slt-1003', 'off-10', 5 * DAY_MS + 1 * HOUR_MS),

    makeSlot('slt-1101', 'off-11', 7 * HOUR_MS),
    makeSlot('slt-1102', 'off-11', 3 * DAY_MS + 4 * HOUR_MS),
    makeSlot('slt-1103', 'off-11', 6 * DAY_MS + 2 * HOUR_MS),

    makeSlot('slt-1201', 'off-12', 95 * MINUTE_MS),
    makeSlot('slt-1202', 'off-12', 2 * DAY_MS + 3 * HOUR_MS),
    makeSlot('slt-1203', 'off-12', 4 * DAY_MS + 4 * HOUR_MS),

    makeSlot('slt-1301', 'off-13', 1 * DAY_MS + 7 * HOUR_MS),
    makeSlot('slt-1302', 'off-13', 3 * DAY_MS + 1 * HOUR_MS),
    makeSlot('slt-1303', 'off-13', 5 * DAY_MS + 5 * HOUR_MS),

    makeSlot('slt-1401', 'off-14', 3 * HOUR_MS + 30 * MINUTE_MS),
    makeSlot('slt-1402', 'off-14', 2 * DAY_MS + 6 * HOUR_MS),
    makeSlot('slt-1403', 'off-14', 6 * DAY_MS + 3 * HOUR_MS),
  ];

  const bookings: Booking[] = [
    {
      id: 'BK-0901',
      offerId: 'off-04',
      slotId: 'slt-0901',
      learnerId: 'mem-liam',
      mentorId: 'mem-priya',
      creditAmount: 3,
      status: 'Completed',
      createdAt: baseNow - 5 * DAY_MS,
      cancelledAt: null,
      completedAt: baseNow - 4 * DAY_MS + 65 * MINUTE_MS,
      refundAmount: null,
      rating: 5,
      ratedAt: baseNow - 4 * DAY_MS + 90 * MINUTE_MS,
    },
    {
      id: 'BK-0902',
      offerId: 'off-12',
      slotId: 'slt-0902',
      learnerId: 'mem-aarav',
      mentorId: 'mem-dev',
      creditAmount: 2,
      status: 'Completed',
      createdAt: baseNow - 2 * DAY_MS,
      cancelledAt: null,
      completedAt: baseNow - 1 * DAY_MS + 40 * MINUTE_MS,
      refundAmount: null,
      rating: null, // Unrated completed session for rating demo
      ratedAt: null,
    },
    {
      id: 'BK-0903',
      offerId: 'off-01',
      slotId: 'slt-0903',
      learnerId: 'mem-priya',
      mentorId: 'mem-aarav',
      creditAmount: 4,
      status: 'Booked', // Past start time -> ready for Aarav to complete on Mentor Desk
      createdAt: baseNow - 1 * DAY_MS,
      cancelledAt: null,
      completedAt: null,
      refundAmount: null,
      rating: null,
      ratedAt: null,
    },
    {
      id: 'BK-0904',
      offerId: 'off-06',
      slotId: 'slt-0904',
      learnerId: 'mem-maya',
      mentorId: 'mem-liam',
      creditAmount: 3,
      status: 'Booked', // Past start time -> ready for Liam to complete on Mentor Desk
      createdAt: baseNow - 1 * DAY_MS,
      cancelledAt: null,
      completedAt: null,
      refundAmount: null,
      rating: null,
      ratedAt: null,
    },
    {
      id: 'BK-0905',
      offerId: 'off-08',
      slotId: 'slt-0905',
      learnerId: 'mem-aarav',
      mentorId: 'mem-liam',
      creditAmount: 2,
      status: 'Booked', // Future >= 2h -> Aarav can test 100% refund
      createdAt: baseNow - 3 * HOUR_MS,
      cancelledAt: null,
      completedAt: null,
      refundAmount: null,
      rating: null,
      ratedAt: null,
    },
    {
      id: 'BK-0906',
      offerId: 'off-13',
      slotId: 'slt-0906',
      learnerId: 'mem-liam',
      mentorId: 'mem-dev',
      creditAmount: 3,
      status: 'Booked', // Future < 2h -> Liam can test 50% rounded-down refund (1 credit)
      createdAt: baseNow - 2 * HOUR_MS,
      cancelledAt: null,
      completedAt: null,
      refundAmount: null,
      rating: null,
      ratedAt: null,
    },
    {
      id: 'BK-0907',
      offerId: 'off-09',
      slotId: 'slt-0907',
      learnerId: 'mem-dev',
      mentorId: 'mem-maya',
      creditAmount: 2,
      status: 'Completed',
      createdAt: baseNow - 4 * DAY_MS,
      cancelledAt: null,
      completedAt: baseNow - 3 * DAY_MS + 35 * MINUTE_MS,
      refundAmount: null,
      rating: 4,
      ratedAt: baseNow - 3 * DAY_MS + 60 * MINUTE_MS,
    },
    {
      id: 'BK-0908',
      offerId: 'off-03',
      slotId: 'slt-0908',
      learnerId: 'mem-maya',
      mentorId: 'mem-aarav',
      creditAmount: 5,
      status: 'Completed',
      createdAt: baseNow - 6 * DAY_MS,
      cancelledAt: null,
      completedAt: baseNow - 5 * DAY_MS + 65 * MINUTE_MS,
      refundAmount: null,
      rating: 5,
      ratedAt: baseNow - 5 * DAY_MS + 80 * MINUTE_MS,
    },
  ];

  const initialGrants: Transaction[] = members.map((member, index) => ({
    id: `TX-000${index + 1}`,
    memberId: member.id,
    type: 'initial_grant',
    amount: member.startingCreditGrant,
    description: 'Welcome credit grant for SkillSwap demo member',
    relatedBookingId: null,
    relatedOfferId: null,
    createdAt: baseNow - 7 * DAY_MS + index * MINUTE_MS,
  }));

  const bookingTransactions: Transaction[] = [
    {
      id: 'TX-0101',
      memberId: 'mem-liam',
      type: 'booking_debit',
      amount: -3,
      description: 'Booked "Figma Auto-Layout & Token Systems" (BK-0901)',
      relatedBookingId: 'BK-0901',
      relatedOfferId: 'off-04',
      createdAt: baseNow - 5 * DAY_MS,
    },
    {
      id: 'TX-0102',
      memberId: 'mem-priya',
      type: 'mentor_earning',
      amount: 3,
      description: 'Completed mentoring "Figma Auto-Layout & Token Systems" (BK-0901)',
      relatedBookingId: 'BK-0901',
      relatedOfferId: 'off-04',
      createdAt: baseNow - 4 * DAY_MS + 65 * MINUTE_MS,
    },
    {
      id: 'TX-0103',
      memberId: 'mem-aarav',
      type: 'booking_debit',
      amount: -2,
      description: 'Booked "Pandas & Exploratory Data Analysis" (BK-0902)',
      relatedBookingId: 'BK-0902',
      relatedOfferId: 'off-12',
      createdAt: baseNow - 2 * DAY_MS,
    },
    {
      id: 'TX-0104',
      memberId: 'mem-dev',
      type: 'mentor_earning',
      amount: 2,
      description: 'Completed mentoring "Pandas & Exploratory Data Analysis" (BK-0902)',
      relatedBookingId: 'BK-0902',
      relatedOfferId: 'off-12',
      createdAt: baseNow - 1 * DAY_MS + 40 * MINUTE_MS,
    },
    {
      id: 'TX-0105',
      memberId: 'mem-priya',
      type: 'booking_debit',
      amount: -4,
      description: 'Booked "React & TypeScript State Architecture" (BK-0903)',
      relatedBookingId: 'BK-0903',
      relatedOfferId: 'off-01',
      createdAt: baseNow - 1 * DAY_MS,
    },
    {
      id: 'TX-0106',
      memberId: 'mem-maya',
      type: 'booking_debit',
      amount: -3,
      description: 'Booked "Probability & Bayesian Intuition" (BK-0904)',
      relatedBookingId: 'BK-0904',
      relatedOfferId: 'off-06',
      createdAt: baseNow - 1 * DAY_MS,
    },
    {
      id: 'TX-0107',
      memberId: 'mem-aarav',
      type: 'booking_debit',
      amount: -2,
      description: 'Booked "Calculus Exam Problem-Solving Clinic" (BK-0905)',
      relatedBookingId: 'BK-0905',
      relatedOfferId: 'off-08',
      createdAt: baseNow - 3 * HOUR_MS,
    },
    {
      id: 'TX-0108',
      memberId: 'mem-liam',
      type: 'booking_debit',
      amount: -3,
      description: 'Booked "Technical Resume & Behavioral Mock" (BK-0906)',
      relatedBookingId: 'BK-0906',
      relatedOfferId: 'off-13',
      createdAt: baseNow - 2 * HOUR_MS,
    },
    {
      id: 'TX-0109',
      memberId: 'mem-dev',
      type: 'booking_debit',
      amount: -2,
      description: 'Booked "Docker & CI/CD Basics for Hackathons" (BK-0907)',
      relatedBookingId: 'BK-0907',
      relatedOfferId: 'off-09',
      createdAt: baseNow - 4 * DAY_MS,
    },
    {
      id: 'TX-0110',
      memberId: 'mem-maya',
      type: 'mentor_earning',
      amount: 2,
      description: 'Completed mentoring "Docker & CI/CD Basics for Hackathons" (BK-0907)',
      relatedBookingId: 'BK-0907',
      relatedOfferId: 'off-09',
      createdAt: baseNow - 3 * DAY_MS + 35 * MINUTE_MS,
    },
    {
      id: 'TX-0111',
      memberId: 'mem-maya',
      type: 'booking_debit',
      amount: -5,
      description: 'Booked "Dynamic Programming Interview Drills" (BK-0908)',
      relatedBookingId: 'BK-0908',
      relatedOfferId: 'off-03',
      createdAt: baseNow - 6 * DAY_MS,
    },
    {
      id: 'TX-0112',
      memberId: 'mem-aarav',
      type: 'mentor_earning',
      amount: 5,
      description: 'Completed mentoring "Dynamic Programming Interview Drills" (BK-0908)',
      relatedBookingId: 'BK-0908',
      relatedOfferId: 'off-03',
      createdAt: baseNow - 5 * DAY_MS + 65 * MINUTE_MS,
    },
  ];

  return {
    schemaVersion: SCHEMA_VERSION,
    activeMemberId: 'mem-aarav',
    members,
    offers,
    slots,
    bookings,
    transactions: [...initialGrants, ...bookingTransactions],
    nextSequence: 1000,
  };
}
