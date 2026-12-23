'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import PublicShell from '@/components/PublicShell';

const SECTIONS = [
  {
    id: 'introduction',
    title: '1. Introduction',
    body: (
      <p>
        Welcome to Caryvn. We value your privacy and are committed to protecting your personal
        data. This Privacy Policy outlines how we collect, use, and safeguard your information when
        you use our website and services.
      </p>
    ),
  },
  {
    id: 'information-we-collect',
    title: '2. Information We Collect',
    body: (
      <ul>
        <li>
          <strong>Account Information:</strong> When you register, we collect your email address
          and username. We do NOT store passwords in plain text.
        </li>
        <li>
          <strong>Order Data:</strong> We collect social media links and quantities required to
          process your orders.
        </li>
        <li>
          <strong>Usage Data:</strong> We automatically collect information about how you interact
          with our website to optimise your experience.
        </li>
      </ul>
    ),
  },
  {
    id: 'how-we-use-your-data',
    title: '3. How We Use Your Data',
    body: (
      <p>
        Caryvn uses your information primarily to process and deliver your services, communicate
        about your account, and improve our platform&apos;s security and performance. We do NOT
        sell your data to third parties.
      </p>
    ),
  },
  {
    id: 'cookies',
    title: '4. Cookies',
    body: (
      <p>
        We use cookies to keep you logged in and to analyse site traffic. You can choose to disable
        cookies through your browser settings, though this may limit certain website functionalities.
      </p>
    ),
  },
  {
    id: 'data-security',
    title: '5. Data Security',
    body: (
      <p>
        We implement industry-standard 256-bit SSL encryption to protect your data during
        transmission. Payments are handled via secure third-party processors, and we never have
        access to your full credit card details.
      </p>
    ),
  },
  {
    id: 'changes',
    title: '6. Changes to This Policy',
    body: (
      <p>
        Caryvn reserves the right to update this policy at any time. We will notify users of any
        significant changes via email or through a prominent notice on our website.
      </p>
    ),
  },
];

export default function PrivacyPolicyPage() {
  return (
    <PublicShell
      eyebrow="Legal"
      title={
        <>
          Privacy <span className="cv-accent">Policy</span>
        </>
      }
      lead="Last updated: March 10, 2026"
    >
      <section className="cv-page-body">
        <div
          className="cv-container"
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1fr)',
            gap: 48,
            maxWidth: 1080,
          }}
        >
          <div className="cv-legal-grid">
            <article className="dark-article">
              {SECTIONS.map((section) => (
                <section key={section.id} id={section.id} style={{ marginBottom: 44 }}>
                  <h2>{section.title}</h2>
                  {section.body}
                </section>
              ))}
            </article>

            <aside className="cv-legal-rail" aria-label="On this page">
              <span className="cv-kicker">On this page</span>
              <ul>
                {SECTIONS.map((section) => (
                  <li key={section.id}>
                    <a href={`#${section.id}`}>{section.title.replace(/^\d+\.\s*/, '')}</a>
                  </li>
                ))}
              </ul>
            </aside>
          </div>

          <div
            className="cv-panel"
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 16,
              padding: '24px 28px',
            }}
          >
            <div>
              <p style={{ color: 'var(--cv-text)', fontWeight: 600, margin: 0 }}>
                Questions about our privacy practices?
              </p>
              <p className="cv-small" style={{ marginTop: 4 }}>
                Contact our support team at{' '}
                <a href="mailto:support@caryvn.com" style={{ color: 'var(--cv-accent-2)' }}>
                  support@caryvn.com
                </a>
              </p>
            </div>
            <Link href="/about" className="cv-link">
              About Caryvn <ArrowRight size={15} strokeWidth={2} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
