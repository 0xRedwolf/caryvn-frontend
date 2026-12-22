'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock3,
  Globe,
  MessageSquareText,
  ShieldCheck,
  Wallet,
  Zap,
  Quote,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { blogApi, BlogPostItem } from '@/lib/api';
import { formatCurrency } from '@/lib/utils';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Reveal from '@/components/landing/Reveal';
import OrbitField from '@/components/landing/OrbitField';
import HeroOtpCard from '@/components/landing/HeroOtpCard';
import ConfettiCanvas from '@/components/landing/ConfettiCanvas';
import SpotlightTile from '@/components/landing/SpotlightTile';
import Counter from '@/components/landing/Counter';
import TypedCode from '@/components/landing/TypedCode';
import { useMotionPreference } from '@/components/landing/MotionContext';

/* ------------------------------------------------------------------ */
/* Content                                                             */
/* ------------------------------------------------------------------ */

const OTP_SERVICES = [
  { name: 'WhatsApp', note: 'Business & accounts' },
  { name: 'Telegram', note: 'Login codes' },
  { name: 'Google', note: 'Gmail sign-up' },
  { name: 'OpenAI', note: 'ChatGPT' },
  { name: 'Instagram', note: 'Meta security' },
  { name: 'TikTok', note: 'Profile checks' },
  { name: 'Discord', note: 'Server access' },
  { name: 'X / Twitter', note: 'Phone confirmation' },
  { name: 'Steam', note: 'Account guard' },
  { name: 'LinkedIn', note: 'Sign-up' },
  { name: 'Uber', note: 'Rider account' },
  { name: 'PayPal', note: 'Verification' },
  { name: 'Amazon', note: 'New account' },
  { name: 'Signal', note: 'Registration' },
];

const OTP_STEPS = [
  {
    n: '01',
    title: 'Pick a service and country',
    body: 'Choose the app you are verifying, then pick a country from the live pool. Prices come from the pool in real time, so you see the exact cost before committing.',
  },
  {
    n: '02',
    title: 'Receive the number instantly',
    body: 'The number appears the moment you confirm. Keep the order open — your dashboard shows the activation timer and every incoming SMS on one screen.',
  },
  {
    n: '03',
    title: 'Read the code, or get refunded',
    body: 'The SMS lands on your screen and the code is extracted for you. If no message arrives before the window closes, the charge returns to your wallet automatically.',
  },
];

const OTP_GUARANTEES = [
  { icon: Zap, title: 'Number in seconds', body: 'Pool allocation is immediate on confirm.' },
  { icon: ShieldCheck, title: '100% auto-refund', body: 'No SMS before expiry means the charge returns by itself.' },
  { icon: Clock3, title: 'Cancel while waiting', body: 'Abandon a wrong pick and the balance is credited back.' },
  { icon: Wallet, title: 'One wallet', body: 'Numbers and social orders draw from the same balance.' },
];

const OTP_FAQS = [
  {
    q: 'What exactly is a virtual number activation?',
    a: 'You rent a temporary number from a country and app pool for one verification. The app sends its SMS to that number; Caryvn captures it and shows the code on your order screen. The number is not a permanent line and cannot be used to place calls.',
  },
  {
    q: 'What happens if the SMS never arrives?',
    a: 'The order has an activation window. If no message arrives before it expires — or if you cancel the order yourself while it is still pending — the full charge goes back to your Caryvn wallet automatically. There is nothing to request and no ticket to open.',
  },
  {
    q: 'Which apps and countries are supported?',
    a: 'Caryvn supports WhatsApp, Telegram, Google, OpenAI, Instagram, TikTok, Discord and hundreds more, across 180+ countries. Live availability per country and service is shown in the dashboard before you buy, because pools change through the day.',
  },
  {
    q: 'Can I reuse a number I received a code on?',
    a: 'No. Each activation is a private, one-time number. Once the SMS arrives the number is retired. To verify another account, start a new activation.',
  },
  {
    q: 'Can I use my Caryvn account for both virtual numbers and social growth?',
    a: 'Yes. One account, one wallet. Many creators verify a new social account with a virtual number and then place an SMM order for the same profile — with the same sign-in and one auto-refund policy, though Auto-Refill applies only to supported social services, not to number rentals.',
  },
  {
    q: 'Do you resell numbers through the API?',
    a: 'Yes. Activation is available through the same REST API and wholesale pricing as the SMM services, so agencies can automate verification inside their own onboarding flows.',
  },
];

