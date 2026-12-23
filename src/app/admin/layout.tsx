'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import Logo from '@/components/Logo';
import MobileBottomNav from '@/components/MobileBottomNav';
import { useState, useEffect, useRef } from 'react';
import { useActivityTracker } from '@/hooks/useActivityTracker';
import { useMobileDrawer } from '@/hooks/useMobileDrawer';
import { adminApi } from '@/lib/api';
import AdminNotificationCenter, { AdminNotificationItem } from '@/components/AdminNotificationCenter';
import MobileProfileDropdown from '@/components/MobileProfileDropdown';
import { ThemeToggle } from '@/contexts/ThemeContext';
import {
  LayoutDashboard,
  BarChart3,
  Users,
  ShoppingBag,
  Banknote,
  CreditCard,
  Tags,
  Smartphone,
  RefreshCw,
  Megaphone,
  Newspaper,
  ShieldCheck,
  ScrollText,
  LifeBuoy,
  Settings,
  ChevronLeft,
  LogOut,
  X,
  Menu,
} from 'lucide-react';

interface AdminLink {
  name: string;
  href: string;
  icon: React.ReactNode;
}

interface AdminGroup {
  label: string;
  links: AdminLink[];
}

const icon = (Icon: React.ComponentType<{ size?: number; strokeWidth?: number }>) => (
  <Icon size={18} strokeWidth={1.75} />
);

const adminGroups: AdminGroup[] = [
  {
    label: 'Overview',
    links: [
      { name: 'Overview', href: '/admin', icon: icon(LayoutDashboard) },
      { name: 'Analytics', href: '/admin/analytics', icon: icon(BarChart3) },
    ],
  },
  {
    label: 'Operations',
    links: [
      { name: 'Orders', href: '/admin/orders', icon: icon(ShoppingBag) },
      { name: 'Manual Deposits', href: '/admin/deposits', icon: icon(Banknote) },
      { name: 'Transactions', href: '/admin/transactions', icon: icon(CreditCard) },
      { name: 'OTP Numbers', href: '/admin/otp', icon: icon(Smartphone) },
      { name: 'Sync Services', href: '/admin/sync', icon: icon(RefreshCw) },
    ],
  },
  {
    label: 'Growth',
    links: [
      { name: 'Users', href: '/admin/users', icon: icon(Users) },
      { name: 'Markup Rules', href: '/admin/markup', icon: icon(Tags) },
      { name: 'Ads & Popups', href: '/admin/ads', icon: icon(Megaphone) },
      { name: 'Blog CMS', href: '/admin/blog', icon: icon(Newspaper) },
    ],
  },
  {
    label: 'System',
    links: [
      { name: 'Tickets', href: '/admin/tickets', icon: icon(LifeBuoy) },
      { name: 'Security & Audit', href: '/admin/audit', icon: icon(ShieldCheck) },
      { name: 'System Logs', href: '/admin/logs', icon: icon(ScrollText) },
      { name: 'Site Settings', href: '/admin/settings', icon: icon(Settings) },
    ],
  },
];

