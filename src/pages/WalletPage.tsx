import {
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  Coins,
  ReceiptText,
  RefreshCw,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { getMemberTransactions } from '../domain/engine.ts';
import type { TransactionType } from '../domain/types.ts';
import { formatDateTime } from '../utils/format.ts';
import { AnimatedNumber } from '../components/shared/AnimatedNumber.tsx';
import { EmptyState } from '../components/shared/EmptyState.tsx';
import { StatusBadge } from '../components/shared/StatusBadge.tsx';

const TX_TYPE_META: Record<
  TransactionType,
  { label: string; badge: 'emerald' | 'rose' | 'indigo' | 'neutral' }
> = {
  initial_grant: { label: 'Welcome Bonus', badge: 'neutral' },
  booking_debit: { label: 'Booked Session', badge: 'rose' },
  cancellation_refund: { label: 'Cancel Refund', badge: 'indigo' },
  mentor_earning: { label: 'Teaching Earned', badge: 'emerald' },
};

export function WalletPage() {
  const { state, activeMember, activeBalance, activeWalletSummary } = useApp();
  const transactions = getMemberTransactions(state, activeMember.id);

  return (
    <div className="space-y-6">
      {/* Chakra Credits Banner */}
      <section className="rounded-2xl border border-indigo-400/30 bg-[#151C2B]/90 px-5 py-4 text-[#F8FAFC] shadow-lg shadow-slate-950/20">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/20 text-[#38BDF8] ring-1 ring-sky-400/30">
              <Wallet className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#F8FAFC]">
                Chakra Credits · My Wallet
              </h2>
              <p className="text-xs text-slate-300">
                Every credit balance reconciles directly with your transaction
                ledger
              </p>
            </div>
          </div>
          <span className="rounded-full border border-sky-400/30 bg-[#101827] px-3 py-1 text-xs font-semibold text-sky-200">
            <AnimatedNumber value={activeBalance} /> credits available
          </span>
        </div>
      </section>

      {/* Balance Summary Cards */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC]/95 p-5 text-slate-900 shadow-md shadow-slate-950/15">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Available Chakra Credits</span>
            <Coins className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
            <AnimatedNumber value={activeBalance} />{' '}
            <span className="text-sm font-normal text-slate-500">credits</span>
          </p>
          <div className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
            <CheckCircle2 className="h-3.5 w-3.5" />
            {activeWalletSummary.isReconciled
              ? 'Reconciled with ledger'
              : 'Balance mismatch'}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC]/95 p-5 text-slate-900 shadow-md shadow-slate-950/15">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Teaching Earnings</span>
            <TrendingUp className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
            +{activeWalletSummary.totalEarned}{' '}
            <span className="text-sm font-normal text-slate-500">credits</span>
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Plus {activeWalletSummary.initialGrant} cr welcome bonus
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC]/95 p-5 text-slate-900 shadow-md shadow-slate-950/15">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Learning Expenses</span>
            <ArrowUpRight className="h-4 w-4 text-rose-600" />
          </div>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
            -{activeWalletSummary.totalSpent}{' '}
            <span className="text-sm font-normal text-slate-500">credits</span>
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Deducted immediately on booking
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC]/95 p-5 text-slate-900 shadow-md shadow-slate-950/15">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Refunds Received</span>
            <RefreshCw className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
            +{activeWalletSummary.totalRefunded}{' '}
            <span className="text-sm font-normal text-slate-500">credits</span>
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {activeWalletSummary.transactionCount} total entries
          </p>
        </div>
      </section>

      {/* Transaction History */}
      <section className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC]/95 text-slate-900 shadow-lg shadow-slate-950/20">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Transaction Ledger
            </h2>
            <p className="text-xs text-slate-500">
              Every credit earned, spent, or refunded for {activeMember.name}
            </p>
          </div>
          <span className="rounded-lg bg-slate-200/70 px-2.5 py-1 font-mono text-xs text-slate-700">
            Sum: {activeWalletSummary.ledgerSum} cr
          </span>
        </div>

        {transactions.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={ReceiptText}
              title="No activity yet"
              description="Bookings, refunds, and teaching payouts will appear here."
            />
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-100/80 text-xs font-semibold text-slate-500 uppercase">
                  <tr>
                    <th className="px-5 py-3">Activity</th>
                    <th className="px-5 py-3">Description</th>
                    <th className="px-5 py-3">Booking ID</th>
                    <th className="px-5 py-3">Date &amp; Time</th>
                    <th className="px-5 py-3 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70 bg-white">
                  {transactions.map((tx) => {
                    const meta = TX_TYPE_META[tx.type];
                    const isDebit = tx.amount < 0;
                    return (
                      <tr
                        key={tx.id}
                        className="transition-colors hover:bg-slate-50"
                      >
                        <td className="px-5 py-3.5 whitespace-nowrap">
                          <StatusBadge variant={meta.badge}>
                            {meta.label}
                          </StatusBadge>
                        </td>
                        <td className="px-5 py-3.5 text-slate-800">
                          {tx.description}
                        </td>
                        <td className="px-5 py-3.5 font-mono text-xs whitespace-nowrap text-slate-500">
                          {tx.relatedBookingId ?? '—'}
                        </td>
                        <td className="px-5 py-3.5 text-xs whitespace-nowrap text-slate-500">
                          {formatDateTime(tx.createdAt)}
                        </td>
                        <td className="px-5 py-3.5 text-right whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1 font-semibold ${
                              isDebit ? 'text-rose-700' : 'text-emerald-700'
                            }`}
                          >
                            {isDebit ? (
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            ) : (
                              <ArrowDownLeft className="h-3.5 w-3.5" />
                            )}
                            {tx.amount > 0 ? `+${tx.amount}` : tx.amount} cr
                          </span>
                          <span className="ml-1.5 text-[11px] font-medium text-slate-400">
                            {isDebit ? 'Debit' : 'Credit'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <ul className="divide-y divide-slate-200/70 bg-white md:hidden">
              {transactions.map((tx) => {
                const meta = TX_TYPE_META[tx.type];
                const isDebit = tx.amount < 0;
                return (
                  <li key={tx.id} className="space-y-2 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <StatusBadge variant={meta.badge}>
                        {meta.label}
                      </StatusBadge>
                      <span
                        className={`text-sm font-semibold ${
                          isDebit ? 'text-rose-700' : 'text-emerald-700'
                        }`}
                      >
                        {tx.amount > 0 ? `+${tx.amount}` : tx.amount} cr (
                        {isDebit ? 'Debit' : 'Credit'})
                      </span>
                    </div>
                    <p className="text-sm text-slate-800">{tx.description}</p>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                      <span>{formatDateTime(tx.createdAt)}</span>
                      <span className="font-mono">
                        {tx.relatedBookingId
                          ? `Booking: ${tx.relatedBookingId}`
                          : 'No booking ref'}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </section>
    </div>
  );
}
