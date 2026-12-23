'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import PublicShell from '@/components/PublicShell';

const SECTIONS = [
  {
    id: 'agreement-to-terms',
    title: '1. Agreement to Terms',
    body: (
      <p>
        By accessing or using Caryvn, you agree to be bound by these Terms of Service. If you do not
        agree to these terms, please do not use our services.
      </p>
    ),
  },
  {
    id: 'services',
    title: '2. Services',
    body: (
      <p>
        Caryvn provides social media marketing services designed to help you grow your online
        presence. We reserve the right to modify or discontinue any service at our discretion
        without prior notice.
      </p>
    ),
  },
  {
    id: 'account-responsibility',
    title: '3. Account Responsibility',
    body: (
      <p>
        You are responsible for maintaining the confidentiality of your account credentials and for
        all activities that occur under your account. You must notify us immediately of any
        unauthorised use.
      </p>
    ),
  },
  {
    id: 'delivery-policy',
    title: '4. Delivery Policy',
    body: (
      <p>
        Delivery times for our services vary based on the specific package selected. While we
        strive for immediate start, high-volume orders or platform updates may cause temporary
        delays. We guarantee eventual delivery or a full refund.
      </p>
    ),
  },
  {
    id: 'refund-policy',
    title: '5. Refund Policy',
    body: (
      <p>
        Refunds are processed if a service is not delivered as described within the specified
        timeframe. Once a service has been completed, refunds are generally not issued unless a
        technical error occurred on our end.
      </p>
    ),
  },
  {
    id: 'prohibited-activities',
    title: '6. Prohibited Activities',
    body: (
      <p>
        You agree not to use our services for any illegal purposes or to violate the terms of
        service of the social media platforms themselves. We reserve the right to terminate accounts
        that engage in fraudulent behaviour.
      </p>
    ),
  },
];

export default function TermsOfServicePage() {
  return (
    <PublicShell
      eyebrow="Legal"
      title={
        <>
          Terms of <span className="cv-accent">Service</span>
        </>
      }
      lead="Last updated: March 10, 2026"
    >
      <section className="cv-page-body">
        <div className="cv-container" style={{ maxWidth: 1080 }}>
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
              marginTop: 48,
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
                Have questions regarding our terms?
              </p>
              <p className="cv-small" style={{ marginTop: 4 }}>
                Contact our legal team at{' '}
                <a href="mailto:legal@caryvn.com" style={{ color: 'var(--cv-accent-2)' }}>
                  legal@caryvn.com
                </a>
              </p>
            </div>
            <Link href="/privacy" className="cv-link">
              Privacy Policy <ArrowRight size={15} strokeWidth={2} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
