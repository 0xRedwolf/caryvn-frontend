'use client';

import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';

interface ScaledStageProps {
  /** The production width being simulated, in CSS pixels. */
  width: number;
  children: ReactNode;
  /** Reports the current scale factor so the caller can print "shown at 58%". */
  onScaleChange?: (scale: number) => void;
  className?: string;
}

/**
 * Renders children at a fixed production width, then scales the whole thing down
 * to fit its column. Type sizes, padding and line lengths stay in the exact
 * proportion they ship with, so a live preview stops lying about coverage.
 */
export default function ScaledStage({
  width,
  children,
  onScaleChange,
  className = '',
}: ScaledStageProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const onScaleRef = useRef(onScaleChange);
  const [scale, setScale] = useState(1);
  const [height, setHeight] = useState(0);
  const [measured, setMeasured] = useState(false);

  useLayoutEffect(() => {
    onScaleRef.current = onScaleChange;
  });

  useLayoutEffect(() => {
    const frame = frameRef.current;
    const stage = stageRef.current;
    if (!frame || !stage) return;

    const measure = () => {
      const nextScale = Math.min(1, frame.clientWidth / width);
      setScale(nextScale);
      setHeight(stage.offsetHeight * nextScale);
      setMeasured(true);
      onScaleRef.current?.(nextScale);
    };

    measure();

    const observer = new ResizeObserver(measure);
    observer.observe(frame);
    observer.observe(stage);
    return () => observer.disconnect();
  }, [width]);

  return (
    <div className={`w-full ${className}`}>
      <div
        ref={frameRef}
        className="mx-auto w-full overflow-hidden"
        style={{
          maxWidth: width,
          height: measured ? height : Math.round(width * 0.22),
        }}
      >
        <div
          ref={stageRef}
          style={{
            width,
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
            visibility: measured ? 'visible' : 'hidden',
            willChange: 'transform',
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
