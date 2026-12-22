'use client';

import { useEffect, useRef } from 'react';
import { useMotionPreference } from './MotionContext';

interface Speck {
  x: number;
  y: number;
  bx: number;
  by: number;
  vx: number;
  vy: number;
  len: number;
  thick: number;
  rot: number;
  spin: number;
  color: string;
  alpha: number;
  phase: number;
  seed: number;
}

const COLORS = ['#6fa8ff', '#3d6bff', '#9cc2ff', '#3ee6b4'];
const MAX_DPR = 2;

function makeSpeck(i: number, w: number, h: number, density: number): Speck {
  // Deterministic pseudo-random so layout is stable between renders.
  const r = (n: number) => {
    const v = Math.sin(i * 127.1 + n * 311.7) * 43758.5453;
    return v - Math.floor(v);
  };
  const x = r(1);
  const y = r(2);
  // Bias specks toward the right/upper field, away from the headline column.
  const bias = r(3);
  const color = bias > 0.86 ? COLORS[3] : COLOR_PICK[r(4) * COLOR_PICK.length | 0];
  return {
    x,
    y,
    bx: x * w,
    by: y * h,
    vx: (r(5) - 0.5) * 0.08,
    vy: -(0.02 + r(6) * 0.07),
    len: 5 + r(7) * 9,
    thick: 1.2 + r(8) * 1.9,
    rot: r(9) * Math.PI,
    spin: (r(10) - 0.5) * 0.5,
    color,
    alpha: 0.28 + r(11) * 0.5,
    phase: r(12) * Math.PI * 2,
    seed: r(13),
    density,
  } as Speck & { density: number };
}

const COLOR_PICK = ['#6fa8ff', '#6fa8ff', '#3d6bff', '#9cc2ff'];

export default function ConfettiCanvas({ className = '' }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const { active } = useMotionPreference();

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let specks: (Speck & { density?: number })[] = [];
    let raf = 0;
    let last = performance.now();
    let t = 0;
    let visible = true;
    let pointerMoved = false;
    const pointer = { x: 0.72, y: 0.62, tx: 0.72, ty: 0.62 };
    const ring = { x: 0.72, y: 0.58 };

    const build = () => {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const count = reduced ? 70 : Math.round(Math.min(190, Math.max(90, (width * height) / 9000)));
      specks = [];
      for (let i = 0; i < count; i++) {
        const s = makeSpeck(i + 1, width, height, count);
        // Push specks out of the left copy column on wide screens.
        if (width > 980 && s.x < 0.46 && s.y > 0.18 && s.y < 0.84) {
          s.x = 0.5 + s.seed * 0.5;
          s.bx = s.x * width;
        }
        specks.push(s);
      }
    };

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      build();
      drawFrame(0);
    };

    const drawFrame = (dt: number) => {
      ctx.clearRect(0, 0, width, height);
      const scale = Math.min(width, height) / 900;
      const step = Math.min(dt, 0.05);

      // Cursor ring follows the pointer with a slow lerp.
      ring.x += (pointer.x - ring.x) * 0.06;
      ring.y += (pointer.y - ring.y) * 0.06;

      for (const s of specks) {
        if (active && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          t += 0;
          s.x += s.vx * step * 0.12;
          s.y += s.vy * step * 0.12;
          s.rot += s.spin * step;
          if (s.y < -0.04) s.y = 1.04;
          if (s.x < -0.04) s.x = 1.04;
          if (s.x > 1.04) s.x = -0.04;
        }
        s.bx = s.x * width;
        s.by = s.y * height;

        // Liftoff ring: a slow expanding pulse from the lower-right horizon.
        const px = (0.72 + Math.sin(t * 0.12) * 0.04) * width;
        const py = 0.86 * height;
        const pulse = (t * 0.16) % 1;
        const ringR = (0.1 + pulse * 0.62) * Math.min(width, height);
        const dx = s.bx - px;
        const dy = s.by - py;
        const dist = Math.hypot(dx, dy);
        const band = Math.exp(-Math.pow((dist - ringR) / 46, 2));

        // Cursor ring.
        const cx = ring.x * width;
        const cy = ring.y * height;
        const cdx = s.bx - cx;
        const cdy = s.by - cy;
        const cdist = Math.hypot(cdx, cdy) || 1;
        const cBand = pointerMoved ? Math.exp(-Math.pow((cdist - 90) / 34, 2)) * 1.1 : 0;

        let ox = 0;
        let oy = 0;
        if (active) {
          const push = band * 26 + cBand * 16;
          if (dist > 0.001) {
            ox += (dx / dist) * push * 0.45;
            oy += (dy / dist) * push * 0.45;
          }
          if (pointerMoved) {
            ox += (cdx / cdist) * cBand * 10;
            oy += (cdy / cdist) * cBand * 10;
          }
        }

        // Gentle twinkle.
        const twinkle = active ? 0.82 + Math.sin(t * 0.9 + s.phase) * 0.18 : 1;

        ctx.save();
        ctx.translate(s.bx + ox, s.by + oy);
        ctx.rotate(s.rot + (active ? Math.sin(t * 0.4 + s.phase) * 0.15 : 0));
        ctx.globalAlpha = Math.min(1, s.alpha * twinkle);
        ctx.strokeStyle = s.color;
        ctx.lineWidth = s.thick * Math.max(0.7, scale);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo((-s.len * scale) / 2, 0);
        ctx.lineTo((s.len * scale) / 2, 0);
        ctx.stroke();
        ctx.restore();
      }
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = (now - last) / 1000;
      last = now;
      if (!visible || document.hidden) return;
      t += dt;
      drawFrame(dt);
    };

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    resize();

    if (active && !reduced) {
      last = performance.now();
      raf = requestAnimationFrame(loop);
    } else {
      drawFrame(0);
    }

    const ro = new ResizeObserver(() => resize());
    ro.observe(wrap);

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        last = performance.now();
        if (visible && active && !reduced && !raf) {
          raf = requestAnimationFrame(loop);
        }
      },
      { threshold: 0.01 }
    );
    io.observe(wrap);

    const onPointer = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const rect = wrap.getBoundingClientRect();
      pointer.tx = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      pointer.ty = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
      pointer.x = pointer.tx;
      pointer.y = pointer.ty;
      pointerMoved = true;
    };
    const onLeave = () => {
      pointerMoved = false;
    };
    window.addEventListener('pointermove', onPointer, { passive: true });
    window.addEventListener('pointerleave', onLeave);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('pointerleave', onLeave);
    };
  }, [active]);

  return (
    <div ref={wrapRef} className={`cv-confetti ${className}`} aria-hidden="true">
      <canvas ref={canvasRef} style={{ display: 'block', width: '100%', height: '100%' }} />
    </div>
  );
}
