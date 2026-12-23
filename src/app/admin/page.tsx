'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  Building2,
  CircleDollarSign,
  Clock,
  Landmark,
  Layers,
  Package,
  RefreshCw,
  Send,
  Smartphone,
  TrendingUp,
  UserRound,
  Users,
  Wallet,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { adminApi } from '@/lib/api';
import { formatCurrency, formatCompactCurrency } from '@/lib/utils';
import {
  AdminEmpty,
  AdminPageHeader,
  AdminStatCard,
  AdminTabs,
  adminCard,
  adminFocus,
  adminGhostBtn,
  adminPrimaryBtn,
} from '@/components/admin/ui/Kit';

interface ActiveUser {
  user_id: string;
  username: string;
  email: string;
  name: string;
  latest_activity: string | null;
  action: string;
}

interface ProviderBalance {
  name: string;
  balance: string;
  currency: string;
  service_type?: string;
}

interface ServicePerformance {
  name: string;
  orders_count: number;
  revenue: string;
  profit: string;
}

interface DashboardStats {
  total_users: number;
  active_users_today: number;
  total_orders: number;
  pending_orders: number;
  total_revenue: string;
  total_profit: string;
  today_orders: number;
  today_revenue: string;
  today_profit: string;
  total_user_deposits?: string;
  total_user_balances?: string;
  provider_balances?: Record<string, ProviderBalance>;
  active_users_ranked_today?: ActiveUser[];
  smm?: {
    total_orders: number;
    pending_orders: number;
    revenue: string;
    profit: string;
    today_orders: number;
    today_revenue: string;
    today_profit: string;
    top_services: ServicePerformance[];
  };
  otp?: {
    total_orders: number;
    received_orders: number;
    pending_orders: number;
    canceled_orders: number;
    expired_orders: number;
    success_rate: number;
    revenue: string;
    profit: string;
    today_orders: number;
    today_revenue: string;
    today_profit: string;
    top_services: ServicePerformance[];
  };
}

type OverviewTab = 'combined' | 'smm' | 'otp';

