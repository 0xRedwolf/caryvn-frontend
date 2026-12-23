'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { formatCurrency } from '@/lib/utils';
import Logo from '@/components/Logo';
import MobileProfileDropdown from '@/components/MobileProfileDropdown';
import { useMotionPreference } from '@/components/landing/MotionContext';
import { ThemeToggle } from '@/contexts/ThemeContext';

interface MobileNavItem {
  name: string;
  href: string;
  badge?: string;
}

/** Routes that render the dark "Night Signal" public chrome. */
const PUBLIC_ROUTES = ['/', '/services', '/blog', '/api-docs', '/about', '/faq', '/privacy', '/terms'];

function isPublicPath(pathname: string | null) {
  if (!pathname) return false;
  return PUBLIC_ROUTES.some((route) => pathname === route || pathname.startsWith(`${route}/`));
}

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
  const { paused, reducedMotion, toggle } = useMotionPreference();
  const isPublic = isPublicPath(pathname);
  const darkChrome = isPublic;

  // Dropdown is closed automatically on route change via the `key` on the
  // mobile nav panel; no effect needed for that.
  const closeMenu = useCallback(() => {
    setDropdownOpen(false);
    menuButtonRef.current?.focus();
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY || 0;
      setScrolled(y > 24);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, y / max) : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && dropdownOpen) closeMenu();
    };
    if (dropdownOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
      document.addEventListener('keydown', onKey);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [dropdownOpen, closeMenu]);

  const primaryLinks: MobileNavItem[] = [
    { name: 'Home', href: '/' },
    { name: 'Services', href: '/services' },
    { name: 'Virtual Numbers', href: '/dashboard/virtual-numbers', badge: 'OTP' },
    { name: 'API', href: '/api-docs' },
    { name: 'Blog', href: '/blog' },
  ];

  const moreLinks: MobileNavItem[] = [
    { name: 'About', href: '/about' },
    { name: 'FAQ', href: '/faq' },
  ];

  const allMobileLinks = [...primaryLinks, ...moreLinks];

  const navBg = darkChrome
    ? scrolled
      ? 'bg-[#070a12]/92 backdrop-blur-xl border-b border-white/10'
      : 'bg-[#070a12]/55 backdrop-blur-md border-b border-white/6'
    : scrolled
      ? 'bg-white/95 dark:bg-[#0a0e19]/95 backdrop-blur-xl border-b border-slate-200 dark:border-white/10 shadow-[0_1px_0_rgba(15,23,42,0.04)]'
      : 'bg-white/80 dark:bg-[#0a0e19]/80 backdrop-blur-md border-b border-slate-200/70 dark:border-white/6';

  const linkBase = darkChrome
    ? 'text-[13.5px] font-medium tracking-[-0.005em] transition-colors'
    : 'text-[13.5px] font-semibold tracking-[-0.005em] transition-colors';

  const getLinkClass = (href: string, active: boolean) => {
    if (darkChrome) {
      return `${linkBase} ${active ? 'text-white' : 'text-slate-300 hover:text-white'}`;
    }
    return `${linkBase} ${active ? 'text-primary font-bold' : 'text-slate-600 dark:text-[#c3cbdb] hover:text-slate-900 dark:hover:text-white'}`;
  };

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-40 h-16 flex items-center transition-[background-color,border-color,box-shadow] duration-300 ${navBg}`}
      aria-label="Main"
    >
      {darkChrome && (
        <div
          className="absolute left-0 top-0 h-0.5 w-full origin-left bg-linear-to-r from-[#3d6bff] via-[#6fa8ff] to-[#3ee6b4] transition-opacity duration-200"
          style={{ transform: `scaleX(${progress})`, opacity: progress > 0.005 ? 1 : 0 }}
          aria-hidden="true"
        />
      )}

      <div className="w-full max-w-7xl px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        {/* Mobile Left: Hamburger */}
        <div key={pathname} className="md:hidden relative" ref={dropdownRef}>
          <button
            ref={menuButtonRef}
            onClick={() => setDropdownOpen((prev) => !prev)}
            type="button"
            aria-label={dropdownOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={dropdownOpen}
            aria-controls="mobile-nav-menu"
            className={`relative inline-flex items-center justify-center w-10 h-10 rounded-[14px] border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6fa8ff]/60 ${
              darkChrome
                ? `text-slate-200 border-white/10 backdrop-blur-md hover:text-white ${
                    dropdownOpen ? 'bg-white/10 border-white/25 text-white' : 'bg-white/4 hover:bg-white/8 hover:border-white/20'
                  }`
                : dropdownOpen
                  ? 'bg-blue-50 text-primary border-blue-200'
                  : 'text-slate-600 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 border-slate-200'
            }`}
          >
            <span className="relative block w-4.5 h-3.5" aria-hidden="true">
              <span
                className={`absolute left-0 h-0.5 w-full rounded-full bg-current transition-all duration-200 ease-[cubic-bezier(.16,1,.3,1)] ${
                  dropdownOpen ? 'top-1/2 -translate-y-1/2 rotate-45' : 'top-0'
                }`}
              />
              <span
                className={`absolute left-0 top-1/2 -translate-y-1/2 h-0.5 w-full rounded-full bg-current transition-all duration-200 ${
                  dropdownOpen ? 'opacity-0 scale-x-50' : 'opacity-100'
                }`}
              />
              <span
                className={`absolute left-0 h-0.5 w-full rounded-full bg-current transition-all duration-200 ease-[cubic-bezier(.16,1,.3,1)] ${
                  dropdownOpen ? 'top-1/2 -translate-y-1/2 -rotate-45' : 'bottom-0'
                }`}
              />
            </span>
          </button>

          {dropdownOpen && (
            <>
              <div
                className={`fixed inset-0 z-40 md:hidden animate-in fade-in duration-200 ${
                  darkChrome ? 'bg-[#04070f]/70 backdrop-blur-sm' : 'bg-slate-950/40 backdrop-blur-[2px]'
                }`}
                onClick={() => setDropdownOpen(false)}
                aria-hidden="true"
              />
              <div
                id="mobile-nav-menu"
                className={`absolute left-0 top-12 z-50 w-[min(19rem,calc(100vw-2rem))] max-h-[calc(100dvh-5.5rem)] overflow-y-auto overscroll-contain rounded-[22px] border p-2 nav-menu-in ${
                  darkChrome
                    ? 'border-white/9 bg-[#0b101c]/95 backdrop-blur-2xl shadow-[0_28px_70px_-20px_rgba(0,0,0,0.8)]'
                    : 'border-slate-200 bg-white shadow-[0_24px_64px_-16px_rgba(15,23,42,0.28)] dark:border-white/10 dark:bg-[#0d111c]'
                }`}
              >
                {/* Header / account block */}
                <div
                  className={`rounded-2xl border px-3.5 py-3.5 ${
                    darkChrome
                      ? 'border-white/[0.07] bg-white/[0.035]'
                      : 'border-slate-200/80 bg-slate-50/70 dark:border-white/[0.07] dark:bg-white/[0.035]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <span
                      className={`font-mono text-[10px] uppercase tracking-[0.12em] ${
                        darkChrome ? 'text-[#6b768c]' : 'text-slate-400 dark:text-[#6b768c]'
                      }`}
                    >
                      Menu
                    </span>
                    {!darkChrome && (
                      <ThemeToggle
                        compact
                        className="border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-white/10 dark:text-[#c3cbdb] dark:hover:bg-white/6"
                      />
                    )}
                  </div>

                  {isAuthenticated ? (
                    <div>
                      <div className="flex items-center gap-3">
                        <span
                          className="w-9 h-9 rounded-[11px] bg-primary dark:bg-[#3d6bff] text-white text-xs font-semibold flex items-center justify-center shrink-0"
                          aria-hidden="true"
                        >
                          {(user?.first_name?.[0] || user?.username?.[0] || user?.email?.[0] || 'U').toUpperCase()}
                        </span>
                        <div className="min-w-0">
                          <p
                            className={`text-[13px] font-semibold truncate ${
                              darkChrome ? 'text-white' : 'text-slate-900 dark:text-white'
                            }`}
                          >
                            {user?.first_name ? `${user.first_name} ${user.last_name || ''}`.trim() : user?.username || 'My Account'}
                          </p>
                          <p
                            className={`text-[11px] truncate font-mono ${
                              darkChrome ? 'text-[#8a94a8]' : 'text-slate-500 dark:text-[#8a94a8]'
                            }`}
                          >
                            @{user?.username || 'user'}
                          </p>
                        </div>
                      </div>
                      <div
                        className={`mt-3 flex items-center justify-between rounded-[11px] border px-3 py-2 ${
                          darkChrome ? 'border-white/[0.07] bg-white/3' : 'border-slate-200 bg-white dark:border-white/[0.07] dark:bg-white/3'
                        }`}
                      >
                        <span
                          className={`font-mono text-[10px] uppercase tracking-widest ${
                            darkChrome ? 'text-[#6b768c]' : 'text-slate-500 dark:text-[#8a94a8]'
                          }`}
                        >
                          Balance
                        </span>
                        <span className="font-mono text-[12px] font-semibold text-primary dark:text-[#8ab4ff] tabular-nums">
                          {formatCurrency(user?.balance || '0')}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <p
                        className={`text-[13px] font-semibold ${
                          darkChrome ? 'text-white' : 'text-slate-900 dark:text-white'
                        }`}
                      >
                        Welcome to Caryvn
                      </p>
                      <p
                        className={`text-[11px] mt-0.5 mb-3 ${
                          darkChrome ? 'text-[#8a94a8]' : 'text-slate-500 dark:text-[#8a94a8]'
                        }`}
                      >
                        Verify accounts &amp; grow socials instantly
                      </p>
                      <div className="flex gap-2">
                        <Link
                          href="/login"
                          onClick={() => setDropdownOpen(false)}
                          className="flex-1 h-9 flex items-center justify-center rounded-[11px] bg-primary dark:bg-[#3d6bff] text-white text-xs font-semibold hover:bg-primary-hover dark:hover:bg-[#4a76ff] transition-colors"
                        >
                          Login
                        </Link>
                        <Link
                          href="/register"
                          onClick={() => setDropdownOpen(false)}
                          className={`flex-1 h-9 flex items-center justify-center rounded-[11px] border text-xs font-semibold transition-colors ${
                            darkChrome
                              ? 'border-white/12 bg-white/4 text-slate-200 hover:bg-white/8 hover:text-white'
                              : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:text-[#c3cbdb] dark:hover:bg-white/6'
                          }`}
                        >
                          Sign Up
                        </Link>
                      </div>
                    </div>
                  )}
                </div>

                {/* Links */}
                <div className="pt-2 space-y-0.5">
                  {isAuthenticated && (
                    <Link
                      href="/dashboard"
                      onClick={() => setDropdownOpen(false)}
                      className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-[13px] font-semibold mb-1 transition-colors ${
                        darkChrome
                          ? 'text-white bg-[#3d6bff]/16 ring-1 ring-inset ring-[#6fa8ff]/25 hover:bg-[#3d6bff]/22'
                          : 'text-primary bg-blue-50 dark:bg-[#3d6bff]/16 dark:text-[#9cc2ff] dark:ring-1 dark:ring-inset dark:ring-[#6fa8ff]/25'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                        </svg>
                        <span className="truncate">Dashboard</span>
                      </span>
                      <span className="px-1.5 py-0.5 font-mono text-[9px] tracking-[0.08em] font-semibold rounded-md bg-primary dark:bg-[#3d6bff] text-white">
                        ACTIVE
                      </span>
                    </Link>
                  )}
                  {allMobileLinks.map((link) => {
                    const active = isActive(link.href);
                    return (
                      <Link
                        key={link.name}
                        href={link.href}
                        onClick={() => setDropdownOpen(false)}
                        aria-current={active ? 'page' : undefined}
                        className={`relative flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-[13px] transition-colors ${
                          active
                            ? darkChrome
                              ? 'bg-white/6 text-white font-semibold'
                              : 'bg-blue-50 text-primary font-semibold dark:bg-white/6 dark:text-white'
                            : darkChrome
                              ? 'text-[#b6bfd1] hover:bg-white/4.5 hover:text-white font-medium'
                              : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900 font-medium dark:text-[#c3cbdb] dark:hover:bg-white/5 dark:hover:text-white'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`w-1.5 h-1.5 rounded-full shrink-0 transition-colors ${
                              active ? 'bg-[#3ee6b4]' : 'bg-current opacity-25'
                            }`}
                            aria-hidden="true"
                          />
                          <span className="truncate">{link.name}</span>
                        </span>
                        {link.badge && (
                          <span
                            className={`px-1.5 py-0.5 font-mono text-[9px] tracking-[0.08em] font-semibold rounded-md border ${
                              darkChrome
                                ? 'bg-[#3ee6b4]/10 text-[#3ee6b4] border-[#3ee6b4]/25'
                                : 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-[#3ee6b4]/10 dark:text-[#3ee6b4] dark:border-[#3ee6b4]/25'
                            }`}
                          >
                            {link.badge}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </div>

                {isAuthenticated && (
                  <div
                    className={`mt-2 pt-2 border-t px-1 pb-0.5 ${
                      darkChrome ? 'border-white/[0.07]' : 'border-slate-100 dark:border-white/[0.07]'
                    }`}
                  >
                    <button
                      onClick={async () => {
                        setDropdownOpen(false);
                        await logout();
                      }}
                      type="button"
                      className="w-full flex items-center gap-3 px-2 py-2.5 rounded-xl text-[13px] font-medium text-rose-600 dark:text-[#ff8c84] hover:bg-rose-50 dark:hover:bg-[#ff5a52]/10 transition-colors cursor-pointer"
                    >
                      <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                      </svg>
                      <span>Log out</span>
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Logo */}
        <div className="flex-1 md:flex-none flex items-center justify-center md:justify-start">
          <Link href="/" className="flex items-center cursor-pointer" aria-label="Caryvn home">
            {darkChrome ? (
              <Logo width={140} height={36} variant="dark" />
            ) : (
              <>
                <Logo width={140} height={36} className="dark:hidden" />
                <Logo width={140} height={36} variant="dark" className="hidden dark:block" />
              </>
            )}
          </Link>
        </div>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-7 ml-9 flex-1">
          {primaryLinks.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.name}
                href={link.href}
                className={`relative ${getLinkClass(link.href, active)} group inline-flex items-center gap-1.5`}
                aria-current={active ? 'page' : undefined}
              >
                {link.name}
                {link.badge && (
                  <span
                    className={`px-1.5 py-0.5 rounded text-[9px] font-black border transition-colors ${
                      darkChrome
                        ? 'bg-emerald-400/10 text-emerald-300 border-emerald-400/25'
                        : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    }`}
                  >
                    {link.badge}
                  </span>
                )}
                <span
                  className={`absolute -bottom-5.5 left-0 h-0.5 w-full rounded-full origin-left transition-transform duration-300 ${
                    active ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                  } ${darkChrome ? 'bg-[#6fa8ff]' : 'bg-primary'}`}
                  aria-hidden="true"
                />
              </Link>
            );
          })}

          {/* More disclosure for About / FAQ */}
          <div className="relative group">
            <button
              type="button"
              className={`${linkBase} ${darkChrome ? 'text-slate-300 hover:text-white' : 'text-slate-600 hover:text-slate-900'} inline-flex items-center gap-1`}
              aria-haspopup="true"
            >
              More
              <svg className="w-3.5 h-3.5 transition-transform group-hover:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            <div className="absolute left-1/2 top-full -translate-x-1/2 pt-5 opacity-0 invisible -translate-y-1.5 scale-[.96] group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:scale-100 group-focus-within:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:scale-100 transition-all duration-150 pointer-events-none group-hover:pointer-events-auto group-focus-within:pointer-events-auto">
              <div
                className={`w-44 rounded-[14px] border p-1.5 ${
                  darkChrome
                    ? 'border-white/10 bg-[#0c1220] shadow-[0_16px_40px_-12px_rgba(0,0,0,0.6)]'
                    : 'border-slate-200 bg-white shadow-[0_16px_40px_-12px_rgba(15,23,42,0.18)]'
                }`}
              >
                {moreLinks.map((link) => (
                  <Link
                    key={link.name}
                    href={link.href}
                    className={`block px-3 py-2 rounded-lg text-[13px] font-medium transition-colors ${
                      darkChrome ? 'text-slate-200 hover:bg-white/[0.07] hover:text-white' : 'text-slate-700 hover:bg-slate-50 dark:text-[#c3cbdb] dark:hover:bg-white/6'
                    }`}
                  >
                    {link.name}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-2.5">
          {darkChrome && (
            <button
              type="button"
              onClick={toggle}
              disabled={reducedMotion}
              aria-pressed={paused}
              title={
                reducedMotion
                  ? 'Motion is reduced by your system settings'
                  : paused
                    ? 'Resume motion'
                    : 'Pause motion'
              }
              className={`hidden sm:inline-flex items-center gap-2 h-9 px-3 rounded-full border text-[11px] font-mono tracking-[0.02em] transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                paused
                  ? 'border-white/25 bg-white/10 text-white'
                  : 'border-white/10 bg-white/3 text-slate-300 hover:border-white/25 hover:text-white'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${paused ? 'bg-amber-300' : 'bg-[#3ee6b4]'}`}
                aria-hidden="true"
              />
              {paused ? 'Resume motion' : 'Pause motion'}
            </button>
          )}

          {!darkChrome && <ThemeToggle compact className="border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-white/10 dark:text-[#c3cbdb] dark:hover:bg-white/6" />}

          {isAuthenticated ? (
            <>
              <div
                className={`hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs ${
                  darkChrome ? 'bg-white/5 border-white/10' : 'bg-slate-50 border-slate-200'
                }`}
              >
                <span className={darkChrome ? 'text-slate-400 font-medium' : 'text-slate-500 font-medium'}>Balance</span>
                <span className={`font-mono font-semibold ${darkChrome ? 'text-white' : 'text-primary'}`}>
                  {formatCurrency(user?.balance || '0')}
                </span>
              </div>

              <Link
                href="/dashboard"
                className="hidden md:flex h-9 px-4 items-center justify-center rounded-full bg-primary text-white text-xs font-bold hover:bg-primary/90 transition-colors"
              >
                Dashboard
              </Link>

              <div className="md:hidden">
                <MobileProfileDropdown user={user} logout={logout} />
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className={`hidden sm:inline-flex h-9 px-3 items-center justify-center text-xs font-semibold rounded-full transition-colors ${
                  darkChrome ? 'text-slate-300 hover:text-white' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Log in
              </Link>
              <Link
                href="/register"
                className="flex h-9 px-4 items-center justify-center rounded-full bg-primary text-white text-xs font-bold hover:bg-primary/90 transition-colors"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
