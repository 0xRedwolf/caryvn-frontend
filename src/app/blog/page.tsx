'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, ArrowUpRight, Search, X } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { blogApi, BlogPostItem, BlogCategory } from '@/lib/api';

function formatDate(value?: string | null) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function BlogPage() {
  const [posts, setPosts] = useState<BlogPostItem[]>([]);
  const [categories, setCategories] = useState<BlogCategory[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(6);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(false);

  useEffect(() => {
    const id = window.setTimeout(() => setDebouncedQuery(searchQuery), 250);
    return () => window.clearTimeout(id);
  }, [searchQuery]);

  useEffect(() => {
    setVisibleCount(6);
  }, [selectedCategory, debouncedQuery]);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      try {
        const [postsRes, catRes] = await Promise.all([
          blogApi.getPosts({
            category: selectedCategory !== 'all' ? selectedCategory : undefined,
            q: debouncedQuery || undefined,
          }),
          blogApi.getCategories(),
        ]);
        if (cancelled) return;
        if (postsRes.data) {
          const fetched = Array.isArray(postsRes.data) ? postsRes.data : postsRes.data.results || [];
          setPosts(fetched);
          setFetchError(false);
        } else {
          setPosts([]);
          setFetchError(true);
        }
        if (catRes.data && Array.isArray(catRes.data)) {
          setCategories(catRes.data);
        }
      } catch {
        if (cancelled) return;
        setPosts([]);
        setFetchError(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [selectedCategory, debouncedQuery]);

  const featuredPost = useMemo(() => {
    if (posts.length === 0) return null;
    return posts.find((p) => p.featured) || posts[0] || null;
  }, [posts]);

  const remainingPosts = useMemo(
    () => (featuredPost ? posts.filter((p) => p.id !== featuredPost.id) : []),
    [posts, featuredPost]
  );

  // Fall back to the full list when the filtered set has only the featured item.
  const listPosts = remainingPosts.length > 0 ? remainingPosts : [];
  const displayedPosts = listPosts.slice(0, visibleCount);
  const isFiltering = selectedCategory !== 'all' || debouncedQuery.trim().length > 0;

  const clearFilters = () => {
    setSelectedCategory('all');
    setSearchQuery('');
  };

  const categoryTabs = [{ slug: 'all', name: 'All articles' }, ...categories];

  return (
    <div className="cv-landing min-h-screen flex flex-col">
      <Navbar />

      <header className="cv-page-head">
        <div className="cv-container">
          <div className="cv-eyebrow">Journal</div>
          <h1 className="cv-h1 cv-page-title">
            Notes on <span className="cv-accent">growth.</span>
          </h1>
          <p className="cv-lead">
            Field guides for social growth, verification workflows and API automation — written
            by the team that runs the panel.
          </p>
        </div>
      </header>

      <main className="cv-page-body" style={{ paddingTop: 32 }}>
        <div className="cv-container">
          {/* Toolbar: category text tabs + search */}
          <div className="cv-blog-toolbar">
            <div className="cv-blog-tabs scrollbar-none" role="tablist" aria-label="Categories">
              {categoryTabs.map((cat) => {
                const active = selectedCategory === cat.slug;
                return (
                  <button
                    key={cat.slug}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedCategory(cat.slug)}
                    className={`cv-blog-tab ${active ? 'is-active' : ''}`}
                  >
                    {cat.name}
                  </button>
                );
              })}
            </div>

            <div className="cv-search" style={{ maxWidth: 280 }}>
              <Search size={15} strokeWidth={2} aria-hidden="true" className="cv-search-icon" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search the journal…"
                aria-label="Search articles"
                className="cv-field"
                style={{ height: 40, paddingLeft: 38, paddingRight: searchQuery ? 36 : 14 }}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="cv-search-clear"
                  aria-label="Clear search"
                >
                  <X size={14} strokeWidth={2.2} />
                </button>
              )}
            </div>
          </div>

          {/* Featured */}
          {featuredPost && !loading && (
            <article className="cv-blog-feature">
              <Link
                href={`/blog/${featuredPost.slug}`}
                className="cv-blog-feature-media"
                aria-label={featuredPost.title}
              >
                <Image
                  src={featuredPost.featured_image || '/blog-hero.png'}
                  alt={featuredPost.title}
                  fill
                  className="object-cover"
                  priority
                  sizes="(max-width: 900px) 100vw, 50vw"
                />
                <span className="cv-blog-feature-badge cv-mono">Featured</span>
              </Link>

              <div className="cv-blog-feature-body">
                <div className="cv-post-meta">
                  <span>{featuredPost.category_name || 'Guide'}</span>
                  <span aria-hidden="true">·</span>
                  <span>{formatDate(featuredPost.published_at)}</span>
                  {featuredPost.read_time && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{featuredPost.read_time}</span>
                    </>
                  )}
                </div>

                <h2 className="cv-blog-feature-title">
                  <Link href={`/blog/${featuredPost.slug}`}>{featuredPost.title}</Link>
                </h2>

                <p className="cv-blog-feature-excerpt">{featuredPost.excerpt}</p>

                <div className="cv-blog-feature-foot">
                  <div className="cv-quote-by" style={{ marginTop: 0 }}>
                    <span className="cv-avatar">
                      {featuredPost.author_name ? featuredPost.author_name[0] : 'C'}
                    </span>
                    <div>
                      <div className="cv-by-name">{featuredPost.author_name || 'Caryvn Editorial'}</div>
                      <div className="cv-by-role">Editorial team</div>
                    </div>
                  </div>
                  <span className="cv-post-arrow" style={{ marginTop: 0 }}>
                    Read article <ArrowUpRight size={15} strokeWidth={2} aria-hidden="true" />
                  </span>
                </div>
              </div>
            </article>
          )}

          {/* List */}
          {loading && posts.length === 0 ? (
            <div className="cv-blog-list" aria-label="Loading articles">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="cv-blog-row cv-blog-row-skeleton skeleton" />
              ))}
            </div>
          ) : fetchError && posts.length === 0 ? (
            <div className="cv-notice cv-notice-error" style={{ padding: 24 }}>
              <div>
                <p style={{ margin: '0 0 2px', fontWeight: 600, color: 'var(--cv-text)' }}>
                  The journal is temporarily unavailable.
                </p>
                <p className="cv-small" style={{ margin: 0 }}>Please try again shortly.</p>
              </div>
            </div>
          ) : posts.length === 0 ? (
            <div className="cv-notice" style={{ padding: 24 }}>
              <div>
                <p style={{ margin: '0 0 2px', fontWeight: 600, color: 'var(--cv-text)' }}>
                  {isFiltering ? 'No articles matched your filters.' : 'No articles published yet.'}
                </p>
                {isFiltering && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="cv-btn cv-btn-ghost cv-btn-sm"
                    style={{ marginTop: 10 }}
                  >
                    Clear filters
                  </button>
                )}
              </div>
            </div>
          ) : displayedPosts.length === 0 ? null : (
            <div className="cv-blog-list">
              {displayedPosts.map((post) => (
                <article key={post.id} className="cv-blog-row">
                  <Link href={`/blog/${post.slug}`} className="cv-blog-row-media" tabIndex={-1} aria-hidden="true">
                    <Image
                      src={post.featured_image || '/cat-strategy.png'}
                      alt=""
                      fill
                      className="object-cover"
                      sizes="(max-width: 720px) 100vw, 220px"
                    />
                  </Link>

                  <div className="cv-blog-row-body">
                    <div className="cv-post-meta">
                      <span>{post.category_name || 'Guide'}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatDate(post.published_at)}</span>
                      {post.read_time && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{post.read_time}</span>
                        </>
                      )}
                    </div>
                    <h3 className="cv-post-title" style={{ fontSize: 'clamp(1.0625rem, 1.7vw, 1.375rem)' }}>
                      <Link href={`/blog/${post.slug}`} className="cv-blog-row-link">
                        {post.title}
                      </Link>
                    </h3>
                    <p className="cv-post-excerpt" style={{ WebkitLineClamp: 2 }}>{post.excerpt}</p>
                  </div>

                  <Link href={`/blog/${post.slug}`} className="cv-blog-row-go" aria-label={`Read ${post.title}`}>
                    <ArrowUpRight size={18} strokeWidth={2} aria-hidden="true" />
                  </Link>
                </article>
              ))}
            </div>
          )}

          {visibleCount < listPosts.length && (
            <div className="cv-svc-more" style={{ marginTop: 28 }}>
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + 6)}
                className="cv-btn cv-btn-ghost"
              >
                Load more articles
              </button>
            </div>
          )}

          {/* Closing CTA strip */}
          <div className="cv-panel cv-blog-cta">
            <div>
              <span className="cv-kicker">Put it to work</span>
              <h2 className="cv-h3" style={{ margin: '8px 0 6px', fontSize: '1.375rem' }}>
                One wallet for growth and verification.
              </h2>
              <p className="cv-small" style={{ margin: 0 }}>
                Order social services and rent virtual numbers from the same balance.
              </p>
            </div>
            <div className="cv-hero-ctas">
              <Link href="/services" className="cv-btn cv-btn-primary">
                Browse services
                <ArrowRight size={16} strokeWidth={2.2} aria-hidden="true" />
              </Link>
              <Link href="/api-docs" className="cv-btn cv-btn-ghost">API docs</Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
