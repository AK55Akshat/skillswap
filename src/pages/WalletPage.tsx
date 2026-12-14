import {
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  Coins,
  ReceiptText,
  RefreshCw,
  TrendingUp,
} from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { getMemberTransactions } from '../domain/engine.ts';
import type { TransactionType } from '../domain/types.ts';
import { formatDateTime } from '../utils/format.ts';
import { EmptyState } from '../components/shared/EmptyState.tsx';
import { StatusBadge } from '../components/shared/StatusBadge.tsx';

const TX_TYPE_META: Record<
  TransactionType,
  { label: string; badge: 'emerald' | 'rose' | 'sky' | 'neutral' }
> = {
  initial_grant: { label: 'Initial Grant', badge: 'neutral' },
  booking_debit: { label: 'Session Booking', badge: 'rose' },
  cancellation_refund: { label: 'Cancellation Refund', badge: 'sky' },
  mentor_earning: { label: 'Mentor Earning', badge: 'emerald' },
};

export function WalletPage() {
  const { state, activeMember, activeBalance, activeWalletSummary } = useApp();
  const transactions = getMemberTransactions(state, activeMember.id);

  return (
    <div className="space-y-6">
      {/* Balance Summary Cards */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-medium text-stone-500">
            <span>Current Balance</span>
            <Coins className="h-4 w-4 text-emerald-700" />
          </div>
          <p className="mt-2 text-3xl font-semibold tracking-tight text-stone-900">
            {activeBalance}{' '}
            <span className="text-sm font-normal text-stone-500">credits</span>
          </p>
          <div className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
            <CheckCircle2 className="h-3.5 w-3.5" />
            {activeWalletSummary.isReconciled
              ? 'Reconciled with ledger'
              : 'Reconciliation mismatch'}
          </div>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-medium text-stone-500">
            <span>Total Earned (Teaching)</span>
            <TrendingUp className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-stone-900">
            +{activeWalletSummary.totalEarned}{' '}
            <span className="text-sm font-normal text-stone-500">credits</span>
          </p>
          <p className="mt-1 text-xs text-stone-500">
            Plus {activeWalletSummary.initialGrant} cr starting grant
          </p>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-medium text-stone-500">
            <span>Total Spent (Bookings)</span>
            <ArrowUpRight className="h-4 w-4 text-rose-600" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-stone-900">
            -{activeWalletSummary.totalSpent}{' '}
            <span className="text-sm font-normal text-stone-500">credits</span>
          </p>
          <p className="mt-1 text-xs text-stone-500">
            Deducted immediately on booking
          </p>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-medium text-stone-500">
            <span>Total Refunded</span>
            <RefreshCw className="h-4 w-4 text-sky-600" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-stone-900">
            +{activeWalletSummary.totalRefunded}{' '}
            <span className="text-sm font-normal text-stone-500">credits</span>
          </p>
          <p className="mt-1 text-xs text-stone-500">
            {activeWalletSummary.transactionCount} total ledger entries
          </p>
        </div>
      </section>

      {/* Transaction History */}
      <section className="rounded-2xl border border-stone-200 bg-white shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 px-5 py-4">
          <div>
            <h2 className="text-base font-semibold text-stone-900">
              Transaction Ledger
            </h2>
            <p className="text-xs text-stone-500">
              Complete credit &amp; debit history for {activeMember.name}
            </p>
          </div>
          <span className="rounded-lg bg-stone-100 px-2.5 py-1 font-mono text-xs text-stone-600">
            Sum: {activeWalletSummary.ledgerSum} cr
          </span>
        </div>

        {transactions.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={ReceiptText}
              title="No transactions yet"
              description="Bookings, refunds, and mentoring payouts will appear here."
            />
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-stone-200 bg-stone-50 text-xs font-semibold text-stone-600 uppercase">
                  <tr>
                    <th className="px-5 py-3">Type</th>
                    <th className="px-5 py-3">Details</th>
                    <th className="px-5 py-3">Booking ID</th>
                    <th className="px-5 py-3">Date &amp; Time</th>
                    <th className="px-5 py-3 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {transactions.map((tx) => {
                    const meta = TX_TYPE_META[tx.type];
                    const isDebit = tx.amount < 0;
                    return (
                      <tr key={tx.id} className="hover:bg-stone-50/70">
                        <td className="px-5 py-3.5 whitespace-nowrap">
                          <StatusBadge variant={meta.badge}>
                            {meta.label}
                          </StatusBadge>
                        </td>
                        <td className="px-5 py-3.5 text-stone-800">
                          {tx.description}
                        </td>
                        <td className="px-5 py-3.5 font-mono text-xs whitespace-nowrap text-stone-600">
                          {tx.relatedBookingId ?? '—'}
                        </td>
                        <td className="px-5 py-3.5 text-xs whitespace-nowrap text-stone-500">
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
                          <span className="ml-1.5 text-[11px] font-medium text-stone-400">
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
            <ul className="divide-y divide-stone-100 md:hidden">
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
                    <p className="text-sm text-stone-800">{tx.description}</p>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500">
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
