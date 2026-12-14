import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getGuideResponse,
  GUIDE_QUICK_QUESTIONS,
  GUIDE_WELCOME_MESSAGE,
} from './guideEngine.ts';

test('guideEngine answers all core SkillSwap topics accurately', () => {
  const cases: { query: string; expectedIntent: string; mustMatch: RegExp }[] = [
    {
      query: 'What is SkillSwap?',
      expectedIntent: 'what_is_skillswap',
      mustMatch: /10 time credits/i,
    },
    {
      query: 'How do I get started as a beginner?',
      expectedIntent: 'get_started',
      mustMatch: /Marketplace/i,
    },
    {
      query: 'How can I find and book a skill?',
      expectedIntent: 'book_skill',
      mustMatch: /Book Session/i,
    },
    {
      query: 'How do credits work?',
      expectedIntent: 'credits',
      mustMatch: /1 to 5 credits/i,
    },
    {
      query: 'Why did my booking fail?',
      expectedIntent: 'booking_failure',
      mustMatch: /3 active bookings/i,
    },
    {
      query: 'How do I cancel a booking?',
      expectedIntent: 'cancel_booking',
      mustMatch: /Cancel Session/i,
    },
    {
      query: 'How do refunds work?',
      expectedIntent: 'refunds',
      mustMatch: /2 hours.*100%.*50%.*rounded down/i,
    },
    {
      query: 'How do I become a mentor and teach?',
      expectedIntent: 'become_mentor',
      mustMatch: /Mentor Desk/i,
    },
    {
      query: 'How do I create a skill offer?',
      expectedIntent: 'create_offer',
      mustMatch: /next 7 days/i,
    },
    {
      query: 'How do I mark a session completed?',
      expectedIntent: 'complete_session',
      mustMatch: /after the scheduled session start time/i,
    },
    {
      query: 'How do ratings work?',
      expectedIntent: 'ratings',
      mustMatch: /1 to 5 stars.*once/i,
    },
    {
      query: 'How do I use my Wallet?',
      expectedIntent: 'wallet',
      mustMatch: /transaction history/i,
    },
    {
      query: 'How do I use My Sessions?',
      expectedIntent: 'my_sessions',
      mustMatch: /Upcoming, Completed, and Cancelled/i,
    },
    {
      query: 'How does the 3 active booking limit work?',
      expectedIntent: 'booking_limit',
      mustMatch: /3 active/i,
    },
  ];

  for (const c of cases) {
    const res = getGuideResponse(c.query);
    assert.equal(
      res.intent,
      c.expectedIntent,
      `Expected intent ${c.expectedIntent} for "${c.query}", got ${res.intent}`
    );
    assert.match(res.text, c.mustMatch);
  }
});

test('guideEngine handles all quick questions, greetings, and unknown inputs gracefully', () => {
  assert.ok(GUIDE_WELCOME_MESSAGE.includes('SkillSwap'));
  assert.equal(GUIDE_QUICK_QUESTIONS.length, 5);

  for (const question of GUIDE_QUICK_QUESTIONS) {
    const res = getGuideResponse(question);
    assert.notEqual(res.intent, 'fallback');
    assert.ok(res.text.length > 20);
  }

  const hello = getGuideResponse('Hey there!');
  assert.equal(hello.intent, 'greeting');

  const blank = getGuideResponse('   ');
  assert.equal(blank.intent, 'fallback');

  const unknown = getGuideResponse('Can you order me a pepperoni pizza?');
  assert.equal(unknown.intent, 'fallback');
  assert.match(unknown.text, /not completely sure/i);
});
