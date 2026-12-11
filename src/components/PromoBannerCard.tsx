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
 * - Phone: a 16:9 creative with the copy in a white panel underneath. The text can
 *   never sit on the artwork.
 * - Desktop: a cinematic 21:9 card (instead of the old 4.7:1 strip that cropped ~62%
 *   of a 16:9 creative) with the copy on a bottom band of the scrim.
 * - CREATIVE mode removes the copy block for posters that already carry their own type.
 *
 * `size` mirrors the production breakpoint (`auto` = responsive to the viewport).
 * The admin preview passes an explicit size because its stage width is not the
 * viewport width.
 */
const MEDIA: Record<PromoBannerSize, string> = {
  auto: 'aspect-video sm:aspect-[21/9]',
  mobile: 'aspect-video',
  desktop: 'aspect-[21/9]',
};

const COPY: Record<PromoBannerSize, string> = {
  auto: 'relative p-4 sm:absolute sm:inset-x-0 sm:bottom-0 sm:z-10 sm:max-w-md sm:p-6',
  mobile: 'relative p-4',
  desktop: 'absolute inset-x-0 bottom-0 z-10 max-w-md p-6',
};

/**
 * The default is no shade at all, so legibility falls back to a tight glyph shadow
 * that never darkens the artwork. Authors can opt into a scrim per campaign.
 */
const COPY_SHADOW: Record<PromoBannerSize, string> = {
  auto: 'sm:banner-copy-shadow',
  mobile: '',
  desktop: 'banner-copy-shadow',
};

/** The phone layout puts its copy on white, so the shade is desktop-only. */
const SCRIM_VISIBILITY: Record<PromoBannerSize, string> = {
  auto: 'hidden sm:block',
  mobile: 'hidden',
  desktop: 'block',
};

/** Per-campaign shade, chosen by the author. NONE renders nothing at all. */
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
  auto: 'text-base sm:text-xl text-slate-900 sm:text-white line-clamp-1 sm:line-clamp-2',
  mobile: 'text-base text-slate-900 line-clamp-1',
  desktop: 'text-xl text-white line-clamp-2',
};

const BODY: Record<PromoBannerSize, string> = {
  auto: 'text-xs sm:text-sm text-slate-600 sm:text-white/90',
  mobile: 'text-xs text-slate-600',
  desktop: 'text-sm text-white/90',
};

const CTA_WIDTH: Record<PromoBannerSize, string> = {
  auto: 'w-full sm:w-auto text-sm px-5 py-3 sm:py-2.5',
  mobile: 'w-full text-sm px-5 py-3',
  desktop: 'w-auto text-sm px-5 py-2.5',
};

const LINK_TONE: Record<PromoBannerSize, string> = {
  auto: 'text-primary sm:text-white',
  mobile: 'text-primary',
  desktop: 'text-white',
};

/** Padding for the badge/dots row sitting on the creative. */
const MEDIA_PAD: Record<PromoBannerSize, string> = {
  auto: 'p-4 sm:p-6',
  mobile: 'p-4',
  desktop: 'p-6',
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

  const ctaClass = `inline-flex items-center justify-center gap-2 rounded-xl bg-primary text-white font-black shadow-sm transition-colors ${
    interactive ? 'hover:bg-primary-hover cursor-pointer' : ''
  } ${CTA_WIDTH[size]}`;

  const ctaInner = (
    <>
      <span>{actionText || 'Learn More'}</span>
      {isExternal ? (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
        </svg>
      ) : (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" />
        </svg>
      )}
    </>
  );

  const ctaLinkClass = `inline-flex items-center gap-1.5 text-sm font-bold underline underline-offset-4 decoration-1 transition-opacity ${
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
      className={`relative overflow-hidden rounded-3xl border border-slate-200/60 bg-white shadow-md select-none group ${className}`}
    >
      {/* Creative: never overlaid on phones, cinematic on desktop */}
      <div className={`relative w-full overflow-hidden bg-slate-900 ${MEDIA[size]}`}>
        {image && !imageFailed ? (
          <Image
            src={image}
            alt={title || 'Announcement'}
            fill
            className="object-cover object-center group-hover:scale-102 transition-transform duration-700"
            unoptimized
            onError={onImageError}
          />
        ) : (
          emptyState ?? <div className="absolute inset-0 bg-slate-900" />
        )}

        {overlay !== 'NONE' && (
          <>
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 z-[1] ${OVERLAY_TONE[overlay].up} ${SCRIM_VISIBILITY[size]}`}
            />
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 z-[1] ${OVERLAY_TONE[overlay].in} ${SCRIM_VISIBILITY[size]}`}
            />
          </>
        )}

        {(showBadge || dots) && (
          <div
            className={`pointer-events-none absolute inset-x-0 top-0 z-30 flex items-start justify-between gap-2 ${MEDIA_PAD[size]}`}
          >
            {showBadge ? (
              <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-white/95 text-primary backdrop-blur-md border border-white/90 shadow-sm">
                Special Announcement
              </span>
            ) : (
              <span />
            )}
            {dots && <div className="pointer-events-auto">{dots}</div>}
          </div>
        )}

        {/* Creative mode: the art carries the message, the CTA stays quiet in the corner */}
        {isCreative && hasCta && (
          <span
            className="absolute bottom-4 right-4 sm:bottom-6 sm:right-6 z-10 pointer-events-none inline-flex items-center gap-2 rounded-full bg-white/95 backdrop-blur-md px-4 py-2 text-xs font-black text-slate-900 shadow-sm border border-white/80 transition-colors group-hover:bg-white"
          >
            {actionText || 'Learn More'}
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </span>
        )}

        {wholeCardLink}
      </div>

      {/* Copy: in-flow on phones, over the band on desktop. Absent in creative mode. */}
      {showsCopy && (
        <div className={`${COPY[size]} ${COPY_SHADOW[size]}`}>
          {title && <h3 className={`font-black tracking-tight leading-snug ${TITLE[size]}`}>{title}</h3>}
          {showDescription && description && (
            <p className={`font-medium line-clamp-2 leading-relaxed mt-1.5 ${BODY[size]}`}>
              {description}
            </p>
          )}

          {ctaElement && <div className="mt-4">{ctaElement}</div>}
        </div>
      )}
    </article>
  );
}
