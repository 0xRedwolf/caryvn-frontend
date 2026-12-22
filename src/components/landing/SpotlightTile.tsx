'use client';

import { useRef, ReactNode, PointerEvent } from 'react';

interface SpotlightTileProps {
  children: ReactNode;
  className?: string;
}

/**
 * Surface tile with a cursor-following spotlight (380px radial at 10% accent).
 * Pointer moves are coalesced to one update per animation frame.
 */
export default function SpotlightTile({ children, className = '' }: SpotlightTileProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const raf = useRef(0);
  const latest = useRef<{ x: number; y: number } | null>(null);

  const flush = () => {
    raf.current = 0;
    const el = ref.current;
    const pos = latest.current;
    if (!el || !pos) return;
    el.style.setProperty('--spot-x', `${pos.x}px`);
    el.style.setProperty('--spot-y', `${pos.y}px`);
  };

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    latest.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    if (!raf.current) raf.current = requestAnimationFrame(flush);
  };

  return (
    <div ref={ref} className={`cv-tile ${className}`} onPointerMove={onMove}>
      {children}
    </div>
  );
}
