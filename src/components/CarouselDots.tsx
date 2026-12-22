'use client';

interface CarouselDotsProps {
  count: number;
  activeIndex: number;
  onSelect?: (index: number) => void;
  /** 'light' = dots over artwork, 'dark' = dots on a light surface. */
  tone?: 'light' | 'dark';
  className?: string;
}

/**
 * Low-profile pagination dots: small 4px dots, an elongated active dot, no pill
 * frame or arrows. Buttons keep a taller invisible hit area for touch.
 */
export default function CarouselDots({
  count,
  activeIndex,
  onSelect,
  tone = 'light',
  className = '',
}: CarouselDotsProps) {
  if (count <= 1) return null;

  const activeClass = tone === 'light' ? 'bg-white' : 'bg-primary';
  const idleClass =
    tone === 'light'
      ? 'bg-white/40 group-hover:bg-white/75'
      : 'bg-slate-300 group-hover:bg-slate-400';
  const shadowClass =
    tone === 'light' ? 'drop-shadow-[0_1px_2px_rgba(15,23,42,0.55)]' : '';

  return (
    <div className={`flex items-center justify-center ${shadowClass} ${className}`}>
      {Array.from({ length: count }).map((_, idx) => {
        const active = idx === activeIndex;
        return (
          <button
            key={idx}
            type="button"
            onClick={() => onSelect?.(idx)}
            aria-label={`Go to slide ${idx + 1}`}
            aria-current={active ? 'true' : undefined}
            className="group flex h-5 items-center justify-center px-1 cursor-pointer"
          >
            <span
              className={`block h-1 rounded-full transition-all duration-300 ${
                active ? `w-3.5 ${activeClass}` : `w-1 ${idleClass}`
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}
