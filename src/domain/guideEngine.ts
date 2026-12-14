export type GuideIntentId =
  | 'greeting'
  | 'what_is_skillswap'
  | 'get_started'
  | 'book_skill'
  | 'credits'
  | 'booking_failure'
  | 'cancel_booking'
  | 'refunds'
  | 'become_mentor'
  | 'create_offer'
  | 'complete_session'
  | 'ratings'
  | 'wallet'
  | 'my_sessions'
  | 'booking_limit'
  | 'demo_members'
  | 'fallback';

export interface GuideReply {
  intent: GuideIntentId;
  text: string;
  actionLabel?: string;
  actionRoute?: '/' | '/marketplace' | '/wallet' | '/sessions' | '/mentor';
}

export const GUIDE_WELCOME_MESSAGE =
  "Yo! Welcome to the Hidden Leaf Academy! I'm Jiraiya Sensei. Need help mastering SkillSwap?";

export const GUIDE_QUICK_QUESTIONS: readonly string[] = [
  'How does SkillSwap work?',
  'How do credits work?',
  'How can I book a session?',
  'How do I teach a skill?',
  'How do refunds work?',
];

interface IntentRule {
  intent: Exclude<GuideIntentId, 'fallback'>;
  phrases: string[];
  keywords: string[];
  minScore: number;
  reply: Omit<GuideReply, 'intent'>;
}

