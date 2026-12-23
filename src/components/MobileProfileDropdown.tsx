'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { formatCurrency } from '@/lib/utils';
import { ThemeToggle } from '@/contexts/ThemeContext';

interface User {
  id?: string;
  email?: string;
  first_name?: string;
  last_name?: string;
  username?: string;
  balance?: string;
  is_staff?: boolean;
}

interface MobileProfileDropdownProps {
  user: User | null;
  logout: () => Promise<void>;
  isAdmin?: boolean;
}

export default function MobileProfileDropdown({ user, logout, isAdmin = false }: MobileProfileDropdownProps) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [lastPathname, setLastPathname] = useState(pathname);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => {
    setIsOpen(false);
    triggerRef.current?.focus();
  }, []);

  // Close when route changes (adjust state during render, no effect needed).
  if (lastPathname !== pathname) {
    setLastPathname(pathname);
    if (isOpen) setIsOpen(false);
  }

  // Close on outside click / Escape; lock document scroll while open.
  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        close();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
      document.addEventListener('keydown', handleKey);
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.removeEventListener('mousedown', handleOutsideClick);
        document.removeEventListener('keydown', handleKey);
        document.body.style.overflow = prevOverflow;
      };
    }
  }, [isOpen, close]);

  const initials = (
    user?.first_name?.[0] ||
    user?.username?.[0] ||
    user?.email?.[0] ||
    'U'
  ).toUpperCase();

  const displayName = user?.first_name
    ? `${user.first_name} ${user.last_name || ''}`.trim()
    : user?.username || user?.email?.split('@')[0] || 'My Account';

  const userNavigation = [
    {
      name: 'Virtual Numbers (OTP)',
      href: '/dashboard/virtual-numbers',
      badge: 'SMS',
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
        </svg>
      ),
    },
    {
      name: 'Dashboard',
      href: '/dashboard',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      ),
    },
    {
      name: 'Wallet & Top Up',
      href: '/dashboard/wallet',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
        </svg>
      ),
    },
    {
      name: 'Order History',
      href: '/dashboard/orders',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
        </svg>
      ),
    },
    {
      name: 'Account Settings',
      href: '/dashboard/settings',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
    },
    {
      name: 'API Documentation',
      href: '/api-docs',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
        </svg>
      ),
    },
  ];

  const adminNavigation = [
    {
      name: 'Admin Dashboard',
      href: '/admin',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
        </svg>
      ),
    },
    {
      name: 'Virtual Numbers (OTP)',
      href: '/admin/otp',
      badge: 'ZAP',
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
        </svg>
      ),
    },
    {
      name: 'Users Management',
      href: '/admin/users',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      ),
    },
    {
      name: 'Orders',
      href: '/admin/orders',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
      ),
    },
    {
      name: 'Manual Deposits',
      href: '/admin/deposits',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      ),
    },
    {
      name: 'Transactions',
      href: '/admin/transactions',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
        </svg>
      ),
    },
    {
      name: 'Markup Rules',
      href: '/admin/markup',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
        </svg>
      ),
    },
    {
      name: 'Go to User Dashboard',
      href: '/dashboard',
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
      ),
    },
  ];

  const navItems = isAdmin ? adminNavigation : userNavigation;

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Trigger Avatar Button */}
      <button
        ref={triggerRef}
        onClick={() => setIsOpen((prev) => !prev)}
        type="button"
        aria-label="User profile menu"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls="profile-menu"
        className={`relative flex items-center justify-center w-9 h-9 rounded-full bg-primary dark:bg-[#3d6bff] text-white font-semibold text-xs shadow-sm ring-2 transition-all active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#6fa8ff]/40 ${
          isOpen ? 'ring-[#6fa8ff]/70' : 'ring-white/80 dark:ring-white/15 hover:ring-[#6fa8ff]/50'
        }`}
      >
        <span>{initials}</span>
        <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-[#3ee6b4] border-2 border-white dark:border-[#0a0e19] rounded-full" aria-hidden="true" />
      </button>

      {/* Backdrop for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/45 backdrop-blur-sm lg:hidden animate-in fade-in duration-200"
          onClick={() => setIsOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Dropdown Menu */}
      {isOpen && (
        <div
          id="profile-menu"
          role="menu"
          aria-label="Profile and account"
          className="absolute right-0 top-12 z-50 w-[min(19rem,calc(100vw-2.5rem))] max-h-[calc(100dvh-6rem)] overflow-y-auto overscroll-contain rounded-[22px] border border-slate-200 bg-white p-2 shadow-[0_24px_64px_-16px_rgba(15,23,42,0.28)] animate-in fade-in slide-in-from-top-2 duration-150 dark:border-white/9 dark:bg-[#0b101c]/95 dark:shadow-[0_28px_70px_-20px_rgba(0,0,0,0.8)] dark:backdrop-blur-2xl"
        >
          {/* User Profile Card */}
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-3.5 dark:border-white/[0.07] dark:bg-white/[0.035]">
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-[13px] bg-primary dark:bg-[#3d6bff] text-white font-semibold flex items-center justify-center text-sm shadow-sm shrink-0"
                aria-hidden="true"
              >
                {initials}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-semibold text-slate-900 dark:text-white truncate">{displayName}</p>
                <p className="text-[11px] font-mono text-slate-500 dark:text-[#8a94a8] truncate">
                  @{user?.username || 'user'}
                </p>
                {user?.email && (
                  <p className="text-[11px] text-slate-400 dark:text-[#6b768c] truncate">{user.email}</p>
                )}
              </div>
            </div>

            {/* Wallet Balance Badge */}
            {!isAdmin && user?.balance !== undefined && (
              <div className="mt-3 flex items-center justify-between rounded-[11px] border border-slate-200 bg-white px-3 py-2 dark:border-white/[0.07] dark:bg-white/3">
                <span className="font-mono text-[10px] uppercase tracking-widest text-slate-500 dark:text-[#6b768c]">
                  Balance
                </span>
                <span className="font-mono text-[12px] font-semibold text-primary dark:text-[#8ab4ff] tabular-nums">
                  {formatCurrency(user.balance)}
                </span>
              </div>
            )}
          </div>

          {/* Links Section */}
          <div className="pt-2 space-y-0.5">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  role="menuitem"
                  onClick={() => setIsOpen(false)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-[13px] transition-colors ${
                    isActive
                      ? 'bg-blue-50 text-primary font-semibold ring-1 ring-inset ring-primary/15 dark:bg-[#3d6bff]/16 dark:text-[#9cc2ff] dark:ring-[#6fa8ff]/25'
                      : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900 font-medium dark:text-[#c3cbdb] dark:hover:bg-white/5 dark:hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`w-7 h-7 rounded-[9px] flex items-center justify-center shrink-0 transition-colors ${
                        isActive
                          ? 'bg-primary/10 text-primary dark:bg-[#3d6bff]/20 dark:text-[#9cc2ff]'
                          : 'bg-slate-100 text-slate-500 dark:bg-white/5 dark:text-[#8a94a8]'
                      }`}
                      aria-hidden="true"
                    >
                      {item.icon}
                    </span>
                    <span className="truncate">{item.name}</span>
                  </div>
                  {item.badge && (
                    <span className="px-1.5 py-0.5 font-mono text-[9px] tracking-[0.08em] font-semibold rounded-md border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-[#3ee6b4]/25 dark:bg-[#3ee6b4]/10 dark:text-[#3ee6b4]">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>

          {/* Preferences + Logout Section */}
          <div className="mt-2 pt-2 border-t border-slate-100 dark:border-white/[0.07] space-y-0.5">
            <div className="px-1 pb-1">
              <ThemeToggle className="w-full justify-between border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-white/10 dark:text-[#c3cbdb] dark:hover:bg-white/6" />
            </div>
            <button
              onClick={async () => {
                setIsOpen(false);
                await logout();
              }}
              type="button"
              role="menuitem"
              className="w-full flex items-center gap-3 px-2.5 py-2.5 rounded-xl text-[13px] font-medium text-rose-600 dark:text-[#ff8c84] hover:bg-rose-50 dark:hover:bg-[#ff5a52]/10 transition-colors cursor-pointer"
            >
              <span className="w-7 h-7 rounded-[9px] bg-rose-50 dark:bg-[#ff5a52]/10 flex items-center justify-center shrink-0" aria-hidden="true">
                <svg className="w-4 h-4 text-rose-500 dark:text-[#ff8c84]" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
              </span>
              <span>Log out</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
