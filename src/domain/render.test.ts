import assert from 'node:assert/strict';
import test from 'node:test';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { createServer } from 'vite';

test('all five SkillSwap routes render cleanly via Vite SSR with expected content and roll number', async () => {
  const vite = await createServer({
    configFile: false,
    server: { middlewareMode: true },
    appType: 'custom',
    optimizeDeps: { noDiscovery: true },
    resolve: {
      alias: {
        'react-router-dom': 'react-router',
      },
    },
    ssr: {
      external: ['react', 'react-dom', 'react-router', 'lucide-react'],
    },
  });

  try {
    const [
      { MemoryRouter, Route, Routes },
      { AppShell },
      { AppProvider },
      { LandingPage },
      { MarketplacePage },
      { WalletPage },
      { MySessionsPage },
      { MentorDeskPage },
    ] = await Promise.all([
      vite.ssrLoadModule('react-router'),
      vite.ssrLoadModule('/src/components/layout/AppShell.tsx'),
      vite.ssrLoadModule('/src/context/AppContext.tsx'),
      vite.ssrLoadModule('/src/pages/LandingPage.tsx'),
      vite.ssrLoadModule('/src/pages/MarketplacePage.tsx'),
      vite.ssrLoadModule('/src/pages/WalletPage.tsx'),
      vite.ssrLoadModule('/src/pages/MySessionsPage.tsx'),
      vite.ssrLoadModule('/src/pages/MentorDeskPage.tsx'),
    ]);

    const renderRoute = (path: string): string =>
      renderToString(
        createElement(
          AppProvider,
          null,
          createElement(
            MemoryRouter,
            { initialEntries: [path] },
            createElement(
              AppShell,
              null,
              createElement(
                Routes,
                null,
                createElement(Route, {
                  path: '/',
                  element: createElement(LandingPage),
                }),
                createElement(Route, {
                  path: '/marketplace',
                  element: createElement(MarketplacePage),
                }),
                createElement(Route, {
                  path: '/wallet',
                  element: createElement(WalletPage),
                }),
                createElement(Route, {
                  path: '/sessions',
                  element: createElement(MySessionsPage),
                }),
                createElement(Route, {
                  path: '/mentor',
                  element: createElement(MentorDeskPage),
                })
              )
            )
          )
        )
      );

    const landingHtml = renderRoute('/');
    assert.match(landingHtml, /2601010054/);
    assert.match(landingHtml, /WELCOME TO THE HIDDEN LEAF ACADEMY/);
    assert.match(landingHtml, /Aarav Mehta/);
    assert.match(landingHtml, /Teach a Skill/);
    assert.match(landingHtml, /Earn Time Credits/);
    assert.match(landingHtml, /Learn from Peers/);
    assert.match(landingHtml, /Jiraiya Sensei/);

    const marketplaceHtml = renderRoute('/marketplace');
    assert.match(marketplaceHtml, /14.*skill offers/);
    assert.match(marketplaceHtml, /Fully Booked/);
    assert.match(marketplaceHtml, /Your Own Offer/);
    assert.match(marketplaceHtml, /Book Session/);

    const walletHtml = renderRoute('/wallet');
    assert.match(walletHtml, /Reconciled with ledger/);
    assert.match(walletHtml, /Transaction Ledger/);
    assert.match(walletHtml, /BK-0908/);

    const sessionsHtml = renderRoute('/sessions');
    assert.match(sessionsHtml, /Upcoming/);
    assert.match(sessionsHtml, /Completed/);
    assert.match(sessionsHtml, /Cancelled/);
    assert.match(sessionsHtml, /BK-0905/);
    assert.match(sessionsHtml, /Cancel Session/);

    const mentorHtml = renderRoute('/mentor');
    assert.match(mentorHtml, /My Mentor Desk/);
    assert.match(mentorHtml, /Total Sessions Taught/);
    assert.match(mentorHtml, /Total Credits Earned/);
    assert.match(mentorHtml, /Ready to become a Sensei\?/);
    assert.match(mentorHtml, /\+ Teach a Skill/);
    assert.match(mentorHtml, /My Teaching Sessions/);
    assert.match(mentorHtml, /My Chakra Earnings/);
    assert.match(mentorHtml, /My Skill Offers/);
    assert.match(mentorHtml, /BK-0903/);
    assert.match(mentorHtml, /Mark as Completed/);
  } finally {
    await vite.close();
  }
});
