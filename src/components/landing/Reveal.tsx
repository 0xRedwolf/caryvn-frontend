'use client';

import { useEffect, useRef, useState, ReactNode, CSSProperties } from 'react';
import { useMotionPreference } from './MotionContext';

interface RevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: 'div' | 'li' | 'section' | 'article';
}

/**
 * Single reveal primitive for the landing page: 24px rise, 700ms
 * cubic-bezier(.16,1,.3,1), once per element. Reduced-motion renders the
 * final state immediately.
 */
export default function Reveal({
  children,
  delay = 0,
  className = '',
  as: Tag = 'div',
}: RevealProps) {
  const ref = useRef<HTMLElement | null>(null);
  const [shown, setShown] = useState(false);
  const { reducedMotion } = useMotionPreference();
  const visible = shown || reducedMotion;

  useEffect(() => {
    if (visible) return;
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.unobserve(el);
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [visible]);

  const style = {
    '--reveal-delay': `${delay}ms`,
  } as CSSProperties;

  return (
    <Tag
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ref={ref as any}
      className={`ls-reveal ${visible ? 'is-revealed' : ''} ${className}`}
      style={style}
    >
      {children}
    </Tag>
  );
}
