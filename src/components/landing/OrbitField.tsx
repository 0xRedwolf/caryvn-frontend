interface OrbitFieldProps {
  variant?: 'hero' | 'cta';
  className?: string;
  idPrefix?: string;
}

const STARS: Array<{ cx: number; cy: number; r: number; delay: string }> = [
  { cx: 196, cy: 318, r: 1.3, delay: '-1s' },
  { cx: 342, cy: 486, r: 1.0, delay: '-3.4s' },
  { cx: 520, cy: 268, r: 1.2, delay: '-2.1s' },
  { cx: 704, cy: 452, r: 1.4, delay: '-4.8s' },
  { cx: 912, cy: 316, r: 1.0, delay: '-0.6s' },
  { cx: 1086, cy: 512, r: 1.3, delay: '-5.2s' },
  { cx: 1238, cy: 362, r: 1.1, delay: '-2.8s' },
  { cx: 1312, cy: 596, r: 1.0, delay: '-4.1s' },
];

const ARCS = [
  'M-160 810 C160 250 1010 210 1600 570',
  'M-120 500 C310 910 1180 730 1520 230',
  'M200 920 C370 210 1000 130 1330 650',
];

export default function OrbitField({ variant = 'hero', className = '', idPrefix = 'cv' }: OrbitFieldProps) {
  const gradientId = `${idPrefix}-orbit-line`;
  const hideThird = variant === 'cta';

  return (
    <div className={`cv-orbit ${className}`} aria-hidden="true">
      <svg
        className="cv-orbit"
        viewBox="0 0 1440 840"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        opacity={variant === 'hero' ? 0.7 : 0.5}
      >
        <defs>
          <linearGradient id={gradientId} x1="80" y1="610" x2="1380" y2="350" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#3ee6b4" stopOpacity="0" />
            <stop offset="40%" stopColor="#3ee6b4" stopOpacity="0.3" />
            <stop offset="80%" stopColor="#7ab8ff" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#3ee6b4" stopOpacity="0" />
          </linearGradient>
        </defs>

        <g stroke={`url(#${gradientId})`} strokeWidth="0.8">
          {ARCS.map((d, i) => (
            <path key={i} d={d} />
          ))}
        </g>

        <g stroke="#9af7dc" strokeLinecap="round" strokeWidth="1.6">
          <path
            className="cv-orbit-signal cv-orbit-signal-1"
            pathLength={1000}
            d={ARCS[0]}
          />
          <path
            className="cv-orbit-signal cv-orbit-signal-2"
            pathLength={1000}
            d={ARCS[1]}
          />
          {!hideThird && (
            <path
              className="cv-orbit-signal cv-orbit-signal-3"
              pathLength={1000}
              d={ARCS[2]}
            />
          )}
        </g>

        <g fill="#d7fff3">
          {STARS.map((star, i) => (
            <circle
              key={i}
              className="cv-orbit-star"
              cx={star.cx}
              cy={star.cy}
              r={star.r}
              style={{ ['--star-delay' as string]: star.delay }}
            />
          ))}
        </g>
      </svg>

      {variant === 'hero' && <div className="cv-halo" />}
    </div>
  );
}
