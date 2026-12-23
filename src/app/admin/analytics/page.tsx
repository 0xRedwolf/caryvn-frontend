'use client';

import Image from 'next/image';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { adminApi } from '@/lib/api';
import { formatCurrency, formatCompactCurrency } from '@/lib/utils';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  BarChart3,
  CircleDollarSign,
  CreditCard,
  Globe,
  Layers,
  LineChart,
  RefreshCw,
  Server,
  ShoppingBag,
  Smartphone,
  TrendingUp,
  Users,
  Wallet,
  Zap,
} from 'lucide-react';
import CustomSelect from '@/components/CustomSelect';
import {
  AdminEmpty,
  AdminPageHeader,
  AdminSkeleton,
  AdminStatCard,
  AdminTabs,
  adminCard,
  adminFocus,
  adminGhostBtn,
  adminPrimaryBtn,
} from '@/components/admin/ui/Kit';

const AreaChart = dynamic(() => import('recharts').then((m) => m.AreaChart), { ssr: false });
const Area = dynamic(() => import('recharts').then((m) => m.Area), { ssr: false });
const XAxis = dynamic(() => import('recharts').then((m) => m.XAxis), { ssr: false });
const YAxis = dynamic(() => import('recharts').then((m) => m.YAxis), { ssr: false });
const CartesianGrid = dynamic(() => import('recharts').then((m) => m.CartesianGrid), { ssr: false });
const Tooltip = dynamic(() => import('recharts').then((m) => m.Tooltip), { ssr: false });
const ResponsiveContainer = dynamic(() => import('recharts').then((m) => m.ResponsiveContainer), { ssr: false });

interface AnalyticsData {
  summary: {
    total_revenue: number;
    total_profit: number;
    smm_revenue?: number;
    smm_profit?: number;
    otp_revenue?: number;
    otp_profit?: number;
    total_users: number;
    total_orders: number;
    smm_orders?: number;
    otp_orders?: number;
    active_orders: number;
    new_users_7d: number;
    revenue_trend: number;
    completion_rate: number;
    avg_order_value: number;
    total_deposits: number;
    web_orders?: number;
    api_orders?: number;
    web_revenue?: number;
    api_revenue?: number;
  };
  otp_metrics?: {
    total_orders: number;
    received_count: number;
    refunded_count: number;
    active_listening: number;
    success_rate: number;
    revenue: number;
    profit: number;
    popular_services?: {
      service_name: string;
      country: string;
      orders: number;
      received: number;
      revenue: number;
      profit: number;
    }[];
    revenue_chart?: { date: string; revenue: number; profit: number; orders: number }[];
  };
  revenue_chart: { date: string; revenue: number; profit: number; orders: number }[];
  combined_chart?: {
    date: string;
    revenue: number;
    profit: number;
    orders: number;
    smm_revenue?: number;
    smm_profit?: number;
    otp_revenue?: number;
    otp_profit?: number;
  }[];
  user_growth_chart: { date: string; users: number }[];
  popular_services: { name: string; platform: string; orders: number; revenue: number; profit: number }[];
  order_status: Record<string, number>;
  revenue_by_provider?: { provider: string; revenue: number; profit: number; orders: number }[];
  source_breakdown?: { source: string; orders: number; revenue: number }[];
  gateway_performance?: {
    gateway: string;
    name: string;
    initiated: number;
    completed: number;
    failed: number;
    pending: number;
    volume: number;
    total_volume: number;
    conversion_rate: number;
  }[];
  top_customers?: {
    id: string;
    email: string;
    name: string;
    orders: number;
    total_spend: number;
    total_profit: number;
  }[];
  platform_margins?: {
    platform: string;
    revenue: number;
    profit: number;
    orders: number;
    margin_rate: number;
  }[];
  service_refund_rates?: {
    service_name: string;
    category: string;
    total_orders: number;
    refunded_orders: number;
    refund_rate: number;
  }[];
  provider_runway?: {
    provider_id: number;
    name: string;
    currency: string;
    orders_7d: number;
    spend_7d_ngn: number;
    daily_burn_ngn: number;
  }[];
  api_metrics?: {
    total_orders: number;
    revenue: number;
    profit: number;
    completed_count: number;
    failed_count: number;
    success_rate: number;
    top_resellers?: {
      user_id: string;
      email: string;
      username: string;
      orders: number;
      total_spend: number;
      total_profit: number;
    }[];
    popular_services?: {
      name: string;
      category: string;
      orders: number;
      revenue: number;
      profit: number;
    }[];
  };
}

type TabId = 'overview' | 'smm' | 'otp';

const STATUS_COLORS: Record<string, string> = {
  completed: '#3d6bff',
  partial: '#3ee6b4',
  processing: '#ffcf6b',
  in_progress: '#ffcf6b',
  pending: '#8a94a8',
  canceled: '#ff5a52',
  cancelled: '#ff5a52',
  refunded: '#a07aff',
  failed: '#ff7f76',
};

const RANGE_OPTIONS = [
  { label: 'Last 7 days', days: 7 },
  { label: 'Last 14 days', days: 14 },
  { label: 'Last 30 days', days: 30 },
  { label: 'Last 90 days', days: 90 },
  { label: 'Last year', days: 365 },
];

const TABS: Array<{ id: TabId; label: string; icon: typeof BarChart3 }> = [
  { id: 'overview', label: 'Overview', icon: Layers },
  { id: 'smm', label: 'SMM boosts', icon: Zap },
  { id: 'otp', label: 'Virtual numbers', icon: Smartphone },
];

const cell = 'px-3 py-2.5 align-middle';
const headCell =
  'px-3 py-2.5 text-left font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500 dark:text-[#8a94a8]';
const neutralChip =
  'border-slate-200 bg-slate-100 text-slate-600 dark:border-white/9 dark:bg-white/5 dark:text-[#a6b0c3]';
const mintChip =
  'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-[#3ee6b4]/25 dark:bg-[#3ee6b4]/10 dark:text-[#7ff0cd]';
const roseChip =
  'border-rose-200 bg-rose-50 text-rose-700 dark:border-[#ff5a52]/25 dark:bg-[#ff5a52]/10 dark:text-[#ff7f76]';
const amberChip =
  'border-amber-200 bg-amber-50 text-amber-700 dark:border-[#ffcf6b]/25 dark:bg-[#ffcf6b]/10 dark:text-[#ffd98a]';
const violetChip =
  'border-purple-200 bg-purple-50 text-purple-700 dark:border-[#a07aff]/25 dark:bg-[#a07aff]/12 dark:text-[#c9b6ff]';

