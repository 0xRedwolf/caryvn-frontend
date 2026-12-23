'use client';

import { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import { ZoomIn, X } from 'lucide-react';

interface BlogImageProps {
  src: string;
  alt?: string;
  caption?: string;
  aspect?: string;
}

function getImageAspectStyles(aspect?: string): { containerClass: string; imageClass: string } {
  switch (aspect) {
    case '1:1':
    case 'square':
      return { containerClass: 'aspect-square max-w-xl mx-auto', imageClass: 'object-cover' };
    case '9:16':
      return { containerClass: 'aspect-[9/16] max-w-xs sm:max-w-sm mx-auto', imageClass: 'object-cover' };
    case '3:4':
      return { containerClass: 'aspect-[3/4] max-w-md sm:max-w-lg mx-auto', imageClass: 'object-cover' };
    case '4:3':
      return { containerClass: 'aspect-[4/3] w-full', imageClass: 'object-cover' };
    case '16:9':
      return { containerClass: 'aspect-video w-full', imageClass: 'object-cover' };
    case 'auto':
    case 'natural':
      return {
        containerClass: 'aspect-16/10 sm:aspect-16/9 w-full',
        imageClass: 'object-contain',
      };
    default:
      return { containerClass: 'aspect-16/10 sm:aspect-16/9 w-full', imageClass: 'object-cover' };
  }
}

export default function BlogImage({ src, alt = '', caption, aspect }: BlogImageProps) {
  const [isOpen, setIsOpen] = useState(false);

  const close = useCallback(() => setIsOpen(false), []);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, close]);

  if (!src) return null;

  const { containerClass, imageClass } = getImageAspectStyles(aspect);

  return (
    <>
      <figure className="my-8 group relative">
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label={alt || caption ? `Enlarge image: ${alt || caption}` : 'Enlarge image'}
          className={`relative ${containerClass} w-full rounded-2xl overflow-hidden cursor-zoom-in block`}
          style={{
            background: 'var(--cv-surface-2)',
            border: '1px solid var(--cv-line)',
          }}
        >
          <Image
            src={src}
            alt={alt || caption || 'Blog image'}
            fill
            className={`${imageClass} transition-transform duration-500 group-hover:scale-[1.02]`}
            sizes="(max-width: 768px) 100vw, 850px"
          />

          <span
            className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            style={{ background: 'rgba(7, 10, 18, 0.28)' }}
            aria-hidden="true"
          >
            <span
              className="p-2.5 rounded-full"
              style={{ background: 'rgba(13, 17, 28, 0.85)', color: '#eef1f7', border: '1px solid rgba(255,255,255,0.14)' }}
            >
              <ZoomIn className="w-5 h-5" />
            </span>
          </span>
        </button>

        {caption && (
          <figcaption className="mt-2.5 text-center text-xs font-medium italic leading-relaxed px-4" style={{ color: 'var(--cv-faint)' }}>
            {caption}
          </figcaption>
        )}
      </figure>

      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={alt || caption || 'Image preview'}
          onClick={close}
          className="fixed inset-0 z-[130] flex flex-col items-center justify-center p-4 sm:p-8 animate-in fade-in duration-200"
          style={{ background: 'rgba(2, 4, 10, 0.9)', backdropFilter: 'blur(10px)' }}
        >
          <button
            type="button"
            onClick={close}
            aria-label="Close image preview"
            className="absolute top-4 right-4 sm:top-6 sm:right-6 p-2.5 rounded-full cursor-pointer transition-colors"
            style={{ background: 'rgba(255,255,255,0.1)', color: '#fff' }}
          >
            <X className="w-5 h-5" />
          </button>

          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-5xl max-h-[85vh] w-full flex flex-col items-center"
          >
            <div className="relative w-full h-[65vh] sm:h-[75vh]">
              <Image
                src={src}
                alt={alt || caption || 'Enlarged blog image'}
                fill
                className="object-contain"
                sizes="100vw"
                priority
              />
            </div>
            {caption && (
              <p className="mt-3 text-center text-xs sm:text-sm font-medium max-w-xl" style={{ color: '#c3cbdb' }}>
                {caption}
              </p>
            )}
          </div>
        </div>
      )}
    </>
  );
}
