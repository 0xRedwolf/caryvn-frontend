'use client';

import { useCallback, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Clock, Eye, Link2 } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import BlogContentRenderer from './BlogContentRenderer';
import FaqAccordion from '@/components/ui/FaqAccordion';

interface FAQ {
  q: string;
  a: string;
}

interface RelatedPost {
  id: string;
  title: string;
  slug: string;
  category_name?: string;
  read_time?: string;
  featured_image?: string;
}

interface BlogPostViewProps {
  post: {
    title: string;
    slug: string;
    content: string;
    excerpt?: string;
    featured_image?: string;
    read_time?: string;
    published_at?: string;
    views_count?: number;
    category_name?: string;
    author_name?: string;
    author_role?: string;
    author_bio?: string;
    author_avatar?: string;
    author_social_x?: string;
    author_social_linkedin?: string;
    faqs?: FAQ[];
    cta_title?: string;
    cta_description?: string;
    cta_button_text?: string;
    cta_url?: string;
    related_posts?: RelatedPost[];
  };
}

function formatPublished(value?: string) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

export default function BlogPostView({ post }: BlogPostViewProps) {
  const [copied, setCopied] = useState(false);
  const [headings, setHeadings] = useState<Array<{ id: string; text: string }>>([]);

  // Callback ref: extract h2/h3 headings as soon as the article node mounts.
  const attachArticle = useCallback((node: HTMLDivElement | null) => {
    if (!node) return;
    const headingNodes = Array.from(node.querySelectorAll<HTMLElement>('.dark-article h2, .dark-article h3'));
    const extracted: Array<{ id: string; text: string }> = [];
    headingNodes.forEach((heading, i) => {
      const text = (heading.textContent || '').trim();
      if (text) {
        const id = `heading-${i}`;
        heading.id = id;
        extracted.push({ id, text });
      }
    });
    setHeadings(extracted);
  }, []);

  const handleCopyLink = () => {
    if (typeof window === 'undefined') return;
    navigator.clipboard.writeText(window.location.href).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const share = (target: 'x' | 'whatsapp' | 'linkedin') => {
    if (typeof window === 'undefined') return;
    const url = encodeURIComponent(window.location.href);
    const text = encodeURIComponent(`Check out this guide: "${post.title}" on Caryvn`);
    if (target === 'x') window.open(`https://x.com/intent/tweet?url=${url}&text=${text}`, '_blank', 'noopener');
    else if (target === 'whatsapp') window.open(`https://api.whatsapp.com/send?text=${text}%20${url}`, '_blank', 'noopener');
    else window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${url}`, '_blank', 'noopener');
  };

  const scrollToHeading = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const ctaTitle = post.cta_title || 'Put one wallet behind your growth.';
  const ctaDesc =
    post.cta_description ||
    'Order social services or rent a virtual number from the same balance — with automatic refunds if a service does not deliver.';
  const ctaBtn = post.cta_button_text || 'Get started';
  const ctaUrl = post.cta_url || '/register';
  const published = formatPublished(post.published_at);
  const hasFaqs = Boolean(post.faqs && post.faqs.length > 0);

  return (
    <div className="cv-landing min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1">
        {/* Article header */}
        <header className="cv-page-head cv-article-head">
          <div className="cv-container">
            <Link href="/blog" className="cv-back-link">
              <ArrowLeft size={15} strokeWidth={2} aria-hidden="true" />
              All articles
            </Link>

            <div className="cv-post-meta" style={{ marginBottom: 14, flexWrap: 'wrap' }}>
              <span className="cv-accent">{post.category_name || 'Guide'}</span>
              {published && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{published}</span>
                </>
              )}
              {post.read_time && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock size={11} strokeWidth={2} aria-hidden="true" />
                    {post.read_time}
                  </span>
                </>
              )}
              {post.views_count ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <Eye size={11} strokeWidth={2} aria-hidden="true" />
                    {post.views_count.toLocaleString()} views
                  </span>
                </>
              ) : null}
            </div>

            <h1 className="cv-article-title">{post.title}</h1>

            {post.excerpt && <p className="cv-lead cv-article-excerpt">{post.excerpt}</p>}

            <div className="cv-article-byline">
              <div className="cv-quote-by" style={{ marginTop: 0 }}>
                <span className="cv-avatar">
                  {post.author_name ? post.author_name[0] : 'C'}
                </span>
                <div>
                  <div className="cv-by-name">{post.author_name || 'Caryvn Editorial'}</div>
                  <div className="cv-by-role">{post.author_role || 'Editorial team'}</div>
                </div>
              </div>

              <div className="cv-share" aria-label="Share this article">
                <button type="button" onClick={handleCopyLink} className="cv-share-btn" title="Copy link">
                  {copied ? <Check size={14} strokeWidth={2.4} aria-hidden="true" /> : <Link2 size={14} strokeWidth={2} aria-hidden="true" />}
                  <span>{copied ? 'Copied' : 'Copy link'}</span>
                </button>
                <button type="button" onClick={() => share('x')} className="cv-share-icon" aria-label="Share on X" title="Share on X">
                  <svg width="13" height="13" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                  </svg>
                </button>
                <button type="button" onClick={() => share('whatsapp')} className="cv-share-icon" aria-label="Share on WhatsApp" title="Share on WhatsApp">
                  <svg width="14" height="14" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91C2.13 13.66 2.59 15.36 3.45 16.86L2.05 22L7.3 20.62C8.75 21.41 10.38 21.83 12.04 21.83C17.5 21.83 21.95 17.38 21.95 11.92C21.95 9.27 20.92 6.78 19.05 4.91C17.18 3.04 14.69 2 12.04 2Z" />
                  </svg>
                </button>
                <button type="button" onClick={() => share('linkedin')} className="cv-share-icon" aria-label="Share on LinkedIn" title="Share on LinkedIn">
                  <svg width="13" height="13" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9v8.37H9.25V10.9H6.46M7.86 6.3a1.64 1.64 0 1 0 0 3.28 1.64 1.64 0 0 0 0-3.28Z" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </header>

        <div className="cv-page-body" style={{ paddingTop: 40 }}>
          <div className="cv-container cv-article-layout">
            {/* Article */}
            <article className="cv-article-col">
              {post.featured_image && (
                <div className="cv-article-hero">
                  <Image
                    src={post.featured_image}
                    alt={post.title}
                    fill
                    className="object-cover"
                    priority
                    sizes="(max-width: 1024px) 100vw, 820px"
                  />
                </div>
              )}

              <div ref={attachArticle} className="dark-article cv-article-body">
                <BlogContentRenderer content={post.content} />
              </div>

              {hasFaqs && post.faqs && (
                <section className="cv-article-faq" aria-labelledby="article-faq-title">
                  <span className="cv-kicker">FAQ</span>
                  <h2 id="article-faq-title" className="cv-h3" style={{ margin: '8px 0 8px', fontSize: '1.375rem' }}>
                    Frequently asked questions
                  </h2>
                  <FaqAccordion
                    items={post.faqs.map((faq) => ({ q: faq.q, a: faq.a }))}
                    idPrefix="article-faq"
                  />
                </section>
              )}

              {/* Author */}
              <div className="cv-panel cv-author">
                <span className="cv-avatar" style={{ width: 52, height: 52, borderRadius: 14, fontSize: '1.125rem' }}>
                  {post.author_name ? post.author_name[0] : 'C'}
                </span>
                <div style={{ minWidth: 0 }}>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="cv-h3" style={{ fontSize: '1.0625rem' }}>
                      {post.author_name || 'Caryvn Editorial'}
                    </h3>
                    <span className="cv-chip">{post.author_role || 'Editorial team'}</span>
                  </div>
                  <p className="cv-small" style={{ marginTop: 8 }}>
                    {post.author_bio ||
                      'Written by the Caryvn editorial team on social growth, verification workflows and API automation.'}
                  </p>
                  {(post.author_social_x || post.author_social_linkedin) && (
                    <div className="flex flex-wrap items-center gap-4" style={{ marginTop: 10 }}>
                      {post.author_social_x && (
                        <a href={post.author_social_x} target="_blank" rel="noopener noreferrer" className="cv-link" style={{ fontSize: '0.8125rem' }}>
                          Follow on X <ArrowUpRight size={14} strokeWidth={2} aria-hidden="true" />
                        </a>
                      )}
                      {post.author_social_linkedin && (
                        <a href={post.author_social_linkedin} target="_blank" rel="noopener noreferrer" className="cv-link" style={{ fontSize: '0.8125rem' }}>
                          LinkedIn <ArrowUpRight size={14} strokeWidth={2} aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* CTA */}
              <div className="cv-panel cv-article-cta">
                <div style={{ maxWidth: 560 }}>
                  <span className="cv-kicker">Next step</span>
                  <h3 className="cv-h3" style={{ fontSize: 'clamp(1.25rem, 2vw, 1.625rem)', margin: '8px 0 8px' }}>
                    {ctaTitle}
                  </h3>
                  <p className="cv-body" style={{ fontSize: '0.9375rem' }}>{ctaDesc}</p>
                </div>
                <Link href={ctaUrl} className="cv-btn cv-btn-primary">
                  {ctaBtn}
                  <ArrowRight size={16} strokeWidth={2.2} aria-hidden="true" />
                </Link>
              </div>
            </article>

            {/* Rail */}
            <aside className="cv-article-rail" aria-label="Article navigation">
              {headings.length > 0 && (
                <div className="cv-panel cv-toc">
                  <span className="cv-kicker">On this page</span>
                  <ul>
                    {headings.map((h) => (
                      <li key={h.id} className={h.text.length < 24 ? undefined : undefined}>
                        <button type="button" onClick={() => scrollToHeading(h.id)}>
                          {h.text}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="cv-panel cv-rail-cta">
                <span className="cv-kicker">Caryvn</span>
                <p className="cv-small" style={{ margin: '8px 0 14px' }}>
                  Need fast engagement or a virtual number? One wallet covers both.
                </p>
                <Link href="/services" className="cv-btn cv-btn-ghost cv-btn-sm w-full">
                  Browse services
                  <ArrowRight size={14} strokeWidth={2.2} aria-hidden="true" />
                </Link>
              </div>
            </aside>
          </div>

          {/* Related posts */}
          {post.related_posts && post.related_posts.length > 0 && (
            <section className="cv-container" style={{ marginTop: 56 }}>
              <div className="cv-sec-head" style={{ marginBottom: 20 }}>
                <div>
                  <span className="cv-kicker">Keep reading</span>
                  <h2 className="cv-h2" style={{ fontSize: 'clamp(1.5rem, 2.6vw, 2rem)', marginTop: 10 }}>
                    Related articles.
                  </h2>
                </div>
                <Link href="/blog" className="cv-link" style={{ justifySelf: 'end' }}>
                  All articles <ArrowRight size={15} strokeWidth={2} aria-hidden="true" />
                </Link>
              </div>
              <div className="cv-related-grid">
                {post.related_posts.slice(0, 3).map((related) => (
                  <Link key={related.id} href={`/blog/${related.slug}`} className="cv-card cv-card-hover cv-related-card">
                    <div className="cv-related-media">
                      <Image
                        src={related.featured_image || '/cat-guides.png'}
                        alt=""
                        fill
                        className="object-cover"
                        sizes="(max-width: 720px) 100vw, 300px"
                      />
                    </div>
                    <div className="cv-post-meta">
                      <span>{related.category_name || 'Guide'}</span>
                      {related.read_time && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{related.read_time}</span>
                        </>
                      )}
                    </div>
                    <h3 className="cv-post-title" style={{ fontSize: '1rem' }}>{related.title}</h3>
                    <span className="cv-post-arrow">
                      Read article <ArrowUpRight size={14} strokeWidth={2} aria-hidden="true" />
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
