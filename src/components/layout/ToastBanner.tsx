import { useEffect } from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { useApp } from '../../context/AppContext.tsx';

export function ToastBanner() {
  const { notice, clearNotice } = useApp();

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => {
      clearNotice();
    }, 5500);
    return () => window.clearTimeout(timer);
  }, [notice, clearNotice]);

  if (!notice) return null;

  const isSuccess = notice.kind === 'success';

  return (
    <div
      role="status"
      aria-live="polite"
      className={`mb-5 flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm shadow-xs ${
        isSuccess
          ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
          : 'border-rose-200 bg-rose-50 text-rose-900'
      }`}
    >
      <div className="flex items-start gap-2.5">
        {isSuccess ? (
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
        ) : (
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
        )}
        <span className="leading-snug font-medium">{notice.message}</span>
      </div>
      <button
        type="button"
        onClick={clearNotice}
        aria-label="Dismiss notification"
        className="rounded-md p-0.5 opacity-70 transition-opacity hover:opacity-100"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