const SMM_DATA: Record<'Instagram' | 'TikTok' | 'YouTube', Array<{ name: string; desc: string; price: string }>> = {
  Instagram: [
    { name: 'Followers', desc: 'High-quality followers to build profile credibility.', price: '2.99' },
    { name: 'Likes', desc: 'Likes on posts and reels from active profiles.', price: '1.49' },
    { name: 'Views', desc: 'Extra reach for reels and feed videos.', price: '0.99' },
    { name: 'Comments', desc: 'Relevant comments to open conversations.', price: '3.49' },
  ],
  TikTok: [
    { name: 'Followers', desc: 'Consistent follower growth for a new or growing profile.', price: '4.99' },
    { name: 'Likes', desc: 'Likes across videos to lift engagement signals.', price: '1.99' },
    { name: 'Views', desc: 'Push views toward the For You feed.', price: '0.49' },
    { name: 'Shares', desc: 'More shares to widen distribution.', price: '2.49' },
  ],
  YouTube: [
    { name: 'Subscribers', desc: 'Subscribers for channel growth and social proof.', price: '24.99' },
    { name: 'Likes', desc: 'Likes to raise engagement on uploads.', price: '5.49' },
    { name: 'Views', desc: 'Views with watch-time characteristics suited to ranking.', price: '9.99' },
    { name: 'Watch Hours', desc: 'Watch time to edge toward monetisation thresholds.', price: '49.99' },
  ],
};

const SMM_POINTS = [
  { title: 'Starts when providers pick up', desc: 'Orders enter the queue instantly; most start within minutes.' },
  { title: 'Auto-refill on supported services', desc: 'If a supported count drops inside the guarantee window, it refills automatically.' },
  { title: 'Order-level status', desc: 'Each order tracks its own progress from pending through completed.' },
];

const TESTIMONIALS = [
  {
    name: 'Amidat Aliyu',
    role: 'Social Media Manager',
    quote: 'We verify new client accounts with a virtual number and push the first campaign the same afternoon. One dashboard for both removes a whole set of hand-offs. The API is what sold the team.',
  },
  {
    name: 'Michel Ayodele',
    role: 'Content Creator',
    quote: 'I run a second account per platform. Buying a number and renting it per activation was the cheapest way to get through sign-up, and the refund landed in seconds when one pool timed out.',
  },
  {
    name: 'Emmanuel Chukwuemeka',
    role: 'E-commerce Owner',
    quote: 'The refill guarantee actually fires when a count drops. That is the reason I moved my TikTok orders over — I do not have to watch the dashboard after a campaign starts.',
  },
];

const BLOG_FALLBACK = [
  {
    title: 'What Is an SMM Panel? Beginner Guide to Social Media Growth',
    excerpt: 'Learn what an SMM panel is, how it works, and how businesses use it to grow followers, likes, and views across Instagram, TikTok, and YouTube.',
    date: 'Mar 8, 2026',
    slug: 'what-is-an-smm-panel',
  },
  {
    title: 'Top 10 Best SMM Panels for Instagram, TikTok, and YouTube Growth in 2026',
    excerpt: 'Discover the top 10 best SMM panels in 2026 for growing your Instagram, TikTok, and YouTube channels. We review Caryvn, JAP, Peakerr, and more.',
    date: 'Mar 8, 2026',
    slug: 'top-10-best-smm-panels-2026',
  },
  {
    title: 'The Ultimate Guide to TikTok Algorithm in 2026',
    excerpt: 'Discover exactly how TikTok decides which videos go viral and how you can optimize your content to hit the For You Page consistently.',
    date: 'Mar 5, 2026',
    slug: 'tiktok-algorithm-2026',
  },
];

const FAQ_TAIL = [
  {
    q: 'What payment methods do you accept?',
    a: 'Instant bank transfers, debit cards and crypto through our automated payment gateways. Your wallet is credited as soon as the gateway confirms.',
  },
  {
    q: 'Is it safe to use Caryvn?',
    a: 'We never ask for your social account passwords. Virtual numbers are private and one-time, and checkout runs over an encrypted connection.',
  },
];

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