function chartTokens(isDark: boolean) {
  return {
    grid: isDark ? 'rgba(255,255,255,0.06)' : '#f1f5f9',
    axis: isDark ? '#6b7386' : '#94a3b8',
    blue: isDark ? '#6fa8ff' : '#2563eb',
    mint: isDark ? '#3ee6b4' : '#10b981',
    violet: isDark ? '#b9a2ff' : '#8b5cf6',
    tooltip: {
      backgroundColor: isDark ? '#121828' : '#ffffff',
      border: `1px solid ${isDark ? 'rgba(255,255,255,0.1)' : '#e2e8f0'}`,
      borderRadius: '12px',
      color: isDark ? '#eef1f7' : '#0f172a',
      fontSize: '12px',
      boxShadow: isDark
        ? '0 10px 25px -5px rgba(0, 0, 0, 0.6), 0 8px 10px -6px rgba(0, 0, 0, 0.5)'
        : '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
      padding: '8px 12px',
    },
  };
}

function CountryFlag({ code, name }: { code: string; name?: string }) {
  const [imgError, setImgError] = useState(false);
  const lc = (code || '').toLowerCase();

  if (imgError || !code) {
    return (
      <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-slate-700 dark:bg-white/6 dark:text-[#c3cbdb]">
        {code}
      </span>
    );
  }

  return (
    <Image
      src={`/flags/${lc}.svg`}
      alt={name || code}
      width={16}
      height={12}
      onError={() => setImgError(true)}
      className="h-3 w-4 shrink-0 rounded-xs border border-slate-200/80 object-cover dark:border-white/12"
      loading="lazy"
      unoptimized
    />
  );
}

function PanelHeader({
  icon: Icon,
  tone = 'blue',
  title,
  subtitle,
  right,
}: {
  icon: typeof BarChart3;
  tone?: 'blue' | 'mint' | 'amber' | 'rose' | 'violet' | 'cyan' | 'neutral';
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
}) {
  const toneMap: Record<string, string> = {
    blue: 'border-blue-100 bg-blue-50 text-primary dark:border-[#3d6bff]/25 dark:bg-[#3d6bff]/12 dark:text-[#8ab4ff]',
    mint: 'border-emerald-100 bg-emerald-50 text-emerald-600 dark:border-[#3ee6b4]/25 dark:bg-[#3ee6b4]/10 dark:text-[#3ee6b4]',
    amber: 'border-amber-100 bg-amber-50 text-amber-600 dark:border-[#ffcf6b]/25 dark:bg-[#ffcf6b]/10 dark:text-[#ffcf6b]',
    rose: 'border-rose-100 bg-rose-50 text-rose-600 dark:border-[#ff5a52]/25 dark:bg-[#ff5a52]/10 dark:text-[#ff7f76]',
    violet: 'border-purple-100 bg-purple-50 text-purple-600 dark:border-[#a07aff]/25 dark:bg-[#a07aff]/12 dark:text-[#c9b6ff]',
    cyan: 'border-cyan-200 bg-cyan-50 text-cyan-700 dark:border-[#5ad8ff]/25 dark:bg-[#5ad8ff]/10 dark:text-[#8fe6ff]',
    neutral: 'border-slate-200 bg-slate-100 text-slate-600 dark:border-white/8 dark:bg-white/5 dark:text-[#a6b0c3]',
  };
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3 dark:border-white/6">
      <div className="flex min-w-0 items-center gap-2.5">
        <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border ${toneMap[tone]}`}>
          <Icon size={15} strokeWidth={2} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-[#eef1f7]">{title}</h3>
          {subtitle && <p className="mt-0.5 text-[11px] text-slate-500 dark:text-[#8a94a8]">{subtitle}</p>}
        </div>
      </div>
      {right && <div className="flex shrink-0 items-center gap-2">{right}</div>}
    </div>
  );
}

function Delta({ pct, up = true }: { pct: number; up?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-0.5 rounded-md border px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums ${
        up ? mintChip : roseChip
      }`}
    >
      {up ? <TrendingUp size={11} strokeWidth={2.2} aria-hidden="true" /> : <ArrowUpRight size={11} strokeWidth={2.2} aria-hidden="true" className="rotate-90" />}
      {pct >= 0 ? '+' : ''}
      {pct}%
    </span>
  );
}

