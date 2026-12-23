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
      : 'bg-[#070a12]/55 backdrop-blur-md border-b border-white/[0.06]'
    : scrolled
      ? 'bg-white/95 dark:bg-[#0a0e19]/95 backdrop-blur-xl border-b border-slate-200 dark:border-white/10 shadow-[0_1px_0_rgba(15,23,42,0.04)]'
      : 'bg-white/80 dark:bg-[#0a0e19]/80 backdrop-blur-md border-b border-slate-200/70 dark:border-white/[0.06]';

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
          className="absolute left-0 top-0 h-[2px] w-full origin-left bg-gradient-to-r from-[#3d6bff] via-[#6fa8ff] to-[#3ee6b4] transition-opacity duration-200"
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
            className={`p-2 rounded-xl border transition-colors cursor-pointer ${
              darkChrome
                ? 'text-slate-200 border-white/10 bg-white/5 hover:bg-white/10'
                : dropdownOpen
                  ? 'bg-blue-50 text-primary border-blue-200'
                  : 'text-slate-600 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 border-slate-200'
            }`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              {dropdownOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>

          {dropdownOpen && (
            <>
              <div
                className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-[2px] md:hidden"
                onClick={() => setDropdownOpen(false)}
                aria-hidden="true"
              />
              <div
                id="mobile-nav-menu"
                className="absolute left-0 top-12 z-50 w-72 max-h-[85vh] overflow-y-auto overscroll-contain rounded-2xl bg-white dark:bg-[#0d111c] border border-slate-200 dark:border-white/10 shadow-xl py-2 nav-menu-in"
              >
                <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/70">
                  {!darkChrome && <ThemeToggle compact className="border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-white/10 dark:text-[#c3cbdb] dark:hover:bg-white/[0.06]" />}

          {isAuthenticated ? (
                    <div>
                      <p className="text-xs font-bold text-slate-900 truncate">
                        {user?.first_name ? `${user.first_name} ${user.last_name || ''}`.trim() : user?.username || 'My Account'}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate mb-2">@{user?.username || 'user'}</p>
                      <div className="p-2 rounded-xl bg-white border border-slate-200 flex items-center justify-between">
                        <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Balance</span>
                        <span className="text-xs font-bold text-primary">{formatCurrency(user?.balance || '0')}</span>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <p className="text-xs font-bold text-slate-900 mb-0.5">Welcome to Caryvn</p>
                      <p className="text-[11px] text-slate-500 mb-2">Verify accounts & grow socials instantly</p>
                      <div className="flex gap-2">
                        <Link
                          href="/login"
                          onClick={() => setDropdownOpen(false)}
                          className="flex-1 py-1.5 text-center rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary/90 transition-colors"
                        >
                          Login
                        </Link>
                        <Link
                          href="/register"
                          onClick={() => setDropdownOpen(false)}
                          className="flex-1 py-1.5 text-center rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors"
                        >
                          Sign Up
                        </Link>
                      </div>
                    </div>
                  )}
                </div>

                <div className="py-2 px-2 space-y-0.5">
                  {isAuthenticated && (
                    <Link
                      href="/dashboard"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold text-primary bg-blue-50 mb-1"
                    >
                      <span>Dashboard</span>
                      <span className="px-1.5 py-0.5 text-[9px] font-black rounded-md bg-primary text-white">ACTIVE</span>
                    </Link>
                  )}
                  {allMobileLinks.map((link) => {
                    const active = isActive(link.href);
                    return (
                      <Link
                        key={link.name}
                        href={link.href}
                        onClick={() => setDropdownOpen(false)}
                        className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-xs transition-colors ${
                          active ? 'bg-blue-50 text-primary font-bold' : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900 font-semibold'
                        }`}
                      >
                        <span className="truncate">{link.name}</span>
                        {link.badge && (
                          <span className="px-1.5 py-0.5 text-[9px] font-black rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200">
                            {link.badge}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </div>

                {isAuthenticated && (
                  <div className="pt-2 border-t border-slate-100 px-2 pb-1">
                    <button
                      onClick={async () => {
                        setDropdownOpen(false);
                        await logout();
                      }}
                      type="button"
                      className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors"
                    >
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
                  className={`absolute -bottom-[22px] left-0 h-[2px] w-full rounded-full origin-left transition-transform duration-300 ${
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
            <div className="absolute left-1/2 top-full -translate-x-1/2 pt-5 opacity-0 invisible translate-y-[-6px] scale-[.96] group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:scale-100 group-focus-within:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:scale-100 transition-all duration-150 pointer-events-none group-hover:pointer-events-auto group-focus-within:pointer-events-auto">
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
                      darkChrome ? 'text-slate-200 hover:bg-white/[0.07] hover:text-white' : 'text-slate-700 hover:bg-slate-50 dark:text-[#c3cbdb] dark:hover:bg-white/[0.06]'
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
                  : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25 hover:text-white'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${paused ? 'bg-amber-300' : 'bg-[#3ee6b4]'}`}
                aria-hidden="true"
              />
              {paused ? 'Resume motion' : 'Pause motion'}
            </button>
          )}

          {!darkChrome && <ThemeToggle compact className="border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-white/10 dark:text-[#c3cbdb] dark:hover:bg-white/[0.06]" />}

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
