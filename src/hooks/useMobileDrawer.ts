'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Mobile drawer behaviour shared by the user and admin shells:
 * - locks document scroll while open (restores position on close)
 * - closes on route change
 * - closes on Escape
 * - returns focus to the trigger
 * - moves focus into the drawer and traps Tab inside it
 */
export function useMobileDrawer() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [prevPathname, setPrevPathname] = useState(pathname);
  const drawerRef = useRef<HTMLElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  // Close on navigation (including browser back/forward). Adjusting state
  // during render is React's recommended pattern for derived resets.
  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setOpen(false);
  }

  const close = useCallback(() => {
    setOpen(false);
    const target = lastFocusedRef.current || triggerRef.current;
    // Restore focus after the drawer has started closing.
    window.setTimeout(() => target?.focus?.(), 0);
  }, []);

  const openDrawer = useCallback(() => {
    lastFocusedRef.current = document.activeElement as HTMLElement | null;
    setOpen(true);
  }, []);

  const toggle = useCallback(() => {
    if (open) close();
    else openDrawer();
  }, [open, close, openDrawer]);

  useEffect(() => {
    if (!open) return;

    const scrollY = window.scrollY;
    const prevOverflow = document.body.style.overflow;
    const prevPaddingRight = document.body.style.paddingRight;
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;

    document.body.style.overflow = 'hidden';
    document.body.style.position = 'fixed';
    document.body.style.top = `-${scrollY}px`;
    document.body.style.width = '100%';
    if (scrollbar > 0) document.body.style.paddingRight = `${scrollbar}px`;

    // Focus the first focusable element in the drawer.
    const focusTimer = window.setTimeout(() => {
      const el = drawerRef.current;
      if (!el) return;
      const first = el.querySelector<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      (first || el).focus({ preventScroll: true });
    }, 30);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        close();
        return;
      }
      if (event.key !== 'Tab') return;
      const el = drawerRef.current;
      if (!el) return;
      const focusable = Array.from(
        el.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((node) => node.offsetParent !== null);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.width = '';
      document.body.style.paddingRight = prevPaddingRight;
      window.scrollTo(0, scrollY);
    };
  }, [open, close]);

  return { open, setOpen, openDrawer, close, toggle, drawerRef, triggerRef };
}
