'use client';

import Image from 'next/image';

import React, { useState, useEffect, useCallback } from 'react';
import { CircleDollarSign, Globe, RefreshCw, Save, Search, ShieldCheck, Smartphone, TrendingUp } from 'lucide-react';
import { OTPOrder, adminOtpApi } from '@/lib/api';
import { getToken } from '@/lib/tokenStore';
import { formatCurrency, formatDate } from '@/lib/utils';
import {
  AdminEmpty,
  AdminPageHeader,
  AdminSkeleton,
  AdminStatCard,
  adminCard,
  adminField,
  adminFocus,
  adminGhostBtn,
  adminLabel,
  adminPrimaryBtn,
  adminTd,
  adminTh,
} from '@/components/admin/ui/Kit';

const OTP_STATUS_LIST = [
  { value: '', label: 'All' },
  { value: 'RECEIVED', label: 'Received' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'EXPIRED', label: 'Expired' },
  { value: 'CANCELED', label: 'Canceled' },
];

// Status filter pill group
function StatusFilter({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none" role="group" aria-label="Filter orders by status">
      {OTP_STATUS_LIST.map((s) => {
        const selected = value === s.value;
        return (
          <button
            key={s.value || 'all'}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(s.value)}
            className={`inline-flex h-8 shrink-0 cursor-pointer items-center rounded-lg border px-3 text-xs font-semibold transition-colors ${adminFocus} ${
              selected
                ? 'border-transparent bg-slate-900 text-white dark:bg-white dark:text-[#0a0e19]'
                : 'border-slate-200 bg-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900 dark:border-white/8 dark:text-[#9aa3b5] dark:hover:border-white/20 dark:hover:text-white'
            }`}
          >
            {s.label}
          </button>
        );
      })}
    </div>
  );
}

// Clean SVG Country Flag with code badge fallback
function CountryFlag({
  code,
  name,
  className = 'w-5 h-3.5',
}: {
  code: string;
  name?: string;
  className?: string;
}) {
  const [imgError, setImgError] = useState(false);
  const lc = (code || '').toLowerCase();

  if (imgError || !code) {
    return (
      <span className="font-mono font-bold text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 shrink-0">
        {code}
      </span>
    );
  }

  return (
    <Image
      src={`/flags/${lc}.svg`}
      alt={name || code}
      width={20}
      height={14}
      onError={() => setImgError(true)}
      className={`${className} object-cover rounded-xs border border-slate-200/80 shrink-0 shadow-2xs`}
      loading="lazy"
      unoptimized
    />
  );
}

