'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useMotionPreference } from './MotionContext';

interface CounterProps {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
}

/** Count-up on first view (700ms, ease-out), once. Static under reduced motion. */
export default function Counter({ value, decimals = 0, prefix = '', suffix = '', duration = 700 }: CounterProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const [started, setStarted] = useState(false);
  const [display, setDisplay] = useState(0);
  const { reducedMotion } = useMotionPreference();

  useEffect(() => {
    if (reducedMotion || started) return;
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStarted(true);
          io.unobserve(el);
        }
      },
      { threshold: 0.4 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reducedMotion, started]);

  useEffect(() => {
    if (!started || reducedMotion) return;
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(value * eased);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [started, value, duration, reducedMotion]);

  const shown = reducedMotion ? value : display;

  const text = useMemo(
    () =>
      shown.toLocaleString('en-US', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }),
    [shown, decimals]
  );

  return (
    <span ref={ref}>
      {prefix}
      {text}
      {suffix}
    </span>
  );
}