const INTENT_RULES: IntentRule[] = [
  {
    intent: 'what_is_skillswap',
    phrases: [
      'what is skillswap',
      'how does skillswap work',
      'about skillswap',
      'explain skillswap',
    ],
    keywords: ['skillswap', 'platform', 'exchange', 'peer'],
    minScore: 4,
    reply: {
      text: 'SkillSwap is a peer-to-peer student skill exchange. Every member starts with 10 time credits—you spend credits to book 1-on-1 sessions in the Marketplace, and earn credits by teaching skills on Mentor Desk. No real money or login is required.',
      actionLabel: 'Go to Overview',
      actionRoute: '/',
    },
  },
  {
    intent: 'get_started',
    phrases: [
      'how to get started',
      'how do i start',
      'get started',
      'getting started',
      'new here',
      'first time',
      'where do i start',
    ],
    keywords: ['start', 'started', 'beginner', 'new', 'onboard'],
    minScore: 3,
    reply: {
      text: 'To get started: 1) Check your 10 starting credits in the top bar or My Wallet. 2) Open Marketplace to browse 14+ student offers and book an open slot. 3) Manage bookings or rate mentors in My Sessions. 4) Want to teach? Publish an offer on Mentor Desk. You can also switch between 5 demo students in the sidebar.',
      actionLabel: 'Explore Marketplace',
      actionRoute: '/marketplace',
    },
  },
  {
    intent: 'booking_limit',
    phrases: [
      '3 active',
      'three active',
      'booking limit',
      'active booking limit',
      'max booking',
      'maximum booking',
      'how many bookings',
      'how many sessions can i book',
    ],
    keywords: ['limit', 'max', 'maximum', 'cap', '3'],
    minScore: 3,
    reply: {
      text: 'You can hold up to 3 active ("Booked") sessions at a time as a learner. Once a mentor marks a session Completed—or if you cancel one—that slot frees up and you can book another.',
      actionLabel: 'Check My Sessions',
      actionRoute: '/sessions',
    },
  },
  {
    intent: 'booking_failure',
    phrases: [
      'why did my booking fail',
      'booking fail',
      'booking failed',
      'why a booking might fail',
      'why cant i book',
      "why can't i book",
      'cannot book',
      'unable to book',
      'booking rejected',
      'booking error',
    ],
    keywords: [
      'fail',
      'failed',
      'reject',
      'rejected',
      'overlap',
      'overlapping',
      'insufficient',
      'occupied',
      'past',
      'own',
      'error',
    ],
    minScore: 3,
    reply: {
      text: 'A booking is blocked if: 1) you do not have enough credits, 2) the time slot is in the past or already booked, 3) it is your own skill offer, 4) you already have 3 active bookings, or 5) the slot overlaps in time with one of your existing active bookings.',
      actionLabel: 'Open Marketplace',
      actionRoute: '/marketplace',
    },
  },
  {
    intent: 'refunds',
    phrases: [
      'how do refunds work',
      'how refunds work',
      'refund policy',
      'get my credits back',
      'credits back',
      'partial refund',
      'full refund',
    ],
    keywords: ['refund', 'refunds', 'refunded', '50%', '100%'],
    minScore: 2,
    reply: {
      text: 'Cancel at least 2 hours before the session start time for a 100% full refund. Cancel less than 2 hours before start and you receive a 50% refund, rounded down (for example, a 3-credit booking refunds 1 credit). Refunds are credited to your Wallet immediately.',
      actionLabel: 'View My Sessions',
      actionRoute: '/sessions',
    },
  },
  {
    intent: 'cancel_booking',
    phrases: [
      'how to cancel',
      'cancel a booking',
      'cancel a session',
      'cancel my session',
      'cancel booking',
    ],
    keywords: ['cancel', 'cancelling', 'cancellation'],
    minScore: 2,
    reply: {
      text: 'To cancel a booking, go to My Sessions → Upcoming and click "Cancel Session". You will see the exact refund preview (100% at least 2h before start, or 50% rounded down under 2h) before confirming. Cancelling reopens the slot for other students, and completed sessions cannot be cancelled.',
      actionLabel: 'Go to My Sessions',
      actionRoute: '/sessions',
    },
  },
  {
    intent: 'create_offer',
    phrases: [
      'create a skill offer',
      'create an offer',
      'create offer',
      'publish an offer',
      'post a skill',
      'add time slot',
      'add slots',
    ],
    keywords: ['create', 'publish', 'offer', 'form', 'duration'],
    minScore: 3,
    reply: {
      text: 'Open Mentor Desk and fill out the Create Skill Offer form: title, description, category, difficulty level, duration (30 or 60 minutes), credit cost (1–5), and at least one non-overlapping future slot within the next 7 days. Once published, it appears immediately in the Marketplace.',
      actionLabel: 'Open Mentor Desk',
      actionRoute: '/mentor',
    },
  },
  {
    intent: 'become_mentor',
    phrases: [
      'become a mentor',
      'how do i teach',
      'teach a skill',
      'start teaching',
      'be a mentor',
    ],
    keywords: ['mentor', 'teach', 'teaching', 'instructor'],
    minScore: 2,
    reply: {
      text: 'Every SkillSwap member can mentor right away—no approval needed. Open Mentor Desk in the sidebar to publish a skill offer with open slots over the next 7 days. Whenever students book your slots, they appear in Bookings Received.',
      actionLabel: 'Go to Mentor Desk',
      actionRoute: '/mentor',
    },
  },
  {
    intent: 'complete_session',
    phrases: [
      'complete a session',
      'complete session',
      'session completed',
      'mark a session completed',
      'mark as completed',
      'mark completed',
      'how to complete',
      'when do i get paid',
      'earn mentor credits',
    ],
    keywords: ['complete', 'completed', 'completion', 'payout', 'finished'],
    minScore: 2,
    reply: {
      text: 'Mentors mark sessions completed on Mentor Desk under Bookings Received. "Mark as Completed" is only enabled after the scheduled session start time while the booking is still Booked. Completing a session credits the mentor once in their Wallet.',
      actionLabel: 'Open Mentor Desk',
      actionRoute: '/mentor',
    },
  },
  {
    intent: 'ratings',
    phrases: [
      'how ratings work',
      'how do ratings work',
      'rate a mentor',
      'rate a session',
      'leave a rating',
      'give stars',
    ],
    keywords: ['rating', 'ratings', 'rate', 'stars', 'star', 'review'],
    minScore: 2,
    reply: {
      text: 'You can rate a session after your mentor marks it Completed. Open My Sessions → Completed, pick a rating from 1 to 5 stars, and submit. Each booking can only be rated once, and your rating updates the offer’s average score in the Marketplace.',
      actionLabel: 'Go to My Sessions',
      actionRoute: '/sessions',
    },
  },
  {
    intent: 'wallet',
    phrases: [
      'use the wallet',
      'use my wallet',
      'my wallet',
      'transaction history',
      'transaction ledger',
      'check my balance',
      'reconcile',
    ],
    keywords: ['wallet', 'ledger', 'transaction', 'transactions', 'history'],
    minScore: 2,
    reply: {
      text: 'My Wallet shows your current credit balance, total earned from teaching, total spent on bookings, refunded credits, and your full transaction history. Every booking, refund, and mentor earning creates a ledger entry so your balance always reconciles.',
      actionLabel: 'Open My Wallet',
      actionRoute: '/wallet',
    },
  },
  {
    intent: 'my_sessions',
    phrases: [
      'use my sessions',
      'my sessions',
      'upcoming tab',
      'completed tab',
      'cancelled tab',
    ],
    keywords: ['sessions', 'upcoming', 'cancelled', 'booking id'],
    minScore: 2,
    reply: {
      text: 'My Sessions organizes your bookings into Upcoming, Completed, and Cancelled tabs. Each card shows the unique Booking ID, mentor, time window, and credits paid—plus buttons to cancel upcoming classes or rate completed ones.',
      actionLabel: 'Open My Sessions',
      actionRoute: '/sessions',
    },
  },
  {
    intent: 'book_skill',
    phrases: [
      'how can i book',
      'how do i book',
      'find and book',
      'book a session',
      'book a skill',
      'find a skill',
      'use marketplace',
    ],
    keywords: [
      'book',
      'booking',
      'marketplace',
      'search',
      'filter',
      'sort',
      'slot',
      'slots',
    ],
    minScore: 2,
    reply: {
      text: 'Go to Marketplace, search by skill title or mentor name, filter by category or level, and sort by rating or credit cost. Click "Book Session" on an available offer, choose an open slot in the next 7 days, and confirm—credits are deducted immediately and you get a unique Booking ID.',
      actionLabel: 'Browse Marketplace',
      actionRoute: '/marketplace',
    },
  },
  {
    intent: 'credits',
    phrases: [
      'how do credits work',
      'how credits work',
      'what are credits',
      'time credits',
      'earn credits',
      'starting credits',
    ],
    keywords: ['credit', 'credits', 'cost', 'balance', 'earn', 'spend'],
    minScore: 2,
    reply: {
      text: 'Every demo student starts with 10 time credits. Sessions cost 1 to 5 credits (30 or 60 minutes). Credits are deducted immediately when you book a session, and mentors earn those credits once they mark the session Completed after its start time.',
      actionLabel: 'View My Wallet',
      actionRoute: '/wallet',
    },
  },
  {
    intent: 'demo_members',
    phrases: [
      'switch member',
      'demo member',
      'reset demo',
      'try as another',
      'login',
      'sign in',
    ],
    keywords: ['switch', 'demo', 'member', 'members', 'reset', 'persist'],
    minScore: 3,
    reply: {
      text: 'SkillSwap needs no login. Use the "Try as another student" selector in the sidebar to switch between the 5 demo members anytime. All changes save automatically in your browser’s LocalStorage, and "Reset Demo Data" restores the original seed state.',
    },
  },
  {
    intent: 'greeting',
    phrases: ['hello', 'hi', 'hey', 'good morning', 'good afternoon', 'help me'],
    keywords: ['hi', 'hello', 'hey', 'help'],
    minScore: 2,
    reply: {
      text: "Hi there! Ask me anything about SkillSwap—like how credits work, booking rules, cancellations and refunds, teaching on Mentor Desk, or rating completed sessions. You can also tap one of the quick questions below.",
    },
  },
];

