'use client';

import Link from 'next/link';
import { ArrowRight, Check } from 'lucide-react';
import PublicShell from '@/components/PublicShell';

const VALUES = [
  {
    title: 'Transparency',
    body: 'Real-time order tracking and clear service descriptions, so you always know what you are buying and where it stands.',
  },
  {
    title: 'Speed',
    body: 'Instant delivery starts on 95% of our services, with virtual numbers issued the moment you confirm.',
  },
  {
    title: 'Security',
    body: '256-bit encryption and no password requirements — we never ask for access to your social accounts.',
  },
];

export default function AboutPage() {
  return (
    <PublicShell
      eyebrow="About Caryvn"
      title={
        <>
          One account for <span className="cv-accent">social growth</span> and SMS verification.
        </>
      }
      lead="Caryvn is a social media growth panel and a virtual-number service in one wallet. Founded in 2026, we help creators, businesses and resellers scale their online presence."
    >
      <section className="cv-page-body">
        <div className="cv-container">
          <div className="cv-bento" style={{ marginBottom: 56 }}>
            <div className="cv-c6">
              <div className="cv-tile" style={{ height: '100%' }}>
                <span className="cv-kicker">01 — Our mission</span>
                <h2 className="cv-h3">Accessible growth, without the guesswork.</h2>
                <p>
                  To provide accessible, reliable and high-speed social media boosting services that
                  help our clients hit their growth targets and build lasting online authority.
                </p>
              </div>
            </div>
            <div className="cv-c6">
              <div className="cv-tile" style={{ height: '100%' }}>
                <span className="cv-kicker">02 — Why Caryvn</span>
                <h2 className="cv-h3">Built for retention and safety.</h2>
                <p>
                  Rather than chasing one-off orders, we focus on delivery that looks natural and
                  respects platform algorithms — backed by automatic refunds when a service does
                  not deliver as described.
                </p>
              </div>
            </div>
          </div>

          <div className="cv-sec-head" style={{ marginBottom: 28 }}>
            <div>
              <span className="cv-kicker">Core values</span>
              <h2 className="cv-h2" style={{ marginTop: 12 }}>What we hold ourselves to.</h2>
            </div>
          </div>

          <div className="cv-editorial" style={{ marginBottom: 72 }}>
            {VALUES.map((value, index) => (
              <div className="cv-editorial-item" key={value.title}>
                <span className="cv-mono" style={{ fontSize: '0.75rem', color: 'var(--cv-accent-2)' }}>
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h3 className="cv-h3" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Check size={17} strokeWidth={2.2} style={{ color: 'var(--cv-mint)', flex: 'none' }} aria-hidden="true" />
                  {value.title}
                </h3>
                <p className="cv-body" style={{ fontSize: '0.9375rem' }}>{value.body}</p>
              </div>
            ))}
          </div>

          <div className="cv-cta" style={{ border: '1px solid var(--cv-line)', borderRadius: 20, padding: 'clamp(36px, 5vw, 64px)' }}>
            <div className="cv-cta-inner">
              <span className="cv-eyebrow">Get started</span>
              <h2 className="cv-h2">Ready to start your journey?</h2>
              <p className="cv-lead" style={{ textAlign: 'center' }}>
                Create an account, add funds once and use the same wallet for social services and
                virtual numbers.
              </p>
              <div className="cv-hero-ctas" style={{ justifyContent: 'center' }}>
                <Link href="/register" className="cv-btn cv-btn-primary">
                  Create an account
                  <ArrowRight size={17} strokeWidth={2.2} aria-hidden="true" />
                </Link>
                <Link href="/services" className="cv-btn cv-btn-ghost">
                  Browse services
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
