'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { popupsApi, PopupCard } from '@/lib/api';
import CarouselDots from '@/components/CarouselDots';
import Modal from '@/components/ui/Modal';

export default function DashboardPopup() {
  const { token } = useAuth();
  const [popups, setPopups] = useState<PopupCard[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [dontShowToday, setDontShowToday] = useState(false);
  const [imageErrors, setImageErrors] = useState<Record<number, boolean>>({});
  const trackedImpressions = useRef<Set<number>>(new Set());

  useEffect(() => {
    if (!token) return;

    // Check if dismissed for today (strictly expires at 00:00:00 midnight)
    const dismissedUntilStr = localStorage.getItem('dashboardPopupDismissedUntil');
    if (dismissedUntilStr) {
      const dismissedUntil = parseInt(dismissedUntilStr, 10);
      if (!isNaN(dismissedUntil) && Date.now() < dismissedUntil) {
        return; // User opted out until midnight 00:00
      }
    }

    // Fetch active modal popups - always show on every login/visit unless opted out until midnight
    popupsApi.getActivePopups(token, 'POPUP').then((res) => {
      if (res.data && Array.isArray(res.data) && res.data.length > 0) {
        setPopups(res.data);
        setIsVisible(true);
      }
    });
  }, [token]);

  // Track impression for the active slide once per card
  useEffect(() => {
    if (!isVisible || popups.length === 0) return;
    const current = popups[currentIndex];
    if (current && !trackedImpressions.current.has(current.id)) {
      trackedImpressions.current.add(current.id);
      popupsApi.trackImpression(current.id).catch(() => {});
    }
  }, [isVisible, currentIndex, popups]);

  // Auto-scroll logic (5 seconds per slide)
  useEffect(() => {
    if (!isVisible || popups.length <= 1 || isPaused) return;

    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1 >= popups.length ? 0 : prev + 1));
    }, 5000);

    return () => clearInterval(timer);
  }, [isVisible, popups.length, isPaused]);

  const handleClose = useCallback(() => {
    if (dontShowToday) {
      // Calculate strict next midnight (00:00:00 of the next day)
      const now = new Date();
      const nextMidnight = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() + 1,
        0,
        0,
        0,
        0
      );
      localStorage.setItem('dashboardPopupDismissedUntil', nextMidnight.getTime().toString());
    }
    setIsVisible(false);
  }, [dontShowToday]);

  const handleCtaClick = (popupId: number) => {
    popupsApi.trackClick(popupId).catch(() => {});
  };


  if (!isVisible || popups.length === 0) return null;

  const currentPopup = popups[currentIndex] || popups[0];
  const isExternalUrl = currentPopup.action_url?.startsWith('http');

  return (
    <Modal
      open={isVisible}
      onClose={handleClose}
      label={currentPopup.title || 'Announcement'}
      showClose={false}
      zClassName="z-120"
      overlayClassName="bg-slate-950/60"
      panelClassName="relative w-full max-w-sm sm:max-w-md bg-white border border-slate-200 rounded-3xl shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-200 dark:bg-[#0d111c] dark:border-white/9 dark:shadow-[0_32px_80px_-24px_rgba(0,0,0,0.85)]"
    >
      <div
        className="flex flex-col"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={handleClose}
          className="absolute top-3.5 right-3.5 z-30 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-slate-950/60 text-white backdrop-blur-md transition-colors hover:bg-slate-950/80"
          aria-label="Close announcement"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Carousel Visual Header */}
        <div className="relative aspect-4/3 w-full overflow-hidden bg-slate-900 group">
          {currentPopup.image && !imageErrors[currentPopup.id] ? (
            <Image
              src={currentPopup.image}
              alt={currentPopup.title || 'Announcement'}
              fill
              className="object-cover"
              unoptimized
              onError={() => setImageErrors((prev) => ({ ...prev, [currentPopup.id]: true }))}
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-[#080b13] p-6 text-center text-slate-400">
              <span className="mb-2 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#3d6bff]/15 text-[#8ab4ff]">
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
                </svg>
              </span>
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#8a94a8]">
                Official announcement
              </span>
            </div>
          )}

          {popups.length > 1 && (
            <div className="absolute inset-x-0 bottom-1.5 z-20">
              <CarouselDots
                count={popups.length}
                activeIndex={currentIndex}
                onSelect={(idx) => {
                  setIsPaused(true);
                  setCurrentIndex(idx);
                }}
                tone="light"
              />
            </div>
          )}
        </div>

        {/* Content Body */}
        <div className="flex flex-col justify-between p-4 text-center sm:p-5">
          <div>
            {currentPopup.title && (
              <h3 className="text-base font-semibold leading-snug tracking-tight text-slate-900 sm:text-lg dark:text-[#eef1f7]">
                {currentPopup.title}
              </h3>
            )}
            {currentPopup.description && (
              <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600 sm:line-clamp-3 sm:text-sm dark:text-[#8a94a8]">
                {currentPopup.description}
              </p>
            )}
          </div>

          {currentPopup.action_url && (
            <div className="mt-4">
              {isExternalUrl ? (
                <a
                  href={currentPopup.action_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => handleCtaClick(currentPopup.id)}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-primary-hover sm:text-sm"
                >
                  <span>{currentPopup.action_text || 'Learn more'}</span>
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                </a>
              ) : (
                <Link
                  href={currentPopup.action_url}
                  onClick={() => {
                    handleCtaClick(currentPopup.id);
                    setIsVisible(false);
                  }}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-primary-hover sm:text-sm"
                >
                  <span>{currentPopup.action_text || 'Learn more'}</span>
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </Link>
              )}
            </div>
          )}

          <div className="mt-3.5 flex items-center justify-center border-t border-slate-100 pt-2.5 dark:border-white/[0.07]">
            <label className="flex cursor-pointer items-center gap-2 text-[11px] font-medium text-slate-500 select-none dark:text-[#8a94a8]">
              <input
                type="checkbox"
                checked={dontShowToday}
                onChange={(e) => setDontShowToday(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-slate-300 accent-primary"
              />
              <span>Don&apos;t show again today</span>
            </label>
          </div>
        </div>
      </div>
    </Modal>
  );
}
