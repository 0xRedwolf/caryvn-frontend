'use client';

import { Mail, MessageCircle } from 'lucide-react';
import PublicShell from '@/components/PublicShell';
import FaqAccordion from '@/components/ui/FaqAccordion';

const FAQS = [
  {
    q: 'How fast is delivery?',
    a: 'Most services start within 0-15 minutes of payment. Delivery speed varies by the specific service type and quantity ordered, but we pride ourselves on having some of the fastest turnaround times in the industry.',
    category: 'Orders',
  },
  {
    q: 'Is it safe to use?',
    a: 'We never ask for your account password. All our services are delivered using official APIs and safe, organic-style methods that comply with social media platform guidelines to ensure your account remains secure.',
    category: 'Safety',
  },
  {
    q: 'Do you offer refills?',
    a: 'Yes, many of our high-quality services include a refill guarantee. If you experience any drops, simply contact our support team or use the "Refill" button in your dashboard to have the lost engagement restored for free.',
    category: 'Warranty',
  },
  {
    q: 'What payment methods do you accept?',
    a: 'We accept a wide range of secure payment methods, including major credit cards (Visa, Mastercard, Amex), PayPal, and various cryptocurrencies to ensure a smooth and flexible checkout experience.',
    category: 'Payments',
  },
  {
    q: 'Can I resell your services?',
    a: 'Yes. We offer a dedicated API for resellers and provide competitive wholesale pricing. You can integrate our services into your own platform and run your own SMM business.',
    category: 'Reselling',
  },
  {
    q: 'Do I need to give you my password?',
    a: 'No, we will never ask for your social media account password. We only need the public link to the profile or post where you want the services delivered.',
    category: 'Safety',
  },
  {
    q: 'Will your service get my account banned?',
    a: 'Our methods are optimised for safety and we have had zero reports of account bans following the use of our services.',
    category: 'Safety',
  },
  {
    q: 'Is it safe to purchase from you?',
    a: 'Yes, your safety is our top priority. Our website uses industry-standard SSL encryption to protect your data, and we use established, secure payment gateways for all transactions.',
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
