'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import Logo from '@/components/Logo';
import TawkTo from '@/components/TawkTo';
import FloatingChatMenu from '@/components/FloatingChatMenu';
import MobileBottomNav from '@/components/MobileBottomNav';
import { formatCurrency } from '@/lib/utils';
import CountUpBalance from '@/components/CountUpBalance';
import { useState, useEffect, useRef } from 'react';
import { useActivityTracker } from '@/hooks/useActivityTracker';
import { useMobileDrawer } from '@/hooks/useMobileDrawer';
import { otpApi } from '@/lib/api';
import MobileProfileDropdown from '@/components/MobileProfileDropdown';
import { ThemeToggle } from '@/contexts/ThemeContext';
import {
  LayoutDashboard,
  PlusCircle,
  ListOrdered,
  Wallet,
  Smartphone,
  Code2,
  Settings,
  RefreshCw,
  LogOut,
  X,
  Menu,
  ArrowUpRight,
} from 'lucide-react';

interface SidebarLink {
  name: string;
  href: string;
  icon: React.ReactNode;
  badge?: string;
}

const icon = (Icon: React.ComponentType<{ size?: number; strokeWidth?: number }>) => (
  <Icon size={18} strokeWidth={1.75} />
);

const sidebarLinks: SidebarLink[] = [
  { name: 'Dashboard', href: '/dashboard', icon: icon(LayoutDashboard) },
  { name: 'New Order', href: '/dashboard/new-order', icon: icon(PlusCircle) },
  { name: 'My Orders', href: '/dashboard/orders', icon: icon(ListOrdered) },
  { name: 'Wallet', href: '/dashboard/wallet', icon: icon(Wallet) },
  { name: 'Virtual Numbers', href: '/dashboard/virtual-numbers', icon: icon(Smartphone), badge: 'NEW' },
  { name: 'API Docs', href: '/api-docs', icon: icon(Code2) },
  { name: 'Settings', href: '/dashboard/settings', icon: icon(Settings) },
];

interface DashboardShellProps {
  children: React.ReactNode;
  showBanner?: boolean;
}

