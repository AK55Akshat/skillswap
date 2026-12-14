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
      key={notice.id}
      role="status"
      aria-live="polite"
      className={`animate-toast-enter mb-5 flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm shadow-md ${
        isSuccess
          ? 'border-sky-400/40 bg-[#151C2B]/95 text-[#F8FAFC]'
          : 'border-rose-400/50 bg-rose-950/95 text-rose-50'
      }`}
    >
      <div className="flex items-start gap-2.5">
        {isSuccess ? (
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#38BDF8]" />
        ) : (
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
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
