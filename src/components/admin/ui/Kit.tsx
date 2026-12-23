'use client';

import { ReactNode } from 'react';
import { LucideIcon } from 'lucide-react';

export const adminFocus =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3d6bff]/50 dark:focus-visible:ring-[#6fa8ff]/50';

export const adminCard =
  'rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-white/[0.07] dark:bg-[#0d111c]';

export const adminPrimaryBtn =
  'inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-3.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#3d6bff] dark:hover:bg-[#4a76ff]';

export const adminGhostBtn =
  'inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/9 dark:bg-white/4 dark:text-[#c3cbdb] dark:hover:bg-white/8 dark:hover:text-white';

export const adminDangerBtn =
  'inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#ff5a52]/25 dark:bg-[#ff5a52]/10 dark:text-[#ffb3ad] dark:hover:bg-[#ff5a52]/18';

export const adminField =
  'h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-xs text-slate-900 placeholder:text-slate-400 transition-colors focus:border-primary focus:bg-white focus:outline-none focus:ring-4 focus:ring-primary/10 dark:border-white/9 dark:bg-white/3 dark:text-[#eef1f7] dark:placeholder:text-[#5f687c] dark:focus:border-[#6fa8ff] dark:focus:bg-white/5 dark:focus:ring-[#6fa8ff]/15';

export const adminLabel =
  'mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-500 dark:text-[#8a94a8]';

export const adminTh =
  'px-4 py-3 text-left font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500 dark:text-[#8a94a8]';

export const adminTd = 'px-4 py-3 align-middle';

export function AdminPageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-[28px] dark:text-[#eef1f7]">
          {title}
        </h1>
        {description && (
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-500 sm:text-sm dark:text-[#8a94a8]">
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function AdminTabs<T extends string>({
  tabs,
  value,
  onChange,
  label,
}: {
  tabs: Array<{ id: T; label: string; icon?: LucideIcon; count?: number }>;
  value: T;
  onChange: (id: T) => void;
  label: string;
}) {
  return (
    <div
      role="tablist"
      aria-label={label}
      className={`flex w-full gap-1 overflow-x-auto p-1.5 scrollbar-none sm:w-fit ${adminCard}`}
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const selected = value === tab.id;
        return (
          <button
            key={tab.id}
            role="tab"
            type="button"
            aria-selected={selected}
            onClick={() => onChange(tab.id)}
            className={`inline-flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-xl px-3.5 text-xs font-semibold transition-colors ${adminFocus} ${
              selected
                ? 'bg-slate-900 text-white dark:bg-white dark:text-[#0a0e19]'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-[#9aa3b5] dark:hover:bg-white/5 dark:hover:text-white'
            }`}
          >
            {Icon && <Icon size={14} strokeWidth={2} aria-hidden="true" />}
            <span>{tab.label}</span>
            {typeof tab.count === 'number' && (
              <span
                className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] tabular-nums ${
                  selected ? 'bg-white/15 dark:bg-black/10' : 'bg-slate-100 dark:bg-white/6'
                }`}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function AdminStatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = 'neutral',
  loading,
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  icon?: LucideIcon;
  tone?: 'neutral' | 'blue' | 'mint' | 'amber' | 'violet';
  loading?: boolean;
}) {
  const toneMap = {
    neutral: {
      tile: 'bg-slate-100 text-slate-600 dark:bg-white/6 dark:text-[#a6b0c3]',
      value: 'text-slate-900 dark:text-[#eef1f7]',
    },
    blue: {
      tile: 'bg-blue-50 text-primary dark:bg-[#3d6bff]/15 dark:text-[#8ab4ff]',
      value: 'text-slate-900 dark:text-[#eef1f7]',
    },
    mint: {
      tile: 'bg-emerald-50 text-emerald-600 dark:bg-[#3ee6b4]/10 dark:text-[#3ee6b4]',
      value: 'text-emerald-600 dark:text-[#3ee6b4]',
    },
    amber: {
      tile: 'bg-amber-50 text-amber-600 dark:bg-[#ffcf6b]/10 dark:text-[#ffcf6b]',
      value: 'text-amber-600 dark:text-[#ffcf6b]',
    },
    violet: {
      tile: 'bg-purple-50 text-purple-600 dark:bg-[#a07aff]/12 dark:text-[#b9a2ff]',
      value: 'text-slate-900 dark:text-[#eef1f7]',
    },
  }[tone];

  return (
    <div className={`${adminCard} p-4 sm:p-5`}>
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-500 dark:text-[#8a94a8]">
          {label}
        </span>
        {Icon && (
          <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${toneMap.tile}`}>
            <Icon size={15} strokeWidth={2} aria-hidden="true" />
          </span>
        )}
      </div>
      <div className={`text-xl font-bold tracking-tight tabular-nums sm:text-2xl ${toneMap.value}`}>
        {loading ? <span className="inline-block h-6 w-20 rounded-md skeleton align-middle" /> : value}
      </div>
      {hint && <p className="mt-0.5 text-[11px] text-slate-500 dark:text-[#8a94a8]">{hint}</p>}
    </div>
  );
}

export function AdminEmpty({
  icon: Icon,
  title,
  hint,
  action,
}: {
  icon: LucideIcon;
  title: string;
  hint?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-2.5 rounded-xl border border-dashed border-slate-200 px-6 py-14 text-center dark:border-white/9">
      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-500 dark:bg-white/5 dark:text-[#8a94a8]">
        <Icon size={20} strokeWidth={1.8} aria-hidden="true" />
      </span>
      <p className="text-sm font-semibold text-slate-900 dark:text-[#eef1f7]">{title}</p>
      {hint && <p className="max-w-xs text-xs leading-relaxed text-slate-500 dark:text-[#8a94a8]">{hint}</p>}
      {action}
    </div>
  );
}

export function AdminSkeleton({ rows = 4, className = 'h-12' }: { rows?: number; className?: string }) {
  return (
    <div className="space-y-2.5">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className={`${className} rounded-xl skeleton`} />
      ))}
    </div>
  );
}
