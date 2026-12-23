'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Code2,
  Megaphone,
  Plus,
  RefreshCw,
  Smartphone,
  Wallet,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { ordersApi, announcementsApi, Announcement, otpApi } from '@/lib/api';
import DashboardPopup from '@/components/DashboardPopup';
import { formatCurrency, formatDate } from '@/lib/utils';
import CountUpBalance from '@/components/CountUpBalance';

interface Order {
  id: string;
  service_name: string;
  link: string;
  quantity: number;
  charge: string;
  status: string;
  created_at: string;
}

interface Stats {
  totalOrders: number;
  activeOrders: number;
  completedOrders: number;
}

function getDotColor(color: string) {
  switch (color) {
    case 'emerald':
      return 'bg-emerald-500';
    case 'amber':
      return 'bg-amber-500';
    case 'purple':
      return 'bg-purple-500';
    case 'rose':
      return 'bg-rose-500';
    case 'primary':
    default:
      return 'bg-primary';
  }
}

function getStatusPill(status: string) {
  switch (status.toLowerCase()) {
    case 'completed':
      return 'status-completed';
    case 'partial':
      return 'status-completed';
    case 'processing':
    case 'in_progress':
      return 'status-processing';
    case 'pending':
      return 'status-pending';
    case 'canceled':
    case 'cancelled':
    case 'failed':
    case 'refunded':
      return 'status-canceled';
    default:
      return 'status-pending';
  }
}

const STATUS_LABEL: Record<string, string> = {
  pending: 'Pending',
  processing: 'Processing',
  in_progress: 'In progress',
  completed: 'Completed',
  partial: 'Partial',
  canceled: 'Canceled',
  cancelled: 'Canceled',
  failed: 'Failed',
  refunded: 'Refunded',
};

