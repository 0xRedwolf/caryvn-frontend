'use client';

import type { ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';

export type PromoBannerSize = 'auto' | 'mobile' | 'desktop';
export type PromoDisplayMode = 'STANDARD' | 'CREATIVE';
export type PromoCtaStyle = 'BUTTON' | 'LINK' | 'NONE';
export type PromoOverlay = 'NONE' | 'SOFT' | 'STRONG';

interface PromoBannerCardProps {
  title?: string | null;
  description?: string | null;
  image?: string | null;
  actionText?: string | null;
  actionUrl?: string | null;
  isExternal?: boolean;
  imageFailed?: boolean;
  onImageError?: () => void;
  onAction?: () => void;
  /** Renders the CTA as a non-interactive element (used by the admin live preview). */
  interactive?: boolean;
  /** CREATIVE drops the copy block entirely and makes the whole card the link. */
  displayMode?: PromoDisplayMode;
  showBadge?: boolean;
  showDescription?: boolean;
  ctaStyle?: PromoCtaStyle;
  overlay?: PromoOverlay;
  dots?: ReactNode;
  emptyState?: ReactNode;
  size?: PromoBannerSize;
  className?: string;
}

/**
 * Single source of truth for the in-feed banner: the dashboard renders it for real,
 * the admin editor renders the exact same markup inside a scaled stage.
 *
 * Shape follows the creative rather than the other way round:
 * - Phone: a 3:1 creative (1200×400 export) with the copy overlaid on the left 55%
 *   over a left-to-right scrim, leaving the right side clear for the subject.
 * - Desktop: a 5:1 creative (1440×288 export) with the copy on a bottom band.
 * - CREATIVE mode removes the copy block for posters that already carry their own type.
 *
 * `size` mirrors the production breakpoint (`auto` = responsive to the viewport).
 * The admin preview passes an explicit size because its stage width is not the
 * viewport width.
 */
const MEDIA: Record<PromoBannerSize, string> = {
  auto: 'aspect-3/1 sm:aspect-5/1',
  mobile: 'aspect-3/1',
  desktop: 'aspect-5/1',
};

const COPY: Record<PromoBannerSize, string> = {
  auto: 'absolute inset-y-0 left-0 z-10 flex w-[55%] flex-col justify-center p-3 sm:inset-x-0 sm:inset-y-auto sm:bottom-0 sm:w-auto sm:max-w-md sm:p-6',
  mobile: 'absolute inset-y-0 left-0 z-10 flex w-[55%] flex-col justify-center p-3',
  desktop: 'absolute inset-x-0 bottom-0 z-10 max-w-md p-6',
};

/**
 * Copy always sits on artwork, so it carries a tight glyph shadow. Authors can opt
 * into a stronger scrim per campaign.
 */
const COPY_SHADOW: Record<PromoBannerSize, string> = {
  auto: 'banner-copy-shadow',
  mobile: 'banner-copy-shadow',
  desktop: 'banner-copy-shadow',
};

/** Desktop scrim is optional; the phone scrim is always on because copy overlays the art. */
const SCRIM_VISIBILITY: Record<PromoBannerSize, string> = {
  auto: 'hidden sm:block',
  mobile: 'hidden',
  desktop: 'block',
};

/** Left-to-right scrim that keeps the phone copy readable on the left 55%. */
const MOBILE_SCRIM: Record<Exclude<PromoOverlay, 'NONE'>, string> = {
  SOFT: 'bg-linear-to-r from-slate-950/70 via-slate-950/35 to-transparent',
  STRONG: 'bg-linear-to-r from-slate-950/92 via-slate-950/65 to-transparent',
};

/** Per-campaign shade, chosen by the author. NONE renders nothing at all on desktop. */
const OVERLAY_TONE = {
  SOFT: {
    up: 'bg-linear-to-t from-slate-950/55 to-transparent',
    in: 'bg-linear-to-r from-slate-950/35 to-transparent',
  },
  STRONG: {
    up: 'bg-linear-to-t from-slate-950/90 via-slate-950/55 to-transparent',
    in: 'bg-linear-to-r from-slate-950/55 to-transparent',
  },
} as const;

const TITLE: Record<PromoBannerSize, string> = {
  auto: 'text-[13px] leading-tight banner-on-art line-clamp-1 sm:text-xl sm:leading-snug sm:line-clamp-2',
  mobile: 'text-[13px] leading-tight banner-on-art line-clamp-1',
  desktop: 'text-xl banner-on-art line-clamp-2',
};

const BODY: Record<PromoBannerSize, string> = {
  auto: 'text-[10px] leading-snug banner-on-art-muted line-clamp-1 sm:text-sm sm:line-clamp-2',
  mobile: 'text-[10px] leading-snug banner-on-art-muted line-clamp-1',
  desktop: 'text-sm banner-on-art-muted',
};

const CTA_WIDTH: Record<PromoBannerSize, string> = {
  auto: 'w-auto self-start text-[10px] px-2.5 py-1 sm:text-xs sm:px-4 sm:py-2',
  mobile: 'w-auto self-start text-[10px] px-2.5 py-1',
  desktop: 'w-auto text-xs px-4 py-2',
};

const CTA_WRAP: Record<PromoBannerSize, string> = {
  auto: 'mt-2 sm:mt-4',
  mobile: 'mt-2',
  desktop: 'mt-4',
};

const LINK_TONE: Record<PromoBannerSize, string> = {
  auto: 'banner-on-art',
  mobile: 'banner-on-art',
  desktop: 'banner-on-art',
};

/** Badge sits top-left on desktop only; phones keep the left column clear for the copy. */
const BADGE_POS: Record<PromoBannerSize, string> = {
  auto: 'absolute top-3 left-3 z-30 hidden sm:flex sm:top-6 sm:left-6',
  mobile: 'hidden',
  desktop: 'absolute top-6 left-6 z-30 flex',
};

/** Dots sit bottom-center on phones (clear of the copy) and bottom-right on desktop. */
const DOTS_POS: Record<PromoBannerSize, string> = {
  auto: 'absolute bottom-0 left-1/2 z-30 -translate-x-1/2 pointer-events-auto sm:left-auto sm:right-4 sm:translate-x-0',
  mobile: 'absolute bottom-0 left-1/2 z-30 -translate-x-1/2 pointer-events-auto',
  desktop: 'absolute bottom-2 right-4 z-30 pointer-events-auto',
};

const CARD_RADIUS: Record<PromoBannerSize, string> = {
  auto: 'rounded-[20px] sm:rounded-3xl',
  mobile: 'rounded-[20px]',
  desktop: 'rounded-3xl',
};

const CREATIVE_PILL: Record<PromoBannerSize, string> = {
  auto: 'bottom-2 right-2 px-3 py-1.5 text-[10px] sm:bottom-6 sm:right-6 sm:px-4 sm:py-2 sm:text-xs',
  mobile: 'bottom-2 right-2 px-3 py-1.5 text-[10px]',
  desktop: 'bottom-6 right-6 px-4 py-2 text-xs',
};

export default function PromoBannerCard({
  title,
  description,
  image,
  actionText,
  actionUrl,
  isExternal = false,
  imageFailed = false,
  onImageError,
  onAction,
  interactive = true,
  displayMode = 'STANDARD',
  showBadge = true,
  showDescription = true,
  ctaStyle = 'BUTTON',
  overlay = 'NONE',
  dots,
  emptyState,
  size = 'auto',
  className = '',
}: PromoBannerCardProps) {
  const isCreative = displayMode === 'CREATIVE';
  const ctaUrl = actionUrl || undefined;
  const hasCta = Boolean(ctaUrl) && ctaStyle !== 'NONE';
  const showsCopy =
    !isCreative &&
    Boolean(title || (showDescription && description) || hasCta);

  const ctaClass = `inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary text-white font-semibold shadow-sm transition-colors ${
    interactive ? 'hover:bg-primary-hover cursor-pointer' : ''
  } ${CTA_WIDTH[size]}`;

  const ctaInner = (
    <>
      <span>{actionText || 'Learn More'}</span>
      {isExternal ? (
        <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
        </svg>
      ) : (
        <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" />
        </svg>
      )}
    </>
  );

  const ctaLinkClass = `inline-flex items-center gap-1.5 text-[11px] sm:text-sm font-bold underline underline-offset-4 decoration-1 transition-opacity ${
    interactive ? 'hover:opacity-75 cursor-pointer' : ''
  } ${LINK_TONE[size]}`;

  const ctaElement =
    !ctaUrl || ctaStyle === 'NONE' ? null : !interactive ? (
      ctaStyle === 'LINK' ? (
        <span className={ctaLinkClass}>{ctaInner}</span>
      ) : (
        <span className={ctaClass}>{ctaInner}</span>
      )
    ) : isExternal ? (
      <a
        href={ctaUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onAction}
        className={ctaStyle === 'LINK' ? ctaLinkClass : ctaClass}
      >
        {ctaInner}
      </a>
    ) : (
      <Link
        href={ctaUrl}
        onClick={onAction}
        className={ctaStyle === 'LINK' ? ctaLinkClass : ctaClass}
      >
        {ctaInner}
      </Link>
    );

  const wholeCardLink =
    isCreative && ctaUrl && ctaStyle !== 'NONE' && interactive
      ? isExternal
        ? <a href={ctaUrl} target="_blank" rel="noopener noreferrer" onClick={onAction} aria-label={title || 'Announcement'} className="absolute inset-0 z-20 cursor-pointer" />
        : <Link href={ctaUrl} onClick={onAction} aria-label={title || 'Announcement'} className="absolute inset-0 z-20 cursor-pointer" />
      : null;

  return (
    <article
      className={`relative overflow-hidden border border-slate-200/60 bg-white shadow-md select-none group dark:border-white/8 dark:bg-[#0d111c] ${CARD_RADIUS[size]} ${className}`}
    >
      {/* Creative: 3:1 on phones with copy over the left 55%, 5:1 on desktop */}
      <div className={`relative w-full overflow-hidden bg-slate-900 ${MEDIA[size]}`}>
        {image && !imageFailed ? (
          <Image
            src={image}
            alt={title || 'Announcement'}
            fill
            className={`object-cover group-hover:scale-102 transition-transform duration-700 ${
              showsCopy ? 'object-[70%_center] sm:object-center' : 'object-center'
            }`}
            unoptimized
            onError={onImageError}
          />
        ) : (
          emptyState ?? <div className="absolute inset-0 bg-slate-900" />
        )}

        {/* Phone: left-to-right scrim only when the author chose an overlay */}
        {showsCopy && overlay !== 'NONE' && (
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 z-1 sm:hidden ${MOBILE_SCRIM[overlay]}`}
          />
        )}

        {overlay !== 'NONE' && (
          <>
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 z-1 ${OVERLAY_TONE[overlay].up} ${SCRIM_VISIBILITY[size]}`}
            />
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 z-1 ${OVERLAY_TONE[overlay].in} ${SCRIM_VISIBILITY[size]}`}
            />
          </>
        )}

        {showBadge && (
          <span
            className={`pointer-events-none items-center px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-slate-950/60 text-white backdrop-blur-md border border-white/20 shadow-sm ${BADGE_POS[size]}`}
          >
            Special Announcement
          </span>
        )}

        {dots && <div className={DOTS_POS[size]}>{dots}</div>}

        {/* Creative mode: the art carries the message, the CTA stays quiet in the corner */}
        {isCreative && hasCta && (
          <span
            className={`absolute z-10 pointer-events-none inline-flex items-center gap-2 rounded-full bg-white/95 backdrop-blur-md font-semibold text-slate-900 shadow-sm border border-white/80 transition-colors group-hover:bg-white ${CREATIVE_PILL[size]}`}
          >
            {actionText || 'Learn More'}
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </span>
        )}

        {wholeCardLink}

        {/* Copy: over the left 55% on phones, over the bottom band on desktop. Absent in creative mode. */}
        {showsCopy && (
          <div className={`${COPY[size]} ${COPY_SHADOW[size]}`}>
            {title && <h3 className={`font-semibold tracking-tight ${TITLE[size]}`}>{title}</h3>}
            {showDescription && description && (
              <p className={`font-medium mt-0.5 sm:mt-1.5 ${BODY[size]}`}>
                {description}
              </p>
            )}

            {ctaElement && <div className={CTA_WRAP[size]}>{ctaElement}</div>}
          </div>
        )}
      </div>
    </article>
  );
}
