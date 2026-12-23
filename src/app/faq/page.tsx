'use client';

import { Mail, MessageCircle } from 'lucide-react';
import PublicShell from '@/components/PublicShell';
import FaqAccordion from '@/components/ui/FaqAccordion';

const FAQS = [
  {
    q: 'How do virtual numbers work on Caryvn?',
    a: 'Pick the app you are verifying and a country, and Caryvn issues a private one-time number from that pool. The app sends its SMS to the number, and the verification code is shown on your order screen. You do not need a SIM card and the number cannot be used for calls.',
    category: 'Virtual Numbers',
  },
  {
    q: 'How fast is a virtual number issued?',
    a: 'Numbers are issued the moment you confirm an order — usually within seconds. Availability depends on the live pool for that country and app, so the dashboard shows what is in stock before you pay.',
    category: 'Virtual Numbers',
  },
  {
    q: 'What happens if the SMS code never arrives?',
    a: 'Every activation has a window. If no SMS arrives before it closes — or if you cancel while the order is still pending — the full charge is returned to your Caryvn wallet automatically. There is no ticket to open.',
    category: 'Refunds',
  },
  {
    q: 'Which apps and countries can I verify with a virtual number?',
    a: 'WhatsApp, Telegram, Google, OpenAI, Instagram, TikTok, Discord, X, Steam and hundreds of other services across 180+ countries. Live availability per country and app is shown in the dashboard before you buy, because pools change through the day.',
    category: 'Virtual Numbers',
  },
  {
    q: 'Can I reuse a number after a code arrives?',
    a: 'No. Each activation is a private, one-time number that is retired once the SMS is delivered. For a second account, start a new activation.',
    category: 'Virtual Numbers',
  },
  {
    q: 'How do social media growth orders work?',
    a: 'Choose a platform, category and package, paste the public profile or post link and confirm. Orders enter the queue instantly and most start within minutes. You can verify every order by its own status in the dashboard.',
    category: 'Orders',
  },
  {
    q: 'Do social orders include refills?',
    a: 'Many of our high-quality services include a refill guarantee. If a supported count drops inside the guarantee window, the refill can be triggered from the order in your dashboard at no extra cost.',
    category: 'Refills',
  },
  {
    q: 'Is it safe to use Caryvn?',
    a: 'Yes. We never ask for your account password — social orders only need the public link, and virtual numbers are private and one-time. Checkout runs over an encrypted connection and all payments go through established gateways.',
    category: 'Safety',
  },
  {
    q: 'What payment methods do you accept?',
    a: 'Instant bank transfers, debit cards (Visa, Mastercard) and crypto through automated gateways. Your wallet is credited as soon as the gateway confirms, and the same balance pays for virtual numbers and social orders.',
    category: 'Payments',
  },
  {
    q: 'Can I resell virtual numbers and social services?',
    a: 'Yes. The same REST API key and wholesale tiers cover virtual-number activations and SMM orders, so agencies can automate SMS verification and social growth inside their own platforms.',
    category: 'Reselling',
  },
  {
    q: 'Do I need a separate wallet for social growth and virtual numbers?',
    a: 'No. One account and one wallet cover both. Verify a new account with a virtual number, then push the first social order for the same profile with the same balance. Auto-refill applies to supported social services only.',
    category: 'Payments',
  },
];

const FAQ_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQS.map((faq) => ({
    '@type': 'Question',
    name: faq.q,
    acceptedAnswer: { '@type': 'Answer', text: faq.a },
  })),
};

export default function FAQPage() {
  return (
    <PublicShell
      eyebrow="Help centre"
      title={
        <>
          Frequently asked <span className="cv-accent">questions.</span>
        </>
      }
      lead="Everything you need to know about Caryvn services, safety and delivery. Can't find what you're looking for? Contact our 24/7 support."
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_SCHEMA) }}
      />
      <section className="cv-page-body">
        <div className="cv-container" style={{ maxWidth: 920 }}>
          <FaqAccordion items={FAQS} showCategory defaultOpen={0} idPrefix="faq-page" />

          <div
            className="cv-panel"
            style={{
              marginTop: 56,
              padding: 'clamp(28px, 4vw, 44px)',
              background:
                'radial-gradient(600px 220px at 50% 120%, rgba(61,107,255,0.18), transparent 70%), var(--cv-surface)',
            }}
          >
            <div style={{ textAlign: 'center', maxWidth: 520, margin: '0 auto' }}>
              <span className="cv-eyebrow">Support</span>
              <h2 className="cv-h2" style={{ fontSize: 'clamp(1.5rem, 2.6vw, 2rem)', margin: '14px 0 10px' }}>
                Still have questions?
              </h2>
              <p className="cv-body" style={{ marginBottom: 24 }}>
                We&apos;re here to help 24/7. Get in touch with our support team.
              </p>
              <div className="cv-hero-ctas" style={{ justifyContent: 'center' }}>
                <a href="mailto:support@caryvn.com" className="cv-btn cv-btn-primary">
                  <Mail size={16} strokeWidth={2} aria-hidden="true" />
                  Email support
                </a>
                <a
                  href="https://wa.me/+2348163685196"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cv-btn cv-btn-ghost"
                >
                  <MessageCircle size={16} strokeWidth={2} aria-hidden="true" />
                  WhatsApp us
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