function isLinkActive(pathname: string, href: string) {
  if (href === '/admin') return pathname === '/admin';
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, token, logout } = useAuth();
  const { open: sidebarOpen, close: closeSidebar, openDrawer, drawerRef, triggerRef } = useMobileDrawer();
  const [pendingDepositsCount, setPendingDepositsCount] = useState(0);
  const [criticalAlert, setCriticalAlert] = useState<AdminNotificationItem | null>(null);
  const navRef = useRef<HTMLElement | null>(null);
  useActivityTracker();

  useEffect(() => {
    if (!token) return;

    const fetchPendingCounts = async () => {
      try {
        const depositsRes = await adminApi.getPendingDepositsCount(token);
        if (depositsRes.data && typeof (depositsRes.data as { count?: number }).count === 'number') {
          setPendingDepositsCount((depositsRes.data as { count?: number }).count as number);
        }
      } catch (error) {
        console.error('Failed to fetch pending counts:', error);
      }
    };

    fetchPendingCounts();
    const interval = setInterval(() => {
      if (!document.hidden) fetchPendingCounts();
    }, 30000);
    return () => clearInterval(interval);
  }, [token, pathname]);

  // Keep the active item in view when the route changes.
  useEffect(() => {
    if (!navRef.current) return;
    const active = navRef.current.querySelector<HTMLElement>('[aria-current="page"]');
    active?.scrollIntoView({ block: 'nearest' });
  }, [pathname]);

  return (
    <ProtectedRoute adminOnly>
      <div className="min-h-screen bg-slate-50 dark:bg-[#070a12] flex pb-28 lg:pb-0">
        {/* Mobile backdrop */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm lg:hidden"
            onClick={closeSidebar}
            aria-hidden="true"
          />
        )}

        {/* Admin drawer — single scroll region (nav), dark Night Signal surface */}
        <aside
          ref={drawerRef}
          id="admin-sidebar"
          role={sidebarOpen ? 'dialog' : undefined}
          aria-modal={sidebarOpen ? 'true' : undefined}
          aria-label="Admin navigation"
          tabIndex={-1}
          className={`admin-sidebar fixed inset-y-0 left-0 w-72 max-w-[84vw] z-50 flex flex-col bg-[#070a12] border-r border-white/[0.07] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          } lg:translate-x-0`}
        >
          {/* Header */}
          <div className="h-16 shrink-0 flex items-center justify-between px-5 border-b border-white/[0.07]">
            <Link href="/admin" className="flex items-center gap-2" aria-label="Caryvn admin home">
              <Logo width={148} height={30} variant="dark" />
              <span className="ml-1 rounded-md border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.08em] text-[#8a94a8]">
                Admin
              </span>
            </Link>
            <button
              type="button"
              onClick={closeSidebar}
              className="lg:hidden p-2 rounded-lg text-[#8a94a8] hover:text-white hover:bg-white/[0.06] transition-colors"
              aria-label="Close navigation"
            >
              <X size={18} strokeWidth={2} />
            </button>
          </div>

          {/* Single scroll region */}
          <nav
            ref={navRef}
            className="admin-sidebar-nav flex-1 min-h-0 overflow-y-auto overscroll-contain px-3 py-4"
          >
            {adminGroups.map((group) => (
              <div key={group.label} className="mb-5 last:mb-0">
                <p className="px-3 pb-2 font-mono text-[10px] uppercase tracking-[0.1em] text-[#5f687c]">
                  {group.label}
                </p>
                <div className="space-y-0.5">
                  {group.links.map((link) => {
                    const isActive = isLinkActive(pathname, link.href);
                    return (
                      <Link
                        key={link.name}
                        href={link.href}
                        onClick={closeSidebar}
                        aria-current={isActive ? 'page' : undefined}
                        className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-[10px] text-[13px] transition-colors ${
                          isActive
                            ? 'admin-sidebar-active font-semibold'
                            : 'text-[#9aa3b5] hover:text-white hover:bg-white/[0.05] font-medium'
                        }`}
                      >
                        <span className="flex items-center gap-3 min-w-0">
                          <span className="shrink-0">{link.icon}</span>
                          <span className="truncate">{link.name}</span>
                        </span>
                        {link.name === 'Manual Deposits' && pendingDepositsCount > 0 && (
                          <span className="bg-[#ff5a52] text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full leading-none">
                            {pendingDepositsCount > 99 ? '99+' : pendingDepositsCount}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>

          {/* Footer */}
          <div className="shrink-0 p-3 border-t border-white/[0.07] space-y-2 bg-[#070a12]">
            <Link
              href="/dashboard"
              onClick={closeSidebar}
              className="w-full flex items-center justify-center gap-2 h-9 px-3 rounded-[10px] text-[12px] font-semibold text-[#c3cbdb] bg-white/[0.04] border border-white/[0.08] hover:bg-white/[0.08] hover:text-white transition-colors"
            >
              <ChevronLeft size={15} strokeWidth={2} />
              <span>User dashboard</span>
            </Link>

            <button
              type="button"
              onClick={logout}
              className="w-full flex items-center justify-center gap-2 h-9 px-3 rounded-[10px] text-[12px] font-semibold text-[#ff8c84] bg-[#ff5a52]/10 border border-[#ff5a52]/20 hover:bg-[#ff5a52]/20 transition-colors cursor-pointer"
            >
              <LogOut size={15} strokeWidth={2} />
              <span>Log out</span>
            </button>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 lg:ml-72 min-w-0">
          {/* Desktop top header bar */}
          <header className="hidden lg:flex sticky top-0 z-30 h-16 bg-white/90 dark:bg-[#0a0e19]/90 backdrop-blur-md border-b border-slate-200 dark:border-white/[0.07] items-center justify-end px-8 gap-3">
            <ThemeToggle className="border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-white/10 dark:text-[#c3cbdb] dark:hover:bg-white/[0.06]" />
            <AdminNotificationCenter token={token || ''} onCriticalAlertChange={setCriticalAlert} />
          </header>

          {/* Mobile top bar */}
          <div className="lg:hidden sticky top-0 z-30 h-16 bg-white/95 dark:bg-[#0a0e19]/95 backdrop-blur-md border-b border-slate-200 dark:border-white/[0.07] flex items-center justify-between px-4">
            <button
              ref={triggerRef}
              type="button"
              onClick={openDrawer}
              aria-label="Open admin navigation"
              aria-expanded={sidebarOpen}
              aria-controls="admin-sidebar"
              className="p-2 -ml-2 rounded-xl text-slate-600 dark:text-[#c3cbdb] hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors"
            >
              <Menu size={22} strokeWidth={2} />
            </button>
            <Link href="/admin" className="flex items-center justify-center" aria-label="Caryvn admin home">
              <Logo width={140} height={28} className="dark:hidden" />
              <Logo width={140} height={28} variant="dark" className="hidden dark:block" />
            </Link>
            <div className="flex items-center gap-1.5">
              <AdminNotificationCenter token={token || ''} onCriticalAlertChange={setCriticalAlert} />
              <MobileProfileDropdown user={user} logout={logout} isAdmin />
            </div>
          </div>

          <div className="p-4 sm:p-6 lg:p-8 min-w-0 max-w-7xl mx-auto">
            {criticalAlert && (
              <div className="mb-6 p-4 rounded-2xl bg-rose-50 dark:bg-[#ff5a52]/10 border border-rose-200 dark:border-[#ff5a52]/30 text-rose-950 dark:text-[#ffb3ad] flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-rose-100 dark:bg-[#ff5a52]/15 text-rose-600 dark:text-[#ff7f76] flex items-center justify-center shrink-0 mt-0.5">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="text-sm font-bold">{criticalAlert.title}</h4>
                    <p className="text-xs opacity-80 mt-0.5 leading-relaxed">{criticalAlert.message}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    href={criticalAlert.title.toLowerCase().includes('order') ? '/admin/orders' : '/admin/sync'}
                    className="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-colors"
                  >
                    {criticalAlert.title.toLowerCase().includes('order') ? 'View Orders' : 'View Providers'}
                  </Link>
                  <button
                    type="button"
                    onClick={async () => {
                      if (token) {
                        try {
                          await adminApi.markNotificationRead(token, criticalAlert.id);
                        } catch (e) {
                          console.warn('Failed to mark read:', e);
                        }
                        setCriticalAlert(null);
                        window.dispatchEvent(new CustomEvent('admin-notifications-refresh'));
                      }
                    }}
                    className="p-1.5 rounded-xl text-rose-600 dark:text-[#ff7f76] hover:bg-rose-100 dark:hover:bg-[#ff5a52]/15 transition-colors cursor-pointer"
                    aria-label="Dismiss alert"
                  >
                    <X size={15} strokeWidth={2.2} />
                  </button>
                </div>
              </div>
            )}
            {children}
          </div>
        </main>
      </div>

      {/* Floating admin dock */}
      <MobileBottomNav isAdmin badgeCount={pendingDepositsCount} />
    </ProtectedRoute>
  );
}