export default function AdminAnalyticsPage() {
  const { token } = useAuth();
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';
  const t = chartTokens(isDark);

  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [days, setDays] = useState(30);
  const [activeTab, setActiveTab] = useState<TabId>('overview');

  useEffect(() => {
    if (token) load(days);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, days]);

  async function load(selectedDays: number) {
    if (!token) return;
    setLoading(true);
    const result = await adminApi.getAnalytics(token, selectedDays);
    if (result.data) {
      setData(result.data as AnalyticsData);
    }
    setLoading(false);
  }

  if (loading) {
    return (
      <div className="space-y-5">
        <AdminPageHeader
          title="Analytics"
          description="Platform revenue telemetry, double-vertical unit economics and multi-service growth."
        />
        <AdminSkeleton rows={4} className="h-28" />
        <AdminSkeleton rows={1} className="h-72" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="space-y-5">
        <AdminPageHeader title="Analytics" description="Platform revenue telemetry & unit economics." />
        <div className={`${adminCard} p-5`}>
          <AdminEmpty
            icon={AlertTriangle}
            title="Failed to load analytics"
            hint="We couldn't fetch real-time operational telemetry."
            action={
              <button type="button" onClick={() => load(days)} className={`${adminPrimaryBtn} ${adminFocus} mt-2`}>
                <RefreshCw size={14} strokeWidth={2.1} aria-hidden="true" />
                Retry fetching
              </button>
            }
          />
        </div>
      </div>
    );
  }

  const { summary } = data;

  const statusEntries = Object.entries(data.order_status || {});
  const totalSmmOrders = statusEntries.reduce((s, [, v]) => s + v, 0);
  let angle = 0;
  const conicParts = statusEntries.map(([key, count]) => {
    const pct = totalSmmOrders > 0 ? (count / totalSmmOrders) * 100 : 0;
    const color = STATUS_COLORS[key] || '#8a94a8';
    const start = angle;
    angle += pct;
    return { key, count, pct, color, start };
  });
  const conicGradient =
    conicParts.length > 0
      ? `conic-gradient(${conicParts.map((p) => `${p.color} ${p.start.toFixed(1)}% ${(p.start + p.pct).toFixed(1)}%`).join(', ')})`
      : `conic-gradient(${isDark ? 'rgba(255,255,255,0.08)' : '#e2e8f0'} 0% 100%)`;

  const combinedRev = (summary.smm_revenue || 0) + (summary.otp_revenue || 0);
  const smmRevPct = combinedRev > 0 ? Math.round(((summary.smm_revenue || 0) / combinedRev) * 100) : 50;
  const otpRevPct = 100 - smmRevPct;
  const chartData = data.combined_chart && data.combined_chart.length > 0 ? data.combined_chart : data.revenue_chart;
  const currentRange = RANGE_OPTIONS.find((r) => r.days === days) ?? RANGE_OPTIONS[2];
  const channelTotal = (summary.web_orders ?? 0) + (summary.api_orders ?? 0);
  const webPct = channelTotal > 0 ? Math.round(((summary.web_orders ?? 0) / channelTotal) * 100) : 50;

  const formatDay = (v: unknown) =>
    new Date(String(v)).toLocaleDateString('en', { day: 'numeric', month: 'short' });

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Analytics"
        description="Platform revenue telemetry, double-vertical unit economics, and multi-service growth."
        actions={
          <>
            <div className="w-40">
              <CustomSelect
                value={days}
                onChange={(v) => setDays(Number(v))}
                options={RANGE_OPTIONS.map((r) => ({ value: r.days, label: r.label }))}
                placeholder={currentRange.label}
              />
            </div>
            <button
              type="button"
              onClick={() => load(days)}
              aria-label="Refresh telemetry"
              title="Refresh telemetry"
              className={`${adminGhostBtn} ${adminFocus} h-10 w-10 shrink-0 px-0!`}
            >
              <RefreshCw size={16} strokeWidth={2.1} aria-hidden="true" className={loading ? 'animate-spin' : ''} />
            </button>
          </>
        }
      />

      <AdminTabs label="Analytics view" value={activeTab} onChange={setActiveTab} tabs={TABS} />

      {activeTab === 'overview' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <AdminStatCard
              label="Gross platform revenue"
              value={
                <span title={formatCurrency(summary.total_revenue.toString())}>
                  {formatCompactCurrency(summary.total_revenue)}
                </span>
              }
              hint={`vs prior ${days}d`}
              icon={CircleDollarSign}
              tone="blue"
            />
            <AdminStatCard
              label="Net realized profit"
              value={
                <span title={formatCurrency(summary.total_profit.toString())}>
                  {formatCompactCurrency(summary.total_profit)}
                </span>
              }
              hint="Combined margin"
              icon={TrendingUp}
              tone="mint"
            />
            <AdminStatCard
              label="Total orders"
              value={summary.total_orders.toLocaleString()}
              hint={`${(summary.smm_orders || 0).toLocaleString()} SMM · ${(summary.otp_orders || 0).toLocaleString()} OTP`}
              icon={ShoppingBag}
              tone="violet"
            />
            <AdminStatCard
              label="Verified deposits"
              value={
                <span title={formatCurrency(summary.total_deposits.toString())}>
                  {formatCompactCurrency(summary.total_deposits)}
                </span>
              }
              hint="Lifetime user deposits"
              icon={Wallet}
              tone="amber"
            />
          </div>

          <div className={`${adminCard} space-y-4 p-5`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-[#eef1f7]">Service revenue distribution</h3>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-[#8a94a8]">
                  Proportional split across active vertical channels in the current window
                </p>
              </div>
              <Delta pct={summary.revenue_trend} up={summary.revenue_trend >= 0} />
            </div>

            <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-white/6">
              <div
                style={{ width: `${smmRevPct}%` }}
                className="h-full bg-primary transition-all duration-500 dark:bg-[#3d6bff]"
                title={`SMM: ${smmRevPct}%`}
              />
              <div
                style={{ width: `${otpRevPct}%` }}
                className="h-full bg-emerald-500 transition-all duration-500 dark:bg-[#3ee6b4]"
                title={`Virtual numbers: ${otpRevPct}%`}
              />
            </div>

            <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-white/[0.07] dark:bg-[#121828]/60">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-primary dark:bg-[#3d6bff]" />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-slate-900 dark:text-[#eef1f7]">Social media boosts (SMM)</p>
                    <p className="font-mono text-[10px] uppercase tracking-[0.06em] text-slate-500 dark:text-[#8a94a8]">
                      {(summary.smm_orders || 0).toLocaleString()} orders · {smmRevPct}%
                    </p>
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <p className="font-mono text-sm font-semibold tabular-nums text-slate-900 dark:text-[#eef1f7]" title={formatCurrency(summary.smm_revenue || 0)}>
                    {formatCompactCurrency(summary.smm_revenue || 0)}
                  </p>
                  <p className="font-mono text-[10px] font-semibold text-emerald-600 dark:text-[#3ee6b4]">
                    +{formatCompactCurrency(summary.smm_profit || 0)}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-white/[0.07] dark:bg-[#121828]/60">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-500 dark:bg-[#3ee6b4]" />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-slate-900 dark:text-[#eef1f7]">Virtual numbers (ZapOTP)</p>
                    <p className="font-mono text-[10px] uppercase tracking-[0.06em] text-slate-500 dark:text-[#8a94a8]">
                      {(summary.otp_orders || 0).toLocaleString()} rentals · {otpRevPct}%
                    </p>
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <p className="font-mono text-sm font-semibold tabular-nums text-slate-900 dark:text-[#eef1f7]" title={formatCurrency(summary.otp_revenue || 0)}>
                    {formatCompactCurrency(summary.otp_revenue || 0)}
                  </p>
                  <p className="font-mono text-[10px] font-semibold text-emerald-600 dark:text-[#3ee6b4]">
                    +{formatCompactCurrency(summary.otp_profit || 0)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className={`${adminCard} space-y-4 p-5`}>
            <PanelHeader
              icon={LineChart}
              title="Combined platform performance"
              subtitle="Aggregated daily revenue and profit across all services"
              right={
                <div className="flex items-center gap-4">
                  <span className="flex items-center gap-1.5 text-[11px] font-medium text-slate-600 dark:text-[#9aa3b5]">
                    <span className="inline-block h-2 w-2 rounded-full bg-primary dark:bg-[#6fa8ff]" />
                    Gross revenue
                  </span>
                  <span className="flex items-center gap-1.5 text-[11px] font-medium text-slate-600 dark:text-[#9aa3b5]">
                    <span className="inline-block h-2 w-2 rounded-full bg-emerald-500 dark:bg-[#3ee6b4]" />
                    Net profit
                  </span>
                </div>
              }
            />

            <div className="h-72 w-full">
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="gRevCombined" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={t.blue} stopOpacity={0.18} />
                        <stop offset="100%" stopColor={t.blue} stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="gProfCombined" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={t.mint} stopOpacity={0.16} />
                        <stop offset="100%" stopColor={t.mint} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke={t.grid} vertical={false} />
                    <XAxis dataKey="date" stroke={t.axis} fontSize={11} tickLine={false} axisLine={false} tickFormatter={formatDay} />
                    <YAxis stroke={t.axis} fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => formatCompactCurrency(Number(v))} />
                    <Tooltip
                      contentStyle={t.tooltip}
                      labelFormatter={(v) => new Date(String(v)).toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric' })}
                      formatter={(value, name) => [
                        formatCurrency(Number(value || 0)),
                        name === 'revenue' ? 'Combined revenue' : name === 'profit' ? 'Net profit' : String(name),
                      ]}
                    />
                    <Area type="monotone" dataKey="revenue" stroke={t.blue} strokeWidth={2.5} fill="url(#gRevCombined)" dot={false} />
                    <Area type="monotone" dataKey="profit" stroke={t.mint} strokeWidth={2.5} fill="url(#gProfCombined)" dot={false} />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center text-xs text-slate-400 dark:text-[#6b7386]">
                  No daily revenue data recorded for this time window
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <div className={`${adminCard} space-y-4 p-5`}>
              <PanelHeader
                icon={Users}
                tone="violet"
                title="User growth & signups"
                subtitle="Daily client onboarding rate"
                right={<span className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold ${violetChip}`}>+{summary.new_users_7d} this week</span>}
              />
              <div className="h-56">
                {data.user_growth_chart && data.user_growth_chart.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data.user_growth_chart} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="gUsers" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor={t.violet} stopOpacity={0.18} />
                          <stop offset="100%" stopColor={t.violet} stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke={t.grid} vertical={false} />
                      <XAxis dataKey="date" stroke={t.axis} fontSize={11} tickLine={false} axisLine={false} tickFormatter={formatDay} />
                      <YAxis stroke={t.axis} fontSize={11} tickLine={false} axisLine={false} />
                      <Tooltip
                        contentStyle={t.tooltip}
                        labelFormatter={(v) => new Date(String(v)).toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric' })}
                        formatter={(value) => [`${value} new signups`, 'Registrations']}
                      />
                      <Area type="monotone" dataKey="users" stroke={t.violet} strokeWidth={2} fill="url(#gUsers)" dot={false} />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex h-full items-center justify-center text-xs text-slate-400 dark:text-[#6b7386]">
                    No user registrations in this timeframe
                  </div>
                )}
              </div>
              <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-xs dark:border-white/6">
                <span className="text-slate-500 dark:text-[#8a94a8]">Total platform accounts</span>
                <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-[#eef1f7]">
                  {summary.total_users.toLocaleString()}
                </span>
              </div>
            </div>

            <div className={`${adminCard} flex flex-col justify-between gap-4 p-5`}>
              <PanelHeader
                icon={Globe}
                title="Placement channels"
                subtitle="Web dashboard vs automated API endpoints"
                right={
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-slate-500 dark:text-[#8a94a8]">
                    {channelTotal.toLocaleString()} total
                  </span>
                }
              />

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-blue-100 bg-blue-50/60 p-4 dark:border-[#3d6bff]/20 dark:bg-[#3d6bff]/10">
                  <div className="mb-2 flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-primary dark:bg-[#6fa8ff]" />
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-600 dark:text-[#9cc2ff]">
                      Web dashboard
                    </span>
                  </div>
                  <p className="font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-[#eef1f7]">
                    {(summary.web_orders ?? 0).toLocaleString()}
                  </p>
                  <p className="mt-1 font-mono text-xs font-semibold text-primary dark:text-[#9cc2ff]" title={formatCurrency(summary.web_revenue || 0)}>
                    {formatCompactCurrency(summary.web_revenue || 0)}
                  </p>
                </div>

                <div className="rounded-2xl border border-purple-100 bg-purple-50/60 p-4 dark:border-[#a07aff]/20 dark:bg-[#a07aff]/10">
                  <div className="mb-2 flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-purple-500 dark:bg-[#b9a2ff]" />
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-600 dark:text-[#c9b6ff]">
                      Developer API
                    </span>
                  </div>
                  <p className="font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-[#eef1f7]">
                    {(summary.api_orders ?? 0).toLocaleString()}
                  </p>
                  <p className="mt-1 font-mono text-xs font-semibold text-purple-600 dark:text-[#c9b6ff]" title={formatCurrency(summary.api_revenue || 0)}>
                    {formatCompactCurrency(summary.api_revenue || 0)}
                  </p>
                </div>
              </div>

              <div>
                <div className="flex h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-white/6">
                  <div className="bg-primary transition-all duration-500 dark:bg-[#3d6bff]" style={{ width: `${webPct}%` }} />
                  <div className="bg-purple-500 transition-all duration-500 dark:bg-[#a07aff]" style={{ width: `${100 - webPct}%` }} />
                </div>
                <div className="mt-2 flex justify-between font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-slate-500 dark:text-[#8a94a8]">
                  <span>Web clients ({webPct}%)</span>
                  <span>API integrations ({100 - webPct}%)</span>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-xs dark:border-white/6">
                <span className="text-slate-500 dark:text-[#8a94a8]">Average order size</span>
                <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-[#eef1f7]">
                  {formatCurrency(summary.avg_order_value)}
                </span>
              </div>
            </div>
          </div>

          {data.gateway_performance && data.gateway_performance.length > 0 && (
            <div className={`${adminCard} space-y-4 p-5`}>
              <PanelHeader
                icon={CreditCard}
                tone="mint"
                title="Payment gateway conversion funnel"
                subtitle="Real-time deposit checkout conversion rates & completed volume"
                right={
                  <span className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] ${mintChip}`}>
                    Live telemetry
                  </span>
                }
              />

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {data.gateway_performance.map((gw) => (
                  <div
                    key={gw.gateway}
                    className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-white/[0.07] dark:bg-[#121828]/60"
                  >
                    <div>
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <span className="truncate text-xs font-semibold text-slate-900 dark:text-[#eef1f7]">{gw.name}</span>
                        <span
                          className={`shrink-0 rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold tabular-nums ${
                            gw.conversion_rate >= 80 ? mintChip : gw.conversion_rate >= 50 ? amberChip : roseChip
                          }`}
                        >
                          {gw.conversion_rate}% conv.
                        </span>
                      </div>

                      <div className="mb-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/8">
                        <div
                          className={`h-1.5 rounded-full transition-all duration-500 ${
                            gw.conversion_rate >= 80 ? 'bg-emerald-500 dark:bg-[#3ee6b4]' : gw.conversion_rate >= 50 ? 'bg-amber-500 dark:bg-[#ffcf6b]' : 'bg-rose-500 dark:bg-[#ff5a52]'
                          }`}
                          style={{ width: `${Math.min(gw.conversion_rate, 100)}%` }}
                        />
                      </div>

                      <div className="mb-3 grid grid-cols-3 gap-1 rounded-xl border border-slate-100 bg-white p-2 text-center dark:border-white/6 dark:bg-white/3">
                        <div>
                          <span className="block font-mono text-[9px] font-semibold uppercase tracking-[0.06em] text-slate-400 dark:text-[#6b7386]">Initiated</span>
                          <span className="font-mono text-xs font-semibold tabular-nums text-slate-800 dark:text-[#eef1f7]">{gw.initiated}</span>
                        </div>
                        <div>
                          <span className="block font-mono text-[9px] font-semibold uppercase tracking-[0.06em] text-slate-400 dark:text-[#6b7386]">Success</span>
                          <span className="font-mono text-xs font-semibold tabular-nums text-emerald-600 dark:text-[#3ee6b4]">{gw.completed}</span>
                        </div>
                        <div>
                          <span className="block font-mono text-[9px] font-semibold uppercase tracking-[0.06em] text-slate-400 dark:text-[#6b7386]">Failed</span>
                          <span className="font-mono text-xs font-semibold tabular-nums text-rose-600 dark:text-[#ff7f76]">{gw.failed}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-slate-200/70 pt-2.5 text-xs dark:border-white/[0.07]">
                      <span className="text-[11px] text-slate-500 dark:text-[#8a94a8]">Completed volume</span>
                      <span className="font-mono font-semibold tabular-nums text-primary dark:text-[#9cc2ff]" title={formatCurrency(gw.volume.toString())}>
                        {formatCompactCurrency(gw.volume)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {data.top_customers && data.top_customers.length > 0 && (
            <div className={`${adminCard} space-y-4 p-5`}>
              <PanelHeader
                icon={Users}
                tone="amber"
                title="VIP clients leaderboard"
                subtitle="Top grossing customer accounts in the current window"
                right={
                  <Link href="/admin/users" className="text-xs font-semibold text-primary hover:underline dark:text-[#8ab4ff]">
                    Manage users &rarr;
                  </Link>
                }
              />

              <div className="overflow-x-auto">
                <table className="w-full min-w-140 text-left text-xs">
                  <thead className="border-b border-slate-200 dark:border-white/[0.07]">
                    <tr>
                      <th className={headCell}>Client</th>
                      <th className={`${headCell} text-center`}>Orders</th>
                      <th className={`${headCell} text-right`}>Total spent</th>
                      <th className={`${headCell} text-right`}>Profit contribution</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                    {data.top_customers.map((c, idx) => (
                      <tr key={c.id} className="transition-colors hover:bg-slate-50/70 dark:hover:bg-white/2">
                        <td className={`${cell} max-w-56 truncate font-semibold text-slate-900 dark:text-[#eef1f7]`}>
                          <span className="mr-2 font-mono text-[10px] text-slate-400 dark:text-[#6b7386]">#{idx + 1}</span>
                          {c.email}
                        </td>
                        <td className={`${cell} text-center font-mono font-semibold tabular-nums text-slate-700 dark:text-[#c3cbdb]`}>{c.orders}</td>
                        <td className={`${cell} text-right font-mono font-semibold tabular-nums text-primary dark:text-[#9cc2ff]`} title={formatCurrency(c.total_spend)}>
                          {formatCompactCurrency(c.total_spend)}
                        </td>
                        <td className={`${cell} text-right font-mono font-semibold tabular-nums text-emerald-600 dark:text-[#3ee6b4]`} title={formatCurrency(c.total_profit)}>
                          +{formatCompactCurrency(c.total_profit)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'smm' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <AdminStatCard
              label="SMM total revenue"
              value={<span title={formatCurrency(summary.smm_revenue || 0)}>{formatCompactCurrency(summary.smm_revenue || 0)}</span>}
              hint="Social boosts"
              icon={Zap}
              tone="blue"
            />
            <AdminStatCard
              label="SMM net profit"
              value={<span title={formatCurrency(summary.smm_profit || 0)}>{formatCompactCurrency(summary.smm_profit || 0)}</span>}
              hint="Net wholesale margin"
              icon={TrendingUp}
              tone="mint"
            />
            <AdminStatCard
              label="SMM placements"
              value={(summary.smm_orders || 0).toLocaleString()}
              hint="Orders in selected timeframe"
              icon={ShoppingBag}
              tone="violet"
            />
            <AdminStatCard
              label="Completion rate"
              value={`${summary.completion_rate}%`}
              hint="Completed vs total placements"
              icon={Activity}
              tone="blue"
            />
          </div>

          <div className={`${adminCard} space-y-4 p-5`}>
            <PanelHeader
              icon={LineChart}
              title="SMM revenue & profit velocity"
              subtitle="Daily trend for social media marketing orders"
              right={
                <div className="flex items-center gap-4">
                  <span className="flex items-center gap-1.5 text-[11px] font-medium text-slate-600 dark:text-[#9aa3b5]">
                    <span className="inline-block h-2 w-2 rounded-full bg-primary dark:bg-[#6fa8ff]" />
                    SMM revenue
                  </span>
                  <span className="flex items-center gap-1.5 text-[11px] font-medium text-slate-600 dark:text-[#9aa3b5]">
                    <span className="inline-block h-2 w-2 rounded-full bg-emerald-500 dark:bg-[#3ee6b4]" />
                    SMM profit
                  </span>
                </div>
              }
            />

            <div className="h-72 w-full">
              {data.revenue_chart.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.revenue_chart} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="gSmmRev" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={t.blue} stopOpacity={0.18} />
                        <stop offset="100%" stopColor={t.blue} stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="gSmmProf" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={t.mint} stopOpacity={0.16} />
                        <stop offset="100%" stopColor={t.mint} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke={t.grid} vertical={false} />
                    <XAxis dataKey="date" stroke={t.axis} fontSize={11} tickLine={false} axisLine={false} tickFormatter={formatDay} />
                    <YAxis stroke={t.axis} fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => formatCompactCurrency(Number(v))} />
                    <Tooltip
                      contentStyle={t.tooltip}
                      labelFormatter={(v) => new Date(String(v)).toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric' })}
                      formatter={(value, name) => [
                        formatCurrency(Number(value || 0)),
                        name === 'revenue' ? 'SMM revenue' : name === 'profit' ? 'SMM profit' : String(name),
                      ]}
                    />
                    <Area type="monotone" dataKey="revenue" stroke={t.blue} strokeWidth={2.5} fill="url(#gSmmRev)" dot={false} />
                    <Area type="monotone" dataKey="profit" stroke={t.mint} strokeWidth={2.5} fill="url(#gSmmProf)" dot={false} />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center text-xs text-slate-400 dark:text-[#6b7386]">
                  No SMM orders placed in this timeframe
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <div className={`${adminCard} space-y-3 p-5`}>
              <PanelHeader
                icon={BarChart3}
                title="Top performing SMM services"
                right={
                  <span className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold ${neutralChip}`}>
                    Last {days} days
                  </span>
                }
              />
              <div className="divide-y divide-slate-100 dark:divide-white/5">
                {data.popular_services && data.popular_services.length > 0 ? (
                  data.popular_services.slice(0, 6).map((svc, i) => (
                    <div key={i} className="flex items-center justify-between gap-3 py-2.5">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-blue-100 bg-blue-50 font-mono text-[10px] font-semibold text-primary dark:border-[#3d6bff]/25 dark:bg-[#3d6bff]/12 dark:text-[#8ab4ff]">
                          {i + 1}
                        </span>
                        <div className="min-w-0">
                          <p className="max-w-52 truncate text-xs font-semibold text-slate-900 dark:text-[#eef1f7]">{svc.name}</p>
                          <p className="font-mono text-[10px] uppercase tracking-[0.06em] text-slate-500 dark:text-[#8a94a8]">
                            {svc.orders.toLocaleString()} orders · {svc.platform}
                          </p>
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="font-mono text-xs font-semibold tabular-nums text-slate-900 dark:text-[#eef1f7]">{formatCompactCurrency(svc.revenue)}</p>
                        <p className="font-mono text-[10px] font-semibold text-emerald-600 dark:text-[#3ee6b4]">+{formatCompactCurrency(svc.profit)}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="py-6 text-center text-xs text-slate-400 dark:text-[#6b7386]">No SMM service performance data available</p>
                )}
              </div>
            </div>

            <div className={`${adminCard} flex flex-col justify-between gap-4 p-5`}>
              <PanelHeader
                icon={Activity}
                tone="violet"
                title="SMM status distribution"
                right={
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-slate-500 dark:text-[#8a94a8]">
                    {totalSmmOrders.toLocaleString()} total
                  </span>
                }
              />

              <div className="flex items-center justify-center py-4">
                <div className="relative flex h-44 w-44 items-center justify-center rounded-full shadow-xs" style={{ background: conicGradient }}>
                  <div className="z-10 flex h-32 w-32 flex-col items-center justify-center rounded-full bg-white shadow-sm dark:bg-[#121828]">
                    <span className="font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-[#eef1f7]">
                      {totalSmmOrders.toLocaleString()}
                    </span>
                    <span className="mt-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-slate-500 dark:text-[#8a94a8]">
                      SMM orders
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 border-t border-slate-100 pt-3 dark:border-white/6">
                {conicParts.map((p) => (
                  <div key={p.key} className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: p.color }} />
                    <span className="truncate text-[11px] capitalize text-slate-600 dark:text-[#9aa3b5]">
                      {p.key.replace(/_/g, ' ')} ({p.pct.toFixed(0)}%)
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {data.platform_margins && data.platform_margins.length > 0 && (
              <div className={`${adminCard} space-y-4 p-5`}>
                <PanelHeader
                  icon={BarChart3}
                  tone="violet"
                  title="Platform net margins"
                  subtitle="Profitability by social media channel"
                  right={<span className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${violetChip}`}>Margins</span>}
                />
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-200 dark:border-white/[0.07]">
                      <tr>
                        <th className={headCell}>Platform</th>
                        <th className={`${headCell} text-right`}>Revenue</th>
                        <th className={`${headCell} text-right`}>Profit</th>
                        <th className={`${headCell} text-right`}>Margin %</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                      {data.platform_margins.map((pm, idx) => (
                        <tr key={idx} className="transition-colors hover:bg-slate-50/70 dark:hover:bg-white/2">
                          <td className={`${cell} font-semibold capitalize text-slate-900 dark:text-[#eef1f7]`}>{pm.platform}</td>
                          <td className={`${cell} text-right font-mono tabular-nums text-slate-700 dark:text-[#c3cbdb]`}>{formatCompactCurrency(pm.revenue)}</td>
                          <td className={`${cell} text-right font-mono font-semibold tabular-nums text-emerald-600 dark:text-[#3ee6b4]`}>{formatCompactCurrency(pm.profit)}</td>
                          <td className={`${cell} text-right`}>
                            <span className={`inline-block rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold tabular-nums ${mintChip}`}>
                              {pm.margin_rate}%
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {data.service_refund_rates && data.service_refund_rates.length > 0 && (
              <div className={`${adminCard} space-y-4 p-5`}>
                <PanelHeader
                  icon={AlertTriangle}
                  tone="rose"
                  title="Service quality monitor"
                  subtitle="Services with elevated refund / cancel ratios"
                  right={<span className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${roseChip}`}>Alerts</span>}
                />
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-200 dark:border-white/[0.07]">
                      <tr>
                        <th className={headCell}>Service</th>
                        <th className={`${headCell} text-center`}>Orders</th>
                        <th className={`${headCell} text-center`}>Refunded</th>
                        <th className={`${headCell} text-right`}>Refund %</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                      {data.service_refund_rates.map((sr, idx) => (
                        <tr key={idx} className="transition-colors hover:bg-slate-50/70 dark:hover:bg-white/2">
                          <td className={`${cell} max-w-48 truncate font-semibold text-slate-900 dark:text-[#eef1f7]`} title={sr.service_name}>
                            {sr.service_name}
                          </td>
                          <td className={`${cell} text-center font-mono tabular-nums text-slate-700 dark:text-[#c3cbdb]`}>{sr.total_orders}</td>
                          <td className={`${cell} text-center font-mono font-semibold tabular-nums text-rose-600 dark:text-[#ff7f76]`}>{sr.refunded_orders}</td>
                          <td className={`${cell} text-right`}>
                            <span className={`inline-block rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold tabular-nums ${sr.refund_rate > 30 ? roseChip : neutralChip}`}>
                              {sr.refund_rate}%
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          {data.provider_runway && data.provider_runway.length > 0 && (
            <div className={`${adminCard} space-y-4 p-5`}>
              <PanelHeader
                icon={Server}
                tone="amber"
                title="Upstream provider spend velocity"
                subtitle="7-day order volume & daily capital burn rate"
                right={
                  <Link href="/admin/sync" className="text-xs font-semibold text-primary hover:underline dark:text-[#8ab4ff]">
                    Manage providers &rarr;
                  </Link>
                }
              />
              <div className="overflow-x-auto">
                <table className="w-full min-w-130 text-left text-xs">
                  <thead className="border-b border-slate-200 dark:border-white/[0.07]">
                    <tr>
                      <th className={headCell}>Provider</th>
                      <th className={`${headCell} text-center`}>Orders (7d)</th>
                      <th className={`${headCell} text-right`}>Spend (7d)</th>
                      <th className={`${headCell} text-right`}>Daily burn rate</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                    {data.provider_runway.map((pr) => (
                      <tr key={pr.provider_id} className="transition-colors hover:bg-slate-50/70 dark:hover:bg-white/2">
                        <td className={`${cell} font-semibold text-slate-900 dark:text-[#eef1f7]`}>{pr.name}</td>
                        <td className={`${cell} text-center font-mono tabular-nums text-slate-700 dark:text-[#c3cbdb]`}>{pr.orders_7d}</td>
                        <td className={`${cell} text-right font-mono tabular-nums text-slate-800 dark:text-[#eef1f7]`}>{formatCompactCurrency(pr.spend_7d_ngn)}</td>
                        <td className={`${cell} text-right font-mono font-semibold tabular-nums text-primary dark:text-[#9cc2ff]`}>
                          {formatCompactCurrency(pr.daily_burn_ngn)}/day
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {data.api_metrics && (
            <div className={`${adminCard} space-y-5 p-5`}>
              <PanelHeader
                icon={Activity}
                tone="cyan"
                title="Reseller API performance & telemetry"
                subtitle="Order throughput, programmatic revenue, and top API clients"
                right={
                  <span className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] ${'border-cyan-200 bg-cyan-50 text-cyan-700 dark:border-[#5ad8ff]/25 dark:bg-[#5ad8ff]/10 dark:text-[#8fe6ff]'}`}>
                    Endpoint /api/v2
                  </span>
                }
              />

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 dark:border-white/[0.07] dark:bg-[#121828]/60">
                  <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-slate-500 dark:text-[#8a94a8]">API orders</p>
                  <p className="mt-0.5 font-mono text-lg font-bold tabular-nums text-slate-900 dark:text-[#eef1f7]">
                    {data.api_metrics.total_orders.toLocaleString()}
                  </p>
                  <p className="mt-0.5 text-[10px] text-slate-500 dark:text-[#8a94a8]">Programmatic placements</p>
                </div>
                <div className="rounded-2xl border border-cyan-100 bg-cyan-50/60 p-3.5 dark:border-[#5ad8ff]/20 dark:bg-[#5ad8ff]/10">
                  <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-cyan-600 dark:text-[#8fe6ff]">API revenue</p>
                  <p className="mt-0.5 font-mono text-lg font-bold tabular-nums text-cyan-800 dark:text-[#8fe6ff]">
                    {formatCompactCurrency(data.api_metrics.revenue)}
                  </p>
                  <p className="mt-0.5 text-[10px] text-cyan-600/80 dark:text-[#8fe6ff]/70">Gross billed via API</p>
                </div>
                <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-3.5 dark:border-[#3ee6b4]/20 dark:bg-[#3ee6b4]/10">
                  <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-emerald-600 dark:text-[#3ee6b4]">API profit</p>
                  <p className="mt-0.5 font-mono text-lg font-bold tabular-nums text-emerald-800 dark:text-[#7ff0cd]">
                    {formatCompactCurrency(data.api_metrics.profit)}
                  </p>
                  <p className="mt-0.5 text-[10px] text-emerald-600/80 dark:text-[#7ff0cd]/70">Net margin earned</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 dark:border-white/[0.07] dark:bg-[#121828]/60">
                  <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-slate-500 dark:text-[#8a94a8]">Fulfillment rate</p>
                  <p className="mt-0.5 font-mono text-lg font-bold tabular-nums text-primary dark:text-[#9cc2ff]">
                    {data.api_metrics.success_rate}%
                  </p>
                  <p className="mt-0.5 text-[10px] text-slate-500 dark:text-[#8a94a8]">{data.api_metrics.completed_count} completed orders</p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 pt-1 lg:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-white/[0.07] dark:bg-[#121828]/60">
                  <div className="mb-3 flex items-center justify-between border-b border-slate-200/70 pb-2 dark:border-white/[0.07]">
                    <span className="text-xs font-semibold text-slate-800 dark:text-[#eef1f7]">Top API reseller accounts</span>
                    <span className="text-[10px] text-slate-500 dark:text-[#8a94a8]">By total spend</span>
                  </div>
                  {data.api_metrics.top_resellers && data.api_metrics.top_resellers.length > 0 ? (
                    <div className="space-y-2">
                      {data.api_metrics.top_resellers.map((r, i) => (
                        <div
                          key={r.user_id}
                          className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/70 bg-white px-2.5 py-1.5 text-xs dark:border-white/[0.07] dark:bg-white/3"
                        >
                          <div className="flex min-w-0 items-center gap-2">
                            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-100 font-mono text-[10px] font-semibold text-slate-600 dark:bg-white/[0.07] dark:text-[#a6b0c3]">
                              {i + 1}
                            </span>
                            <div className="min-w-0">
                              <p className="truncate font-semibold text-slate-900 dark:text-[#eef1f7]">{r.email}</p>
                              <p className="text-[10px] text-slate-500 dark:text-[#8a94a8]">{r.orders} orders placed</p>
                            </div>
                          </div>
                          <div className="shrink-0 text-right">
                            <p className="font-mono font-semibold tabular-nums text-slate-800 dark:text-[#eef1f7]">{formatCompactCurrency(r.total_spend)}</p>
                            <p className="font-mono text-[10px] font-semibold text-emerald-600 dark:text-[#3ee6b4]">+{formatCompactCurrency(r.total_profit)}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="py-4 text-center text-xs italic text-slate-400 dark:text-[#6b7386]">No API reseller orders in this timeframe.</p>
                  )}
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-white/[0.07] dark:bg-[#121828]/60">
                  <div className="mb-3 flex items-center justify-between border-b border-slate-200/70 pb-2 dark:border-white/[0.07]">
                    <span className="text-xs font-semibold text-slate-800 dark:text-[#eef1f7]">Top programmatic services</span>
                    <span className="text-[10px] text-slate-500 dark:text-[#8a94a8]">Most requested via API</span>
                  </div>
                  {data.api_metrics.popular_services && data.api_metrics.popular_services.length > 0 ? (
                    <div className="space-y-2">
                      {data.api_metrics.popular_services.map((s, i) => (
                        <div
                          key={i}
                          className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/70 bg-white px-2.5 py-1.5 text-xs dark:border-white/[0.07] dark:bg-white/3"
                        >
                          <div className="mr-2 min-w-0">
                            <p className="truncate font-semibold text-slate-900 dark:text-[#eef1f7]">{s.name}</p>
                            <p className="text-[10px] text-slate-500 dark:text-[#8a94a8]">{s.category}</p>
                          </div>
                          <div className="shrink-0 text-right">
                            <span className="inline-block rounded-full border border-cyan-200 bg-cyan-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-cyan-700 dark:border-[#5ad8ff]/25 dark:bg-[#5ad8ff]/10 dark:text-[#8fe6ff]">
                              {s.orders} orders
                            </span>
                            <p className="mt-0.5 font-mono text-[10px] tabular-nums text-slate-500 dark:text-[#8a94a8]">{formatCompactCurrency(s.revenue)}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="py-4 text-center text-xs italic text-slate-400 dark:text-[#6b7386]">No service orders logged via API yet.</p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'otp' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <AdminStatCard
              label="OTP gross revenue"
              value={<span title={formatCurrency(data.otp_metrics?.revenue || 0)}>{formatCompactCurrency(data.otp_metrics?.revenue || 0)}</span>}
              hint="Virtual number rentals"
              icon={Smartphone}
              tone="blue"
            />
            <AdminStatCard
              label="OTP net margin"
              value={<span title={formatCurrency(data.otp_metrics?.profit || 0)}>{formatCompactCurrency(data.otp_metrics?.profit || 0)}</span>}
              hint="From hybrid markup"
              icon={TrendingUp}
              tone="mint"
            />
            <AdminStatCard
              label="Total rentals"
              value={(data.otp_metrics?.total_orders || 0).toLocaleString()}
              hint="Numbers leased"
              icon={ShoppingBag}
              tone="violet"
            />
            <AdminStatCard
              label="SMS delivery rate"
              value={`${data.otp_metrics?.success_rate || 0}%`}
              hint={`${(data.otp_metrics?.received_count || 0).toLocaleString()} codes verified`}
              icon={Activity}
              tone="amber"
            />
          </div>

          <div className={`${adminCard} space-y-4 p-5`}>
            <PanelHeader
              icon={LineChart}
              title="Virtual numbers daily trend"
              subtitle="Rental volume, delivered codes, and revenue generation"
              right={
                <div className="flex items-center gap-4">
                  <span className="flex items-center gap-1.5 text-[11px] font-medium text-slate-600 dark:text-[#9aa3b5]">
                    <span className="inline-block h-2 w-2 rounded-full bg-emerald-500 dark:bg-[#3ee6b4]" />
                    OTP revenue
                  </span>
                  <span className="flex items-center gap-1.5 text-[11px] font-medium text-slate-600 dark:text-[#9aa3b5]">
                    <span className="inline-block h-2 w-2 rounded-full bg-purple-500 dark:bg-[#b9a2ff]" />
                    OTP net margin
                  </span>
                </div>
              }
            />

            <div className="h-72 w-full">
              {data.otp_metrics?.revenue_chart && data.otp_metrics.revenue_chart.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.otp_metrics.revenue_chart} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="gOtpRev" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={t.mint} stopOpacity={0.18} />
                        <stop offset="100%" stopColor={t.mint} stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="gOtpProf" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={t.violet} stopOpacity={0.16} />
                        <stop offset="100%" stopColor={t.violet} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke={t.grid} vertical={false} />
                    <XAxis dataKey="date" stroke={t.axis} fontSize={11} tickLine={false} axisLine={false} tickFormatter={formatDay} />
                    <YAxis stroke={t.axis} fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => formatCompactCurrency(Number(v))} />
                    <Tooltip
                      contentStyle={t.tooltip}
                      labelFormatter={(v) => new Date(String(v)).toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric' })}
                      formatter={(value, name) => [
                        formatCurrency(Number(value || 0)),
                        name === 'revenue' ? 'OTP revenue' : name === 'profit' ? 'Net profit' : String(name),
                      ]}
                    />
                    <Area type="monotone" dataKey="revenue" stroke={t.mint} strokeWidth={2.5} fill="url(#gOtpRev)" dot={false} />
                    <Area type="monotone" dataKey="profit" stroke={t.violet} strokeWidth={2.5} fill="url(#gOtpProf)" dot={false} />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center text-xs text-slate-400 dark:text-[#6b7386]">
                  No virtual number rentals fulfilled during this time window
                </div>
              )}
            </div>
          </div>

          <div className={`${adminCard} space-y-4 p-5`}>
            <PanelHeader
              icon={Smartphone}
              tone="violet"
              title="OTP rental pipeline"
              right={
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-slate-500 dark:text-[#8a94a8]">
                  {(data.otp_metrics?.total_orders || 0).toLocaleString()} total
                </span>
              }
            />
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <div className="rounded-2xl border border-emerald-100 bg-emerald-50/70 p-4 dark:border-[#3ee6b4]/20 dark:bg-[#3ee6b4]/10">
                <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-emerald-700 dark:text-[#7ff0cd]">
                  Received (delivered)
                </span>
                <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-emerald-800 dark:text-[#3ee6b4]">
                  {data.otp_metrics?.received_count || 0}
                </p>
                <p className="mt-0.5 text-[10px] text-emerald-600/80 dark:text-[#7ff0cd]/70">SMS code received &amp; verified</p>
              </div>

              <div className="rounded-2xl border border-blue-100 bg-blue-50/70 p-4 dark:border-[#3d6bff]/20 dark:bg-[#3d6bff]/10">
                <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-blue-700 dark:text-[#9cc2ff]">
                  Active (listening)
                </span>
                <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-blue-800 dark:text-[#9cc2ff]">
                  {data.otp_metrics?.active_listening || 0}
                </p>
                <p className="mt-0.5 text-[10px] text-blue-600/80 dark:text-[#9cc2ff]/70">Waiting for incoming SMS</p>
              </div>

              <div className="rounded-2xl border border-rose-100 bg-rose-50/70 p-4 dark:border-[#ff5a52]/20 dark:bg-[#ff5a52]/10">
                <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-rose-700 dark:text-[#ff9c97]">
                  Expired (auto-refunded)
                </span>
                <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-rose-800 dark:text-[#ff7f76]">
                  {data.otp_metrics?.refunded_count || 0}
                </p>
                <p className="mt-0.5 text-[10px] text-rose-600/80 dark:text-[#ff9c97]/70">100% credited back to client</p>
              </div>

              <div className="rounded-2xl border border-purple-100 bg-purple-50/70 p-4 dark:border-[#a07aff]/20 dark:bg-[#a07aff]/10">
                <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-purple-700 dark:text-[#c9b6ff]">
                  Success rate
                </span>
                <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-purple-800 dark:text-[#c9b6ff]">
                  {data.otp_metrics?.success_rate || 0}%
                </p>
                <p className="mt-0.5 text-[10px] text-purple-600/80 dark:text-[#c9b6ff]/70">Carrier delivery reliability</p>
              </div>
            </div>
          </div>

          <div className={`${adminCard} space-y-4 p-5`}>
            <PanelHeader
              icon={Smartphone}
              tone="violet"
              title="Top rented services & countries"
              subtitle="Ranked by volume of SMS verifications requested"
              right={
                <Link href="/admin/orders" className="text-xs font-semibold text-primary hover:underline dark:text-[#8ab4ff]">
                  View orders &rarr;
                </Link>
              }
            />

            <div className="overflow-x-auto">
              <table className="w-full min-w-160 text-left text-xs">
                <thead className="border-b border-slate-200 dark:border-white/[0.07]">
                  <tr>
                    <th className={headCell}>Service name</th>
                    <th className={`${headCell} text-center`}>Country</th>
                    <th className={`${headCell} text-center`}>Rentals</th>
                    <th className={`${headCell} text-center`}>Delivered</th>
                    <th className={`${headCell} text-right`}>Revenue</th>
                    <th className={`${headCell} text-right`}>Net profit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                  {data.otp_metrics?.popular_services && data.otp_metrics.popular_services.length > 0 ? (
                    data.otp_metrics.popular_services.map((svc, idx) => (
                      <tr key={idx} className="transition-colors hover:bg-slate-50/70 dark:hover:bg-white/2">
                        <td className={`${cell} font-semibold capitalize text-slate-900 dark:text-[#eef1f7]`}>{svc.service_name}</td>
                        <td className={`${cell} text-center`}>
                          <div className="inline-flex items-center justify-center gap-1.5">
                            <CountryFlag code={svc.country} />
                            <span className="font-mono text-[11px] font-semibold uppercase text-slate-700 dark:text-[#c3cbdb]">{svc.country}</span>
                          </div>
                        </td>
                        <td className={`${cell} text-center font-mono tabular-nums text-slate-700 dark:text-[#c3cbdb]`}>{svc.orders}</td>
                        <td className={`${cell} text-center font-mono font-semibold tabular-nums text-emerald-600 dark:text-[#3ee6b4]`}>{svc.received}</td>
                        <td className={`${cell} text-right font-mono tabular-nums text-slate-900 dark:text-[#eef1f7]`}>{formatCompactCurrency(svc.revenue)}</td>
                        <td className={`${cell} text-right font-mono font-semibold tabular-nums text-emerald-600 dark:text-[#3ee6b4]`}>+{formatCompactCurrency(svc.profit)}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="px-3 py-8 text-center text-xs text-slate-400 dark:text-[#6b7386]">
                        No phone service rentals recorded for this timeframe
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
