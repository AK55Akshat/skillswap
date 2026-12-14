import { useState, type ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  ArrowLeftRight,
  CalendarCheck2,
  Coins,
  Compass,
  GraduationCap,
  LayoutDashboard,
  Menu,
  RotateCcw,
  Wallet,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext.tsx';
import { canCompleteBooking } from '../../domain/engine.ts';
import { ConfirmDialog } from '../shared/ConfirmDialog.tsx';
import { MemberSwitcher } from './MemberSwitcher.tsx';
import { ToastBanner } from './ToastBanner.tsx';

interface NavItem {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  badge?: number;
}

const PAGE_TITLES: Record<string, { title: string; subtitle: string }> = {
  '/': {
    title: 'Overview',
    subtitle: 'Peer-to-peer student skill exchange',
  },
  '/marketplace': {
    title: 'Skill Marketplace',
    subtitle: 'Discover peer-led sessions and book a slot',
  },
  '/wallet': {
    title: 'Credit Wallet',
    subtitle: 'Reconciled balance and full credit ledger',
  },
  '/sessions': {
    title: 'My Sessions',
    subtitle: 'Manage upcoming bookings, cancellations, and ratings',
  },
  '/mentor': {
    title: 'Mentor Desk',
    subtitle: 'Publish skill offers and complete taught sessions',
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
    { to: '/', label: 'Overview', icon: LayoutDashboard },
    { to: '/marketplace', label: 'Marketplace', icon: Compass },
    { to: '/wallet', label: 'My Wallet', icon: Wallet },
    {
      to: '/sessions',
      label: 'My Sessions',
      icon: CalendarCheck2,
      badge: activeBookingsCount > 0 ? activeBookingsCount : undefined,
    },
    {
      to: '/mentor',
      label: 'Mentor Desk',
      icon: GraduationCap,
      badge: mentorPendingCount > 0 ? mentorPendingCount : undefined,
    },
  ];

  const pageMeta = PAGE_TITLES[location.pathname] ?? {
    title: 'SkillSwap',
    subtitle: 'Peer-to-peer skill exchange',
  };

  const renderSidebarBody = (isMobile: boolean) => (
    <div className="flex h-full flex-col justify-between bg-stone-100/80 px-3 py-4">
      <div>
        <div className="mb-5 flex items-center justify-between px-2">
          <NavLink
            to="/"
            onClick={() => isMobile && setMobileNavOpen(false)}
            className="flex items-center gap-2.5"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-700 text-white shadow-2xs">
              <ArrowLeftRight className="h-4 w-4" />
            </div>
            <div>
              <span className="block text-sm font-semibold tracking-tight text-stone-900">
                SkillSwap
              </span>
              <span className="block text-[11px] text-stone-500">
                Campus Exchange
              </span>
            </div>
          </NavLink>
          {isMobile ? (
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              aria-label="Close navigation menu"
              className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-200/70 hover:text-stone-900"
            >
              <X className="h-5 w-5" />
            </button>
          ) : null}
        </div>

        <nav aria-label="Main navigation" className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => isMobile && setMobileNavOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-white text-stone-900 shadow-2xs ring-1 ring-stone-200/80'
                      : 'text-stone-600 hover:bg-stone-200/60 hover:text-stone-900'
                  }`
                }
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {item.badge !== undefined ? (
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                    {item.badge}
                  </span>
                ) : null}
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
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs font-medium text-stone-600 transition-colors hover:border-stone-300 hover:bg-stone-50 hover:text-stone-900"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Demo Data
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen overflow-x-hidden bg-stone-50 text-stone-900">
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64 lg:border-r lg:border-stone-200">
        {renderSidebarBody(false)}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileNavOpen ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="fixed inset-0 bg-stone-950/35"
            onClick={() => setMobileNavOpen(false)}
            aria-hidden="true"
          />
          <aside className="fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] border-r border-stone-200 bg-stone-100 shadow-xl">
            {renderSidebarBody(true)}
          </aside>
        </div>
      ) : null}

      {/* Main area */}
      <div className="flex min-h-screen flex-col lg:pl-64">
        <header className="sticky top-0 z-20 border-b border-stone-200 bg-white/90 backdrop-blur-sm">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                aria-label="Open navigation menu"
                className="rounded-lg border border-stone-200 p-2 text-stone-700 hover:bg-stone-100 lg:hidden"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div className="min-w-0">
                <h1 className="truncate text-base font-semibold text-stone-900 sm:text-lg">
                  {pageMeta.title}
                </h1>
                <p className="hidden truncate text-xs text-stone-500 sm:block">
                  {pageMeta.subtitle}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2.5">
              <div className="flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
                <Coins className="h-3.5 w-3.5 text-emerald-700" />
                <span>{activeBalance} cr</span>
              </div>
              <div className="hidden items-center gap-2 rounded-full border border-stone-200 bg-stone-50 py-1 pr-3 pl-1.5 sm:flex">
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-semibold text-white ${activeMember.avatarColor}`}
                >
                  {activeMember.initials}
                </span>
                <span className="max-w-32 truncate text-xs font-medium text-stone-700">
                  {activeMember.name}
                </span>
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <ToastBanner />
          {children}
        </main>
      </div>

      <ConfirmDialog
        open={resetDialogOpen}
        title="Reset demo data?"
        description="This restores all 5 demo members, 14 skill offers, bookings, and credit ledgers back to their fresh initial state in LocalStorage."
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
