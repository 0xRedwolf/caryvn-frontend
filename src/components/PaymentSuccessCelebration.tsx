'use client';

import { useEffect, useState } from 'react';
import { Check, CheckCircle2 } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

interface PaymentSuccessCelebrationProps {
  amount: number | string;
  reference?: string;
  newBalance?: number | string;
  onClose: () => void;
}

export default function PaymentSuccessCelebration({
  amount,
  reference,
  newBalance,
  onClose,
}: PaymentSuccessCelebrationProps) {
  const [showCheck, setShowCheck] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setShowCheck(true), 150);
    return () => clearTimeout(timer);
  }, []);

  const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
  const numBalance = newBalance
    ? typeof newBalance === 'string'
      ? parseFloat(newBalance)
      : newBalance
    : null;

  return (
    <div className="animate-in fade-in zoom-in-95 space-y-5 px-2 py-2 text-center duration-200">
      {/* Animated success mark */}
      <div className="relative mx-auto flex h-20 w-20 items-center justify-center">
        <div className="absolute inset-0 rounded-full bg-emerald-500/10 animate-ping duration-1000" />
        <div className="absolute -inset-2 rounded-full border border-emerald-200/60 dark:border-[#3ee6b4]/20" />
        {[
          'top-0 left-2 h-1.5 w-1.5 bg-[#ffcf6b]',
          'bottom-1 -left-1 h-2 w-2 bg-[#6fa8ff]',
          'top-1 -right-1 h-1.5 w-1.5 bg-[#3ee6b4]',
          '-bottom-1 right-3 h-1 w-1 bg-[#ff7f76]',
        ].map((cls) => (
          <span key={cls} className={`absolute rounded-full opacity-80 animate-pulse ${cls}`} aria-hidden="true" />
        ))}
        <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500 text-white shadow-lg shadow-emerald-500/30 ring-4 ring-emerald-100 dark:ring-[#3ee6b4]/15">
          <Check
            size={30}
            strokeWidth={3}
            className={`transition-transform duration-500 ${showCheck ? 'scale-100' : 'scale-0'}`}
            aria-hidden="true"
          />
        </div>
      </div>

      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-800 dark:border-[#3ee6b4]/25 dark:bg-[#3ee6b4]/10 dark:text-[#7ff0cd]">
          <CheckCircle2 size={12} strokeWidth={2.2} aria-hidden="true" />
          Payment confirmed
        </span>
        <h3 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-[#eef1f7]">
          Wallet credited
        </h3>
        <p className="mx-auto mt-1 max-w-xs text-xs font-medium text-slate-500 dark:text-[#8a94a8]">
          Your transfer has been received and verified. Your funds are ready to use.
        </p>
      </div>

      <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-left dark:border-white/[0.07] dark:bg-[#121828]/70">
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-medium text-slate-500 dark:text-[#8a94a8]">Credited amount</span>
          <span className="font-mono text-lg font-bold text-emerald-600 tabular-nums dark:text-[#3ee6b4]">
            +{formatCurrency(numAmount)}
          </span>
        </div>

        {numBalance !== null && (
          <div className="flex items-center justify-between gap-3 border-t border-slate-200/70 pt-2.5 dark:border-white/[0.07]">
            <span className="text-xs font-medium text-slate-500 dark:text-[#8a94a8]">New available balance</span>
            <span className="font-mono text-sm font-bold tabular-nums text-slate-900 dark:text-[#eef1f7]">
              {formatCurrency(numBalance)}
            </span>
          </div>
        )}

        {reference && (
          <div className="flex items-center justify-between gap-3 border-t border-slate-200/70 pt-2.5 text-[11px] dark:border-white/[0.07]">
            <span className="font-medium text-slate-400 dark:text-[#6b7386]">Reference</span>
            <span className="max-w-45 truncate font-mono font-semibold text-slate-600 dark:text-[#a6b0c3]">
              {reference}
            </span>
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={onClose}
        className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3.5 text-xs font-semibold text-white shadow-sm transition-all hover:bg-primary-hover active:scale-[0.99] sm:text-sm"
      >
        <span>Done / view wallet</span>
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" />
        </svg>
      </button>
    </div>
  );
}