function formatPostDate(post: BlogPostItem): string {
  const raw = post.published_at || post.created_at;
  if (!raw) return 'Recent';
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return 'Recent';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

const FAQ_SCHEMA_FAQS = [...OTP_FAQS, ...FAQ_TAIL];

export default function Home() {
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ_SCHEMA_FAQS.map((faq) => ({
      '@type': 'Question',
      name: faq.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.a,
      },
    })),
  };

  return (
    <div className="cv-landing min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <Navbar />
      <HomeContent />
      <Footer />
    </div>
  );
}

function HomeContent() {
  const { isAuthenticated } = useAuth();
  const { reducedMotion } = useMotionPreference();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [activeTab, setActiveTab] = useState<'Instagram' | 'TikTok' | 'YouTube'>('Instagram');
  const [thumb, setThumb] = useState({ left: 4, width: 96 });
  const [posts, setPosts] = useState<Array<{ title: string; excerpt: string; date: string; slug: string }>>(BLOG_FALLBACK);

  // Live latest posts (falls back to the static list if the API is unavailable)
  useEffect(() => {
    let cancelled = false;
    blogApi.getPosts().then((res) => {
      if (cancelled) return;
      const fetched: BlogPostItem[] = Array.isArray(res.data) ? res.data : res.data?.results || [];
      if (fetched.length > 0) {
        const mapped = fetched.slice(0, 3).map((p) => ({
          title: p.title,
          excerpt: p.excerpt || '',
          date: formatPostDate(p),
          slug: p.slug,
        }));
        // Always keep a well-formed trio for the editorial layout.
        const seen = new Set(mapped.map((p) => p.slug));
        const padded = [...mapped, ...BLOG_FALLBACK.filter((p) => !seen.has(p.slug))].slice(0, 3);
        setPosts(padded);
      }
    }).catch(() => {});
    return () => { cancelled = true; };
  }, []);

  const featured = posts[0];
  const secondary = posts.slice(1);

  // Sliding tab thumb — measure once on mount / tab change
  useEffect(() => {
    const measure = () => {
      const el = document.querySelector<HTMLButtonElement>(`[data-cv-tab="${activeTab}"]`);
      if (!el || !el.parentElement) return;
      const parent = el.parentElement.getBoundingClientRect();
      const rect = el.getBoundingClientRect();
      setThumb({ left: rect.left - parent.left, width: rect.width });
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [activeTab]);

  const faqs = [...OTP_FAQS, ...FAQ_TAIL];

  return (
    <>
      {/* ============================ HERO ============================ */}
      <section className="cv-hero">
        <div className="cv-hero-bg" aria-hidden="true">
          <div className="cv-hero-horizon" />
          <div className="cv-hero-ridge" />
          <OrbitField variant="hero" idPrefix="hero" />
          <ConfettiCanvas />
          <div className="cv-hero-scrim" />
        </div>

        <div className="cv-container cv-hero-inner">
          <div className="cv-hero-copy">
            <div className="cv-hero-status cv-enter" style={{ ['--enter-delay' as string]: '0ms' }}>
              <span className="cv-dot-live" />
              Live number pools · SMS OTP verification · 180+ countries
            </div>

            <h1 className="cv-h1 cv-enter" style={{ ['--enter-delay' as string]: '100ms' }}>
              Verify any account.
              <br />
              <span className="cv-accent">Instantly.</span>
            </h1>

            <p className="cv-lead cv-enter cv-hero-sub" style={{ ['--enter-delay' as string]: '200ms' }}>
              Rent a private virtual number and read the SMS verification code on your screen in
              seconds — for WhatsApp, Telegram, Google, OpenAI and 500+ apps. If no code arrives,
              the charge refunds itself.
            </p>

            <div className="cv-hero-ctas cv-enter" style={{ ['--enter-delay' as string]: '300ms' }}>
              <Link href={isAuthenticated ? '/dashboard/virtual-numbers' : '/register'} className="cv-btn cv-btn-primary">
                Get a virtual number
                <ArrowRight size={17} strokeWidth={2.2} />
              </Link>
              <Link href="/services" className="cv-btn cv-btn-ghost">
                Explore social services
              </Link>
            </div>

            <div className="cv-hero-note cv-enter" style={{ ['--enter-delay' as string]: '380ms' }}>
              <span><b>from ₦700</b> per activation</span>
              <span>No physical SIM</span>
              <span>100% auto-refund if no SMS</span>
              <span>Pay from one wallet</span>
            </div>
          </div>

          <div className="cv-enter" style={{ ['--enter-delay' as string]: '300ms' }}>
            <HeroOtpCard />
          </div>
        </div>

        <div className="cv-scroll-hint" aria-hidden="true">
          <span className="cv-scroll-mouse">
            <span className="cv-scroll-wheel" />
          </span>
          Scroll
        </div>
      </section>

      {/* ============================ STATS ============================ */}
      <section className="cv-stats" aria-label="Caryvn in numbers">
        <div className="cv-container">
          <div className="cv-stats-grid">
            <div className="cv-stat">
              <span className="cv-stat-value">
                <Counter value={500} suffix="+" />
              </span>
              <span className="cv-stat-label">Apps and services with number pools</span>
            </div>
            <div className="cv-stat">
              <span className="cv-stat-value">
                <Counter value={180} suffix="+" />
              </span>
              <span className="cv-stat-label">Countries in the virtual-number network</span>
            </div>
            <div className="cv-stat">
              <span className="cv-stat-value">
                <Counter value={30} prefix="&lt;" suffix="s" />
              </span>
              <span className="cv-stat-label">Typical wait for a number to go live</span>
            </div>
            <div className="cv-stat">
              <span className="cv-stat-value">100%</span>
              <span className="cv-stat-label">Auto-refund when no SMS arrives</span>
            </div>
          </div>
        </div>
      </section>

      {/* ======================= VIRTUAL NUMBERS ======================= */}
      <section className="cv-section" id="virtual-numbers">
        <div className="cv-container">
          <Reveal>
            <div className="cv-sec-head">
              <h2 className="cv-h2">
                A verification number,
                <br />
                then the code lands <span className="cv-accent">on your screen.</span>
              </h2>
              <p className="cv-lead">
                No SIM, no waiting on a phone you do not own. Pick the app and country, keep the
                order open, and read the message as it arrives.
              </p>
            </div>
          </Reveal>

          <div className="cv-bento">
            <Reveal className="cv-c12" delay={40}>
              <SpotlightTile className="cv-tile-lg">
                <div className="cv-tile-lg-row">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div className="cv-tile-icon cv-tile-icon-mint">
                      <MessageSquareText size={19} strokeWidth={1.8} />
                    </div>
                    <h3 className="cv-h3">A private, disposable number for one verification</h3>
                    <p>
                      Every activation is a fresh number from the country and app pool you choose.
                      It is not recycled into another order, and it cannot be used for calls — which
                      is exactly why it stays private.
                    </p>
                    <div className="cv-fact-row">
                      <span><Check size={14} strokeWidth={2.4} /> 500+ apps</span>
                      <span><Check size={14} strokeWidth={2.4} /> 180+ countries on demand</span>
                      <span><Check size={14} strokeWidth={2.4} /> No physical SIM</span>
                    </div>
                  </div>
                  <OtpTerminal />
                </div>
              </SpotlightTile>
            </Reveal>

            <Reveal className="cv-c6" delay={90}>
              <SpotlightTile className="cv-tile-md">
                <div className="cv-tile-icon cv-tile-icon-mint">
                  <ShieldCheck size={19} strokeWidth={1.8} />
                </div>
                <h3 className="cv-h3">The refund is automatic, not a support ticket</h3>
                <p>
                  The charge leaves your wallet when the number is allocated. If the activation
                  window closes with no SMS, Caryvn returns the full amount to your wallet without
                  you asking. Cancel a pending order early and the same rule applies.
                </p>
                <div className="cv-fact-row">
                  <span><Check size={14} strokeWidth={2.4} /> Window expiry</span>
                  <span><Check size={14} strokeWidth={2.4} /> Manual cancel</span>
                </div>
              </SpotlightTile>
            </Reveal>

            <Reveal className="cv-c6" delay={140}>
              <SpotlightTile className="cv-tile-md">
                <div className="cv-tile-icon">
                  <Globe size={19} strokeWidth={1.8} />
                </div>
                <h3 className="cv-h3">Country pools that actually match the app</h3>
                <p>
                  Some pools work better for one app than another. The dashboard shows live
                  availability and the price for the exact country-and-app pair before you commit,
                  so you are not guessing from a list.
                </p>
                <div className="cv-fact-row">
                  <span><Check size={14} strokeWidth={2.4} /> Live prices per pool</span>
                  <span><Check size={14} strokeWidth={2.4} /> 249 countries listed</span>
                </div>
              </SpotlightTile>
            </Reveal>

            {OTP_GUARANTEES.map((g, i) => {
              const Icon = g.icon;
              return (
                <Reveal key={g.title} className="cv-c3" delay={60 + i * 40}>
                  <SpotlightTile className="cv-tile-sm">
                    <div className="cv-tile-icon">
                      <Icon size={18} strokeWidth={1.8} />
                    </div>
                    <h3 className="cv-h3" style={{ fontSize: '1rem' }}>{g.title}</h3>
                    <p style={{ fontSize: '0.875rem' }}>{g.body}</p>
                  </SpotlightTile>
                </Reveal>
              );
            })}
          </div>

          <Reveal>
            <div style={{ marginTop: 56 }}>
              <div className="cv-card-top" style={{ marginBottom: 4 }}>
                <h3 className="cv-h3">Common pools</h3>
                <span className="cv-demo-tag">Live selection in the dashboard</span>
              </div>
              <div className="cv-marquee" aria-label="Services with virtual numbers">
                <div className="cv-marquee-track">
                  {[...OTP_SERVICES, ...OTP_SERVICES].map((s, i) => (
                    <span
                      key={`${s.name}-${i}`}
                      className="cv-marquee-item"
                      aria-hidden={i >= OTP_SERVICES.length ? 'true' : undefined}
                    >
                      {s.name}
                      <span>{s.note}</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal>
            <div style={{ marginTop: 56 }}>
              <h3 className="cv-h3" style={{ marginBottom: 24 }}>From pick to code in three moves</h3>
              <div className="cv-steps">
                {OTP_STEPS.map((step, i) => (
                  <Reveal key={step.n} className="cv-step" delay={i * 120} as="div">
                    <div className="cv-step-line" style={{ ['--step-delay' as string]: `${i * 220}ms` }} />
                    <div className="cv-step-title">
                      <span className="cv-mono">{step.n}</span>
                      <h4 className="cv-h3" style={{ fontSize: '1.0625rem' }}>{step.title}</h4>
                    </div>
                    <p>{step.body}</p>
                  </Reveal>
                ))}
                <div className="cv-step is-revealed" aria-hidden="true" style={{ visibility: 'hidden' }} />
              </div>
            </div>
          </Reveal>

          <Reveal>
            <div style={{ marginTop: 44, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 16 }}>
              <Link href={isAuthenticated ? '/dashboard/virtual-numbers' : '/register'} className="cv-btn cv-btn-primary">
                Open virtual numbers
                <ArrowRight size={17} strokeWidth={2.2} />
              </Link>
              <span className="cv-small">
                <strong style={{ color: 'var(--cv-text)' }}>₦700</strong> starting price per activation
                · one wallet for numbers and social orders
              </span>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ============================ SMM ============================ */}
      <section className="cv-section cv-section-alt" id="services">
        <div className="cv-container">
          <Reveal>
            <div className="cv-sec-head">
              <h2 className="cv-h2">
                After verification, the same wallet can push the profile forward.
              </h2>
              <p className="cv-lead">
                A small, focused set of social growth services for the moments when a new account
                needs its first signal. Rates are per 1,000 units in NGN.
              </p>
            </div>
          </Reveal>

          <Reveal>
            <div className="cv-tabs" role="tablist" aria-label="Platform">
              <span className="cv-tab-thumb" style={{ left: thumb.left, width: thumb.width }} aria-hidden="true" />
              {(['Instagram', 'TikTok', 'YouTube'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab}
                  data-cv-tab={tab}
                  onClick={() => setActiveTab(tab)}
                  className="cv-tab"
                >
                  {tab}
                </button>
              ))}
            </div>
          </Reveal>

          <div className="cv-svc-grid" style={{ marginTop: 24 }} key={activeTab}>
            {SMM_DATA[activeTab].map((service, i) => (
              <div
                key={service.name}
                className="cv-svc cv-svc-enter"
                style={{ ['--card-delay' as string]: reducedMotion ? '0ms' : `${i * 45}ms` }}
              >
                <div className="cv-svc-top">
                  <span className="cv-svc-platform">{activeTab}</span>
                </div>
                <span className="cv-svc-name">{service.name}</span>
                <p className="cv-svc-desc">{service.desc}</p>
                <div className="cv-svc-price-row">
                  <span className="cv-svc-price">{formatCurrency(service.price)}</span>
                  <span className="cv-svc-unit">per 1,000</span>
                </div>
                <Link href={isAuthenticated ? '/new-order' : '/register'} className="cv-svc-btn">
                  Order
                </Link>
              </div>
            ))}
          </div>

          <Reveal>
            <div style={{ marginTop: 32, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 24 }}>
              {SMM_POINTS.map((p, i) => (
                <div key={p.title} style={{ display: 'flex', gap: 12 }}>
                  <span className="cv-mono" style={{ color: 'var(--cv-accent-2)', fontSize: '0.75rem', paddingTop: 3 }}>0{i + 1}</span>
                  <div>
                    <p style={{ color: 'var(--cv-text)', fontWeight: 600, fontSize: '0.9375rem', margin: '0 0 2px' }}>{p.title}</p>
                    <p className="cv-small">{p.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 28 }}>
              <Link href="/services" className="cv-link">
                Browse all 800+ services
                <ArrowRight size={16} strokeWidth={2} />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ============================ API ============================ */}
      <section className="cv-section" id="api">
        <div className="cv-container cv-api-grid">
          <Reveal>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18, alignItems: 'flex-start' }}>
              <h2 className="cv-h2">One REST API for numbers and social orders.</h2>
              <p className="cv-lead">
                Create an SMM order or rent a verification number from the same key. Agencies use
                it to move a client from sign-up to first campaign without leaving their own tool.
              </p>
              <ul className="cv-api-list">
                <li>
                  <span className="cv-mono">POST</span>
                  <span><b>Same endpoint, same key.</b> SMM action=add for social orders; virtual-number actions for activations.</span>
                </li>
                <li>
                  <span className="cv-mono">↺</span>
                  <span><b>Poll or webhook.</b> Order status and incoming SMS codes are readable at any time.</span>
                </li>
                <li>
                  <span className="cv-mono">%</span>
                  <span><b>Wholesale tiers.</b> Reseller pricing kicks in as volume grows.</span>
                </li>
              </ul>
              <Link href="/api-docs" className="cv-btn cv-btn-ghost" style={{ marginTop: 6 }}>
                Read the API docs
                <ArrowRight size={16} strokeWidth={2.2} />
              </Link>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <div className="cv-terminal">
              <div className="cv-term-bar">
                <div className="cv-traffic" aria-hidden="true">
                  <span /><span /><span />
                </div>
                <span className="cv-card-title">POST /api/v2/ — create order</span>
                <span className="cv-chip">live syntax</span>
              </div>
              <ApiTerminal />
            </div>
          </Reveal>
        </div>
      </section>

      {/* ======================= TESTIMONIALS ======================= */}
      <section className="cv-section cv-section-alt" id="testimonials">
        <div className="cv-container">
          <Reveal>
            <div className="cv-sec-head">
              <h2 className="cv-h2">What people use it for.</h2>
              <p className="cv-lead">
                Three ways the same account gets used: verifying a new profile, keeping a campaign
                running, and fixing a count that dropped after a push.
              </p>
            </div>
          </Reveal>

          <Reveal>
            <div className="cv-editorial">
              {TESTIMONIALS.map((t) => (
                <div className="cv-editorial-item" key={t.name}>
                  <Quote className="cv-quote-mark" size={20} strokeWidth={1.8} aria-hidden="true" />
                  <p className="cv-quote">{t.quote}</p>
                  <div className="cv-quote-by">
                    <span className="cv-avatar" aria-hidden="true">{t.name.charAt(0)}</span>
                    <div>
                      <div className="cv-by-name">{t.name}</div>
                      <div className="cv-by-role">{t.role}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ============================ FAQ ============================ */}
      <section className="cv-section" id="faq">
        <div className="cv-container">
          <Reveal>
            <div className="cv-sec-head">
              <h2 className="cv-h2">Questions, answered plainly.</h2>
              <p className="cv-lead">
                Mostly about the virtual numbers, because that is where the most rules live. The
                rest covers payment and safety.
              </p>
            </div>
          </Reveal>

          <Reveal>
            <div className="cv-faq">
              {faqs.map((faq, i) => {
                const open = openFaq === i;
                return (
                  <div className="cv-faq-item" key={faq.q}>
                    <button
                      type="button"
                      className="cv-faq-btn"
                      aria-expanded={open}
                      aria-controls={`cv-faq-panel-${i}`}
                      id={`cv-faq-btn-${i}`}
                      onClick={() => setOpenFaq(open ? null : i)}
                    >
                      <span>{faq.q}</span>
                      <span className="cv-faq-icon" aria-hidden="true" />
                    </button>
                    <div
                      id={`cv-faq-panel-${i}`}
                      role="region"
                      aria-labelledby={`cv-faq-btn-${i}`}
                      className={`cv-faq-panel ${open ? 'is-open' : ''}`}
                    >
                      <div className="cv-faq-panel-inner">
                        <p className="cv-faq-answer">{faq.a}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ============================ BLOG ============================ */}
      <section className="cv-section cv-section-alt" id="blog">
        <div className="cv-container">
          <Reveal>
            <div className="cv-sec-head" style={{ marginBottom: 24 }}>
              <h2 className="cv-h2">Reading.</h2>
              <Link href="/blog" className="cv-link" style={{ justifySelf: 'end' }}>
                View all posts
                <ArrowRight size={16} strokeWidth={2} />
              </Link>
            </div>
          </Reveal>

          <Reveal>
            <div className="cv-blog-grid">
              <Link href={`/blog/${featured.slug}`} className="cv-post cv-post-feature">
                <div className="cv-post-meta">
                  <span>{featured.date}</span>
                  <span aria-hidden="true">·</span>
                  <span>Guide</span>
                </div>
                <h3 className="cv-post-title">{featured.title}</h3>
                <p className="cv-post-excerpt" style={{ WebkitLineClamp: 4 }}>{featured.excerpt}</p>
                <span className="cv-post-arrow">
                  Read article <ArrowUpRight size={15} strokeWidth={2} />
                </span>
              </Link>

              {secondary.map((post) => (
                <Link href={`/blog/${post.slug}`} className="cv-post" key={post.slug}>
                  <div className="cv-post-meta">
                    <span>{post.date}</span>
                  </div>
                  <h3 className="cv-post-title">{post.title}</h3>
                  <p className="cv-post-excerpt">{post.excerpt}</p>
                  <span className="cv-post-arrow">
                    Read article <ArrowUpRight size={15} strokeWidth={2} />
                  </span>
                </Link>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ============================ CTA ============================ */}
      <section className="cv-cta">
        <OrbitField variant="cta" idPrefix="cta" className="cv-cta-orbit" />
        <div className="cv-container cv-cta-inner">
          <h2 className="cv-h2">Verify the account. Then grow it.</h2>
          <p className="cv-lead" style={{ color: 'var(--cv-muted)' }}>
            Create a free account, top up once, and use the same wallet for a virtual number and
            your first social order.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center' }}>
            <Link href="/register" className="cv-btn cv-btn-primary">
              Create free account
              <ArrowRight size={17} strokeWidth={2.2} />
            </Link>
            <Link href="/services" className="cv-btn cv-btn-ghost">
              View services
            </Link>
          </div>
          <div className="cv-hero-note" style={{ justifyContent: 'center' }}>
            <span>No card required to browse</span>
            <span>100% auto-refund on number activations</span>
          </div>
        </div>
      </section>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* OTP terminal (second authored moment)                               */
/* ------------------------------------------------------------------ */

function OtpTerminal() {
  const { ref, running, active } = useElementActiveRef<HTMLDivElement>(0.35);
  const { reducedMotion } = useMotionPreference();
  const animating = active && running && !reducedMotion;
  const [stageState, setStageState] = useState(0);
  const stage = animating ? stageState : 99;

  useEffect(() => {
    if (!animating) return;
    let cancelled = false;
    const timeouts: number[] = [];
    const run = () => {
      setStageState(0);
      const delays: Array<[number, number]> = [
        [500, 1],
        [1000, 2],
        [1500, 3],
        [2100, 4],
      ];
      for (const [ms, s] of delays) {
        timeouts.push(window.setTimeout(() => { if (!cancelled) setStageState(s); }, ms));
      }
      timeouts.push(window.setTimeout(() => { if (!cancelled) run(); }, 8200));
    };
    run();
    return () => {
      cancelled = true;
      timeouts.forEach((t) => window.clearTimeout(t));
    };
  }, [animating]);

  const code = '849204';
  const shownDigits = stage >= 4 ? 6 : stage >= 3 ? 3 : 0;
  const received = stage >= 4;

  return (
    <div ref={ref} className="cv-terminal" aria-label="Illustrative SMS OTP order flow">
      <div className="cv-term-bar">
        <div className="cv-traffic" aria-hidden="true">
          <span /><span /><span />
        </div>
        <span className="cv-card-title">OTP order</span>
        <span className="cv-chip">illustrative demo</span>
      </div>
      <div className="cv-term-body">
        {stage === 0 && (
          <div className="cv-term-log">
            <span><b>→</b> POST /otp/rent · country=US · service=whatsapp</span>
          </div>
        )}

        <div className="cv-term-kv">
          <div className="cv-term-row">
            <span className="cv-term-label">Virtual number</span>
            <span className="cv-term-label" style={{ color: 'var(--cv-mint)' }}>US</span>
          </div>
          <div className="cv-term-value">
            {stage >= 1 ? '+1 (646) 882-9410' : <span className="cv-typing-cursor" />}
          </div>
        </div>

        <div className={`cv-term-otp`}>
          <div className="cv-term-row">
            <span className="cv-term-label" style={{ color: received ? 'var(--cv-mint)' : undefined }}>
              {received ? 'WhatsApp · code received' : stage >= 2 ? 'Waiting for SMS…' : 'Not started'}
            </span>
            <span className="cv-term-label">{received ? '9s ago' : stage >= 2 ? 'polling' : ''}</span>
          </div>
          {stage >= 3 ? (
            <div className="cv-term-code" aria-label="Example verification code">
              {code.split('').map((d, i) => (
                <span key={i} style={{ opacity: i < shownDigits ? 1 : 0.35 }}>{d}</span>
              ))}
            </div>
          ) : (
            <div className="cv-wait-row" style={{ minHeight: 46 }}>
              {stage >= 2 ? 'Waiting for the SMS to land' : ' '}
            </div>
          )}
          <p className="cv-small" style={{ textAlign: 'center', fontSize: '0.75rem' }}>
            {received ? 'Read the code, then close the order.' : 'No SMS before expiry? The charge refunds itself.'}
          </p>
        </div>

        <div className="cv-term-policy">
          <span>Protection</span>
          <span className="cv-term-ok">100% auto-refund</span>
        </div>
      </div>
    </div>
  );
}

function useElementActiveRef<T extends HTMLElement>(threshold: number) {
  const [el, setEl] = useState<T | null>(null);
  const [inView, setInView] = useState(false);
  const { active } = useMotionPreference();

  useEffect(() => {
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [el, threshold]);

  return { ref: setEl, running: inView && active, inView, active };
}

/* ------------------------------------------------------------------ */
/* API terminal (third authored moment)                                */
/* ------------------------------------------------------------------ */

function ApiTerminal() {
  const request = [
    'POST /api/v2/ HTTP/1.1',
    'Host: www.caryvn.com',
    'Content-Type: application/x-www-form-urlencoded',
    '',
    'key=YOUR_API_KEY',
    'action=add',
    'service=1',
    'link=https://www.instagram.com/caryvn',
    'quantity=1000',
  ];
  const { reducedMotion } = useMotionPreference();
  const [responded, setResponded] = useState(false);
  const showResponse = responded || reducedMotion;

  useEffect(() => {
    if (showResponse) return;
    const id = window.setTimeout(() => setResponded(true), 3200);
    return () => window.clearTimeout(id);
  }, [showResponse]);

  return (
    <>
      <TypedCode lines={request} />
      <div className="cv-code-res" aria-live="off">
        <span className="cv-status-pill cv-status-200">200 OK</span>
        <span className="cv-mono" style={{ color: 'var(--cv-text)' }}>
          {showResponse ? '{ "order": 14205 }' : <span className="cv-muted">waiting for response…</span>}
        </span>
        <span className="cv-demo-tag" style={{ marginLeft: 'auto' }}>sample response</span>
      </div>
    </>
  );
}