function normalizeInput(input: string): string {
  return input
    .toLowerCase()
    .replace(/['’]/g, "'")
    .replace(/[^a-z0-9%'\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function getGuideResponse(rawQuery: string): GuideReply {
  const query = normalizeInput(rawQuery);
  if (!query) {
    return {
      intent: 'fallback',
      text: 'Please type a question or pick one of the suggested questions below—for example, "How do credits work?" or "How do refunds work?"',
    };
  }

  const tokens = new Set(query.split(' '));
  let bestMatch: IntentRule | null = null;
  let bestScore = 0;

  for (const rule of INTENT_RULES) {
    let score = 0;

    for (const phrase of rule.phrases) {
      if (query.includes(phrase)) {
        score += 4;
      }
    }

    for (const keyword of rule.keywords) {
      if (keyword.includes(' ')) {
        if (query.includes(keyword)) score += 2;
      } else if (tokens.has(keyword)) {
        score += 2;
      }
    }

    if (score >= rule.minScore && score > bestScore) {
      bestScore = score;
      bestMatch = rule;
    }
  }

  if (bestMatch) {
    return {
      intent: bestMatch.intent,
      ...bestMatch.reply,
    };
  }

  return {
    intent: 'fallback',
    text: "I'm not completely sure what you mean yet. Try asking about booking sessions, why a booking might fail, credits, cancellation refunds, rating mentors, or creating an offer—or tap one of the quick questions below!",
  };
}
