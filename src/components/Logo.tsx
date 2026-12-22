'use client';

import Image from 'next/image';

interface LogoProps {
  width?: number;
  height?: number;
  className?: string;
  style?: React.CSSProperties;
  /** 'light' = blue wordmark for light surfaces (default), 'dark' = white wordmark for dark surfaces. */
  variant?: 'light' | 'dark';
}

export default function Logo({ width = 160, height = 32, className = '', style, variant = 'light' }: LogoProps) {
  return (
    <Image
      src={variant === 'dark' ? '/svg-logo-dark.svg' : '/svg-logo-light.svg'}
      alt="Caryvn"
      width={width}
      height={height}
      className={`object-contain object-left ${className}`}
      style={{ width: 'auto', height: 'auto', ...style }}
      unoptimized
    />
  );
}
