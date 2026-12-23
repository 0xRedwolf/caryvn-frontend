'use client';

import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { walletApi, adminApi } from '@/lib/api';
import { formatCurrency, formatDate } from '@/lib/utils';
import PaymentSuccessCelebration from '@/components/PaymentSuccessCelebration';
import CountUpBalance from '@/components/CountUpBalance';
import Modal from '@/components/ui/Modal';
import { Check, ChevronLeft, ChevronRight, Copy, Plus, RefreshCw, X } from 'lucide-react';

interface Transaction {
  id: string;
  type: string;
  amount: string;
  description: string;
  balance_after: string;
  status?: string;
  payment_gateway?: string;
  payment_reference?: string;
  created_at: string;
}

interface SiteSettings {
  manual_bank_name?: string;
  manual_account_name?: string;
  manual_account_number?: string;
  binance_pay_id?: string;
  binance_pay_qr?: string | null;
  crypto_usdt_trc20?: string;
  crypto_usdt_bep20?: string;
  crypto_sol?: string;
  // Payment method toggles
  squad_enabled?: boolean;
  nexapay_enabled?: boolean;
  manual_bank_enabled?: boolean;
  crypto_enabled?: boolean;
}

interface NexaPaySession {
  reference: string;
  amount: string;
  bank_name: string;
  account_number: string;
  account_name: string;
  expires_at?: string;
  created_time: number;
}

const PRESET_AMOUNTS = [1000, 2000, 5000, 10000, 20000, 50000];
const TX_PAGE_SIZE = 20;

type TopupMethod = 'automatic' | 'manual' | 'crypto';
type AutoSubMethod = 'nexapay' | 'squad';
type CryptoMethod = 'binance_pay' | 'on_chain';
type CryptoToken = 'usdt_trc20' | 'usdt_bep20' | 'sol';

const TOKEN_LABELS: Record<CryptoToken, { label: string; network: string; color: string; bg: string }> = {
  usdt_trc20: { label: 'USDT-TRC20', network: 'Tron (TRC20)', color: 'text-emerald-700', bg: 'bg-emerald-50 border-emerald-200' },
  usdt_bep20: { label: 'USDT-BEP20', network: 'BNB Smart Chain (BEP20)', color: 'text-amber-700', bg: 'bg-amber-50 border-amber-200' },
  sol:        { label: 'USDC-SOL',   network: 'Solana (USDC)',           color: 'text-purple-700', bg: 'bg-purple-50 border-purple-200' },
};

function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  const copy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(value).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };
  return (
    <button
      type="button"
      onClick={copy}
      aria-label={copied ? 'Copied' : 'Copy to clipboard'}
      className={`inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-[11px] font-semibold transition-colors ${
        copied
          ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-[#3ee6b4]/25 dark:bg-[#3ee6b4]/10 dark:text-[#7ff0cd]'
          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-white/9 dark:bg-white/4 dark:text-[#c3cbdb] dark:hover:bg-white/8'
      }`}
    >
      {copied ? (
        <>
          <Check size={13} strokeWidth={2.4} aria-hidden="true" />
          <span>Copied</span>
        </>
      ) : (
        <>
          <Copy size={13} strokeWidth={2} aria-hidden="true" />
          <span>Copy</span>
        </>
      )}
    </button>
  );
}