function isActiveRoute(pathname: string, href: string) {
  if (href === '/dashboard') return pathname === '/dashboard';
  if (href === '/api-docs') return pathname === '/api-docs' || pathname.startsWith('/api-docs/');
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function DashboardShell({ children, showBanner = true }: DashboardShellProps) {
  const pathname = usePathname();
  const { user, logout, refreshUser, isLoading } = useAuth();
  const { open: sidebarOpen, close: closeSidebar, openDrawer, drawerRef, triggerRef } = useMobileDrawer();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [otpEnabled, setOtpEnabled] = useState(true);
  const navRef = useRef<HTMLElement | null>(null);
  useActivityTracker();

  useEffect(() => {
    otpApi.getStatus().then((res) => {
      if (res.data && typeof res.data.is_active === 'boolean') {
        setOtpEnabled(res.data.is_active);
      }
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (!navRef.current) return;
    const active = navRef.current.querySelector<HTMLElement>('[aria-current="page"]');
    active?.scrollIntoView({ block: 'nearest' });
  }, [pathname]);

  const visibleLinks = sidebarLinks.filter((link) => {
    if (link.href === '/dashboard/virtual-numbers' && !otpEnabled) return false;
    return true;
  });

  const handleRefreshBalance = async () => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    await refreshUser();
    setTimeout(() => setIsRefreshing(false), 500);
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-slate-50 dark:bg-[#070a12] flex pb-28 lg:pb-0">
        {/* Mobile backdrop */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-sm lg:hidden"
            onClick={closeSidebar}
            aria-hidden="true"
          />
        )}

        {/* Sidebar drawer — single scroll region */}
        <aside
          ref={drawerRef}
          id="user-sidebar"
          role={sidebarOpen ? 'dialog' : undefined}
          aria-modal={sidebarOpen ? 'true' : undefined}
          aria-label="Dashboard navigation"
          tabIndex={-1}
          className={`user-sidebar fixed inset-y-0 left-0 w-72 max-w-[84vw] z-50 flex flex-col transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          } lg:translate-x-0`}
        >
          {/* Header */}
          <div className="h-16 shrink-0 flex items-center justify-between px-5 border-b border-slate-200 dark:border-white/[0.07]">
            <Link href="/dashboard" className="flex items-center" aria-label="Caryvn dashboard">
              <Logo width={148} height={30} className="dark:hidden" />
              <Logo width={148} height={30} variant="dark" className="hidden dark:block" />
            </Link>
            <button
              type="button"
              onClick={closeSidebar}
              className="lg:hidden p-2 rounded-lg text-slate-500 dark:text-[#9aa3b5] hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors"
              aria-label="Close navigation"
            >
              <X size={18} strokeWidth={2} />
            </button>
          </div>

          {/* Balance block */}
          <div className="shrink-0 p-4 border-b border-slate-200 dark:border-white/[0.07]">
            <div className="rounded-[14px] p-4 bg-slate-50 border border-slate-200 dark:bg-[#121828] dark:border-white/[0.08]">
              <div className="flex items-center justify-between mb-1">
                <p className="text-[10px] font-mono uppercase tracking-[0.08em] text-slate-500 dark:text-[#8a94a8]">
                  Available balance
                </p>
                <button
                  type="button"
                  onClick={handleRefreshBalance}
                  disabled={isRefreshing}
                  className="p-1 rounded-md text-slate-400 hover:text-primary dark:text-[#6b7386] dark:hover:text-[#8ab4ff] transition-colors cursor-pointer"
                  title="Refresh balance"
                  aria-label="Refresh balance"
                >
                  <RefreshCw size={14} strokeWidth={2} className={isRefreshing ? 'animate-spin' : ''} />
                </button>
              </div>
              <p className="text-[#2563eb] dark:text-[#8ab4ff] text-2xl font-bold tracking-tight tabular-nums">
                <CountUpBalance value={user?.balance || '0'} />
              </p>
              <Link
                href="/dashboard/wallet"
                onClick={closeSidebar}
                className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563eb] dark:text-[#8ab4ff] hover:underline"
              >
                <span>Add funds</span>
                <ArrowUpRight size={13} strokeWidth={2.2} />
              </Link>
            </div>
          </div>

          {/* Single scroll region */}
          <nav ref={navRef} className="user-sidebar-nav flex-1 min-h-0 overflow-y-auto overscroll-contain p-3 space-y-1">
            {visibleLinks.map((link) => {
              const active = isActiveRoute(pathname, link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={closeSidebar}
                  aria-current={active ? 'page' : undefined}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-[10px] text-[13px] transition-colors ${
                    active
                      ? 'drawer-active-pill'
                      : 'text-slate-600 dark:text-[#9aa3b5] hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.05] font-medium'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <span className="shrink-0">{link.icon}</span>
                    <span>{link.name}</span>
                  </span>
                  {link.badge && (
                    <span className="px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 rounded-md">
                      {link.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Footer */}
          <div className="shrink-0 p-3 border-t border-slate-200 dark:border-white/[0.07] space-y-2">
            <div className="flex items-center gap-3 px-1 pb-2">
              <div className="w-9 h-9 rounded-[10px] bg-blue-50 dark:bg-[#3d6bff]/15 text-[#2563eb] dark:text-[#8ab4ff] font-semibold text-xs flex items-center justify-center border border-blue-100 dark:border-[#3d6bff]/25 shrink-0">
                {user?.first_name?.[0] || user?.email?.[0]?.toUpperCase() || '?'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-slate-900 dark:text-[#eef1f7] font-semibold text-[13px] truncate">
                  {user?.first_name ? `${user.first_name} ${user.last_name || ''}` : user?.email?.split('@')[0]}
                </p>
                <p className="text-slate-500 dark:text-[#8a94a8] text-[11px] truncate">
                  {user?.username ? `@${user.username}` : user?.email}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <ThemeToggle className="flex-1 border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-white/10 dark:text-[#c3cbdb] dark:hover:bg-white/[0.06]" />
              <button
                type="button"
                onClick={logout}
                className="flex-1 flex items-center justify-center gap-2 h-9 px-3 rounded-full text-[12px] font-semibold text-rose-600 dark:text-[#ff8c84] bg-rose-50 dark:bg-[#ff5a52]/10 border border-rose-200 dark:border-[#ff5a52]/25 hover:bg-rose-100 dark:hover:bg-[#ff5a52]/20 transition-colors cursor-pointer"
              >
                <LogOut size={14} strokeWidth={2} />
                <span>Log out</span>
              </button>
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 lg:ml-72 min-w-0">
          {/* Mobile Top App Bar */}
          <div className="lg:hidden sticky top-0 z-30 h-16 bg-white/95 dark:bg-[#0a0e19]/95 backdrop-blur-md border-b border-slate-200 dark:border-white/[0.07] flex items-center justify-between px-4">
            <button
              ref={triggerRef}
              type="button"
              onClick={openDrawer}
              aria-label="Open dashboard navigation"
              aria-expanded={sidebarOpen}
              aria-controls="user-sidebar"
              className="p-2 -ml-2 rounded-xl text-slate-600 dark:text-[#c3cbdb] hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors"
            >
              <Menu size={22} strokeWidth={2} />
            </button>
            <Link href="/dashboard" className="flex items-center justify-center" aria-label="Caryvn dashboard">
              <Logo width={140} height={28} className="dark:hidden" />
              <Logo width={140} height={28} variant="dark" className="hidden dark:block" />
            </Link>
            <div className="flex items-center gap-1.5">
              <MobileProfileDropdown user={user} logout={logout} />
            </div>
          </div>

          <div className="p-4 sm:p-6 lg:p-8 min-w-0 max-w-7xl mx-auto">
            {/* Low Balance Warning Banner */}
            {showBanner && !isLoading && user && parseFloat(user.balance) < 500 && (
              <div className="mb-6 bg-amber-50 dark:bg-amber-400/10 border border-amber-200 dark:border-amber-400/25 rounded-2xl p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-400/15 flex items-center justify-center shrink-0 text-amber-600">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                      />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-amber-800 dark:text-amber-200 font-bold text-sm">Low wallet balance</h3>
                    <p className="text-slate-600 dark:text-[#a6b0c3] text-xs mt-0.5">
                      Your balance is currently {formatCurrency(user.balance)}. Top up to prevent service interruptions.
                    </p>
                  </div>
                </div>
                <Link
                  href="/dashboard/wallet"
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl transition-colors shrink-0"
                >
                  Deposit now
                </Link>
              </div>
            )}

            {children}
          </div>
        </main>

        <MobileBottomNav />
        <FloatingChatMenu />
        <TawkTo />
      </div>
    </ProtectedRoute>
  );
}
