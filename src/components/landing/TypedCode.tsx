'use client';

import { useEffect, useRef, useState } from 'react';
import { useMotionPreference } from './MotionContext';

interface TypedCodeProps {
  lines: string[];
  charMs?: number;
  startDelayMs?: number;
}

/**
 * Types a block of code char-by-char (20ms) with a blinking caret once it
 * comes into view. Pauses while off-screen or when motion is paused/reduced;
 * reduced motion shows the full block.
 */
export default function TypedCode({ lines, charMs = 20, startDelayMs = 250 }: TypedCodeProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const { reducedMotion, paused } = useMotionPreference();
  const total = lines.join('\n').length;
  const [inView, setInView] = useState(false);
  const [shown, setShown] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.35 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (reducedMotion || !inView || paused) return;
    if (shown >= total) return;
    const delay = shown === 0 ? startDelayMs : charMs;
    const id = window.setTimeout(() => setShown((n) => Math.min(total, n + 1)), delay);
    return () => window.clearTimeout(id);
  }, [inView, paused, reducedMotion, shown, total, charMs, startDelayMs]);

  const count = reducedMotion ? total : shown;
  const text = lines.join('\n').slice(0, count);
  const done = count >= total;

  return (
    <div ref={ref}>
      <pre className="cv-code" style={{ margin: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
        <code>{text}</code>
        {!done && !reducedMotion && <span className="cv-typing-cursor" style={{ height: '1.1em' }} />}
      </pre>
    </div>
  );
}