export default function DashboardPage() {
  const { user, token, refreshUser } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [isRefreshingBalance, setIsRefreshingBalance] = useState(false);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const tickerRef = useRef<HTMLDivElement>(null);
  const tickerSetRef = useRef<HTMLDivElement>(null);
  const [tickerPaused, setTickerPaused] = useState(false);
  const [isOtpActive, setIsOtpActive] = useState<boolean>(false);

  // Check if virtual number service is active
  useEffect(() => {
    otpApi
      .getStatus()
      .then((res) => {
        if (res.data && typeof res.data.is_active === 'boolean') {
          setIsOtpActive(res.data.is_active);
        }
      })
      .catch(() => setIsOtpActive(false));
  }, []);

  // Fetch active announcements
  useEffect(() => {
    announcementsApi
      .getActive()
      .then((res) => {
        if (res.data) {
          setAnnouncements(res.data);
        }
      })
      .catch(() => {});
  }, []);

  // Announcement ticker: pauses on hover and when the tab is hidden.
  useEffect(() => {
    if (announcements.length === 0) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return;

    let offset = 0;
    let animId: number;
    const speed = window.innerWidth < 768 ? 0.3 : 0.5;

    const animate = () => {
      if (!tickerRef.current || !tickerSetRef.current) return;
      if (!tickerPaused && !document.hidden) {
        const setWidth = tickerSetRef.current.offsetWidth;
        if (setWidth > 0) {
          offset -= speed;
          if (Math.abs(offset) >= setWidth) {
            offset += setWidth;
          }
          tickerRef.current.style.transform = `translateX(${offset}px)`;
        }
      }
      animId = requestAnimationFrame(animate);
    };
    animId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animId);
  }, [tickerPaused, announcements]);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;

    const load = async () => {
      const ordersResult = await ordersApi.getOrders(token, { limit: 5 });
      if (cancelled) return;
      if (ordersResult.data) {
        const data = ordersResult.data as {
          orders: Order[];
          stats?: { total_orders: number; active_orders: number; completed_orders: number };
        };
        setOrders(data.orders || []);
        if (data.stats) {
          setStats({
            totalOrders: data.stats.total_orders,
            activeOrders: data.stats.active_orders,
            completedOrders: data.stats.completed_orders,
          });
        }
      }
      setLoading(false);
    };
    load();

    return () => {
      cancelled = true;
    };
  }, [token]);

  const handleRefresh = async () => {
    if (isRefreshingBalance) return;
    setIsRefreshingBalance(true);
    await refreshUser();
    setTimeout(() => setIsRefreshingBalance(false), 500);
  };

  const displayName = user?.username || user?.first_name || user?.email?.split('@')[0] || 'there';

  const completedValue = loading ? null : stats?.completedOrders ?? 0;
  const totalValue = loading ? null : stats?.totalOrders ?? 0;

  const kpis = [
    {
      label: 'Active orders',
      value: loading ? null : stats?.activeOrders ?? 0,
      hint: 'Currently delivering',
      icon: Clock,
      tone: 'blue' as const,
      href: '/dashboard/orders',
      link: 'Track progress',
    },
    {
      label: 'Completed',
      value: completedValue,
      hint: totalValue === null ? 'Successfully delivered' : `of ${totalValue} orders placed`,
      icon: CheckCircle2,
      tone: 'mint' as const,
      href: '/dashboard/orders',
      link: 'Order history',
    },
  ];

  return (
    <div className="space-y-6 text-slate-900 dark:text-[#eef1f7]">
      <DashboardPopup />

      {/* Greeting header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-[0.1em] text-slate-500 dark:text-[#8a94a8]">
            Account overview
          </p>
          <h1 className="text-2xl sm:text-[1.75rem] font-bold text-slate-900 dark:text-[#eef1f7] tracking-tight mt-1">
            Welcome back, <span className="text-primary">{displayName}</span>
          </h1>
          <p className="text-slate-500 dark:text-[#8a94a8] text-xs sm:text-sm mt-1">
            Your balance, live orders and recent activity in one place.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap self-start sm:self-auto">
          <Link href="/dashboard/new-order" className="btn-primary inline-flex items-center gap-2 !px-4 !py-2.5 !text-xs sm:!text-sm">
            <Plus className="w-4 h-4" strokeWidth={2.4} aria-hidden="true" />
            <span>New order</span>
          </Link>
          {isOtpActive && (
            <Link
              href="/dashboard/virtual-numbers"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 text-xs sm:text-sm font-semibold transition-colors dark:bg-[#0d111c] dark:border-white/10 dark:text-[#dde3ee] dark:hover:bg-white/[0.05]"
            >
              <Smartphone className="w-4 h-4 text-primary" strokeWidth={2} aria-hidden="true" />
              <span>Virtual number</span>
            </Link>
          )}
        </div>
      </div>

      {/* Announcements ticker */}
      {announcements.length > 0 && (() => {
        const tickerItems =
          announcements.length < 3
            ? [...announcements, ...announcements, ...announcements]
            : announcements;

        return (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:bg-[#0d111c] dark:border-white/[0.08]">
            <div className="flex items-center">
              <div className="shrink-0 flex items-center gap-1.5 px-3.5 py-2.5 bg-primary/10 text-primary dark:bg-[#3d6bff]/15 dark:text-[#8ab4ff] border-r border-slate-200 dark:border-white/[0.08]">
                <Megaphone className="w-3.5 h-3.5" strokeWidth={2.2} aria-hidden="true" />
                <span className="text-[10px] font-mono font-semibold uppercase tracking-[0.08em]">Updates</span>
              </div>

              <div
                className="overflow-hidden relative flex-1 min-w-0"
                onMouseEnter={() => setTickerPaused(true)}
                onMouseLeave={() => setTickerPaused(false)}
              >
                <div
                  ref={tickerRef}
                  className="flex items-center py-2 whitespace-nowrap"
                  style={{ willChange: 'transform' }}
                >
                  <div ref={tickerSetRef} className="flex items-center shrink-0">
                    {tickerItems.map((ann, idx) => (
                      <span
                        key={`s1-${ann.id}-${idx}`}
                        className="inline-flex items-center gap-2 text-slate-600 dark:text-[#a6b0c3] text-xs mr-8"
                      >
                        {ann.is_ping ? (
                          <span className="relative flex h-2 w-2 shrink-0">
                            <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${getDotColor(ann.color)}`} />
                            <span className={`relative inline-flex rounded-full h-2 w-2 ${getDotColor(ann.color)}`} />
                          </span>
                        ) : (
                          <span className={`w-2 h-2 rounded-full shrink-0 ${getDotColor(ann.color)}`} />
                        )}
                        <span>{ann.text}</span>
                        {ann.link_url && (
                          <a
                            href={ann.link_url}
                            target={ann.link_url.startsWith('http') ? '_blank' : undefined}
                            rel="noopener noreferrer"
                            className="text-primary font-semibold hover:underline"
                          >
                            {ann.link_text || 'Learn more'}
                          </a>
                        )}
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center shrink-0" aria-hidden="true">
                    {tickerItems.map((ann, idx) => (
                      <span
                        key={`s2-${ann.id}-${idx}`}
                        className="inline-flex items-center gap-2 text-slate-600 dark:text-[#a6b0c3] text-xs mr-8"
                      >
                        {ann.is_ping ? (
                          <span className="relative flex h-2 w-2 shrink-0">
                            <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${getDotColor(ann.color)}`} />
                            <span className={`relative inline-flex rounded-full h-2 w-2 ${getDotColor(ann.color)}`} />
                          </span>
                        ) : (
                          <span className={`w-2 h-2 rounded-full shrink-0 ${getDotColor(ann.color)}`} />
                        )}
                        <span>{ann.text}</span>
                        {ann.link_url && (
                          <a
                            href={ann.link_url}
                            target={ann.link_url.startsWith('http') ? '_blank' : undefined}
                            rel="noopener noreferrer"
                            className="text-primary font-semibold hover:underline"
                          >
                            {ann.link_text || 'Learn more'}
                          </a>
                        )}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* KPI bento */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Balance hero */}
        <div className="sm:col-span-2 rounded-2xl p-6 bg-white border border-slate-200 shadow-xs dark:bg-[#0d111c] dark:border-white/[0.08] relative overflow-hidden">
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.07] dark:opacity-[0.14]"
            style={{ background: 'radial-gradient(420px 200px at 100% 0%, #3d6bff, transparent 70%)' }}
            aria-hidden="true"
          />
          <div className="relative flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Wallet className="w-4 h-4 text-primary" strokeWidth={2} aria-hidden="true" />
              <span className="text-[10px] font-mono font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-[#8a94a8]">
                Wallet balance
              </span>
            </div>
            <button
              type="button"
              onClick={handleRefresh}
              disabled={isRefreshingBalance}
              className="p-1.5 rounded-lg text-slate-400 hover:text-primary hover:bg-blue-50 dark:text-[#6b7386] dark:hover:text-[#8ab4ff] dark:hover:bg-white/[0.06] transition-colors cursor-pointer"
              title="Refresh balance"
              aria-label="Refresh balance"
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshingBalance ? 'animate-spin text-primary' : ''}`} strokeWidth={2} />
            </button>
          </div>

          <div className="relative mb-6">
            <div className="text-4xl sm:text-[2.75rem] leading-none font-bold text-slate-900 dark:text-[#eef1f7] tracking-tight tabular-nums">
              {loading ? (
                <div className="h-11 w-48 skeleton rounded-lg" />
              ) : (
                <CountUpBalance value={user?.balance || '0'} />
              )}
            </div>
            <p className="text-xs text-slate-500 dark:text-[#8a94a8] mt-2">
              Available for orders and virtual numbers
            </p>
          </div>

          <div className="relative flex flex-wrap items-center gap-2.5">
            <Link
              href="/dashboard/wallet"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-white text-xs font-semibold hover:bg-primary-hover transition-colors"
            >
              <Plus className="w-4 h-4" strokeWidth={2.4} aria-hidden="true" />
              <span>Add funds</span>
            </Link>
            <Link
              href="/dashboard/wallet"
              className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-50 dark:text-[#a6b0c3] dark:hover:text-white dark:hover:bg-white/[0.05] transition-colors"
            >
              <span>Transactions</span>
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={2.2} aria-hidden="true" />
            </Link>
          </div>
        </div>

        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          const toneRing =
            kpi.tone === 'blue'
              ? 'bg-blue-50 text-primary dark:bg-[#3d6bff]/15 dark:text-[#8ab4ff]'
              : kpi.tone === 'mint'
                ? 'bg-emerald-50 text-emerald-600 dark:bg-[#3ee6b4]/10 dark:text-[#3ee6b4]'
                : 'bg-slate-100 text-slate-600 dark:bg-white/[0.06] dark:text-[#a6b0c3]';
          return (
            <div
              key={kpi.label}
              className="rounded-2xl p-5 flex flex-col justify-between bg-white border border-slate-200 shadow-xs dark:bg-[#0d111c] dark:border-white/[0.08]"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-[#8a94a8]">
                  {kpi.label}
                </span>
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${toneRing}`}>
                  <Icon className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                </div>
              </div>

              <div className="my-3">
                <div className="text-3xl font-bold text-slate-900 dark:text-[#eef1f7] tracking-tight tabular-nums">
                  {kpi.value === null ? <div className="h-8 w-14 skeleton rounded-lg" /> : kpi.value}
                </div>
                <p className="text-[11px] text-slate-500 dark:text-[#8a94a8] mt-1">{kpi.hint}</p>
              </div>

              <Link
                href={kpi.href}
                className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1"
              >
                <span>{kpi.link}</span>
                <ArrowRight className="w-3 h-3" strokeWidth={2.2} aria-hidden="true" />
              </Link>
            </div>
          );
        })}
      </div>

      {/* Recent orders */}
      <div className="rounded-2xl p-5 sm:p-6 bg-white border border-slate-200 shadow-xs dark:bg-[#0d111c] dark:border-white/[0.08]">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-[#eef1f7]">Recent orders</h2>
            <p className="text-xs text-slate-500 dark:text-[#8a94a8] mt-0.5">Your latest five orders</p>
          </div>
          <Link
            href="/dashboard/orders"
            className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1"
          >
            <span>View all</span>
            <ArrowRight className="w-3.5 h-3.5" strokeWidth={2.2} aria-hidden="true" />
          </Link>
        </div>

        {loading ? (
          <div className="space-y-2.5">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-14 skeleton rounded-xl" />
            ))}
          </div>
        ) : orders.length > 0 ? (
          <>
            {/* Mobile cards */}
            <div className="block md:hidden space-y-3">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="p-4 rounded-xl bg-slate-50 border border-slate-200 dark:bg-[#121828] dark:border-white/[0.07] space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-semibold text-slate-900 dark:text-[#eef1f7] line-clamp-2">{order.service_name}</p>
                    <span className={`status-pill ${getStatusPill(order.status)} shrink-0`}>
                      {STATUS_LABEL[order.status.toLowerCase()] || order.status}
                    </span>
                  </div>

                  <div className="text-[11px] text-slate-500 dark:text-[#8a94a8] truncate">
                    <span className="opacity-70">Target:</span> {order.link}
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-white/[0.07] text-xs">
                    <div className="text-slate-500 dark:text-[#8a94a8]">
                      Qty: <span className="text-slate-900 dark:text-[#eef1f7] font-semibold tabular-nums">{order.quantity.toLocaleString()}</span>
                    </div>
                    <div className="text-slate-900 dark:text-[#eef1f7] font-semibold tabular-nums">{formatCurrency(order.charge)}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-white/[0.08] text-slate-500 dark:text-[#8a94a8] uppercase font-mono text-[10px] tracking-[0.08em]">
                    <th className="py-2.5 px-3 font-semibold">Service</th>
                    <th className="py-2.5 px-3 font-semibold">Target</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Quantity</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Charge</th>
                    <th className="py-2.5 px-3 font-semibold">Status</th>
                    <th className="py-2.5 px-3 font-semibold">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                  {orders.map((order) => (
                    <tr key={order.id} className="hover:bg-slate-50 dark:hover:bg-white/[0.03] transition-colors">
                      <td className="py-3.5 px-3 font-medium text-slate-900 dark:text-[#eef1f7] max-w-[220px] truncate">{order.service_name}</td>
                      <td className="py-3.5 px-3 text-slate-500 dark:text-[#8a94a8] max-w-[200px] truncate">{order.link}</td>
                      <td className="py-3.5 px-3 text-slate-900 dark:text-[#eef1f7] font-medium tabular-nums text-right">{order.quantity.toLocaleString()}</td>
                      <td className="py-3.5 px-3 text-slate-900 dark:text-[#eef1f7] font-semibold tabular-nums text-right">{formatCurrency(order.charge)}</td>
                      <td className="py-3.5 px-3">
                        <span className={`status-pill ${getStatusPill(order.status)}`}>
                          {STATUS_LABEL[order.status.toLowerCase()] || order.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 text-slate-500 dark:text-[#8a94a8] tabular-nums whitespace-nowrap">{formatDate(order.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <div className="py-10 px-4 text-center flex flex-col items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-slate-100 text-slate-500 dark:bg-white/[0.06] dark:text-[#a6b0c3] flex items-center justify-center">
              <Activity className="w-5 h-5" strokeWidth={2} aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-[#eef1f7]">No orders yet</p>
              <p className="text-xs text-slate-500 dark:text-[#8a94a8] mt-1">
                Choose a service and your first order will show up here.
              </p>
            </div>
            <Link href="/dashboard/new-order" className="btn-primary inline-flex items-center gap-2 !px-4 !py-2.5 !text-xs">
              <Plus className="w-4 h-4" strokeWidth={2.4} aria-hidden="true" />
              <span>Create your first order</span>
            </Link>
          </div>
        )}
      </div>

      {/* Quick shortcuts */}
      {isOtpActive && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link
            href="/dashboard/virtual-numbers"
            className="group rounded-2xl p-5 bg-white border border-slate-200 hover:border-primary/40 shadow-xs transition-colors dark:bg-[#0d111c] dark:border-white/[0.08] dark:hover:border-[#6fa8ff]/40 flex items-start gap-4"
          >
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-primary dark:bg-[#3d6bff]/15 dark:text-[#8ab4ff] flex items-center justify-center shrink-0">
              <Smartphone className="w-5 h-5" strokeWidth={2} aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-[#eef1f7] group-hover:text-primary transition-colors">
                Rent a virtual number
              </h3>
              <p className="text-xs text-slate-500 dark:text-[#8a94a8] mt-1">
                Pick a country and service, then read the SMS code live. Auto-refund if it does not arrive.
              </p>
            </div>
            <ArrowUpRight className="w-4 h-4 text-slate-400 dark:text-[#6b7386] shrink-0 ml-auto" strokeWidth={2} aria-hidden="true" />
          </Link>

          <Link
            href="/api-docs"
            className="group rounded-2xl p-5 bg-white border border-slate-200 hover:border-primary/40 shadow-xs transition-colors dark:bg-[#0d111c] dark:border-white/[0.08] dark:hover:border-[#6fa8ff]/40 flex items-start gap-4"
          >
            <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-600 dark:bg-white/[0.06] dark:text-[#a6b0c3] flex items-center justify-center shrink-0">
              <Code2 className="w-5 h-5" strokeWidth={2} aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-[#eef1f7] group-hover:text-primary transition-colors">
                Automate with the API
              </h3>
              <p className="text-xs text-slate-500 dark:text-[#8a94a8] mt-1">
                Place orders, check status and rent numbers from your own scripts with one API key.
              </p>
            </div>
            <ArrowUpRight className="w-4 h-4 text-slate-400 dark:text-[#6b7386] shrink-0 ml-auto" strokeWidth={2} aria-hidden="true" />
          </Link>
        </div>
      )}
    </div>
  );
}