export default function WalletPage() {
  const { user, token, refreshUser } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [showTopup, setShowTopup] = useState(false);
  const [topupAmount, setTopupAmount] = useState('');
  const [topupLoading, setTopupLoading] = useState(false);
  const [topupError, setTopupError] = useState('');
  const [topupSuccess, setTopupSuccess] = useState('');
  const [confirmedPayment, setConfirmedPayment] = useState<{
    amount: string | number;
    reference?: string;
    newBalance?: string | number;
  } | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [txOffset, setTxOffset] = useState(0);
  const [txTotal, setTxTotal] = useState(0);

  // Method selection
  const [topupMethod, setTopupMethod] = useState<TopupMethod>('automatic');
  const [autoSubMethod, setAutoSubMethod] = useState<AutoSubMethod>('nexapay');

  // NexaPay Active Session state
  const [nexaSession, setNexaSession] = useState<NexaPaySession | null>(null);
  const [nexaTimeLeft, setNexaTimeLeft] = useState<number>(1800); // 30 minutes in seconds

  // Manual bank
  const [proofFile, setProofFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Crypto
  const [cryptoMethod, setCryptoMethod] = useState<CryptoMethod>('binance_pay');
  const [cryptoStep, setCryptoStep] = useState<1 | 2>(1);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [cryptoToken, setCryptoToken] = useState<CryptoToken>('usdt_trc20');
  const [cryptoReferenceId, setCryptoReferenceId] = useState('');
  const [cryptoProofFile, setCryptoProofFile] = useState<File | null>(null);
  const cryptoFileInputRef = useRef<HTMLInputElement>(null);

  const [siteSettings, setSiteSettings] = useState<SiteSettings | null>(null);
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);

  useEffect(() => {
    if (token) {
      loadTransactions();
      checkPendingPayment();
      loadSettings();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  // NexaPay countdown timer
  useEffect(() => {
    if (!nexaSession) return;
    const interval = setInterval(() => {
      const elapsed = Math.floor((Date.now() - nexaSession.created_time) / 1000);
      const remaining = Math.max(0, 1800 - elapsed);
      setNexaTimeLeft(remaining);
      if (remaining <= 0) {
        clearInterval(interval);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [nexaSession]);

  // NexaPay Auto-Polling for payment confirmation
  useEffect(() => {
    if (!nexaSession || !token) return;
    let isCancelled = false;

    const pollStatus = async () => {
      try {
        const res = await walletApi.checkNexaPayStatus(nexaSession.reference, token);
        if (isCancelled) return;
        if (res.data) {
          const data = res.data as { status: string; amount?: string };
          if (data.status === 'success') {
            const currentBal = user ? parseFloat(user.balance) || 0 : 0;
            const depAmt = parseFloat(nexaSession.amount) || 0;
            setConfirmedPayment({
              amount: nexaSession.amount,
              reference: nexaSession.reference,
              newBalance: currentBal + depAmt,
            });
            setNexaSession(null);
            await refreshUser();
            loadTransactions();
          }
        }
      } catch {
        /* poll silently */
      }
    };

    const pollInterval = setInterval(pollStatus, 4000);
    return () => {
      isCancelled = true;
      clearInterval(pollInterval);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nexaSession, token, user]);

  const handleRefreshBalance = async () => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    await Promise.all([refreshUser(), loadTransactions(0)]);
    setTimeout(() => setIsRefreshing(false), 500);
  };

  async function loadSettings() {
    if (!token) return;
    try {
      const res = await adminApi.getSiteSettings(token);
      if (res.data) {
        const s = res.data as SiteSettings;
        setSiteSettings(s);
        // Default sub-method based on what is active
        if (s.nexapay_enabled !== false) {
          setAutoSubMethod('nexapay');
        } else if (s.squad_enabled !== false) {
          setAutoSubMethod('squad');
        }
      }
    } catch (err) {
      console.error('Failed to load site settings', err);
    }
  }

  async function checkPendingPayment() {
    if (!token) return;
    const pendingRef = sessionStorage.getItem('pending_payment_ref');
    if (!pendingRef) return;
    try {
      const result = await walletApi.verifyTopup(pendingRef, token);
      if (result.data) {
        const data = result.data as { status: string; amount?: string; balance?: string };
        if (data.status === 'success') {
          sessionStorage.removeItem('pending_payment_ref');
          setConfirmedPayment({
            amount: data.amount || '0',
            reference: pendingRef,
            newBalance: data.balance,
          });
          setShowTopup(true);
          await refreshUser();
          loadTransactions();
        }
      }
    } catch { /* silently fail */ }
  }

  async function loadTransactions(offset = 0) {
    if (!token) return;
    const result = await walletApi.getTransactions(token, TX_PAGE_SIZE, offset);
    if (result.data) {
      const data = result.data as { transactions: Transaction[]; total: number };
      setTransactions(data.transactions || []);
      setTxTotal(data.total || 0);
      setTxOffset(offset);
    }
    setLoading(false);
  }

  const isAutomaticAvailable = () => {
    if (!siteSettings) return true;
    return siteSettings.squad_enabled !== false || siteSettings.nexapay_enabled !== false;
  };

  const firstEnabledMethod = (s: SiteSettings | null): TopupMethod => {
    if (!s) return 'automatic';
    if (s.squad_enabled !== false || s.nexapay_enabled !== false) return 'automatic';
    if (s.manual_bank_enabled !== false) return 'manual';
    return 'crypto';
  };

  const resetTopup = () => {
    setShowTopup(false);
    setConfirmedPayment(null);
    setTopupLoading(false);
    setTopupAmount('');
    setTopupError('');
    setTopupSuccess('');
    setProofFile(null);
    setNexaSession(null);
    setTopupMethod(firstEnabledMethod(siteSettings));
    setCryptoMethod('binance_pay');
    setCryptoStep(1);
    setCryptoReferenceId('');
    setCryptoProofFile(null);
    setShowConfirmModal(false);
  };

  // ── Automatic Top-Up Handler ─────────────────────────────────────────────
  const handleAutomaticTopup = async () => {
    if (!token || !topupAmount) return;
    const amount = parseFloat(topupAmount);
    if (isNaN(amount) || amount < 500) { setTopupError('Minimum top-up amount is ₦500'); return; }
    if (amount > 500000) { setTopupError('Maximum top-up amount is ₦500,000'); return; }
    setTopupLoading(true);
    setTopupError('');

    if (autoSubMethod === 'nexapay') {
      // NexaPay virtual account flow
      try {
        const result = await walletApi.initiateNexaPayTopup(amount, token);
        setTopupLoading(false);
        if (result.error) {
          setTopupError(result.error);
          return;
        }
        const data = result.data as {
          reference: string;
          amount: string;
          bank_name: string;
          account_number: string;
          account_name: string;
          expires_at?: string;
        };
        setNexaSession({
          reference: data.reference,
          amount: data.amount,
          bank_name: data.bank_name,
          account_number: data.account_number,
          account_name: data.account_name,
          expires_at: data.expires_at,
          created_time: Date.now(),
        });
        setNexaTimeLeft(1800);
      } catch (err: unknown) {
        setTopupLoading(false);
        setTopupError(err instanceof Error ? err.message : 'Failed to generate account');
      }
    } else {
      // Squad card checkout redirect
      const callbackUrl = `${window.location.origin}/dashboard/wallet/payment-callback`;
      const result = await walletApi.initiateTopup(amount, callbackUrl, token);
      if (result.error) { setTopupError(result.error); setTopupLoading(false); return; }
      const data = result.data as { checkout_url: string; reference: string };
      if (data?.checkout_url) {
        sessionStorage.setItem('pending_payment_ref', data.reference);
        window.location.href = data.checkout_url;
      } else {
        setTopupError('Failed to get payment link. Please try again.');
        setTopupLoading(false);
      }
    }
  };

  // ── Manual bank topup ────────────────────────────────────────────────────
  const handleManualTopup = async () => {
    if (!token || !topupAmount || !proofFile) return;
    const amount = parseFloat(topupAmount);
    if (isNaN(amount) || amount < 500) { setTopupError('Minimum deposit is ₦500'); return; }
    setTopupLoading(true);
    setTopupError('');
    const formData = new FormData();
    formData.append('amount', amount.toString());
    formData.append('payment_proof', proofFile);
    const result = await walletApi.initiateManualTopup(formData, token);
    setTopupLoading(false);
    if (result.error) { setTopupError(result.error); return; }
    setTopupSuccess('Payment proof submitted! Admin will review and credit your wallet shortly.');
    await loadTransactions();
  };

  // ── Crypto topup ─────────────────────────────────────────────────────────
  const handleCryptoSubmit = async () => {
    if (!token) return;
    if (!cryptoReferenceId.trim()) {
      setTopupError(cryptoMethod === 'binance_pay' ? 'Please enter your Binance Order ID' : 'Please enter the Transaction ID (TXID)');
      return;
    }
    if (cryptoMethod === 'on_chain' && !cryptoProofFile) {
      setTopupError('Please upload a screenshot of the transaction');
      return;
    }
    const amount = parseFloat(topupAmount);
    if (isNaN(amount) || amount < 2) {
      setTopupError('Minimum crypto deposit is $2 USDT');
      return;
    }
    setTopupLoading(true);
    setTopupError('');
    const formData = new FormData();
    formData.append('method', cryptoMethod);
    formData.append('amount', amount.toString());
    formData.append('reference_id', cryptoReferenceId.trim());
    if (cryptoMethod === 'on_chain') {
      formData.append('token', cryptoToken);
      if (cryptoProofFile) formData.append('payment_proof', cryptoProofFile);
    }
    const result = await walletApi.initiateCryptoTopup(formData, token);
    setTopupLoading(false);
    if (result.error) { setTopupError(result.error); return; }
    setTopupSuccess('Crypto deposit submitted! Admin will review and credit your account shortly.');
    await loadTransactions();
  };

  const activeWalletAddress = (): string => {
    if (!siteSettings) return '';
    if (cryptoToken === 'usdt_trc20') return siteSettings.crypto_usdt_trc20 || '';
    if (cryptoToken === 'usdt_bep20') return siteSettings.crypto_usdt_bep20 || '';
    if (cryptoToken === 'sol') return siteSettings.crypto_sol || '';
    return '';
  };

  const getStatusBadge = (status?: string) => {
    const statusConfig: Record<string, { pill: string; label: string }> = {
      success:    { pill: 'status-completed', label: 'Completed' },
      pending:    { pill: 'status-pending',   label: 'Pending' },
      processing: { pill: 'status-processing', label: 'Processing' },
      failed:     { pill: 'status-canceled',  label: 'Failed' },
      canceled:   { pill: 'status-canceled',  label: 'Canceled' },
    };
    const config = statusConfig[status || 'success'] || statusConfig.success;
    return <span className={`status-pill ${config.pill}`}>{config.label}</span>;
  };

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const activeBalance = user?.balance || '0';
  const modalPanel =
    'w-full max-w-lg max-h-[calc(100dvh-2rem)] overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-[0_32px_80px_-24px_rgba(15,23,42,0.4)] dark:border-white/9 dark:bg-[#0d111c] dark:text-[#eef1f7] dark:shadow-[0_32px_80px_-24px_rgba(0,0,0,0.85)] flex flex-col';
  const amountInput =
    'h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-9 text-sm font-semibold text-slate-900 placeholder:text-slate-400 transition-colors focus:border-primary focus:bg-white focus:outline-none focus:ring-4 focus:ring-primary/10 dark:border-white/9 dark:bg-white/3 dark:text-[#eef1f7] dark:placeholder:text-[#5f687c] dark:focus:border-[#6fa8ff] dark:focus:bg-white/5 dark:focus:ring-[#6fa8ff]/15';
  const labelCls =
    'mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-500 dark:text-[#8a94a8]';

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-12 text-slate-900 dark:text-[#eef1f7]">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight sm:text-[28px]">Wallet &amp; balance</h1>
          <p className="mt-1 text-xs text-slate-500 sm:text-sm dark:text-[#8a94a8]">
            Fund your account and review your complete transaction history.
          </p>
        </div>
        <button
          type="button"
          onClick={handleRefreshBalance}
          disabled={isRefreshing}
          className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 self-start rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50 sm:self-auto dark:border-white/9 dark:bg-white/4 dark:text-[#c3cbdb] dark:hover:bg-white/8"
        >
          <RefreshCw size={13} strokeWidth={2} className={isRefreshing ? 'animate-spin' : ''} aria-hidden="true" />
          Refresh
        </button>
      </div>

      {/* Balance hero */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-white/8 dark:bg-[#0d111c]">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07] dark:opacity-[0.14]"
          style={{ background: 'radial-gradient(420px 220px at 100% 0%, #3d6bff, transparent 70%)' }}
          aria-hidden="true"
        />
        <div className="relative flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse dark:bg-[#3ee6b4]" />
            <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-500 dark:text-[#8a94a8]">
              Available funds
            </span>
          </div>
          <button
            type="button"
            onClick={handleRefreshBalance}
            disabled={isRefreshing}
            title="Refresh balance"
            aria-label="Refresh balance"
            className="cursor-pointer rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-blue-50 hover:text-primary dark:text-[#6b7386] dark:hover:bg-white/6 dark:hover:text-[#8ab4ff]"
          >
            <RefreshCw size={15} strokeWidth={2} className={isRefreshing ? 'animate-spin text-primary' : ''} aria-hidden="true" />
          </button>
        </div>

        <div className="relative my-5">
          <div className="font-mono text-4xl font-bold leading-none tracking-tight tabular-nums sm:text-5xl">
            <CountUpBalance value={activeBalance} />
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-[#8a94a8]">
            Available for social orders and virtual numbers
          </p>
        </div>

        <div className="relative flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setTopupMethod(firstEnabledMethod(siteSettings));
              setShowTopup(true);
              setTopupError('');
              setTopupAmount('');
              setNexaSession(null);
            }}
            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-primary px-4 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-primary-hover"
          >
            <Plus size={15} strokeWidth={2.4} aria-hidden="true" />
            <span>Add funds</span>
          </button>
          <button
            type="button"
            onClick={handleRefreshBalance}
            disabled={isRefreshing}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl px-3 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 disabled:opacity-50 dark:text-[#a6b0c3] dark:hover:bg-white/5 dark:hover:text-white"
          >
            Refresh transactions
          </button>
        </div>
      </div>

      {/* Transaction history */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-white/[0.07] dark:bg-[#0d111c]">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 dark:border-white/6">
          <div>
            <h2 className="text-sm font-semibold">Transaction history</h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-[#8a94a8]">Deposits, orders, refunds and adjustments</p>
          </div>
          <span className="rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-slate-600 dark:border-white/8 dark:bg-white/5 dark:text-[#a6b0c3]">
            {txTotal} total
          </span>
        </div>

        {loading ? (
          <div className="space-y-2.5 p-4 sm:p-5">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-15.5 rounded-xl skeleton" />
            ))}
          </div>
        ) : transactions.length > 0 ? (
          <div className="divide-y divide-slate-100 dark:divide-white/6">
            {transactions.map((tx) => {
              const isPositive = tx.type === 'deposit' || tx.type === 'refund' || parseFloat(tx.amount) > 0;
              return (
                <button
                  key={tx.id}
                  type="button"
                  onClick={() => setSelectedTx(tx)}
                  className="flex w-full cursor-pointer items-center justify-between gap-3 p-4 text-left transition-colors hover:bg-slate-50/70 sm:px-5 dark:hover:bg-white/2.5"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
                        isPositive
                          ? 'border-emerald-100 bg-emerald-50 text-emerald-600 dark:border-[#3ee6b4]/20 dark:bg-[#3ee6b4]/10 dark:text-[#3ee6b4]'
                          : 'border-slate-200 bg-slate-100 text-slate-600 dark:border-white/[0.07] dark:bg-white/5 dark:text-[#a6b0c3]'
                      }`}
                      aria-hidden="true"
                    >
                      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d={isPositive ? 'M12 4v16m0-16l-4 4m4-4l4 4' : 'M12 20V4m0 16l4-4m-4 4l-4-4'}
                        />
                      </svg>
                    </span>
                    <div className="min-w-0">
                      <p className="flex items-center gap-2 text-[13px] font-semibold capitalize">
                        {tx.type}
                        {tx.payment_gateway && (
                          <span className="rounded-md border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.06em] text-slate-500 dark:border-white/[0.07] dark:bg-white/5 dark:text-[#8a94a8]">
                            {tx.payment_gateway}
                          </span>
                        )}
                      </p>
                      <p className="mt-0.5 max-w-xs truncate text-xs text-slate-500 sm:max-w-md dark:text-[#8a94a8]">{tx.description}</p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <div className="text-right">
                      <p
                        className={`font-mono text-sm font-semibold tabular-nums ${
                          isPositive
                            ? 'text-emerald-600 dark:text-[#3ee6b4]'
                            : 'text-slate-900 dark:text-[#eef1f7]'
                        }`}
                      >
                        {isPositive ? '+' : ''}{formatCurrency(tx.amount)}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-400 tabular-nums dark:text-[#6b7386]">{formatDate(tx.created_at)}</p>
                    </div>
                    <div className="hidden sm:block">{getStatusBadge(tx.status)}</div>
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="p-12 text-center">
            <p className="text-sm font-semibold">No transactions recorded yet</p>
            <p className="mt-1 text-xs text-slate-500 dark:text-[#8a94a8]">Fund your wallet to get started placing orders.</p>
          </div>
        )}

        {txTotal > TX_PAGE_SIZE && (
          <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/50 px-5 py-3 text-xs text-slate-500 dark:border-white/6 dark:bg-white/2 dark:text-[#8a94a8]">
            <span className="tabular-nums">
              Page {Math.floor(txOffset / TX_PAGE_SIZE) + 1} of {Math.ceil(txTotal / TX_PAGE_SIZE)}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => loadTransactions(Math.max(0, txOffset - TX_PAGE_SIZE))}
                disabled={txOffset === 0}
                className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/9 dark:bg-white/4 dark:text-[#c3cbdb] dark:hover:bg-white/8"
              >
                <ChevronLeft size={13} strokeWidth={2} aria-hidden="true" />
                Previous
              </button>
              <button
                type="button"
                onClick={() => loadTransactions(txOffset + TX_PAGE_SIZE)}
                disabled={txOffset + TX_PAGE_SIZE >= txTotal}
                className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/9 dark:bg-white/4 dark:text-[#c3cbdb] dark:hover:bg-white/8"
              >
                Next
                <ChevronRight size={13} strokeWidth={2} aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Top-up modal */}
      <Modal
        open={showTopup}
        onClose={resetTopup}
        labelledBy="topup-modal-title"
        showClose={false}
        panelClassName={modalPanel}
      >
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/60 px-5 py-4 dark:border-white/[0.07] dark:bg-white/2">
          <div className="min-w-0">
            <h2 id="topup-modal-title" className="text-base font-semibold text-slate-900 dark:text-[#eef1f7]">
              Add funds
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-[#8a94a8]">Select your preferred payment method</p>
          </div>
          <button
            type="button"
            onClick={resetTopup}
            aria-label="Close top-up dialog"
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:text-[#8a94a8] dark:hover:bg-white/6 dark:hover:text-white"
          >
            <X size={17} strokeWidth={2.2} aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-5 overflow-y-auto p-5 sm:p-6">
          {confirmedPayment ? (
            <PaymentSuccessCelebration
              amount={confirmedPayment.amount}
              reference={confirmedPayment.reference}
              newBalance={confirmedPayment.newBalance}
              onClose={resetTopup}
            />
          ) : (
            <>
              {/* Method tabs */}
              {!nexaSession && !topupSuccess && (
                <div className="grid grid-cols-3 gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-white/[0.07] dark:bg-white/4" role="tablist" aria-label="Payment method">
                  {isAutomaticAvailable() && (
                    <button
                      type="button"
                      role="tab"
                      aria-selected={topupMethod === 'automatic'}
                      onClick={() => { setTopupMethod('automatic'); setTopupError(''); }}
                      className={`h-8 cursor-pointer rounded-lg text-xs font-semibold transition-colors ${
                        topupMethod === 'automatic'
                          ? 'bg-white text-slate-900 shadow-xs dark:bg-[#1a2135] dark:text-white'
                          : 'text-slate-500 hover:text-slate-800 dark:text-[#8a94a8] dark:hover:text-white'
                      }`}
                    >
                      Automatic
                    </button>
                  )}
                  {siteSettings?.manual_bank_enabled !== false && (
                    <button
                      type="button"
                      role="tab"
                      aria-selected={topupMethod === 'manual'}
                      onClick={() => { setTopupMethod('manual'); setTopupError(''); }}
                      className={`h-8 cursor-pointer rounded-lg text-xs font-semibold transition-colors ${
                        topupMethod === 'manual'
                          ? 'bg-white text-slate-900 shadow-xs dark:bg-[#1a2135] dark:text-white'
                          : 'text-slate-500 hover:text-slate-800 dark:text-[#8a94a8] dark:hover:text-white'
                      }`}
                    >
                      Bank transfer
                    </button>
                  )}
                  {siteSettings?.crypto_enabled !== false && (
                    <button
                      type="button"
                      role="tab"
                      aria-selected={topupMethod === 'crypto'}
                      onClick={() => { setTopupMethod('crypto'); setTopupError(''); }}
                      className={`h-8 cursor-pointer rounded-lg text-xs font-semibold transition-colors ${
                        topupMethod === 'crypto'
                          ? 'bg-white text-slate-900 shadow-xs dark:bg-[#1a2135] dark:text-white'
                          : 'text-slate-500 hover:text-slate-800 dark:text-[#8a94a8] dark:hover:text-white'
                      }`}
                    >
                      Crypto
                    </button>
                  )}
                </div>
              )}

              {/* Success state */}
              {topupSuccess && (
                <div className="space-y-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center dark:border-[#3ee6b4]/25 dark:bg-[#3ee6b4]/10">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-emerald-200 bg-emerald-100 text-emerald-600 dark:border-[#3ee6b4]/30 dark:bg-[#3ee6b4]/15 dark:text-[#3ee6b4]">
                    <Check size={22} strokeWidth={2.5} aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-emerald-950 dark:text-[#7ff0cd]">Deposit submitted</h3>
                    <p className="mx-auto mt-1 max-w-sm text-xs text-emerald-700 dark:text-[#a5f3d8]">{topupSuccess}</p>
                  </div>
                  <button
                    type="button"
                    onClick={resetTopup}
                    className="w-full rounded-xl bg-emerald-600 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700"
                  >
                    Done &amp; view balance
                  </button>
                </div>
              )}

              {/* AUTOMATIC */}
              {topupMethod === 'automatic' && isAutomaticAvailable() && !topupSuccess && (
                <>
                  {nexaSession ? (
                    <div className="animate-in fade-in space-y-4 duration-200">
                      <div className="flex items-center justify-between gap-3 rounded-xl border border-blue-200/70 bg-blue-50 p-3.5 dark:border-[#3d6bff]/25 dark:bg-[#3d6bff]/10">
                        <div className="flex items-center gap-2.5">
                          <span className="relative flex h-2.5 w-2.5">
                            <span className="absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75 animate-ping" />
                            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-primary dark:bg-[#6fa8ff]" />
                          </span>
                          <div>
                            <p className="text-xs font-semibold">Awaiting bank transfer</p>
                            <p className="text-[11px] text-slate-600 dark:text-[#a6b0c3]">Transfer the exact amount from any banking app</p>
                          </div>
                        </div>
                        <span className={`font-mono text-sm font-semibold tabular-nums ${nexaTimeLeft < 300 ? 'text-rose-600 dark:text-[#ff8c84]' : 'text-slate-800 dark:text-[#eef1f7]'}`}>
                          {formatTimer(nexaTimeLeft)}
                        </span>
                      </div>

                      <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-white/[0.07] dark:bg-[#121828]/70">
                        <div className="flex items-center justify-between gap-3 border-b border-slate-200/70 pb-3 dark:border-white/[0.07]">
                          <span className="text-xs text-slate-500 dark:text-[#8a94a8]">Bank</span>
                          <span className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold dark:border-white/8 dark:bg-white/4">
                            {nexaSession.bank_name || 'VFD Microfinance Bank'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-3 border-b border-slate-200/70 pb-3 dark:border-white/[0.07]">
                          <div className="min-w-0">
                            <span className="block text-[11px] text-slate-500 dark:text-[#8a94a8]">Account number</span>
                            <span className="font-mono text-xl font-semibold tracking-wider text-primary tabular-nums dark:text-[#8ab4ff]">
                              {nexaSession.account_number}
                            </span>
                          </div>
                          <CopyButton value={nexaSession.account_number} />
                        </div>
                        <div className="flex items-center justify-between gap-3 border-b border-slate-200/70 pb-3 dark:border-white/[0.07]">
                          <span className="text-xs text-slate-500 dark:text-[#8a94a8]">Account name</span>
                          <span className="text-right text-xs font-semibold">{nexaSession.account_name || 'Caryvn Services'}</span>
                        </div>
                        <div className="flex items-center justify-between gap-3 pt-0.5">
                          <span className="text-xs text-slate-500 dark:text-[#8a94a8]">Exact amount</span>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-base font-semibold tabular-nums">
                              ₦{parseFloat(nexaSession.amount).toLocaleString('en-NG', { minimumFractionDigits: 2 })}
                            </span>
                            <CopyButton value={nexaSession.amount} />
                          </div>
                        </div>
                      </div>

                      <div className="flex gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 dark:border-[#ffcf6b]/25 dark:bg-[#ffcf6b]/10 dark:text-[#ffd98a]">
                        <span>
                          Transfer <strong>exactly ₦{parseFloat(nexaSession.amount).toLocaleString()}</strong> to this account. Your balance credits automatically within seconds.
                        </span>
                      </div>

                      {topupError && (
                        <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700 dark:border-[#ff5a52]/25 dark:bg-[#ff5a52]/10 dark:text-[#ffb3ad]">
                          {topupError}
                        </div>
                      )}

                      <div className="flex gap-2.5">
                        <button
                          type="button"
                          onClick={() => setNexaSession(null)}
                          className="flex-1 cursor-pointer rounded-xl border border-slate-200 bg-white py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-white/9 dark:bg-white/4 dark:text-[#c3cbdb] dark:hover:bg-white/8"
                        >
                          Cancel / back
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            setTopupLoading(true);
                            try {
                              const res = await walletApi.checkNexaPayStatus(nexaSession.reference, token!);
                              if (res.data && (res.data as { status: string }).status === 'success') {
                                const currentBal = user ? parseFloat(user.balance) || 0 : 0;
                                const depAmt = parseFloat(nexaSession.amount) || 0;
                                setConfirmedPayment({
                                  amount: nexaSession.amount,
                                  reference: nexaSession.reference,
                                  newBalance: currentBal + depAmt,
                                });
                                setNexaSession(null);
                                await refreshUser();
                                loadTransactions();
                              } else {
                                setTopupError('Transfer not detected yet. Please allow a moment for bank network processing.');
                                setTimeout(() => setTopupError(''), 4000);
                              }
                            } catch {
                              setTopupError('Status check timed out. Retrying...');
                              setTimeout(() => setTopupError(''), 3000);
                            }
                            setTopupLoading(false);
                          }}
                          disabled={topupLoading}
                          className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-primary py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-primary-hover disabled:opacity-50"
                        >
                          {topupLoading ? (
                            <span className="h-3.5 w-3.5 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                          ) : (
                            'Check status now'
                          )}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-5">
                      {siteSettings?.squad_enabled !== false && siteSettings?.nexapay_enabled !== false && (
                        <div className="grid grid-cols-2 gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-white/[0.07] dark:bg-white/4">
                          <button
                            type="button"
                            onClick={() => { setAutoSubMethod('nexapay'); setTopupError(''); }}
                            className={`h-8 cursor-pointer rounded-lg text-xs font-semibold transition-colors ${
                              autoSubMethod === 'nexapay'
                                ? 'bg-white text-slate-900 shadow-xs dark:bg-[#1a2135] dark:text-white'
                                : 'text-slate-500 hover:text-slate-800 dark:text-[#8a94a8] dark:hover:text-white'
                            }`}
                          >
                            NexaPay
                          </button>
                          <button
                            type="button"
                            onClick={() => { setAutoSubMethod('squad'); setTopupError(''); }}
                            className={`h-8 cursor-pointer rounded-lg text-xs font-semibold transition-colors ${
                              autoSubMethod === 'squad'
                                ? 'bg-white text-slate-900 shadow-xs dark:bg-[#1a2135] dark:text-white'
                                : 'text-slate-500 hover:text-slate-800 dark:text-[#8a94a8] dark:hover:text-white'
                            }`}
                          >
                            Squad
                          </button>
                        </div>
                      )}

                      <div>
                        <label className={labelCls}>Quick amount</label>
                        <div className="grid grid-cols-3 gap-2">
                          {PRESET_AMOUNTS.map((a) => (
                            <button
                              key={a}
                              type="button"
                              onClick={() => { setTopupAmount(a.toString()); setTopupError(''); }}
                              className={`cursor-pointer rounded-xl border py-2.5 px-2 font-mono text-xs font-semibold tabular-nums transition-colors ${
                                topupAmount === a.toString()
                                  ? 'border-primary bg-blue-50 text-primary dark:border-[#6fa8ff] dark:bg-[#3d6bff]/12 dark:text-[#9cc2ff]'
                                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50 dark:border-white/9 dark:bg-white/3 dark:text-[#c3cbdb] dark:hover:border-white/20 dark:hover:bg-white/6'
                              }`}
                            >
                              ₦{a.toLocaleString()}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label htmlFor="topup-amount-auto" className={labelCls}>Custom amount (₦)</label>
                        <div className="relative">
                          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400 dark:text-[#6b7386]">₦</span>
                          <input
                            id="topup-amount-auto"
                            type="number"
                            min="500"
                            max="500000"
                            placeholder="5000"
                            value={topupAmount}
                            onChange={(e) => { setTopupAmount(e.target.value); setTopupError(''); }}
                            className={`${amountInput} tabular-nums`}
                          />
                        </div>
                        <p className="mt-1.5 text-[11px] text-slate-400 dark:text-[#6b7386]">Min ₦500 · Max ₦500,000</p>
                      </div>

                      {topupError && (
                        <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700 dark:border-[#ff5a52]/25 dark:bg-[#ff5a52]/10 dark:text-[#ffb3ad]">
                          {topupError}
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={handleAutomaticTopup}
                        disabled={topupLoading || !topupAmount}
                        className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary py-3.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-primary-hover active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {topupLoading ? (
                          <>
                            <span className="h-4 w-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                            <span>Processing…</span>
                          </>
                        ) : autoSubMethod === 'nexapay' ? (
                          `Deposit${topupAmount ? ` ₦${parseFloat(topupAmount).toLocaleString()}` : ''} with NexaPay`
                        ) : (
                          `Deposit${topupAmount ? ` ₦${parseFloat(topupAmount).toLocaleString()}` : ''} with Squad`
                        )}
                      </button>

                      <p className="text-center text-[11px] text-slate-400 dark:text-[#6b7386]">
                        Secured by automated payment gateway
                      </p>
                    </div>
                  )}
                </>
              )}

              {/* MANUAL */}
              {topupMethod === 'manual' && siteSettings?.manual_bank_enabled !== false && !topupSuccess && (
                <div className="space-y-4">
                  <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-white/[0.07] dark:bg-[#121828]/70">
                    <div className="flex justify-between gap-3 text-xs">
                      <span className="text-slate-500 dark:text-[#8a94a8]">Bank</span>
                      <span className="font-semibold">{siteSettings?.manual_bank_name || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between gap-3 text-xs">
                      <span className="text-slate-500 dark:text-[#8a94a8]">Account name</span>
                      <span className="font-semibold">{siteSettings?.manual_account_name || 'N/A'}</span>
                    </div>
                    <div className="flex items-center justify-between gap-3 border-t border-slate-200/70 pt-2.5 text-xs dark:border-white/[0.07]">
                      <span className="text-slate-500 dark:text-[#8a94a8]">Account number</span>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-semibold text-primary tabular-nums dark:text-[#8ab4ff]">
                          {siteSettings?.manual_account_number || 'N/A'}
                        </span>
                        {siteSettings?.manual_account_number && <CopyButton value={siteSettings.manual_account_number} />}
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className={labelCls}>Quick amount</label>
                    <div className="grid grid-cols-3 gap-2">
                      {PRESET_AMOUNTS.map((a) => (
                        <button
                          key={a}
                          type="button"
                          onClick={() => { setTopupAmount(a.toString()); setTopupError(''); }}
                          className={`cursor-pointer rounded-xl border py-2.5 px-2 font-mono text-xs font-semibold tabular-nums transition-colors ${
                            topupAmount === a.toString()
                              ? 'border-primary bg-blue-50 text-primary dark:border-[#6fa8ff] dark:bg-[#3d6bff]/12 dark:text-[#9cc2ff]'
                              : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50 dark:border-white/9 dark:bg-white/3 dark:text-[#c3cbdb] dark:hover:border-white/20 dark:hover:bg-white/6'
                          }`}
                        >
                          ₦{a.toLocaleString()}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="topup-amount-manual" className={labelCls}>Transfer amount (₦)</label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400 dark:text-[#6b7386]">₦</span>
                      <input
                        id="topup-amount-manual"
                        type="number"
                        min="500"
                        placeholder="5000"
                        value={topupAmount}
                        onChange={(e) => { setTopupAmount(e.target.value); setTopupError(''); }}
                        className={`${amountInput} tabular-nums`}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelCls}>Payment screenshot / receipt</label>
                    <input
                      type="file"
                      ref={fileInputRef}
                      accept="image/jpeg,image/png,application/pdf"
                      className="hidden"
                      onChange={(e) => { const f = e.target.files?.[0]; if (f) setProofFile(f); }}
                    />
                    <div
                      onClick={() => fileInputRef.current?.click()}
                      className="cursor-pointer rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/60 p-4 text-center transition-colors hover:border-[#3d6bff] dark:border-white/9 dark:bg-white/2 dark:hover:border-[#6fa8ff]"
                    >
                      {proofFile ? (
                        <div className="flex flex-col items-center py-1">
                          <Check size={22} strokeWidth={2.2} className="mb-1 text-emerald-600 dark:text-[#3ee6b4]" aria-hidden="true" />
                          <span className="max-w-full truncate px-2 text-xs font-semibold">{proofFile.name}</span>
                          <span className="mt-1 text-[11px] font-medium text-primary dark:text-[#8ab4ff]">Click to change</span>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center py-2">
                          <svg className="mb-1.5 h-7 w-7 text-slate-400 dark:text-[#6b7386]" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                          </svg>
                          <span className="text-xs font-semibold">Click to upload transfer receipt</span>
                          <span className="mt-0.5 text-[11px] text-slate-400 dark:text-[#6b7386]">JPG, PNG, PDF up to 5MB</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {topupError && (
                    <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700 dark:border-[#ff5a52]/25 dark:bg-[#ff5a52]/10 dark:text-[#ffb3ad]">
                      {topupError}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleManualTopup}
                    disabled={topupLoading || !topupAmount || !proofFile}
                    className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary py-3.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-primary-hover active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {topupLoading ? (
                      <>
                        <span className="h-4 w-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                        <span>Submitting…</span>
                      </>
                    ) : (
                      'Submit proof for approval'
                    )}
                  </button>
                </div>
              )}

              {/* CRYPTO */}
              {topupMethod === 'crypto' && siteSettings?.crypto_enabled !== false && !topupSuccess && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-white/[0.07] dark:bg-white/4">
                    {(['binance_pay', 'on_chain'] as CryptoMethod[]).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => {
                          setCryptoMethod(m);
                          setCryptoStep(1);
                          setTopupError('');
                          setCryptoReferenceId('');
                          setCryptoProofFile(null);
                        }}
                        className={`h-8 cursor-pointer rounded-lg text-xs font-semibold transition-colors ${
                          cryptoMethod === m
                            ? 'bg-white text-slate-900 shadow-xs dark:bg-[#1a2135] dark:text-white'
                            : 'text-slate-500 hover:text-slate-800 dark:text-[#8a94a8] dark:hover:text-white'
                        }`}
                      >
                        {m === 'binance_pay' ? 'Binance Pay' : 'On-chain'}
                      </button>
                    ))}
                  </div>

                  <div>
                    <label htmlFor="topup-amount-crypto" className={labelCls}>Amount (USDT)</label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400 dark:text-[#6b7386]">$</span>
                      <input
                        id="topup-amount-crypto"
                        type="number"
                        min="2"
                        step="0.01"
                        placeholder="10"
                        value={topupAmount}
                        onChange={(e) => { setTopupAmount(e.target.value); setTopupError(''); }}
                        className={`${amountInput} tabular-nums`}
                      />
                    </div>
                    <p className="mt-1.5 text-[11px] text-slate-400 dark:text-[#6b7386]">Min $2 USDT</p>
                  </div>

                  {cryptoMethod === 'binance_pay' && (
                    <div className="space-y-3.5">
                      {cryptoStep === 1 ? (
                        <>
                          <div className="space-y-3 rounded-xl border border-amber-200/70 bg-amber-50/50 p-4 dark:border-[#ffcf6b]/25 dark:bg-[#ffcf6b]/8">
                            <div>
                              <p className="text-xs font-semibold text-amber-800 dark:text-[#ffd98a]">Binance Pay ID</p>
                              <div className="mt-1 flex items-center justify-between gap-2">
                                <span className="rounded-lg border border-amber-200 bg-white px-3 py-1.5 font-mono text-sm font-semibold text-slate-900 dark:border-[#ffcf6b]/25 dark:bg-white/4 dark:text-[#eef1f7]">
                                  {siteSettings?.binance_pay_id || 'Not configured'}
                                </span>
                                {siteSettings?.binance_pay_id && <CopyButton value={siteSettings.binance_pay_id} />}
                              </div>
                            </div>
                            {siteSettings?.binance_pay_qr && (
                              <div className="pt-2 text-center">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={siteSettings.binance_pay_qr}
                                  alt="Binance Pay QR"
                                  className="mx-auto h-32 w-32 rounded-xl border border-slate-200 bg-white object-contain p-1 dark:border-white/9"
                                />
                              </div>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => setShowConfirmModal(true)}
                            disabled={!topupAmount || parseFloat(topupAmount) < 2}
                            className="w-full cursor-pointer rounded-xl bg-amber-500 py-3 text-xs font-semibold text-slate-950 shadow-sm transition-colors hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            I&apos;ve completed the payment
                          </button>
                        </>
                      ) : (
                        <>
                          <div>
                            <label htmlFor="crypto-binance-order" className={labelCls}>Binance order ID</label>
                            <input
                              id="crypto-binance-order"
                              type="text"
                              placeholder="e.g. 123456789012"
                              value={cryptoReferenceId}
                              onChange={(e) => { setCryptoReferenceId(e.target.value); setTopupError(''); }}
                              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 font-mono text-xs text-slate-900 placeholder:text-slate-400 transition-colors focus:border-primary focus:bg-white focus:outline-none focus:ring-4 focus:ring-primary/10 dark:border-white/9 dark:bg-white/3 dark:text-[#eef1f7] dark:placeholder:text-[#5f687c] dark:focus:border-[#6fa8ff]"
                            />
                            <p className="mt-1.5 text-[11px] text-slate-400 dark:text-[#6b7386]">Found in Binance app → Pay → Order history</p>
                          </div>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => setCryptoStep(1)}
                              className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-white/9 dark:bg-white/4 dark:text-[#c3cbdb] dark:hover:bg-white/8"
                            >
                              Back
                            </button>
                            <button
                              type="button"
                              onClick={handleCryptoSubmit}
                              disabled={topupLoading || !cryptoReferenceId.trim()}
                              className="flex-1 cursor-pointer rounded-xl bg-amber-500 py-2.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-400 disabled:opacity-50"
                            >
                              {topupLoading ? 'Submitting…' : 'Verify payment'}
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  )}

                  {cryptoMethod === 'on_chain' && (
                    <div className="space-y-3.5">
                      <div className="grid grid-cols-3 gap-1.5">
                        {(Object.entries(TOKEN_LABELS) as [CryptoToken, typeof TOKEN_LABELS[CryptoToken]][]).map(([key, meta]) => (
                          <button
                            key={key}
                            type="button"
                            onClick={() => setCryptoToken(key)}
                            className={`rounded-xl border px-1 py-2 text-[11px] font-semibold transition-colors ${
                              cryptoToken === key
                                ? `${meta.bg} ${meta.color} dark:border-white/20 dark:bg-white/8 dark:text-white`
                                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-white/9 dark:bg-white/3 dark:text-[#a6b0c3] dark:hover:bg-white/6'
                            }`}
                          >
                            {meta.label}
                          </button>
                        ))}
                      </div>

                      <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-white/[0.07] dark:bg-[#121828]/70">
                        <div className="flex justify-between gap-3 text-xs">
                          <span className="text-slate-500 dark:text-[#8a94a8]">Network</span>
                          <span className="font-semibold">{TOKEN_LABELS[cryptoToken].network}</span>
                        </div>
                        <div>
                          <span className="mb-1 block text-xs text-slate-500 dark:text-[#8a94a8]">Wallet address</span>
                          <div className="flex items-center justify-between gap-2">
                            <span className="flex-1 truncate rounded-lg border border-slate-200 bg-white px-2 py-1 font-mono text-[11px] text-slate-900 dark:border-white/8 dark:bg-white/4 dark:text-[#dde3ee]">
                              {activeWalletAddress() || 'Not configured'}
                            </span>
                            {activeWalletAddress() && <CopyButton value={activeWalletAddress()} />}
                          </div>
                        </div>
                      </div>

                      <div>
                        <label htmlFor="crypto-txid" className={labelCls}>Transaction ID (TXID)</label>
                        <input
                          id="crypto-txid"
                          type="text"
                          placeholder="Paste TXID from wallet…"
                          value={cryptoReferenceId}
                          onChange={(e) => { setCryptoReferenceId(e.target.value); setTopupError(''); }}
                          className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 font-mono text-xs text-slate-900 placeholder:text-slate-400 transition-colors focus:border-primary focus:bg-white focus:outline-none focus:ring-4 focus:ring-primary/10 dark:border-white/9 dark:bg-white/3 dark:text-[#eef1f7] dark:placeholder:text-[#5f687c] dark:focus:border-[#6fa8ff]"
                        />
                      </div>

                      <div>
                        <label className={labelCls}>Transaction screenshot</label>
                        <input
                          type="file"
                          ref={cryptoFileInputRef}
                          accept="image/jpeg,image/png"
                          className="hidden"
                          onChange={(e) => { const f = e.target.files?.[0]; if (f) setCryptoProofFile(f); }}
                        />
                        <div
                          onClick={() => cryptoFileInputRef.current?.click()}
                          className="cursor-pointer rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/60 p-3 text-center transition-colors hover:border-[#3d6bff] dark:border-white/9 dark:bg-white/2 dark:hover:border-[#6fa8ff]"
                        >
                          {cryptoProofFile ? (
                            <span className="block truncate text-xs font-semibold">{cryptoProofFile.name}</span>
                          ) : (
                            <span className="text-xs font-medium text-slate-500 dark:text-[#8a94a8]">Click to upload screenshot</span>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleCryptoSubmit}
                        disabled={topupLoading || !cryptoReferenceId.trim() || !cryptoProofFile}
                        className="w-full cursor-pointer rounded-xl bg-primary py-3 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {topupLoading ? 'Submitting…' : 'Submit for admin review'}
                      </button>
                    </div>
                  )}

                  {topupError && (
                    <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700 dark:border-[#ff5a52]/25 dark:bg-[#ff5a52]/10 dark:text-[#ffb3ad]">
                      {topupError}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </Modal>

      {/* Binance confirmation modal */}
      <Modal
        open={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        labelledBy="binance-confirm-title"
        showClose={false}
        panelClassName="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-[0_32px_80px_-24px_rgba(15,23,42,0.4)] dark:border-white/9 dark:bg-[#0d111c] dark:text-[#eef1f7]"
      >
        <h3 id="binance-confirm-title" className="text-base font-semibold">Confirm Binance transfer</h3>
        <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-[#8a94a8]">
          Make sure you have sent <span className="font-semibold text-amber-600 dark:text-[#ffcf6b]">${topupAmount} USDT</span> to the Binance Pay ID before proceeding.
        </p>
        <div className="mt-5 flex gap-2.5">
          <button
            type="button"
            onClick={() => setShowConfirmModal(false)}
            className="flex-1 cursor-pointer rounded-xl border border-slate-200 bg-white py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-white/9 dark:bg-white/4 dark:text-[#c3cbdb] dark:hover:bg-white/8"
          >
            Go back
          </button>
          <button
            type="button"
            onClick={() => { setShowConfirmModal(false); setCryptoStep(2); }}
            className="flex-1 cursor-pointer rounded-xl bg-amber-500 py-2.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-400"
          >
            Yes, I&apos;ve paid
          </button>
        </div>
      </Modal>

      {/* Transaction detail modal */}
      <Modal
        open={!!selectedTx}
        onClose={() => setSelectedTx(null)}
        labelledBy="tx-receipt-title"
        panelClassName="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-[0_32px_80px_-24px_rgba(15,23,42,0.4)] dark:border-white/9 dark:bg-[#0d111c] dark:text-[#eef1f7]"
      >
        {selectedTx && (
          <>
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3 dark:border-white/[0.07]">
              <span id="tx-receipt-title" className="font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-500 dark:text-[#8a94a8]">
                Receipt
              </span>
              {getStatusBadge(selectedTx.status)}
            </div>

            <div className="space-y-1 py-4 text-center">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-500 dark:text-[#8a94a8]">
                Transaction amount
              </p>
              <p className="font-mono text-3xl font-bold tabular-nums text-slate-900 dark:text-[#eef1f7]">
                {parseFloat(selectedTx.amount) >= 0 ? '+' : ''}{formatCurrency(selectedTx.amount)}
              </p>
              <p className="text-xs capitalize text-slate-400 dark:text-[#6b7386]">{selectedTx.type}</p>
            </div>

            <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs dark:border-white/[0.07] dark:bg-[#121828]/70">
              <div className="flex justify-between gap-3">
                <span className="text-slate-500 dark:text-[#8a94a8]">Date</span>
                <span className="font-semibold tabular-nums">{formatDate(selectedTx.created_at)}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-slate-500 dark:text-[#8a94a8]">Balance after</span>
                <span className="font-mono font-semibold tabular-nums">{formatCurrency(selectedTx.balance_after)}</span>
              </div>
              {selectedTx.payment_gateway && (
                <div className="flex justify-between gap-3">
                  <span className="text-slate-500 dark:text-[#8a94a8]">Gateway</span>
                  <span className="font-semibold capitalize">{selectedTx.payment_gateway}</span>
                </div>
              )}
              {selectedTx.payment_reference && (
                <div className="flex items-center justify-between gap-2 border-t border-slate-200/70 pt-2.5 dark:border-white/[0.07]">
                  <span className="text-slate-500 dark:text-[#8a94a8]">Reference</span>
                  <div className="flex items-center gap-1.5">
                    <span className="max-w-32.5 truncate font-mono text-[11px] text-slate-700 dark:text-[#c3cbdb]">
                      {selectedTx.payment_reference}
                    </span>
                    <CopyButton value={selectedTx.payment_reference} />
                  </div>
                </div>
              )}
            </div>

            <div className="mt-3 rounded-xl border border-slate-200 bg-white p-3 text-xs dark:border-white/[0.07] dark:bg-white/3">
              <span className="mb-0.5 block font-semibold text-slate-700 dark:text-[#c3cbdb]">Description</span>
              <p className="leading-relaxed text-slate-600 dark:text-[#a6b0c3]">{selectedTx.description}</p>
            </div>

            <button
              type="button"
              onClick={() => setSelectedTx(null)}
              className="mt-4 w-full cursor-pointer rounded-xl border border-slate-200 bg-white py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-white/9 dark:bg-white/4 dark:text-[#c3cbdb] dark:hover:bg-white/8"
            >
              Close
            </button>
          </>
        )}
      </Modal>
    </div>
  );
}