function timeAgo(dateStr: string | null, now: number): string {
  if (!dateStr) return 'Active today';
  const diffMin = Math.floor((now - new Date(dateStr).getTime()) / 60000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  return `${Math.floor(diffMin / 60)}h ago`;
}

function TopServicesList({
  services,
  emptyLabel,
  rankTone,
}: {
  services: ServicePerformance[];
  emptyLabel: string;
  rankTone: string;
}) {
  if (services.length === 0) {
    return (
      <AdminEmpty
        icon={Layers}
        title="No service data yet"
        hint={emptyLabel}
      />
    );
  }
  return (
    <ol className="divide-y divide-slate-100 dark:divide-white/6">
      {services.map((svc, i) => (
        <li key={`${svc.name}-${i}`} className="flex items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0">
          <div className="flex min-w-0 items-center gap-3">
            <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-[11px] font-semibold ${rankTone}`}>
              {i + 1}
            </span>
            <span className="truncate text-[13px] font-semibold text-slate-900 dark:text-[#eef1f7]">{svc.name}</span>
          </div>
          <div className="flex shrink-0 items-center gap-6 text-right">
            <div>
              <p className="font-mono text-xs font-semibold tabular-nums text-slate-900 dark:text-[#eef1f7]">
                {svc.orders_count.toLocaleString()}
              </p>
              <p className="text-[10px] uppercase tracking-[0.06em] text-slate-400 dark:text-[#6b7386]">Orders</p>
            </div>
            <div className="min-w-20">
              <p className="font-mono text-xs font-semibold tabular-nums text-emerald-600 dark:text-[#3ee6b4]">
                +{formatCurrency(svc.profit)}
              </p>
              <p className="text-[10px] uppercase tracking-[0.06em] text-slate-400 dark:text-[#6b7386]">Profit</p>
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}

export default function AdminDashboardPage() {
  const { token } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<OverviewTab>('combined');
  const [now, setNow] = useState(() => Date.now());

  const loadStats = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    const result = await adminApi.getDashboard(token);
    if (result.data) {
      setStats(result.data as DashboardStats);
      setNow(Date.now());
    }
    setLoading(false);
  }, [token]);

  useEffect(() => {
    if (!token) return;
    let active = true;
    (async () => {
      const result = await adminApi.getDashboard(token);
      if (!active) return;
      if (result.data) {
        setStats(result.data as DashboardStats);
        setNow(Date.now());
      }
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [token]);

  const smmRev = Number(stats?.smm?.revenue || 0);
  const otpRev = Number(stats?.otp?.revenue || 0);
  const totalRev = smmRev + otpRev || 1;
  const smmRevPct = Math.round((smmRev / totalRev) * 100);
  const otpRevPct = Math.round((otpRev / totalRev) * 100);
  const providerEntries = Object.entries(stats?.provider_balances || {});

  return (
    <div className="animate-in fade-in space-y-6 pb-12 text-slate-900 duration-200 dark:text-[#eef1f7]">
      <AdminPageHeader
        title="Administrative overview"
        description="Multi-service platform analytics, global liquidity, and operational health."
        actions={
          <>
            <button type="button" onClick={loadStats} disabled={loading} className={`${adminGhostBtn} ${adminFocus}`}>
              <RefreshCw size={14} strokeWidth={2} className={loading ? 'animate-spin' : ''} aria-hidden="true" />
              <span>Refresh</span>
            </button>
            <Link href="/admin/users" className={`${adminPrimaryBtn} ${adminFocus}`}>
              <Users size={14} strokeWidth={2} aria-hidden="true" />
              <span>User manager</span>
            </Link>
          </>
        }
      />

      <AdminTabs<OverviewTab>
        label="Platform view"
        value={activeTab}
        onChange={setActiveTab}
        tabs={[
          { id: 'combined', label: 'Overview', icon: BarChart3 },
          { id: 'smm', label: 'Social boosts', icon: TrendingUp },
          { id: 'otp', label: 'Virtual numbers', icon: Smartphone },
        ]}
      />

      {/* COMBINED */}
      {activeTab === 'combined' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
            <AdminStatCard
              label="Gross revenue"
              value={formatCompactCurrency(stats?.total_revenue || '0')}
              hint="All platforms combined"
              icon={CircleDollarSign}
              tone="blue"
              loading={loading}
            />
            <AdminStatCard
              label="Net profit"
              value={formatCompactCurrency(stats?.total_profit || '0')}
              hint="Realized wholesale margin"
              icon={TrendingUp}
              tone="mint"
              loading={loading}
            />
            <AdminStatCard
              label="Total orders"
              value={(stats?.total_orders || 0).toLocaleString()}
              hint={`${(stats?.pending_orders || 0).toLocaleString()} pending delivery`}
              icon={Package}
              tone="violet"
              loading={loading}
            />
            <AdminStatCard
              label="User deposits"
              value={formatCompactCurrency(stats?.total_user_deposits || '0')}
              hint="Lifetime verified fundings"
              icon={Landmark}
              tone="amber"
              loading={loading}
            />
          </div>

          {/* Revenue split */}
          <section className={`${adminCard} p-5 sm:p-6`}>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold">Service revenue distribution</h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-[#8a94a8]">
                  Real-time revenue split across active platform verticals
                </p>
              </div>
              <span className="rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-slate-600 dark:border-white/8 dark:bg-white/5 dark:text-[#a6b0c3]">
                2 active platforms
              </span>
            </div>

            <div
              className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-white/6"
              role="img"
              aria-label={`Social boosts ${smmRevPct} percent, virtual numbers ${otpRevPct} percent`}
            >
              <div className="h-full bg-primary transition-all duration-500 dark:bg-[#3d6bff]" style={{ width: `${smmRevPct}%` }} />
              <div className="h-full bg-emerald-500 transition-all duration-500 dark:bg-[#3ee6b4]" style={{ width: `${otpRevPct}%` }} />
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {[
                {
                  dot: 'bg-primary dark:bg-[#3d6bff]',
                  title: 'Social media boosts',
                  sub: `${(stats?.smm?.total_orders || 0).toLocaleString()} orders · ${smmRevPct}%`,
                  value: formatCurrency(stats?.smm?.revenue || '0'),
                },
                {
                  dot: 'bg-emerald-500 dark:bg-[#3ee6b4]',
                  title: 'Virtual numbers',
                  sub: `${(stats?.otp?.total_orders || 0).toLocaleString()} orders · ${otpRevPct}%`,
                  value: formatCurrency(stats?.otp?.revenue || '0'),
                },
              ].map((row) => (
                <div
                  key={row.title}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-white/[0.07] dark:bg-[#121828]/60"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${row.dot}`} />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold">{row.title}</p>
                      <p className="mt-0.5 text-[11px] text-slate-500 dark:text-[#8a94a8]">{row.sub}</p>
                    </div>
                  </div>
                  <span className="shrink-0 font-mono text-xs font-semibold tabular-nums">{row.value}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Liquidity */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <section className={`${adminCard} p-5 sm:p-6`}>
              <div className="mb-4 flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-primary dark:bg-[#3d6bff]/15 dark:text-[#8ab4ff]">
                    <Wallet size={17} strokeWidth={1.9} aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="text-sm font-semibold">Platform user balances</h2>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-[#8a94a8]">
                      Total circulating wallet holdings
                    </p>
                  </div>
                </div>
                <span className="shrink-0 rounded-full border border-blue-200 bg-blue-50 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-blue-700 dark:border-[#3d6bff]/25 dark:bg-[#3d6bff]/12 dark:text-[#9cc2ff]">
                  Liabilities
                </span>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-white/[0.07] dark:bg-[#121828]/60">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-500 dark:text-[#8a94a8]">
                  Total user wallet holding
                </p>
                <p className="mt-1 font-mono text-2xl font-bold tabular-nums tracking-tight sm:text-3xl">
                  {loading ? <span className="inline-block h-8 w-40 rounded-lg skeleton align-middle" /> : formatCurrency(stats?.total_user_balances || '0')}
                </p>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-white/[0.07] dark:bg-[#121828]/60">
                  <span className="flex items-center gap-1 text-slate-500 dark:text-[#8a94a8]">
                    <ArrowUpRight size={12} strokeWidth={2.2} aria-hidden="true" />
                    Today&apos;s revenue
                  </span>
                  <p className="mt-1 font-mono text-sm font-semibold tabular-nums">{formatCurrency(stats?.today_revenue || '0')}</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-white/[0.07] dark:bg-[#121828]/60">
                  <span className="flex items-center gap-1 text-slate-500 dark:text-[#8a94a8]">
                    <ArrowDownRight size={12} strokeWidth={2.2} aria-hidden="true" />
                    Today&apos;s profit
                  </span>
                  <p className="mt-1 font-mono text-sm font-semibold tabular-nums text-emerald-600 dark:text-[#3ee6b4]">
                    {formatCurrency(stats?.today_profit || '0')}
                  </p>
                </div>
              </div>
            </section>

            <section className={`${adminCard} p-5 sm:p-6`}>
              <div className="mb-4 flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-[#3ee6b4]/10 dark:text-[#3ee6b4]">
                    <Building2 size={17} strokeWidth={1.9} aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="text-sm font-semibold">Upstream provider balances</h2>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-[#8a94a8]">
                      Wholesale API float across SMM panels &amp; virtual number pools
                    </p>
                  </div>
                </div>
                <span className="shrink-0 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-emerald-700 dark:border-[#3ee6b4]/25 dark:bg-[#3ee6b4]/10 dark:text-[#7ff0cd]">
                  Reserves
                </span>
              </div>

              {providerEntries.length > 0 ? (
                <ul className="max-h-56 space-y-2.5 overflow-y-auto pr-1">
                  {providerEntries.map(([slug, prov]) => (
                    <li
                      key={slug}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 transition-colors hover:border-emerald-300/70 dark:border-white/[0.07] dark:bg-[#121828]/60 dark:hover:border-[#3ee6b4]/30"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          className={`h-2 w-2 shrink-0 rounded-full ${
                            prov.service_type === 'OTP' ? 'bg-purple-500 dark:bg-[#b9a2ff]' : 'bg-emerald-500 dark:bg-[#3ee6b4]'
                          }`}
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold">{prov.name}</p>
                          <p className="truncate font-mono text-[10px] uppercase tracking-[0.06em] text-slate-400 dark:text-[#6b7386]">
                            {slug} · {prov.service_type || 'API'}
                          </p>
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="font-mono text-xs font-semibold tabular-nums sm:text-sm">
                          {prov.balance} {prov.currency}
                        </p>
                        <p className="text-[10px] text-slate-400 dark:text-[#6b7386]">Live float</p>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <AdminEmpty
                  icon={Building2}
                  title="No upstream providers configured"
                  hint="Add provider credentials in Provider Sync to monitor live float here."
                />
              )}
            </section>
          </div>

          {/* Active users */}
          <section className={`${adminCard} p-5 sm:p-6`}>
            <div className="mb-4 flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-[#ffcf6b]/10 dark:text-[#ffcf6b]">
                  <Clock size={17} strokeWidth={1.9} aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-sm font-semibold">
                    Active today
                    <span className="ml-2 rounded-full border border-slate-200 bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-semibold tabular-nums text-slate-600 dark:border-white/8 dark:bg-white/5 dark:text-[#a6b0c3]">
                      {(stats?.active_users_today || 0).toLocaleString()} active
                    </span>
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-[#8a94a8]">Ranked by time of latest activity</p>
                </div>
              </div>
              <Link href="/admin/users" className={`${adminGhostBtn} h-8 shrink-0 px-2.5 ${adminFocus}`}>
                <Users size={13} strokeWidth={2} aria-hidden="true" />
                <span>Manage users</span>
              </Link>
            </div>

            {stats?.active_users_ranked_today && stats.active_users_ranked_today.length > 0 ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {stats.active_users_ranked_today.map((u, idx) => (
                  <div
                    key={u.user_id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 transition-colors hover:border-[#6fa8ff]/40 dark:border-white/[0.07] dark:bg-[#121828]/60 dark:hover:border-[#6fa8ff]/30"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-blue-200 bg-blue-50 text-xs font-semibold text-blue-700 dark:border-[#3d6bff]/25 dark:bg-[#3d6bff]/12 dark:text-[#9cc2ff]">
                        {u.name?.[0]?.toUpperCase() || u.username?.[0]?.toUpperCase() || idx + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold">{u.name || u.username}</p>
                        <p className="truncate text-[11px] text-slate-500 dark:text-[#8a94a8]">@{u.username}</p>
                      </div>
                    </div>
                    <span className="shrink-0 whitespace-nowrap rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:border-[#ffcf6b]/25 dark:bg-[#ffcf6b]/10 dark:text-[#ffd98a]">
                      {timeAgo(u.latest_activity, now)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <AdminEmpty
                icon={UserRound}
                title="No user activity recorded today"
                hint="Users who sign in and browse the dashboard will be ranked here."
              />
            )}
          </section>
        </div>
      )}

      {/* SMM */}
      {activeTab === 'smm' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
            <AdminStatCard label="SMM revenue" value={formatCompactCurrency(stats?.smm?.revenue || '0')} hint="Lifetime social boosts" icon={CircleDollarSign} tone="blue" loading={loading} />
            <AdminStatCard label="SMM net profit" value={formatCompactCurrency(stats?.smm?.profit || '0')} hint="Realized wholesale margin" icon={TrendingUp} tone="mint" loading={loading} />
            <AdminStatCard label="Placements" value={(stats?.smm?.total_orders || 0).toLocaleString()} hint={`${(stats?.smm?.today_orders || 0).toLocaleString()} placed today`} icon={Package} tone="neutral" loading={loading} />
            <AdminStatCard label="Pending delivery" value={(stats?.smm?.pending_orders || 0).toLocaleString()} hint="Active delivery queue" icon={Activity} tone="amber" loading={loading} />
          </div>

          <section className={`${adminCard} p-5 sm:p-6`}>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold">Top performing SMM services</h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-[#8a94a8]">Ranked by total customer order volume</p>
              </div>
              <Link href="/admin/orders" className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline dark:text-[#7fb0ff]">
                View all orders
                <Send size={12} strokeWidth={2} aria-hidden="true" />
              </Link>
            </div>
            <TopServicesList
              services={stats?.smm?.top_services || []}
              emptyLabel="Top services appear once orders are placed."
              rankTone="bg-blue-50 text-blue-700 dark:bg-[#3d6bff]/12 dark:text-[#9cc2ff]"
            />
          </section>
        </div>
      )}

      {/* OTP */}
      {activeTab === 'otp' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
            <AdminStatCard label="OTP gross revenue" value={formatCompactCurrency(stats?.otp?.revenue || '0')} hint="Virtual number rentals" icon={CircleDollarSign} tone="blue" loading={loading} />
            <AdminStatCard label="OTP net profit" value={formatCompactCurrency(stats?.otp?.profit || '0')} hint="After hybrid markup & fees" icon={TrendingUp} tone="mint" loading={loading} />
            <AdminStatCard label="Numbers rented" value={(stats?.otp?.total_orders || 0).toLocaleString()} hint={`${(stats?.otp?.today_orders || 0).toLocaleString()} rented today`} icon={Smartphone} tone="violet" loading={loading} />
            <AdminStatCard label="SMS delivery rate" value={`${stats?.otp?.success_rate || 0}%`} hint={`${(stats?.otp?.received_orders || 0).toLocaleString()} codes delivered`} icon={Activity} tone="amber" loading={loading} />
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <section className={`${adminCard} p-5 sm:p-6`}>
              <h2 className="mb-4 text-sm font-semibold">Order status breakdown</h2>
              <dl className="grid grid-cols-2 gap-3">
                {[
                  {
                    label: 'Received',
                    value: stats?.otp?.received_orders || 0,
                    cls: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-[#3ee6b4]/25 dark:bg-[#3ee6b4]/10 dark:text-[#7ff0cd]',
                    labelCls: 'text-emerald-700 dark:text-[#7ff0cd]',
                  },
                  {
                    label: 'Listening',
                    value: stats?.otp?.pending_orders || 0,
                    cls: 'border-blue-200 bg-blue-50 text-blue-700 dark:border-[#3d6bff]/25 dark:bg-[#3d6bff]/12 dark:text-[#9cc2ff]',
                    labelCls: 'text-blue-700 dark:text-[#9cc2ff]',
                  },
                  {
                    label: 'User canceled',
                    value: stats?.otp?.canceled_orders || 0,
                    cls: 'border-slate-200 bg-slate-50 text-slate-700 dark:border-white/8 dark:bg-white/4 dark:text-[#c3cbdb]',
                    labelCls: 'text-slate-600 dark:text-[#a6b0c3]',
                  },
                  {
                    label: 'Expired · auto-refunded',
                    value: stats?.otp?.expired_orders || 0,
                    cls: 'border-rose-200 bg-rose-50 text-rose-700 dark:border-[#ff5a52]/25 dark:bg-[#ff5a52]/10 dark:text-[#ffb3ad]',
                    labelCls: 'text-rose-700 dark:text-[#ffb3ad]',
                  },
                ].map((cell) => (
                  <div key={cell.label} className={`rounded-xl border p-4 ${cell.cls}`}>
                    <dt className={`font-mono text-[10px] font-semibold uppercase tracking-[0.08em] ${cell.labelCls}`}>
                      {cell.label}
                    </dt>
                    <dd className="mt-1 font-mono text-2xl font-bold tabular-nums">{cell.value.toLocaleString()}</dd>
                  </div>
                ))}
              </dl>
            </section>

            <section className={`${adminCard} p-5 sm:p-6`}>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-semibold">Top rented verification services</h2>
                <Link href="/admin/otp" className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline dark:text-[#7fb0ff]">
                  OTP settings
                  <Send size={12} strokeWidth={2} aria-hidden="true" />
                </Link>
              </div>
              <TopServicesList
                services={stats?.otp?.top_services || []}
                emptyLabel="Rented verification services appear here."
                rankTone="bg-emerald-50 text-emerald-700 dark:bg-[#3ee6b4]/10 dark:text-[#7ff0cd]"
              />
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
