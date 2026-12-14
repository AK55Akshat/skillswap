import { useState, type ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  CalendarCheck2,
  Coins,
  Compass,
  Flame,
  GraduationCap,
  LayoutDashboard,
  Menu,
  RotateCcw,
  Wallet,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext.tsx';
import { canCompleteBooking } from '../../domain/engine.ts';
import { HiddenLeafBackdrop } from '../naruto/HiddenLeafBackdrop.tsx';
import { SharinganMark } from '../naruto/SharinganMark.tsx';
import { AnimatedNumber } from '../shared/AnimatedNumber.tsx';
import { ConfirmDialog } from '../shared/ConfirmDialog.tsx';
import { SkillSwapGuide } from '../shared/SkillSwapGuide.tsx';
import { MemberSwitcher } from './MemberSwitcher.tsx';
import { ToastBanner } from './ToastBanner.tsx';

interface NavItem {
  to: string;
  label: string;
  sublabel: string;
  icon: typeof LayoutDashboard;
  badge?: number;
}

const PAGE_TITLES: Record<string, { title: string; subtitle: string }> = {
  '/': {
    title: 'Academy Overview',
    subtitle: 'Hidden Leaf Academy · Peer-to-peer skill exchange',
  },
  '/marketplace': {
    title: 'Skill Marketplace',
    subtitle: 'Mission Board · Find a peer mentor and book an open slot',
  },
  '/wallet': {
    title: 'Chakra Credits Wallet',
    subtitle: 'Your verified credit balance and transaction ledger',
  },
  '/sessions': {
    title: 'Training Sessions',
    subtitle: 'My Sessions · Upcoming classes, cancellations, and ratings',
  },
  '/mentor': {
    title: 'Become a Sensei',
    subtitle: 'Mentor Desk · Publish skill offers and complete sessions',
  },
};

export function AppShell({ children }: { children: ReactNode }) {
  const { state, activeMember, activeBalance, resetDemo } = useApp();
  const location = useLocation();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [resetDialogOpen, setResetDialogOpen] = useState(false);

  const activeBookingsCount = state.bookings.filter(
    (b) => b.learnerId === activeMember.id && b.status === 'Booked'
  ).length;

  const slotsById = new Map(state.slots.map((s) => [s.id, s]));
  const mentorPendingCount = state.bookings.filter((b) => {
    if (b.mentorId !== activeMember.id || b.status !== 'Booked') return false;
    return canCompleteBooking(b, slotsById.get(b.slotId), activeMember.id).allowed;
  }).length;

  const navItems: NavItem[] = [
    {
      to: '/',
      label: 'Overview',
      sublabel: 'Academy Hub',
      icon: LayoutDashboard,
    },
    {
      to: '/marketplace',
      label: 'Marketplace',
      sublabel: 'Mission Board',
      icon: Compass,
    },
    {
      to: '/wallet',
      label: 'My Wallet',
      sublabel: 'Chakra Credits',
      icon: Wallet,
    },
    {
      to: '/sessions',
      label: 'My Sessions',
      sublabel: 'Training Log',
      icon: CalendarCheck2,
      badge: activeBookingsCount > 0 ? activeBookingsCount : undefined,
    },
    {
      to: '/mentor',
      label: 'Mentor Desk',
      sublabel: 'Become a Sensei',
      icon: GraduationCap,
      badge: mentorPendingCount > 0 ? mentorPendingCount : undefined,
    },
  ];

  const pageMeta = PAGE_TITLES[location.pathname] ?? {
    title: 'SkillSwap',
    subtitle: 'The Hidden Leaf Academy',
  };

  const renderSidebarBody = (isMobile: boolean) => (
    <div className="flex h-full flex-col justify-between bg-[#101827]/95 px-3.5 py-4 text-[#F8FAFC] backdrop-blur-md">
      <div>
        <div className="mb-6 flex items-center justify-between px-2">
          <NavLink
            to="/"
            onClick={() => isMobile && setMobileNavOpen(false)}
            className="flex items-center gap-2.5"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#F97316] to-[#EA580C] text-white shadow-[0_0_16px_rgba(249,115,22,0.35)]">
              <Flame className="h-4.5 w-4.5" />
            </div>
            <div>
              <span className="block text-sm font-bold tracking-tight text-[#F8FAFC]">
                SkillSwap
              </span>
              <span className="block text-[11px] font-medium text-amber-300/90">
                Hidden Leaf Academy
              </span>
            </div>
          </NavLink>
          {isMobile ? (
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              aria-label="Close navigation menu"
              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-800 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          ) : null}
        </div>

        <nav aria-label="Main navigation" className="space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => isMobile && setMobileNavOpen(false)}
                className={({ isActive }) =>
                  `group flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150 ${
                    isActive
                      ? 'border border-indigo-400/40 bg-[#151C2B] text-[#F8FAFC] shadow-[0_0_16px_rgba(99,102,241,0.22)]'
                      : 'border border-transparent text-slate-300 hover:border-slate-700/60 hover:bg-[#151C2B]/70 hover:text-white'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className="flex items-center gap-2.5">
                      {isActive ? (
                        <SharinganMark size={16} spin="slow" />
                      ) : (
                        <Icon className="h-4 w-4 shrink-0 text-slate-400 transition-colors group-hover:text-[#38BDF8]" />
                      )}
                      <span>
                        <span className="block leading-tight">{item.label}</span>
                        <span className="block text-[10px] font-normal text-slate-400">
                          {item.sublabel}
                        </span>
                      </span>
                    </span>
                    {item.badge !== undefined ? (
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          isActive
                            ? 'bg-indigo-500/30 text-sky-200 ring-1 ring-sky-400/40'
                            : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        {item.badge}
                      </span>
                    ) : null}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2.5 pt-4">
        <MemberSwitcher
          onSwitched={() => isMobile && setMobileNavOpen(false)}
        />
        <button
          type="button"
          onClick={() => setResetDialogOpen(true)}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700/80 bg-[#151C2B]/80 px-3 py-2 text-xs font-medium text-slate-300 transition-all duration-150 hover:border-[#F97316]/50 hover:bg-slate-800 hover:text-white active:scale-[0.98]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Demo Data
        </button>
      </div>
    </div>
  );

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#101827] text-[#F8FAFC]">
      <HiddenLeafBackdrop />

      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64 lg:border-r lg:border-slate-800/80">
        {renderSidebarBody(false)}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileNavOpen ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="animate-backdrop-enter fixed inset-0 bg-slate-950/70 backdrop-blur-[2px]"
            onClick={() => setMobileNavOpen(false)}
            aria-hidden="true"
          />
          <aside className="animate-modal-enter fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] border-r border-slate-800 bg-[#101827] shadow-2xl">
            {renderSidebarBody(true)}
          </aside>
        </div>
      ) : null}

      {/* Main area */}
      <div className="relative z-10 flex min-h-screen flex-col lg:pl-64">
        <header className="sticky top-0 z-20 border-b border-slate-800/80 bg-[#151C2B]/85 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                aria-label="Open navigation menu"
                className="rounded-xl border border-slate-700 bg-[#101827] p-2 text-slate-200 transition-colors hover:border-indigo-400/60 hover:bg-slate-800 active:scale-[0.97] lg:hidden"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div className="min-w-0">
                <h1 className="truncate text-base font-semibold tracking-tight text-[#F8FAFC] sm:text-lg">
                  {pageMeta.title}
                </h1>
                <p className="hidden truncate text-xs text-slate-400 sm:block">
                  {pageMeta.subtitle}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2.5">
              <NavLink
                to="/wallet"
                className="flex items-center gap-1.5 rounded-full border border-sky-400/35 bg-indigo-500/15 px-3 py-1 text-xs font-semibold text-sky-200 shadow-[0_0_12px_rgba(56,189,248,0.18)] transition-colors hover:bg-indigo-500/25"
              >
                <Coins className="h-3.5 w-3.5 text-[#38BDF8]" />
                <span>
                  <AnimatedNumber value={activeBalance} /> cr
                </span>
              </NavLink>
              <div className="hidden items-center gap-2 rounded-full border border-slate-700/80 bg-[#101827]/90 py-1 pr-3 pl-1.5 sm:flex">
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-semibold text-white ${activeMember.avatarColor}`}
                >
                  {activeMember.initials}
                </span>
                <span className="max-w-32 truncate text-xs font-medium text-slate-200">
                  {activeMember.name}
                </span>
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-24 sm:px-6 sm:pb-20 lg:px-8">
          <ToastBanner />
          <div key={location.pathname} className="animate-page-enter">
            {children}
          </div>
        </main>
      </div>

      <SkillSwapGuide />

      <ConfirmDialog
        open={resetDialogOpen}
        title="Reset demo data?"
        description="This restores all 5 demo shinobi, 14 skill offers, bookings, and chakra credit balances back to their original starting state."
        confirmLabel="Reset Demo Data"
        confirmTone="danger"
        onConfirm={() => {
          resetDemo();
          setResetDialogOpen(false);
          setMobileNavOpen(false);
        }}
        onCancel={() => setResetDialogOpen(false)}
      />
    </div>
  );
}