export default function AdminOTPPage() {
  const [balanceData, setBalanceData] = useState<{ username: string; balance: number; currency: string } | null>(null);
  const [orders, setOrders] = useState<OTPOrder[]>([]);
  const [analytics, setAnalytics] = useState<{
    total_orders: number;
    received_count: number;
    refunded_count: number;
    success_rate: number;
    total_profit: number;
  }>({
    total_orders: 0,
    received_count: 0,
    refunded_count: 0,
    success_rate: 0,
    total_profit: 0,
  });

  // Settings form state
  const [apiKey, setApiKey] = useState('');
  const [baseUrl, setBaseUrl] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [markupPct, setMarkupPct] = useState('30.00');
  const [minMargin, setMinMargin] = useState('150.00');
  const [lowBalanceThreshold, setLowBalanceThreshold] = useState('15000.00');

  const [savingSettings, setSavingSettings] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Search & Filtering
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [refreshingBalance, setRefreshingBalance] = useState(false);

  // Load Settings and Upstream Balance
  const loadSettingsAndBalance = useCallback(async () => {
    const token = getToken() || '';
    try {
      const sRes = await adminOtpApi.getSettings(token);
      if (sRes.data) {
        setApiKey(sRes.data.api_key || '');
        setBaseUrl(sRes.data.base_url || 'https://zapotp.com/account/api/v1');
        setIsActive(sRes.data.is_active);
        setMarkupPct(String(sRes.data.markup_percentage));
        setMinMargin(String(sRes.data.min_margin));
        setLowBalanceThreshold(String(sRes.data.low_balance_threshold));
      }

      setRefreshingBalance(true);
      const bRes = await adminOtpApi.getBalance(token);
      if (bRes.data?.data) {
        setBalanceData(bRes.data.data);
      }
    } catch (err) {
      console.error('Error loading admin OTP data:', err);
    } finally {
      setRefreshingBalance(false);
    }
  }, []);

  // Load Orders
  const loadOrders = useCallback(async () => {
    setLoadingOrders(true);
    const token = getToken() || '';
    try {
      const res = await adminOtpApi.getOrders(
        {
          search: searchQuery || undefined,
          status: statusFilter || undefined,
        },
        token
      );
      if (res.data) {
        setOrders(res.data.results || []);
        if (res.data.analytics) {
          setAnalytics(res.data.analytics);
        }
      }
    } catch (err) {
      console.error('Error loading admin OTP orders:', err);
    } finally {
      setLoadingOrders(false);
    }
  }, [searchQuery, statusFilter]);

  useEffect(() => {
    loadSettingsAndBalance();
    loadOrders();
  }, [loadSettingsAndBalance, loadOrders]);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setSaveSuccess(false);
    setSaveError(null);

    const token = getToken() || '';
    try {
      const res = await adminOtpApi.updateSettings(
        {
          api_key: apiKey,
          base_url: baseUrl,
          is_active: isActive,
          markup_percentage: markupPct,
          min_margin: minMargin,
          low_balance_threshold: lowBalanceThreshold,
        },
        token
      );

      if (res.error) {
        setSaveError(res.error);
      } else if (res.data) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      }
    } catch (err: unknown) {
      setSaveError(err instanceof Error ? err.message : 'Failed to save settings.');
    } finally {
      setSavingSettings(false);
    }
  };

  return (
    <div className="animate-in fade-in space-y-6 pb-12 text-slate-900 duration-200 dark:text-[#eef1f7]">
      <AdminPageHeader
        title="Virtual numbers management"
        description="Configure upstream ZapOTP connectivity, profit markups, and monitor global verification orders."
        actions={
          <button
            type="button"
            onClick={loadSettingsAndBalance}
            disabled={refreshingBalance}
            className={`${adminGhostBtn} ${adminFocus}`}
          >
            <RefreshCw size={14} strokeWidth={2} className={refreshingBalance ? 'animate-spin' : ''} aria-hidden="true" />
            Sync upstream float
          </button>
        }
      />

      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <AdminStatCard
          label="ZapOTP float"
          value={balanceData ? formatCurrency(balanceData.balance) : '₦0.00'}
          hint={`Alert threshold ${formatCurrency(Number(lowBalanceThreshold || 15000))}`}
          icon={CircleDollarSign}
          tone="mint"
        />
        <AdminStatCard
          label="Numbers rented"
          value={analytics.total_orders.toLocaleString()}
          hint={`${analytics.received_count} delivered · ${analytics.refunded_count} refunded`}
          icon={Smartphone}
          tone="blue"
        />
        <AdminStatCard
          label="Success rate"
          value={`${analytics.success_rate}%`}
          hint="Completed without expiration"
          icon={ShieldCheck}
          tone="amber"
        />
        <AdminStatCard
          label="Net profit"
          value={formatCurrency(analytics.total_profit)}
          hint="User charge minus ZapOTP cost"
          icon={TrendingUp}
          tone="violet"
        />
      </div>

      {/* Settings */}
      <section className={`${adminCard} p-5 sm:p-6`}>
        <div className="mb-5 flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-primary dark:bg-[#3d6bff]/15 dark:text-[#8ab4ff]">
            <Globe size={17} strokeWidth={1.9} aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-sm font-semibold">ZapOTP provider &amp; pricing engine</h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-[#8a94a8]">
              Wholesale connectivity, margin floor, and availability switch.
            </p>
          </div>
        </div>

        <form onSubmit={handleSaveSettings} className="space-y-6">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label htmlFor="otp-api-key" className={adminLabel}>ZapOTP bearer API key</label>
              <input
                id="otp-api-key"
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="Enter your ZapOTP API bearer token…"
                className={`${adminField} h-11 font-mono`}
              />
              <p className="mt-1.5 text-[11px] text-slate-400 dark:text-[#6b7386]">Obtained from zapotp.com/account/api_docs</p>
            </div>

            <div>
              <label htmlFor="otp-base-url" className={adminLabel}>ZapOTP base API URL</label>
              <input
                id="otp-base-url"
                type="text"
                value={baseUrl}
                onChange={(e) => setBaseUrl(e.target.value)}
                placeholder="https://zapotp.com/account/api/v1"
                className={`${adminField} h-11 font-mono`}
              />
            </div>

            <div>
              <label htmlFor="otp-markup" className={adminLabel}>Markup percentage (%)</label>
              <div className="relative">
                <input
                  id="otp-markup"
                  type="number"
                  step="0.01"
                  min="0"
                  value={markupPct}
                  onChange={(e) => setMarkupPct(e.target.value)}
                  className={`${adminField} h-11 pr-9 font-mono tabular-nums`}
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400 dark:text-[#6b7386]">%</span>
              </div>
              <p className="mt-1.5 text-[11px] text-slate-400 dark:text-[#6b7386]">30.00 adds a +30% margin on base wholesale cost.</p>
            </div>

            <div>
              <label htmlFor="otp-min-margin" className={adminLabel}>Minimum margin floor (₦)</label>
              <div className="relative">
                <input
                  id="otp-min-margin"
                  type="number"
                  step="1"
                  min="0"
                  value={minMargin}
                  onChange={(e) => setMinMargin(e.target.value)}
                  className={`${adminField} h-11 pr-9 font-mono tabular-nums`}
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400 dark:text-[#6b7386]">₦</span>
              </div>
              <p className="mt-1.5 text-[11px] text-slate-400 dark:text-[#6b7386]">Guarantees a floor of ₦150 profit per number.</p>
            </div>

            <div>
              <label htmlFor="otp-low-threshold" className={adminLabel}>Low balance alert threshold (₦)</label>
              <div className="relative">
                <input
                  id="otp-low-threshold"
                  type="number"
                  step="500"
                  min="0"
                  value={lowBalanceThreshold}
                  onChange={(e) => setLowBalanceThreshold(e.target.value)}
                  className={`${adminField} h-11 pr-9 font-mono tabular-nums`}
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400 dark:text-[#6b7386]">₦</span>
              </div>
              <p className="mt-1.5 text-[11px] text-slate-400 dark:text-[#6b7386]">
                Fires an admin notification when upstream float falls below this amount.
              </p>
            </div>

            <div className="flex items-center gap-3 md:pt-6">
              <input
                type="checkbox"
                id="is_active_toggle"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-5 w-5 cursor-pointer rounded accent-primary dark:accent-[#3d6bff]"
              />
              <label htmlFor="is_active_toggle" className="cursor-pointer text-sm font-medium">
                Enable Virtual Numbers service for users
              </label>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 border-t border-slate-100 pt-4 dark:border-white/6">
            <button type="submit" disabled={savingSettings} className={`${adminPrimaryBtn} h-10 ${adminFocus}`}>
              <Save size={14} strokeWidth={2} aria-hidden="true" />
              {savingSettings ? 'Saving…' : 'Save configuration'}
            </button>

            {saveSuccess && (
              <span role="status" className="text-xs font-semibold text-emerald-600 dark:text-[#3ee6b4]">
                Saved successfully
              </span>
            )}
            {saveError && (
              <span role="alert" className="text-xs font-semibold text-rose-600 dark:text-[#ff8c84]">
                {saveError}
              </span>
            )}
          </div>
        </form>
      </section>

      {/* Orders table */}
      <section className={`${adminCard} overflow-hidden`}>
        <div className="space-y-4 border-b border-slate-100 p-4 sm:p-5 dark:border-white/6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold">Global virtual number orders</h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-[#8a94a8]">
                Audit history of customer rentals, verification codes, costs, and profit.
              </p>
            </div>
            <span className="rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-slate-600 dark:border-white/8 dark:bg-white/5 dark:text-[#a6b0c3]">
              {orders.length} rows
            </span>
          </div>

          <form
            className="flex flex-col gap-3 lg:flex-row lg:items-center"
            onSubmit={(e) => {
              e.preventDefault();
              loadOrders();
            }}
          >
            <div className="relative min-w-0 flex-1 lg:max-w-sm">
              <Search
                size={14}
                strokeWidth={2}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-[#6b7386]"
                aria-hidden="true"
              />
              <label htmlFor="otp-admin-search" className="sr-only">Search virtual number orders</label>
              <input
                id="otp-admin-search"
                type="text"
                placeholder="Search user, number, order ID…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`${adminField} pl-9`}
              />
            </div>
            <StatusFilter
              value={statusFilter}
              onChange={(val) => {
                setStatusFilter(val);
                setTimeout(loadOrders, 50);
              }}
            />
            <button type="submit" className={`${adminPrimaryBtn} shrink-0 self-start lg:self-auto ${adminFocus}`}>
              Filter
            </button>
          </form>
        </div>

        {loadingOrders ? (
          <div className="p-4 sm:p-5">
            <AdminSkeleton rows={5} className="h-12" />
          </div>
        ) : orders.length === 0 ? (
          <div className="p-4 sm:p-5">
            <AdminEmpty
              icon={Smartphone}
              title="No virtual number orders found"
              hint="Try clearing the search query or status filter."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-260 text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50/80 dark:border-white/[0.07] dark:bg-white/2">
                <tr>
                  <th className={adminTh}>User</th>
                  <th className={adminTh}>Service &amp; country</th>
                  <th className={adminTh}>Phone number</th>
                  <th className={adminTh}>Code</th>
                  <th className={adminTh}>Cost</th>
                  <th className={adminTh}>User charge</th>
                  <th className={adminTh}>Profit</th>
                  <th className={adminTh}>Status</th>
                  <th className={adminTh}>Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/6">
                {orders.map((o) => (
                  <tr key={o.id} className="transition-colors hover:bg-slate-50/70 dark:hover:bg-white/2.5">
                    <td className={adminTd}>
                      <p className="font-semibold text-slate-900 dark:text-[#eef1f7]">{o.user_username || 'User'}</p>
                      <p className="mt-0.5 text-[11px] text-slate-400 dark:text-[#6b7386]">{o.user_email}</p>
                    </td>
                    <td className={adminTd}>
                      <div className="flex items-center gap-2">
                        <CountryFlag code={o.country} className="h-3.5 w-5" />
                        <span className="font-semibold text-slate-800 dark:text-[#dde3ee]">{o.service_name}</span>
                        <span className="font-mono text-[10px] font-semibold uppercase text-slate-400 dark:text-[#6b7386]">
                          {o.country}
                        </span>
                      </div>
                    </td>
                    <td className={`${adminTd} whitespace-nowrap font-mono text-slate-700 dark:text-[#c3cbdb]`}>{o.phone_number}</td>
                    <td className={adminTd}>
                      {o.sms_code ? (
                        <span className="rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-mono font-semibold text-emerald-700 dark:border-[#3ee6b4]/25 dark:bg-[#3ee6b4]/10 dark:text-[#7ff0cd]">
                          {o.sms_code}
                        </span>
                      ) : (
                        <span className="text-slate-400 dark:text-[#6b7386]">—</span>
                      )}
                    </td>
                    <td className={`${adminTd} whitespace-nowrap font-mono tabular-nums text-slate-500 dark:text-[#8a94a8]`}>
                      {formatCurrency(o.provider_cost || 0)}
                    </td>
                    <td className={`${adminTd} whitespace-nowrap font-mono font-semibold tabular-nums text-slate-800 dark:text-[#dde3ee]`}>
                      {formatCurrency(o.user_charge)}
                    </td>
                    <td className={`${adminTd} whitespace-nowrap font-mono font-semibold tabular-nums text-emerald-600 dark:text-[#3ee6b4]`}>
                      +{formatCurrency(o.profit || 0)}
                    </td>
                    <td className={adminTd}>
                      {o.status === 'RECEIVED' ? (
                        <span className="status-pill status-completed">Received</span>
                      ) : o.status === 'PENDING' ? (
                        <span className="status-pill status-pending">Pending</span>
                      ) : (
                        <span className="status-pill status-canceled">{o.formatted_status || o.status}</span>
                      )}
                    </td>
                    <td className={`${adminTd} whitespace-nowrap tabular-nums text-slate-400 dark:text-[#6b7386]`}>
                      {formatDate(o.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
