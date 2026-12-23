'use client';

import { ReactNode } from 'react';
import Link from 'next/link';
import { ArrowLeft, BadgeCheck, ShieldCheck, Zap } from 'lucide-react';
import Logo from '@/components/Logo';
import HeroOtpCard from '@/components/landing/HeroOtpCard';
import OrbitField from '@/components/landing/OrbitField';
import ConfettiCanvas from '@/components/landing/ConfettiCanvas';

interface AuthShellProps {
  children: ReactNode;
  /** Small line under the card, e.g. trust strip. */
  footer?: ReactNode;
}

/**
 * Split-screen auth layout (D6:A): form card on the left, glass OTP demo card
 * on the right for desktop. Uses the always-dark Night Signal surface.
 */
export default function AuthShell({ children, footer }: AuthShellProps) {
  return (
    <div className="cv-landing cv-auth">
      <div className="cv-auth-bg" aria-hidden="true">
        <div className="cv-auth-horizon" />
        <div className="cv-auth-grid" />
        <OrbitField variant="hero" idPrefix="auth" className="cv-auth-orbit" />
        <ConfettiCanvas className="cv-auth-confetti" />
      </div>

      <div className="cv-auth-inner">
        <div className="cv-auth-form-col">
          <div className="cv-auth-top">
            <Link href="/" className="cv-auth-logo" aria-label="Caryvn home">
              <Logo width={150} height={30} variant="dark" />
            </Link>
            <Link href="/" className="cv-back-link" style={{ marginBottom: 0 }}>
              <ArrowLeft size={15} strokeWidth={2} aria-hidden="true" />
              Back to home
            </Link>
          </div>

          <div className="cv-auth-card">
            {children}
          </div>

          {footer && <div className="cv-auth-foot">{footer}</div>}
        </div>

        <aside className="cv-auth-aside" aria-label="Product preview">
          <div className="cv-auth-aside-copy">
            <span className="cv-eyebrow">Night signal</span>
            <h2 className="cv-h2" style={{ fontSize: 'clamp(1.75rem, 2.6vw, 2.5rem)' }}>
              One wallet.
              <br />
              Numbers and growth.
            </h2>
            <p className="cv-body">
              Rent a private number and read the SMS code on screen in seconds — or order social
              growth from the same balance.
            </p>
          </div>

          <div className="cv-auth-demo">
            <HeroOtpCard />
          </div>

          <ul className="cv-auth-points">
            <li>
              <ShieldCheck size={16} strokeWidth={2} aria-hidden="true" />
              256-bit SSL encrypted
            </li>
            <li>
              <Zap size={16} strokeWidth={2} aria-hidden="true" />
              Instant number issue
            </li>
            <li>
              <BadgeCheck size={16} strokeWidth={2} aria-hidden="true" />
              100% auto-refund if no SMS
            </li>
          </ul>
        </aside>
      </div>
    </div>
  );
}
