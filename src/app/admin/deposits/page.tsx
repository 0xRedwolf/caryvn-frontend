'use client';

import { useState, useEffect, useCallback } from 'react';
import { Banknote, Clock, ImageOff, ReceiptText, RefreshCw, ShieldCheck, X } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { adminApi } from '@/lib/api';
import { formatCurrency, formatDate } from '@/lib/utils';
import Modal from '@/components/ui/Modal';
import {
  AdminEmpty,
  AdminPageHeader,
  AdminStatCard,
  adminCard,
  adminDangerBtn,
  adminField,
  adminFocus,
  adminGhostBtn,
  adminLabel,
  adminPrimaryBtn,
} from '@/components/admin/ui/Kit';

interface PendingDeposit {
  id: string;
  amount: string;
  payment_proof: string | null;
  payment_gateway: string;
  payment_reference: string | null;
  user_email: string;
  created_at: string;
  status: string;
}

const CRYPTO_GATEWAYS = new Set(['binance_pay', 'on_chain_usdt_trc20', 'on_chain_usdt_bep20', 'on_chain_sol']);

const GATEWAY_META: Record<string, { label: string; chip: string; isCrypto: boolean }> = {
  manual: {
    label: 'Bank transfer',
    chip: 'border-blue-200 bg-blue-50 text-blue-700 dark:border-[#3d6bff]/25 dark:bg-[#3d6bff]/12 dark:text-[#9cc2ff]',
    isCrypto: false,
  },
  nexapay: {
    label: 'NexaPay',
    chip: 'border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-[#6b78ff]/25 dark:bg-[#6b78ff]/12 dark:text-[#aab3ff]',
    isCrypto: false,
  },
  binance_pay: {
    label: 'Binance Pay',
    chip: 'border-amber-200 bg-amber-50 text-amber-700 dark:border-[#ffcf6b]/25 dark:bg-[#ffcf6b]/10 dark:text-[#ffd98a]',
    isCrypto: true,
  },
  on_chain_usdt_trc20: {
    label: 'USDT · TRC20',
    chip: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-[#3ee6b4]/25 dark:bg-[#3ee6b4]/10 dark:text-[#7ff0cd]',
    isCrypto: true,
  },
  on_chain_usdt_bep20: {
    label: 'USDT · BEP20',
    chip: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-[#3ee6b4]/25 dark:bg-[#3ee6b4]/10 dark:text-[#7ff0cd]',
    isCrypto: true,
  },
  on_chain_sol: {
    label: 'USDC · SOL',
    chip: 'border-purple-200 bg-purple-50 text-purple-700 dark:border-[#a07aff]/25 dark:bg-[#a07aff]/12 dark:text-[#c9b6ff]',
    isCrypto: true,
  },
};

const NEUTRAL_CHIP =
  'border-slate-200 bg-slate-100 text-slate-600 dark:border-white/9 dark:bg-white/5 dark:text-[#a6b0c3]';

function MethodBadge({ gateway }: { gateway: string }) {
  const meta = GATEWAY_META[gateway] ?? { label: gateway, chip: NEUTRAL_CHIP, isCrypto: false };
  return (
    <span className={`inline-flex shrink-0 items-center rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] ${meta.chip}`}>
      {meta.label}
    </span>
  );
}

function CryptoApprovalModal({
  deposit,
  onConfirm,
  onCancel,
  loading,
}: {
  deposit: PendingDeposit;
  onConfirm: (creditNaira: number) => void;
  onCancel: () => void;
  loading: boolean;
}) {
  const [creditNaira, setCreditNaira] = useState('');
  const usdAmount = parseFloat(deposit.amount);
  const nairaAmount = parseFloat(creditNaira);
  const impliedRate =
    !isNaN(nairaAmount) && nairaAmount > 0 && !isNaN(usdAmount) && usdAmount > 0
      ? (nairaAmount / usdAmount).toLocaleString('en-NG', { maximumFractionDigits: 2 })
      : null;

  return (
    <Modal
      open
      onClose={onCancel}
      labelledBy="crypto-approval-title"
      panelClassName="w-full max-w-md max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 text-slate-900 shadow-[0_32px_80px_-24px_rgba(15,23,42,0.4)] sm:p-6 dark:border-white/9 dark:bg-[#0d111c] dark:text-[#eef1f7] dark:shadow-[0_32px_80px_-24px_rgba(0,0,0,0.85)]"
    >
      <div className="mb-5 flex items-start gap-3 pr-8">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-200 bg-amber-50 text-amber-600 dark:border-[#ffcf6b]/25 dark:bg-[#ffcf6b]/10 dark:text-[#ffcf6b]">
          <Banknote size={18} strokeWidth={1.9} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 id="crypto-approval-title" className="text-sm font-semibold">Approve crypto deposit</h2>
          <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-[#8a94a8]">{deposit.user_email}</p>
        </div>
      </div>

      <div className="mb-5 space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs dark:border-white/[0.07] dark:bg-[#121828]/60">
        <div className="flex items-center justify-between gap-3">
          <span className="text-slate-500 dark:text-[#8a94a8]">Method</span>
          <MethodBadge gateway={deposit.payment_gateway} />
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="text-slate-500 dark:text-[#8a94a8]">Deposited (USD)</span>
          <span className="font-mono font-semibold tabular-nums">
            ${usdAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USDT
          </span>
        </div>
        {deposit.payment_reference && (
          <div className="flex items-start justify-between gap-3">
            <span className="shrink-0 text-slate-500 dark:text-[#8a94a8]">
              {deposit.payment_gateway === 'binance_pay' ? 'Order ID' : 'TXID'}
            </span>
            <span
              className="max-w-45 truncate rounded-md border border-slate-200 bg-white px-2 py-1 font-mono text-[11px] dark:border-white/8 dark:bg-white/4"
              title={deposit.payment_reference}
            >
              {deposit.payment_reference}
            </span>
          </div>
        )}
      </div>

      <div className="mb-4">
        <label htmlFor="credit-naira" className={adminLabel}>
          Amount to credit (₦)
        </label>
        <div className="relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400 dark:text-[#6b7386]">₦</span>
          <input
            id="credit-naira"
            type="number"
            min="1"
            placeholder="e.g. 15000"
            value={creditNaira}
            onChange={(e) => setCreditNaira(e.target.value)}
            className={`${adminField} h-12 pl-9 font-mono text-sm tabular-nums`}
          />
        </div>
      </div>

      <div
        className={`mb-5 flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs ${
          impliedRate
            ? 'border-emerald-200 bg-emerald-50 dark:border-[#3ee6b4]/25 dark:bg-[#3ee6b4]/10'
            : 'border-slate-200 bg-slate-50/70 dark:border-white/[0.07] dark:bg-[#121828]/60'
        }`}
      >
        <span className="text-slate-500 dark:text-[#8a94a8]">Implied rate</span>
        {impliedRate ? (
          <span className="font-mono font-semibold text-emerald-700 dark:text-[#7ff0cd]">₦{impliedRate} / $1 USDT</span>
        ) : (
          <span className="italic text-slate-400 dark:text-[#6b7386]">Enter amount above</span>
        )}
      </div>

      <div className="flex gap-2.5">
        <button type="button" onClick={onCancel} disabled={loading} className={`${adminGhostBtn} h-10 flex-1 ${adminFocus}`}>
          Cancel
        </button>
        <button
          type="button"
          onClick={() => {
            if (!isNaN(nairaAmount) && nairaAmount > 0) onConfirm(nairaAmount);
          }}
          disabled={loading || isNaN(nairaAmount) || nairaAmount <= 0}
          className="inline-flex h-10 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-600 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {loading ? (
            <>
              <span className="h-3.5 w-3.5 rounded-full border-2 border-white/40 border-t-white animate-spin" />
              Crediting…
            </>
          ) : (
            `Credit ₦${isNaN(nairaAmount) ? '0' : nairaAmount.toLocaleString()}`
          )}
        </button>
      </div>
    </Modal>
  );
}

export default function AdminPendingDepositsPage() {
  const { token } = useAuth();
  const [deposits, setDeposits] = useState<PendingDeposit[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [cryptoApprovalTarget, setCryptoApprovalTarget] = useState<PendingDeposit | null>(null);
  const [error, setError] = useState('');
  const [rejecting, setRejecting] = useState<PendingDeposit | null>(null);

  const loadDeposits = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    const res = await adminApi.getPendingDeposits(token);
    if (res.data) setDeposits(res.data as PendingDeposit[]);
    setLoading(false);
  }, [token]);

  useEffect(() => {
    if (!token) return;
    let active = true;
    (async () => {
      const res = await adminApi.getPendingDeposits(token);
      if (!active) return;
      if (res.data) setDeposits(res.data as PendingDeposit[]);
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [token]);

  const handleApproveClick = (deposit: PendingDeposit) => {
    if (CRYPTO_GATEWAYS.has(deposit.payment_gateway)) {
      setCryptoApprovalTarget(deposit);
    } else {
      handleVerify(deposit.id);
    }
  };

  const handleVerify = async (id: string, creditNaira?: number) => {
    if (!token) return;
    setError('');
    setActionLoading(`verify-${id}`);
    const res = await adminApi.verifyTransaction(id, token, creditNaira);
    setActionLoading(null);
    setCryptoApprovalTarget(null);
    if (!res.error) {
      setDeposits((prev) => prev.filter((d) => d.id !== id));
    } else {
      setError(res.error);
    }
  };

  const handleFail = async (id: string) => {
    if (!token) return;
    setError('');
    setActionLoading(`fail-${id}`);
    const res = await adminApi.failTransaction(id, token);
    setActionLoading(null);
    setRejecting(null);
    if (!res.error) {
      setDeposits((prev) => prev.filter((d) => d.id !== id));
    } else {
      setError(res.error);
    }
  };

  const cryptoCount = deposits.filter((d) => CRYPTO_GATEWAYS.has(d.payment_gateway)).length;
  const bankCount = deposits.length - cryptoCount;

  return (
    <div className="animate-in fade-in space-y-6 pb-12 text-slate-900 duration-200 dark:text-[#eef1f7]">
      <AdminPageHeader
        title="Manual deposits"
        description="Verify and approve manual customer top-ups before funds are credited."
        actions={
          <button type="button" onClick={loadDeposits} disabled={loading} className={`${adminGhostBtn} ${adminFocus}`}>
            <RefreshCw size={14} strokeWidth={2} className={loading ? 'animate-spin' : ''} aria-hidden="true" />
            Refresh
          </button>
        }
      />

      <div className="grid grid-cols-3 gap-3.5">
        <AdminStatCard label="Pending review" value={deposits.length.toLocaleString()} icon={Clock} tone="amber" loading={loading} />
        <AdminStatCard label="Bank transfers" value={bankCount.toLocaleString()} icon={Banknote} tone="blue" loading={loading} />
        <AdminStatCard label="Crypto" value={cryptoCount.toLocaleString()} icon={ReceiptText} tone="violet" loading={loading} />
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800 dark:border-[#ff5a52]/25 dark:bg-[#ff5a52]/10 dark:text-[#ffb3ad]"
        >
          <span>{error}</span>
          <button type="button" onClick={() => setError('')} aria-label="Dismiss error" className="cursor-pointer opacity-60 hover:opacity-100">
            ✕
          </button>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-96 rounded-2xl skeleton" />
          ))}
        </div>
      ) : deposits.length === 0 ? (
        <div className={adminCard}>
          <AdminEmpty
            icon={ShieldCheck}
            title="No pending deposits"
            hint="All manual top-ups have been processed. New proof uploads appear here automatically."
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {deposits.map((deposit) => {
            const isCrypto = CRYPTO_GATEWAYS.has(deposit.payment_gateway);
            return (
              <article key={deposit.id} className={`${adminCard} flex flex-col overflow-hidden`}>
                <button
                  type="button"
                  disabled={!deposit.payment_proof}
                  onClick={() => deposit.payment_proof && setSelectedImage(deposit.payment_proof)}
                  aria-label={deposit.payment_proof ? `View payment proof from ${deposit.user_email}` : 'No proof uploaded'}
                  className={`group relative h-44 w-full shrink-0 overflow-hidden border-b border-slate-100 bg-slate-50 dark:border-white/6 dark:bg-[#0a0e19] ${
                    deposit.payment_proof ? 'cursor-zoom-in' : 'cursor-default'
                  }`}
                >
                  {deposit.payment_proof ? (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={deposit.payment_proof} alt="" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
                      <span className="absolute inset-0 flex items-center justify-center bg-slate-950/55 opacity-0 transition-opacity group-hover:opacity-100">
                        <span className="rounded-lg border border-white/20 bg-slate-950/70 px-3 py-1.5 text-[11px] font-semibold text-white backdrop-blur-sm">
                          View full proof
                        </span>
                      </span>
                    </>
                  ) : (
                    <span className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-slate-400 dark:text-[#6b7386]">
                      <ImageOff size={26} strokeWidth={1.6} aria-hidden="true" />
                      <span className="text-[11px] font-medium">No screenshot uploaded</span>
                    </span>
                  )}
                </button>

                <div className="flex flex-1 flex-col gap-3 p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500 dark:text-[#8a94a8]">
                        {isCrypto ? 'Deposited' : 'Amount'}
                      </p>
                      <p className={`mt-0.5 font-mono text-xl font-bold tabular-nums ${isCrypto ? 'text-amber-600 dark:text-[#ffcf6b]' : 'text-emerald-600 dark:text-[#3ee6b4]'}`}>
                        {isCrypto
                          ? `$${parseFloat(deposit.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })} USDT`
                          : formatCurrency(deposit.amount)}
                      </p>
                    </div>
                    <MethodBadge gateway={deposit.payment_gateway} />
                  </div>

                  {isCrypto && (
                    <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] font-medium text-amber-800 dark:border-[#ffcf6b]/25 dark:bg-[#ffcf6b]/10 dark:text-[#ffd98a]">
                      You set the naira credit amount when approving this crypto deposit.
                    </p>
                  )}

                  <dl className="space-y-2 text-xs">
                    <div className="min-w-0">
                      <dt className="text-[11px] text-slate-500 dark:text-[#8a94a8]">Customer</dt>
                      <dd className="mt-0.5 truncate font-medium" title={deposit.user_email}>{deposit.user_email}</dd>
                    </div>
                    {deposit.payment_reference && (
                      <div className="min-w-0">
                        <dt className="text-[11px] text-slate-500 dark:text-[#8a94a8]">
                          {deposit.payment_gateway === 'binance_pay' ? 'Order ID' : 'TXID / reference'}
                        </dt>
                        <dd
                          className="mt-0.5 truncate rounded-md border border-slate-200 bg-slate-50 px-2 py-1 font-mono text-[11px] dark:border-white/8 dark:bg-white/4 dark:text-[#c3cbdb]"
                          title={deposit.payment_reference}
                        >
                          {deposit.payment_reference}
                        </dd>
                      </div>
                    )}
                    <div className="flex items-center justify-between gap-3 text-[11px] text-slate-400 dark:text-[#6b7386]">
                      <dt>Submitted</dt>
                      <dd className="tabular-nums">{formatDate(deposit.created_at)}</dd>
                    </div>
                  </dl>

                  <div className="mt-auto grid grid-cols-2 gap-2.5 border-t border-slate-100 pt-3.5 dark:border-white/6">
                    <button
                      type="button"
                      onClick={() => setRejecting(deposit)}
                      disabled={actionLoading !== null}
                      className={`${adminDangerBtn} h-9 ${adminFocus}`}
                    >
                      {actionLoading === `fail-${deposit.id}` ? 'Rejecting…' : 'Reject'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleApproveClick(deposit)}
                      disabled={actionLoading !== null}
                      className={`${adminPrimaryBtn} h-9 ${adminFocus}`}
                    >
                      {actionLoading === `verify-${deposit.id}` ? 'Approving…' : isCrypto ? 'Set & approve' : 'Approve'}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Fullscreen proof viewer */}
      <Modal
        open={!!selectedImage}
        onClose={() => setSelectedImage(null)}
        label="Payment proof preview"
        showClose={false}
        zClassName="z-120"
        overlayClassName="bg-black/90"
        panelClassName="relative flex h-full max-h-[90vh] w-full max-w-5xl items-center justify-center"
      >
        {selectedImage && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={selectedImage} alt="Payment proof" className="max-h-full max-w-full rounded-lg object-contain" />
            <button
              type="button"
              onClick={() => setSelectedImage(null)}
              aria-label="Close image preview"
              className="absolute right-0 top-0 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-slate-950/60 text-white backdrop-blur-md transition-colors hover:bg-slate-950/85 sm:-right-12"
            >
              <X size={20} strokeWidth={2.2} aria-hidden="true" />
            </button>
          </>
        )}
      </Modal>

      {/* Reject confirm */}
      <Modal
        open={!!rejecting}
        onClose={() => setRejecting(null)}
        labelledBy="reject-deposit-title"
        panelClassName="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-[0_32px_80px_-24px_rgba(15,23,42,0.4)] dark:border-white/9 dark:bg-[#0d111c] dark:text-[#eef1f7] dark:shadow-[0_32px_80px_-24px_rgba(0,0,0,0.85)]"
      >
        {rejecting && (
          <>
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-rose-200 bg-rose-50 text-rose-600 dark:border-[#ff5a52]/25 dark:bg-[#ff5a52]/10 dark:text-[#ff8c84]">
              <X size={22} strokeWidth={2.2} aria-hidden="true" />
            </div>
            <div className="mt-4 text-center">
              <h2 id="reject-deposit-title" className="text-base font-semibold">Reject this deposit?</h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-[#8a94a8]">
                <strong className="font-semibold text-slate-900 dark:text-[#eef1f7]">{rejecting.user_email}</strong> will not be credited and the proof image will be permanently deleted.
              </p>
            </div>
            <div className="mt-5 flex gap-2.5">
              <button type="button" onClick={() => setRejecting(null)} className={`${adminGhostBtn} h-10 flex-1 ${adminFocus}`}>
                Keep pending
              </button>
              <button
                type="button"
                onClick={() => handleFail(rejecting.id)}
                disabled={actionLoading !== null}
                className="inline-flex h-10 flex-1 cursor-pointer items-center justify-center rounded-xl bg-rose-600 text-xs font-semibold text-white transition-colors hover:bg-rose-700 disabled:opacity-50"
              >
                {actionLoading === `fail-${rejecting.id}` ? 'Rejecting…' : 'Reject deposit'}
              </button>
            </div>
          </>
        )}
      </Modal>

      {cryptoApprovalTarget && (
        <CryptoApprovalModal
          deposit={cryptoApprovalTarget}
          loading={actionLoading === `verify-${cryptoApprovalTarget.id}`}
          onConfirm={(naira) => handleVerify(cryptoApprovalTarget.id, naira)}
          onCancel={() => setCryptoApprovalTarget(null)}
        />
      )}
    </div>
  );
}
