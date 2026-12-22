'use client';

import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { popupsApi, PopupCard } from '@/lib/api';
import PromoBannerCard from '@/components/PromoBannerCard';
import CarouselDots from '@/components/CarouselDots';

export default function DashboardPromoBanner() {
  const { token } = useAuth();
  const [banners, setBanners] = useState<PopupCard[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [imageErrors, setImageErrors] = useState<Record<number, boolean>>({});
  const trackedImpressions = useRef<Set<number>>(new Set());

  // Touch Swipe tracking
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);

  useEffect(() => {
    if (!token) return;

    popupsApi.getActivePopups(token, 'BANNER').then((res) => {
      if (res.data && Array.isArray(res.data) && res.data.length > 0) {
        setBanners(res.data);
      }
    });
  }, [token]);

  // Track impression for the active banner
  useEffect(() => {
    if (banners.length === 0) return;
    const current = banners[currentIndex];
    if (current && !trackedImpressions.current.has(current.id)) {
      trackedImpressions.current.add(current.id);
      popupsApi.trackImpression(current.id).catch(() => {});
    }
  }, [currentIndex, banners]);

  // Auto-advance every 5.5 seconds if multiple banners and not paused
  useEffect(() => {
    if (banners.length <= 1 || isPaused) return;

    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1 >= banners.length ? 0 : prev + 1));
    }, 5500);

    return () => clearInterval(timer);
  }, [banners.length, isPaused]);

  // Touch Swipe Handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    setIsPaused(true);
    touchStartX.current = e.targetTouches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const handleTouchEnd = () => {
    setIsPaused(false);
    if (touchStartX.current === null || touchEndX.current === null) return;
    const distance = touchStartX.current - touchEndX.current;
    const isLeftSwipe = distance > 45;
    const isRightSwipe = distance < -45;

    if (isLeftSwipe && banners.length > 1) {
      setCurrentIndex((prev) => (prev + 1 >= banners.length ? 0 : prev + 1));
    }
    if (isRightSwipe && banners.length > 1) {
      setCurrentIndex((prev) => (prev === 0 ? banners.length - 1 : prev - 1));
    }

    touchStartX.current = null;
    touchEndX.current = null;
  };

  if (banners.length === 0) return null;

  const current = banners[currentIndex] || banners[0];

  const handleCtaClick = (id: number) => {
    popupsApi.trackClick(id).catch(() => {});
  };

  return (
    <div
      className="animate-in fade-in w-full max-w-[1200px] mx-auto"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <PromoBannerCard
        title={current.title}
        description={current.description}
        image={current.image}
        imageFailed={!!imageErrors[current.id]}
        onImageError={() => setImageErrors((prev) => ({ ...prev, [current.id]: true }))}
        actionText={current.action_text}
        actionUrl={current.action_url}
        isExternal={current.action_url?.startsWith('http')}
        onAction={() => handleCtaClick(current.id)}
        displayMode={current.display_mode}
        showBadge={current.show_badge}
        showDescription={current.show_description}
        ctaStyle={current.cta_style}
        overlay={current.overlay}
        dots={
          banners.length > 1 ? (
            <CarouselDots
              count={banners.length}
              activeIndex={currentIndex}
              onSelect={setCurrentIndex}
              tone="light"
            />
          ) : null
        }
      />
    </div>
  );
}
