'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  AlertTriangle,
  ArrowDownLeft,
  ChevronLeft,
  ChevronRight,
  Code2,
  CreditCard,
  Inbox,
  Monitor,
  RefreshCw,
  Search,
  Smartphone,
  X,
  Zap,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { adminApi } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import Modal from '@/components/ui/Modal';
import CustomSelect from '@/components/CustomSelect';
import {
  AdminEmpty,
  AdminPageHeader,
  AdminSkeleton,
  AdminTabs,
  adminCard,
  adminField,
  adminFocus,
  adminGhostBtn,
  adminLabel,
} from '@/components/admin/ui/Kit';

interface AdminTransaction {
  id: string;
  user_email: string;
  user_username: string;
  type: string;
  amount: string;
  description: string;
  status: string;
  otp_status?: string | null;
  payment_gateway: string;
  payment_reference: string | null;
  has_proof: boolean;
  is_api?: boolean;
  created_at: string;
}

type CategoryId = 'all' | 'deposit' | 'smm' | 'api' | 'otp' | 'refund';

const GATEWAY_META: Record<string, { label: string; chip: string }> = {
  squad: { label: 'Squad', chip: 'border-violet-200 bg-violet-50 text-violet-700 dark:border-[#a07aff]/25 dark:bg-[#a07aff]/12 dark:text-[#c9b6ff]' },
  nexapay: { label: 'NexaPay', chip: 'border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-[#6b78ff]/25 dark:bg-[#6b78ff]/12 dark:text-[#aab3ff]' },
  manual: { label: 'Bank', chip: 'border-blue-200 bg-blue-50 text-blue-700 dark:border-[#3d6bff]/25 dark:bg-[#3d6bff]/12 dark:text-[#9cc2ff]' },
  binance_pay: { label: 'Binance Pay', chip: 'border-amber-200 bg-amber-50 text-amber-700 dark:border-[#ffcf6b]/25 dark:bg-[#ffcf6b]/10 dark:text-[#ffd98a]' },
  on_chain_usdt_trc20: { label: 'USDT · TRC20', chip: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-[#3ee6b4]/25 dark:bg-[#3ee6b4]/10 dark:text-[#7ff0cd]' },
  on_chain_usdt_bep20: { label: 'USDT · BEP20', chip: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-[#3ee6b4]/25 dark:bg-[#3ee6b4]/10 dark:text-[#7ff0cd]' },
  on_chain_sol: { label: 'USDC · SOL', chip: 'border-purple-200 bg-purple-50 text-purple-700 dark:border-[#a07aff]/25 dark:bg-[#a07aff]/12 dark:text-[#c9b6ff]' },
  '': { label: 'Internal', chip: 'border-slate-200 bg-slate-100 text-slate-600 dark:border-white/9 dark:bg-white/5 dark:text-[#a6b0c3]' },
};

const NEUTRAL_CHIP =
  'border-slate-200 bg-slate-100 text-slate-600 dark:border-white/9 dark:bg-white/5 dark:text-[#a6b0c3]';

const STATUS_META: Record<string, { label: string; pill: string }> = {
  pending: { label: 'Pending', pill: 'status-pill status-pending' },
  success: { label: 'Success', pill: 'status-pill status-completed' },
  failed: { label: 'Failed', pill: 'status-pill status-canceled' },
  canceled: { label: 'Canceled', pill: 'status-pill status-canceled' },
  expired: { label: 'Expired', pill: `status-pill ${NEUTRAL_CHIP}` },
  refunded: { label: 'Refunded', pill: 'status-pill status-pending' },
  received: { label: 'Delivered', pill: 'status-pill status-completed' },
};

function getTxStatusMeta(tx: AdminTransaction): { label: string; pill: string } {
  if (tx.otp_status) {
    const meta = STATUS_META[tx.otp_status.toLowerCase()];
    if (meta) return meta;
  }
  return STATUS_META[tx.status] ?? { label: tx.status, pill: `status-pill ${NEUTRAL_CHIP}` };
}

interface CategoryMeta {
  label: string;
  chip: string;
  icon: typeof Zap;
}

function getTxCategoryMeta(tx: AdminTransaction): CategoryMeta {
  const desc = (tx.description || '').toLowerCase();
  if (tx.type === 'refund' || desc.includes('refund')) {
    return {
      label: 'Refund',
      chip: 'border-amber-200 bg-amber-50 text-amber-700 dark:border-[#ffcf6b]/25 dark:bg-[#ffcf6b]/10 dark:text-[#ffd98a]',
      icon: ArrowDownLeft,
    };
  }
  if (desc.includes('virtual number') || desc.includes('otp')) {
    return {
      label: 'Virtual number',
      chip: 'border-blue-200 bg-blue-50 text-blue-700 dark:border-[#3d6bff]/25 dark:bg-[#3d6bff]/12 dark:text-[#9cc2ff]',
      icon: Smartphone,
    };
  }
  if (tx.is_api || desc.startsWith('api') || desc.includes('api order')) {
    return {
      label: 'API order',
      chip: 'border-cyan-200 bg-cyan-50 text-cyan-700 dark:border-[#5ad8ff]/25 dark:bg-[#5ad8ff]/10 dark:text-[#8fe6ff]',
      icon: Code2,
    };
  }
  if (tx.type === 'deposit') {
    return {
      label: 'Deposit',
      chip: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-[#3ee6b4]/25 dark:bg-[#3ee6b4]/10 dark:text-[#7ff0cd]',
      icon: CreditCard,
    };
  }
  return {
    label: 'SMM boost',
    chip: 'border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-[#6b78ff]/25 dark:bg-[#6b78ff]/12 dark:text-[#aab3ff]',
    icon: Zap,
  };
}

const CATEGORY_TABS: Array<{ id: CategoryId; label: string; icon: typeof Zap }> = [
  { id: 'all', label: 'All transactions', icon: Inbox },
  { id: 'deposit', label: 'Deposits', icon: CreditCard },
  { id: 'smm', label: 'Web boosts', icon: Monitor },
  { id: 'api', label: 'API orders', icon: Code2 },
  { id: 'otp', label: 'Virtual numbers', icon: Smartphone },
  { id: 'refund', label: 'Refunds', icon: ArrowDownLeft },
];

const PAGE_SIZE = 50;

const cell = 'px-3 py-3 align-middle';
const headCell =
  'px-3 py-3 text-left font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500 dark:text-[#8a94a8]';
const modalPanel =
  'max-h-[calc(100dvh-2rem)] w-full overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 text-slate-900 shadow-[0_32px_80px_-24px_rgba(15,23,42,0.4)] sm:p-6 dark:border-white/9 dark:bg-[#0d111c] dark:text-[#eef1f7] dark:shadow-[0_32px_80px_-24px_rgba(0,0,0,0.85)]';
const roseBtn =
  'inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl bg-rose-600 px-3.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#ff5a52] dark:hover:bg-[#ff6e67]';
const emeraldBtn =
  'inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-600 px-3.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-emerald-500 dark:hover:bg-emerald-400 dark:text-[#04140f]';
const amberGhostBtn =
  'inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 text-xs font-semibold text-amber-700 transition-colors hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#ffcf6b]/25 dark:bg-[#ffcf6b]/10 dark:text-[#ffd98a] dark:hover:bg-[#ffcf6b]/16';
const indigoGhostBtn =
  'inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-3 text-xs font-semibold text-indigo-700 transition-colors hover:bg-indigo-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#6b78ff]/25 dark:bg-[#6b78ff]/10 dark:text-[#aab3ff] dark:hover:bg-[#6b78ff]/16';
const violetGhostBtn =
  'inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-xl border border-violet-200 bg-violet-50 px-3 text-xs font-semibold text-violet-700 transition-colors hover:bg-violet-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#a07aff]/25 dark:bg-[#a07aff]/10 dark:text-[#c9b6ff] dark:hover:bg-[#a07aff]/16';

function MethodBadge({ gateway }: { gateway: string }) {
  const meta = GATEWAY_META[gateway] ?? { label: gateway || 'Internal', chip: NEUTRAL_CHIP };
  return (
    <span className={`inline-flex shrink-0 items-center rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] ${meta.chip}`}>
      {meta.label}
    </span>
  );
}

function CategoryChip({ meta }: { meta: CategoryMeta }) {
  const Icon = meta.icon;
  return (
    <span className={`inline-flex shrink-0 items-center gap-1 rounded-md border px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.05em] ${meta.chip}`}>
      <Icon size={11} strokeWidth={2.1} aria-hidden="true" />
      {meta.label}
    </span>
  );
}

export default function AdminTransactionsPage() {
  const { token } = useAuth();
  const [transactions, setTransactions] = useState<AdminTransaction[]>([]);
  const [total, setTotal] = useState(0);
  const [failConfirmTx, setFailConfirmTx] = useState<string | null>(null);
  const [failLoading, setFailLoading] = useState(false);
  const [forceVerifyTx, setForceVerifyTx] = useState<{ id: string; amount: string; ref: string | null; error: string } | null>(null);
  const [forceLoading, setForceLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState<CategoryId>('all');
  const [search, setSearch] = useState('');
  const [gateway, setGateway] = useState('');
  const [txStatus, setTxStatus] = useState('');
  const [offset, setOffset] = useState(0);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const showToast = (type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    const res = await adminApi.getAllTransactions(token, {
      search: search || undefined,
      gateway: gateway || undefined,
      status: txStatus || undefined,
      category: category === 'all' ? undefined : category,
      limit: PAGE_SIZE,
      offset,
    });
    if (res.data) {
      const d = res.data as { transactions: AdminTransaction[]; total: number };
      setTransactions(d.transactions);
      setTotal(d.total);
    }
    setLoading(false);
  }, [token, search, gateway, txStatus, category, offset]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load(); }, [category, offset]);

  const handleVerify = async (tx: AdminTransaction) => {
    if (!token) return;
    setActionLoading(`verify-${tx.id}`);
    const res = await adminApi.verifyTransaction(tx.id, token);
    setActionLoading(null);
    if (res.error) {
      if (tx.payment_gateway === 'nexapay' || (res as { can_force?: boolean }).can_force) {
        setForceVerifyTx({
          id: tx.id,
          amount: tx.amount,
          ref: tx.payment_reference,
          error: res.error,
        });
      } else {
        showToast('error', res.error);
      }
    } else {
      showToast('success', `Payment verified and credited ₦${parseFloat(tx.amount).toLocaleString()}`);
      load();
    }
  };

  const handleConfirmForceVerify = async () => {
    if (!token || !forceVerifyTx) return;
    setForceLoading(true);
    const res = await adminApi.verifyTransaction(forceVerifyTx.id, token, undefined, true);
    setForceLoading(false);
    if (res.error) {
      showToast('error', res.error);
    } else {
      showToast('success', `Payment approved and credited ₦${parseFloat(forceVerifyTx.amount).toLocaleString()}`);
      setForceVerifyTx(null);
      load();
    }
  };

  const handleConfirmFail = async () => {
    if (!token || !failConfirmTx) return;
    setFailLoading(true);
    const txId = failConfirmTx;
    setActionLoading(`fail-${txId}`);
    const res = await adminApi.failTransaction(txId, token);
    setActionLoading(null);
    setFailLoading(false);
    setFailConfirmTx(null);
    if (res.error) {
      showToast('error', res.error);
    } else {
      showToast('success', 'Transaction marked as failed');
      load();
    }
  };

  const totalPages = Math.ceil(total / PAGE_SIZE);
  const currentPage = Math.floor(offset / PAGE_SIZE) + 1;

  const gatewayOptions = [
    { value: '', label: 'All methods' },
    ...Object.entries(GATEWAY_META)
      .filter(([g]) => g)
      .map(([g, meta]) => ({ value: g, label: meta.label })),
  ];

  const statusOptions = [
    { value: '', label: 'All statuses' },
    ...['pending', 'success', 'failed']
      .filter((s) => STATUS_META[s])
      .map((s) => ({ value: s, label: STATUS_META[s].label })),
  ];

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="All transactions"
        description={`${total.toLocaleString()} ledger entries across deposits, boosts, API orders, virtual numbers, and refunds.`}
        actions={
          <button type="button" onClick={load} className={`${adminGhostBtn} ${adminFocus}`}>
            <RefreshCw size={14} strokeWidth={2.1} aria-hidden="true" />
            Refresh
          </button>
        }
      />

      <AdminTabs
        label="Transaction category"
        value={category}
        onChange={(id) => {
          setCategory(id);
          setOffset(0);
        }}
        tabs={CATEGORY_TABS}
      />

      {toast && (
        <div
          role="status"
          className={`flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-xs font-medium ${
            toast.type === 'error'
              ? 'border-rose-200 bg-rose-50 text-rose-700 dark:border-[#ff5a52]/25 dark:bg-[#ff5a52]/10 dark:text-[#ffb3ad]'
              : 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-[#3ee6b4]/25 dark:bg-[#3ee6b4]/10 dark:text-[#7ff0cd]'
          }`}
        >
          <span className="min-w-0 wrap-break-word">{toast.text}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss message"
            className="shrink-0 cursor-pointer rounded-md p-0.5 opacity-70 transition-opacity hover:opacity-100"
          >
            <X size={13} strokeWidth={2.2} aria-hidden="true" />
          </button>
        </div>
      )}

      <div className={`${adminCard} flex flex-col gap-2.5 p-3.5 sm:flex-row sm:items-center`}>
        <div className="relative min-w-0 flex-1">
          <Search
            size={14}
            strokeWidth={2}
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-[#6b7386]"
          />
          <input
            type="text"
            aria-label="Search transactions"
            placeholder="Search by email, username, reference, or service…"
            className={`${adminField} pl-9`}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setOffset(0);
            }}
          />
        </div>
        <div className="flex gap-2.5 sm:w-auto">
          <div className="min-w-0 flex-1 sm:w-44">
            <CustomSelect value={gateway} onChange={(v) => { setGateway(String(v)); setOffset(0); }} options={gatewayOptions} placeholder="All methods" />
          </div>
          <div className="min-w-0 flex-1 sm:w-40">
            <CustomSelect value={txStatus} onChange={(v) => { setTxStatus(String(v)); setOffset(0); }} options={statusOptions} placeholder="All statuses" />
          </div>
        </div>
      </div>

      {loading ? (
        <AdminSkeleton rows={7} className="h-14" />
      ) : transactions.length === 0 ? (
        <div className={`${adminCard} p-5`}>
          <AdminEmpty icon={Inbox} title="No transactions found" hint="Adjust the category, method, status, or search term." />
        </div>
      ) : (
        <>
          <div className="space-y-3 sm:hidden">
            {transactions.map((tx) => {
              const sMeta = getTxStatusMeta(tx);
              const cMeta = getTxCategoryMeta(tx);
              const isPending = tx.status === 'pending';
              const isSquad = tx.payment_gateway === 'squad';
              const isNexaPay = tx.payment_gateway === 'nexapay';
              const isPositive = tx.type === 'deposit' || tx.type === 'refund' || (tx.description || '').toLowerCase().includes('refund');
              const absAmount = Math.abs(parseFloat(tx.amount) || 0);

              return (
                <div key={tx.id} className={`${adminCard} space-y-3 p-4`}>
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900 dark:text-[#eef1f7]">{tx.user_email}</p>
                      <p className="text-[11px] text-slate-500 dark:text-[#8a94a8]">@{tx.user_username}</p>
                    </div>
                    <span className={`${sMeta.pill} shrink-0`}>{sMeta.label}</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <CategoryChip meta={cMeta} />
                    {tx.description && (
                      <span className="max-w-50 truncate text-xs text-slate-600 dark:text-[#9aa3b5]" title={tx.description}>
                        {tx.description}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <MethodBadge gateway={tx.payment_gateway} />
                    <span className={`font-mono text-base font-bold tabular-nums ${isPositive ? 'text-emerald-700 dark:text-[#3ee6b4]' : 'text-slate-700 dark:text-[#c3cbdb]'}`}>
                      {isPositive ? '+' : '−'}₦{absAmount.toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </div>

                  {tx.payment_reference && (
                    <div className="truncate rounded-lg border border-slate-100 bg-slate-50 px-3 py-1.5 font-mono text-[10px] text-slate-500 dark:border-white/5 dark:bg-white/3 dark:text-[#8a94a8]">
                      {tx.payment_reference}
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5 dark:border-white/5">
                    <span className="text-[11px] text-slate-400 dark:text-[#6b7386]">{formatDate(tx.created_at)}</span>
                    <div className="flex items-center gap-1.5">
                      {isSquad && isPending && (
                        <button
                          type="button"
                          onClick={() => handleVerify(tx)}
                          disabled={actionLoading === `verify-${tx.id}`}
                          className={`${violetGhostBtn} ${adminFocus}`}
                          title="Query Squad status"
                        >
                          <RefreshCw size={13} strokeWidth={2.2} className={actionLoading === `verify-${tx.id}` ? 'animate-spin' : ''} aria-hidden="true" />
                          Query
                        </button>
                      )}
                      {isNexaPay && isPending && (
                        <button
                          type="button"
                          onClick={() => handleVerify(tx)}
                          disabled={actionLoading === `verify-${tx.id}`}
                          className={`${indigoGhostBtn} ${adminFocus}`}
                          title="Query NexaPay status"
                        >
                          <RefreshCw size={13} strokeWidth={2.2} className={actionLoading === `verify-${tx.id}` ? 'animate-spin' : ''} aria-hidden="true" />
                          Query
                        </button>
                      )}
                      {isPending && (
                        <button
                          type="button"
                          onClick={() => setFailConfirmTx(tx.id)}
                          disabled={actionLoading === `fail-${tx.id}`}
                          className={`${amberGhostBtn} ${adminFocus}`}
                          title="Mark as failed"
                        >
                          <X size={13} strokeWidth={2.2} aria-hidden="true" />
                          Fail
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className={`${adminCard} hidden overflow-hidden sm:block`}>
            <div className="overflow-x-auto">
              <table className="w-full min-w-240 text-sm">
                <thead className="border-b border-slate-200 bg-slate-50/80 dark:border-white/[0.07] dark:bg-white/2">
                  <tr>
                    <th className={headCell}>User</th>
                    <th className={headCell}>Service / type</th>
                    <th className={headCell}>Method</th>
                    <th className={`${headCell} text-right`}>Amount</th>
                    <th className={headCell}>Status</th>
                    <th className={headCell}>Reference</th>
                    <th className={headCell}>Date</th>
                    <th className={`${headCell} w-24 text-right`}>Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                  {transactions.map((tx) => {
                    const sMeta = getTxStatusMeta(tx);
                    const cMeta = getTxCategoryMeta(tx);
                    const isSquad = tx.payment_gateway === 'squad';
                    const isNexaPay = tx.payment_gateway === 'nexapay';
                    const isPending = tx.status === 'pending';
                    const isPositive = tx.type === 'deposit' || tx.type === 'refund' || (tx.description || '').toLowerCase().includes('refund');
                    const absAmount = Math.abs(parseFloat(tx.amount) || 0);

                    return (
                      <tr key={tx.id} className="transition-colors hover:bg-slate-50/80 dark:hover:bg-white/2">
                        <td className={cell}>
                          <p className="max-w-44 truncate text-xs font-semibold text-slate-900 dark:text-[#eef1f7]" title={tx.user_email}>
                            {tx.user_email}
                          </p>
                          <p className="text-[11px] text-slate-400 dark:text-[#6b7386]">@{tx.user_username}</p>
                        </td>
                        <td className={cell}>
                          <div className="mb-1">
                            <CategoryChip meta={cMeta} />
                          </div>
                          {tx.description && (
                            <p className="max-w-44 truncate text-xs text-slate-600 dark:text-[#9aa3b5]" title={tx.description}>
                              {tx.description}
                            </p>
                          )}
                        </td>
                        <td className={cell}>
                          <MethodBadge gateway={tx.payment_gateway} />
                        </td>
                        <td className={`${cell} text-right`}>
                          <span className={`font-mono text-xs font-semibold tabular-nums ${isPositive ? 'text-emerald-700 dark:text-[#3ee6b4]' : 'text-slate-600 dark:text-[#c3cbdb]'}`}>
                            {isPositive ? '+' : '−'}₦{absAmount.toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </span>
                        </td>
                        <td className={cell}>
                          <span className={`${sMeta.pill} w-fit`}>{sMeta.label}</span>
                        </td>
                        <td className={cell}>
                          {tx.payment_reference ? (
                            <span
                              className="block max-w-32 truncate rounded-md border border-slate-100 bg-slate-50 px-2 py-1 font-mono text-[10px] text-slate-500 dark:border-white/5 dark:bg-white/3 dark:text-[#8a94a8]"
                              title={tx.payment_reference}
                            >
                              {tx.payment_reference}
                            </span>
                          ) : (
                            <span className="text-xs text-slate-400 dark:text-[#6b7386]">—</span>
                          )}
                        </td>
                        <td className={`${cell} text-xs whitespace-nowrap text-slate-500 dark:text-[#8a94a8]`}>
                          {formatDate(tx.created_at)}
                        </td>
                        <td className={`${cell} whitespace-nowrap text-right`}>
                          <div className="flex items-center justify-end gap-1">
                            {isSquad && isPending && (
                              <button
                                type="button"
                                onClick={() => handleVerify(tx)}
                                disabled={actionLoading === `verify-${tx.id}`}
                                className={`${adminFocus} inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-violet-200 bg-violet-50 text-violet-700 transition-colors hover:bg-violet-100 disabled:opacity-50 dark:border-[#a07aff]/25 dark:bg-[#a07aff]/10 dark:text-[#c9b6ff] dark:hover:bg-[#a07aff]/16`}
                                title="Query Squad status"
                                aria-label="Query Squad status"
                              >
                                <RefreshCw size={14} strokeWidth={2.2} className={actionLoading === `verify-${tx.id}` ? 'animate-spin' : ''} aria-hidden="true" />
                              </button>
                            )}
                            {isNexaPay && isPending && (
                              <button
                                type="button"
                                onClick={() => handleVerify(tx)}
                                disabled={actionLoading === `verify-${tx.id}`}
                                className={`${adminFocus} inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-indigo-200 bg-indigo-50 text-indigo-700 transition-colors hover:bg-indigo-100 disabled:opacity-50 dark:border-[#6b78ff]/25 dark:bg-[#6b78ff]/10 dark:text-[#aab3ff] dark:hover:bg-[#6b78ff]/16`}
                                title="Query NexaPay status"
                                aria-label="Query NexaPay status"
                              >
                                <RefreshCw size={14} strokeWidth={2.2} className={actionLoading === `verify-${tx.id}` ? 'animate-spin' : ''} aria-hidden="true" />
                              </button>
                            )}
                            {isPending && (
                              <button
                                type="button"
                                onClick={() => setFailConfirmTx(tx.id)}
                                disabled={actionLoading === `fail-${tx.id}`}
                                className={`${adminFocus} inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-700 transition-colors hover:bg-rose-100 disabled:opacity-50 dark:border-[#ff5a52]/25 dark:bg-[#ff5a52]/10 dark:text-[#ff7f76] dark:hover:bg-[#ff5a52]/16`}
                                title="Mark as failed"
                                aria-label="Mark as failed"
                              >
                                <X size={14} strokeWidth={2.2} aria-hidden="true" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {totalPages > 1 && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-500 dark:text-[#8a94a8]">
            Page {currentPage} of {totalPages} · {total.toLocaleString()} results
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setOffset(Math.max(0, offset - PAGE_SIZE))}
              disabled={offset === 0}
              className={`${adminGhostBtn} ${adminFocus}`}
            >
              <ChevronLeft size={14} strokeWidth={2.2} aria-hidden="true" />
              Previous
            </button>
            <button
              type="button"
              onClick={() => setOffset(offset + PAGE_SIZE)}
              disabled={offset + PAGE_SIZE >= total}
              className={`${adminGhostBtn} ${adminFocus}`}
            >
              Next
              <ChevronRight size={14} strokeWidth={2.2} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      <Modal
        open={failConfirmTx !== null}
        onClose={() => setFailConfirmTx(null)}
        labelledBy="fail-tx-title"
        showClose={false}
        panelClassName={`${modalPanel} max-w-sm`}
      >
        <div className="mb-5 flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-600 dark:border-[#ff5a52]/25 dark:bg-[#ff5a52]/10 dark:text-[#ff7f76]">
            <AlertTriangle size={18} strokeWidth={2} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 id="fail-tx-title" className="text-sm font-semibold text-slate-900 dark:text-[#eef1f7]">
              Mark transaction as failed?
            </h2>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-500 dark:text-[#8a94a8]">
              This terminates the pending deposit record and prevents wallet crediting.
            </p>
          </div>
        </div>
        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={() => setFailConfirmTx(null)}
            disabled={failLoading}
            className={`${adminGhostBtn} h-10 flex-1 ${adminFocus}`}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirmFail}
            disabled={failLoading}
            className={`${roseBtn} flex-1 ${adminFocus}`}
          >
            {failLoading ? 'Failing…' : 'Mark failed'}
          </button>
        </div>
      </Modal>

      <Modal
        open={forceVerifyTx !== null}
        onClose={() => setForceVerifyTx(null)}
        labelledBy="force-verify-title"
        showClose={false}
        panelClassName={`${modalPanel} max-w-md`}
      >
        {forceVerifyTx && (
          <>
            <div className="mb-5 flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-200 bg-amber-50 text-amber-600 dark:border-[#ffcf6b]/25 dark:bg-[#ffcf6b]/10 dark:text-[#ffcf6b]">
                <AlertTriangle size={18} strokeWidth={2} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2 id="force-verify-title" className="text-sm font-semibold text-slate-900 dark:text-[#eef1f7]">
                  NexaPay query result
                </h2>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-500 dark:text-[#8a94a8]">
                  Review the gateway response before manually crediting this transaction.
                </p>
              </div>
            </div>
            <div className="mb-4 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-white/[0.07] dark:bg-[#121828]/60">
              <p className={adminLabel}>Gateway response</p>
              <p className="break-all font-mono text-xs font-semibold text-rose-600 dark:text-[#ff7f76]">{forceVerifyTx.error}</p>
              {forceVerifyTx.ref && (
                <p className="mt-1 font-mono text-[11px] text-slate-500 dark:text-[#8a94a8]">Ref: {forceVerifyTx.ref}</p>
              )}
            </div>
            <p className="mb-5 text-xs leading-relaxed text-slate-600 dark:text-[#9aa3b5]">
              NexaPay upstream query did not confirm this transaction (e.g. upstream 401 or waiting for bank transfer). If you have
              verified this payment in your NexaPay merchant dashboard, you can force approve and credit the user immediately.
            </p>
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => setForceVerifyTx(null)}
                disabled={forceLoading}
                className={`${adminGhostBtn} h-10 flex-1 ${adminFocus}`}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmForceVerify}
                disabled={forceLoading}
                className={`${emeraldBtn} flex-1 ${adminFocus}`}
              >
                {forceLoading ? 'Approving…' : `Force credit ₦${parseFloat(forceVerifyTx.amount).toLocaleString()}`}
              </button>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}
