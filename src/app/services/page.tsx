'use client';

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  RefreshCw,
  Search,
  ShieldCheck,
  Timer,
  X,
} from 'lucide-react';
import { servicesApi, ordersApi } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { formatCurrency, calculatePrice } from '@/lib/utils';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

interface Service {
  id: number;
  external_id: number;
  name: string;
  category_name: string;
  user_rate: string;
  min_quantity: number;
  max_quantity: number;
  has_refill: boolean;
  has_cancel: boolean;
  avg_completion_time: string | null;
}

const PLATFORMS: Array<{ name: string; dot: string }> = [
  { name: 'All', dot: 'linear-gradient(135deg, #6fa8ff, #3ee6b4)' },
  { name: 'Instagram', dot: 'linear-gradient(135deg, #833ab4, #fd1d1d, #fcb045)' },
  { name: 'TikTok', dot: 'linear-gradient(135deg, #25F4EE 0%, #25F4EE 45%, #FE2C55 55%, #FE2C55 100%)' },
  { name: 'YouTube', dot: '#FF0033' },
  { name: 'Facebook', dot: '#1877F2' },
  { name: 'Twitter', dot: '#c9d1e0' },
  { name: 'Threads', dot: '#e7e9ea' },
  { name: 'Discord', dot: '#5865F2' },
  { name: 'Kick', dot: '#53FC18' },
  { name: 'Telegram', dot: '#26A5E4' },
  { name: 'Spotify', dot: '#1DB954' },
  { name: 'WhatsApp', dot: '#25D366' },
];

const VISIBLE_LIMIT = 48;

function matchesPlatform(service: Service, platform: string) {
  if (platform === 'All') return true;
  const p = platform.toLowerCase();
  const cat = service.category_name.toLowerCase();
  const name = service.name.toLowerCase();
  if (p === 'twitter') {
    return (
      cat.includes('twitter') ||
      cat.includes(' x ') ||
      cat.startsWith('x ') ||
      name.includes('twitter') ||
      name.includes(' x ')
    );
  }
  return cat.includes(p) || name.includes(p);
}

function matchPlatformName(param: string | null) {
  if (!param) return null;
  const match = PLATFORMS.find((p) => p.name.toLowerCase() === param.toLowerCase());
  return match ? match.name : null;
}

function ServicesContent() {
  const searchParams = useSearchParams();
  const platformParam = searchParams.get('platform');
  const initialPlatform = matchPlatformName(platformParam) || 'All';

  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPlatform, setSelectedPlatform] = useState(initialPlatform);
  const [prevPlatformParam, setPrevPlatformParam] = useState(platformParam);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedServiceId, setSelectedServiceId] = useState('');
  const [showAll, setShowAll] = useState(false);

  // Order form
  const [orderLink, setOrderLink] = useState('');
  const [orderQuantity, setOrderQuantity] = useState('');
  const [orderComments, setOrderComments] = useState('');
  const [orderLoading, setOrderLoading] = useState(false);
  const [orderError, setOrderError] = useState('');
  const [orderSuccess, setOrderSuccess] = useState('');

  const { isAuthenticated, token } = useAuth();
  const router = useRouter();
  const orderPanelRef = useRef<HTMLDivElement | null>(null);

  // Keep the selected platform in sync when the URL changes (e.g. footer links).
  if (prevPlatformParam !== platformParam) {
    setPrevPlatformParam(platformParam);
    const matched = matchPlatformName(platformParam);
    if (matched && matched !== selectedPlatform) {
      setSelectedPlatform(matched);
      setSelectedCategory('');
      setSelectedServiceId('');
      setShowAll(false);
    }
  }

  const loadServices = useCallback(async () => {
    const result = await servicesApi.getServices({});
    if (result.data) {
      const data = result.data as { services: Service[] };
      setServices(data.services || []);
      setLoadError(false);
    } else {
      setLoadError(true);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      const result = await servicesApi.getServices({});
      if (cancelled) return;
      if (result.data) {
        const data = result.data as { services: Service[] };
        setServices(data.services || []);
        setLoadError(false);
      } else {
        setLoadError(true);
      }
      setLoading(false);
    };
    run();
    return () => {
      cancelled = true;
    };
  }, []);

  // State transitions are handled in handlers rather than effects so the
  // reset happens in the same render pass as the selection change.
  const handlePlatformChange = (platform: string) => {
    setSelectedPlatform(platform);
    setSelectedCategory('');
    setSelectedServiceId('');
    setShowAll(false);
  };

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    setSelectedServiceId('');
    setShowAll(false);
  };

  const handleServiceChange = (serviceId: string) => {
    setSelectedServiceId(serviceId);
    const service = services.find((s) => s.id.toString() === serviceId);
    setOrderQuantity(service ? service.min_quantity.toString() : '');
  };

  const filteredByPlatform = useMemo(
    () => services.filter((s) => matchesPlatform(s, selectedPlatform)),
    [services, selectedPlatform]
  );

  const searchedServices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return filteredByPlatform;
    return filteredByPlatform.filter(
      (s) => s.name.toLowerCase().includes(q) || s.category_name.toLowerCase().includes(q)
    );
  }, [filteredByPlatform, searchQuery]);

  const categories = useMemo(() => {
    const map = new Map<string, { count: number; minPrice: number }>();
    for (const s of filteredByPlatform) {
      const price = parseFloat(s.user_rate) || 0;
      const entry = map.get(s.category_name);
      if (entry) {
        entry.count += 1;
        entry.minPrice = Math.min(entry.minPrice, price);
      } else {
        map.set(s.category_name, { count: 1, minPrice: price });
      }
    }
    return Array.from(map.entries())
      .map(([name, info]) => ({ name, ...info }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [filteredByPlatform]);

  const searchedCategories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter((c) => c.name.toLowerCase().includes(q));
  }, [categories, searchQuery]);

  const servicesInCategory = useMemo(() => {
    if (!selectedCategory) return [];
    return searchedServices.filter((s) => s.category_name === selectedCategory);
  }, [searchedServices, selectedCategory]);

  const selectedService = useMemo(() => {
    if (!selectedServiceId) return null;
    return services.find((s) => s.id.toString() === selectedServiceId) || null;
  }, [services, selectedServiceId]);

  const selectService = (service: Service) => {
    setSelectedServiceId(String(service.id));
    setOrderQuantity(service.min_quantity.toString());
    setOrderError('');
    setOrderSuccess('');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.setTimeout(() => {
      orderPanelRef.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    }, 30);
  };

  // Chrome/Edge change a focused <select> value on mouse-wheel scroll even while the
  // dropdown is closed. Blur the control on wheel so the page scrolls instead.
  const stopWheelSelect = (e: React.WheelEvent<HTMLSelectElement>) => {
    if (document.activeElement === e.currentTarget) e.currentTarget.blur();
  };

  const handleOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated || !token) {
      router.push('/login');
      return;
    }
    if (!selectedService) {
      setOrderError('Please select a service');
      return;
    }
    if (!orderLink.trim()) {
      setOrderError('Please enter a link');
      return;
    }
    const quantity = parseInt(orderQuantity, 10);
    if (!quantity || quantity < selectedService.min_quantity) {
      setOrderError(`Minimum quantity is ${selectedService.min_quantity}`);
      return;
    }
    if (quantity > selectedService.max_quantity) {
      setOrderError(`Maximum quantity is ${selectedService.max_quantity}`);
      return;
    }

    setOrderLoading(true);
    setOrderError('');
    setOrderSuccess('');

    const result = await ordersApi.createOrder(
      {
        service_id: selectedService.id,
        link: orderLink,
        quantity,
        ...(orderComments.trim() && { comments: orderComments.trim() }),
      },
      token
    );

    if (result.data) {
      setOrderSuccess('Order placed successfully! Redirecting to your orders...');
      setOrderLink('');
      setOrderQuantity(selectedService.min_quantity.toString());
      setTimeout(() => {
        router.push('/dashboard/orders');
      }, 1500);
    } else {
      setOrderError(result.error || 'Failed to create order');
    }
    setOrderLoading(false);
  };

  const orderPrice = selectedService
    ? calculatePrice(parseFloat(selectedService.user_rate), parseInt(orderQuantity, 10) || 0)
    : 0;

  const visibleServices = showAll ? servicesInCategory : servicesInCategory.slice(0, VISIBLE_LIMIT);
  const visibleSearchResults = showAll ? searchedServices : searchedServices.slice(0, VISIBLE_LIMIT);
  const isSearching = searchQuery.trim().length > 0;

  const renderServiceCard = (service: Service) => {
    const selected = selectedServiceId === String(service.id);
    return (
      <button
        key={service.id}
        type="button"
        onClick={() => selectService(service)}
        aria-pressed={selected}
        className={`cv-svc-item ${selected ? 'is-selected' : ''}`}
      >
        <div className="cv-svc-item-top">
          <span className="cv-svc-platform">{service.category_name}</span>
          <span className="cv-svc-id cv-mono">#{service.id}</span>
        </div>
        <span className="cv-svc-item-name">{service.name}</span>
        <div className="cv-svc-item-meta">
          <span className="cv-mono">
            {service.min_quantity.toLocaleString()}–{service.max_quantity.toLocaleString()}
          </span>
          {service.has_refill && (
            <span className="cv-tag cv-tag-mint">
              <RefreshCw size={10} strokeWidth={2.4} aria-hidden="true" />
              Refill
            </span>
          )}
          {service.has_cancel && <span className="cv-tag cv-tag-amber">Cancel</span>}
          {service.avg_completion_time && (
            <span className="cv-tag">
              <Timer size={10} strokeWidth={2.4} aria-hidden="true" />
              {service.avg_completion_time}
            </span>
          )}
        </div>
        <div className="cv-svc-item-bottom">
          <span className="cv-svc-price-row" style={{ margin: 0, padding: 0 }}>
            <span className="cv-svc-price" style={{ fontSize: '1.125rem' }}>
              {formatCurrency(parseFloat(service.user_rate))}
            </span>
            <span className="cv-svc-unit">/ 1K</span>
          </span>
          <span className={`cv-svc-pick ${selected ? 'is-selected' : ''}`}>
            {selected ? (
              <>
                <Check size={13} strokeWidth={2.6} aria-hidden="true" /> Selected
              </>
            ) : (
              <>
                Select <ArrowRight size={13} strokeWidth={2.4} aria-hidden="true" />
              </>
            )}
          </span>
        </div>
      </button>
    );
  };

  return (
    <div className="cv-landing min-h-screen flex flex-col">
      <Navbar />

      <header className="cv-page-head">
        <div className="cv-container">
          <div className="cv-eyebrow">Catalog</div>
          <h1 className="cv-h1 cv-page-title">
            Services &amp; <span className="cv-accent">pricing.</span>
          </h1>
          <p className="cv-lead">
            Pick a platform, open a category and choose a package. Rates are per 1,000 units and
            every order starts from the same wallet you use for virtual numbers.
          </p>
          <div className="cv-svc-stats">
            <span className="cv-mono">{loading ? '—' : services.length.toLocaleString()} services</span>
            <span aria-hidden="true">·</span>
            <span className="cv-mono">{loading ? '—' : categories.length} categories</span>
            <span aria-hidden="true">·</span>
            <span className="cv-mono">prices per 1,000</span>
          </div>
        </div>
      </header>

      <main className="cv-page-body" style={{ paddingTop: 32 }}>
        <div className="cv-container">
          {/* Platform pills */}
          <div className="cv-svc-filter">
            <div className="cv-svc-pills scrollbar-none" role="tablist" aria-label="Platform">
              {PLATFORMS.map((platform) => {
                const selected = selectedPlatform === platform.name;
                return (
                  <button
                    key={platform.name}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => handlePlatformChange(platform.name)}
                    className={`cv-pill ${selected ? 'is-active' : ''}`}
                  >
                    <span
                      className="cv-pill-dot"
                      style={{ background: platform.dot }}
                      aria-hidden="true"
                    />
                    {platform.name}
                  </button>
                );
              })}
            </div>

            <div className="cv-search">
              <Search
                size={15}
                strokeWidth={2}
                aria-hidden="true"
                className="cv-search-icon"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search services…"
                aria-label="Search services"
                className="cv-field"
                style={{ height: 42, paddingLeft: 38, paddingRight: searchQuery ? 36 : 14 }}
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

          <div className="cv-svc-layout">
            {/* Catalog */}
            <section aria-label="Service catalog" className="cv-svc-catalog">
              {loading ? (
                <div className="cv-svc-grid">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="cv-svc-skeleton skeleton" />
                  ))}
                </div>
              ) : loadError ? (
                <div className="cv-notice cv-notice-error cv-svc-empty">
                  <div>
                    <p style={{ margin: '0 0 8px', fontWeight: 600 }}>
                      We couldn&apos;t load the service list.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setLoading(true);
                        loadServices();
                      }}
                      className="cv-btn cv-btn-ghost cv-btn-sm"
                    >
                      Try again
                    </button>
                  </div>
                </div>
              ) : searchedServices.length === 0 && searchedCategories.length === 0 ? (
                <div className="cv-notice cv-svc-empty">
                  <div>
                    <p style={{ margin: '0 0 4px', fontWeight: 600, color: 'var(--cv-text)' }}>
                      No services match your search.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        handlePlatformChange('All');
                      }}
                      className="cv-btn cv-btn-ghost cv-btn-sm"
                      style={{ marginTop: 10 }}
                    >
                      Clear filters
                    </button>
                  </div>
                </div>
              ) : selectedCategory || isSearching ? (
                <>
                  <div className="cv-svc-bar">
                    {selectedCategory ? (
                      <button
                        type="button"
                        onClick={() => handleCategoryChange('')}
                        className="cv-svc-back"
                      >
                        <ArrowLeft size={14} strokeWidth={2.2} aria-hidden="true" />
                        All categories
                      </button>
                    ) : (
                      <span className="cv-kicker">Search results</span>
                    )}
                    <span className="cv-mono cv-svc-count">
                      {selectedCategory
                        ? `${servicesInCategory.length} in ${selectedCategory}`
                        : `${searchedServices.length} matching “${searchQuery.trim()}”`}
                    </span>
                  </div>

                  {(selectedCategory ? servicesInCategory : searchedServices).length === 0 ? (
                    <div className="cv-notice cv-svc-empty">
                      <span>No services here right now. Try another category or search.</span>
                    </div>
                  ) : (
                    <>
                      <div className="cv-svc-list">
                        {selectedCategory
                          ? visibleServices.map(renderServiceCard)
                          : visibleSearchResults.map(renderServiceCard)}
                      </div>
                      {!showAll && (selectedCategory ? servicesInCategory : searchedServices).length > VISIBLE_LIMIT && (
                        <div className="cv-svc-more">
                          <button
                            type="button"
                            onClick={() => setShowAll(true)}
                            className="cv-btn cv-btn-ghost cv-btn-sm"
                          >
                            Show more
                            <ChevronDown size={14} strokeWidth={2.2} aria-hidden="true" />
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </>
              ) : (
                <>
                  <div className="cv-svc-bar">
                    <span className="cv-kicker">
                      {searchedCategories.length} categories · {filteredByPlatform.length} services
                    </span>
                  </div>
                  <div className="cv-svc-cat-grid">
                    {searchedCategories.map((cat) => (
                      <button
                        key={cat.name}
                        type="button"
                        className="cv-card cv-card-hover cv-svc-cat"
                        onClick={() => handleCategoryChange(cat.name)}
                      >
                        <span className="cv-svc-cat-name">{cat.name}</span>
                        <span className="cv-svc-cat-meta">
                          <span className="cv-mono">{cat.count} services</span>
                          <span className="cv-mono cv-accent">
                            from {formatCurrency(cat.minPrice)}
                          </span>
                        </span>
                        <span className="cv-svc-cat-go" aria-hidden="true">
                          <ArrowRight size={15} strokeWidth={2.2} />
                        </span>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </section>

            {/* Order panel */}
            <aside className="cv-svc-order" aria-label="Order summary">
              <div ref={orderPanelRef} id="order-panel" className="cv-panel cv-order-panel">
                <div className="cv-order-head">
                  <span className="cv-kicker">Place an order</span>
                  <h2 className="cv-h3" style={{ marginTop: 6 }}>Order summary</h2>
                </div>

                <form onSubmit={handleOrderSubmit} className="cv-order-form">
                  <div>
                    <label htmlFor="svc-category" className="cv-field-label">1 · Category</label>
                    <select
                      id="svc-category"
                      value={selectedCategory}
                      onChange={(e) => handleCategoryChange(e.target.value)}
                      onWheel={stopWheelSelect}
                      className="cv-field"
                    >
                      <option value="">Choose a category ({categories.length})</option>
                      {categories.map((category) => (
                        <option key={category.name} value={category.name}>
                          {category.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="svc-service" className="cv-field-label">2 · Service</label>
                    <select
                      id="svc-service"
                      value={selectedServiceId}
                      onChange={(e) => handleServiceChange(e.target.value)}
                      onWheel={stopWheelSelect}
                      disabled={!selectedCategory}
                      className="cv-field"
                    >
                      <option value="">
                        {!selectedCategory ? 'Select a category first' : 'Choose a service'}
                      </option>
                      {servicesInCategory.map((service) => (
                        <option key={service.id} value={service.id}>
                          {service.name} — {formatCurrency(parseFloat(service.user_rate))} / 1K
                        </option>
                      ))}
                    </select>
                  </div>

                  {selectedService && (
                    <div className="cv-order-specs">
                      <div className="cv-order-spec">
                        <span>Min</span>
                        <b className="cv-mono">{selectedService.min_quantity.toLocaleString()}</b>
                      </div>
                      <div className="cv-order-spec">
                        <span>Max</span>
                        <b className="cv-mono">{selectedService.max_quantity.toLocaleString()}</b>
                      </div>
                      <div className="cv-order-spec">
                        <span>Rate / 1K</span>
                        <b className="cv-mono">{formatCurrency(parseFloat(selectedService.user_rate))}</b>
                      </div>
                      <div className="cv-order-badges">
                        {selectedService.has_refill && (
                          <span className="cv-tag cv-tag-mint">
                            <RefreshCw size={10} strokeWidth={2.4} aria-hidden="true" />
                            Refill
                          </span>
                        )}
                        {selectedService.has_cancel && <span className="cv-tag cv-tag-amber">Cancel</span>}
                        {selectedService.avg_completion_time && (
                          <span className="cv-tag">
                            <Timer size={10} strokeWidth={2.4} aria-hidden="true" />
                            Avg {selectedService.avg_completion_time}
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  <div>
                    <label htmlFor="svc-link" className="cv-field-label">3 · Target link</label>
                    <input
                      id="svc-link"
                      type="url"
                      value={orderLink}
                      onChange={(e) => setOrderLink(e.target.value)}
                      placeholder="https://instagram.com/your-profile"
                      className="cv-field"
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="svc-qty" className="cv-field-label">4 · Quantity</label>
                    <input
                      id="svc-qty"
                      type="number"
                      value={orderQuantity}
                      onChange={(e) => setOrderQuantity(e.target.value)}
                      placeholder={
                        selectedService
                          ? `${selectedService.min_quantity} – ${selectedService.max_quantity}`
                          : 'Enter quantity'
                      }
                      min={selectedService?.min_quantity || 1}
                      max={selectedService?.max_quantity || 1000000}
                      className="cv-field"
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="svc-comments" className="cv-field-label">
                      5 · Comments <span style={{ textTransform: 'none', letterSpacing: 0 }}>(optional)</span>
                    </label>
                    <textarea
                      id="svc-comments"
                      value={orderComments}
                      onChange={(e) => setOrderComments(e.target.value)}
                      placeholder="Custom comments for comment services"
                      rows={2}
                      className="cv-field"
                    />
                  </div>

                  {orderError && (
                    <p className="cv-notice cv-notice-error" role="alert" style={{ margin: 0 }}>
                      {orderError}
                    </p>
                  )}
                  {orderSuccess && (
                    <p className="cv-notice cv-notice-success" role="status" style={{ margin: 0 }}>
                      {orderSuccess}
                    </p>
                  )}

                  <div className="cv-order-total">
                    <div>
                      <span className="cv-kicker">Total</span>
                      <div className="cv-order-price cv-mono">{formatCurrency(orderPrice)}</div>
                    </div>
                    <span className="cv-order-note">
                      <ShieldCheck size={13} strokeWidth={2} aria-hidden="true" />
                      Auto-refund on undelivered
                    </span>
                  </div>

                  <button
                    type="submit"
                    disabled={orderLoading || !selectedService}
                    className="cv-btn cv-btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {orderLoading
                      ? 'Placing order...'
                      : isAuthenticated
                        ? 'Place order'
                        : 'Login to order'}
                    {!orderLoading && <ArrowRight size={16} strokeWidth={2.2} aria-hidden="true" />}
                  </button>

                  {!isAuthenticated && (
                    <p className="cv-small" style={{ textAlign: 'center', fontSize: '0.75rem' }}>
                      New here?{' '}
                      <Link href="/register" style={{ color: 'var(--cv-accent-2)', fontWeight: 600 }}>
                        Create an account
                      </Link>{' '}
                      — balances work for numbers too.
                    </p>
                  )}
                </form>
              </div>
            </aside>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default function ServicesPage() {
  return (
    <Suspense
      fallback={
        <div className="cv-landing min-h-screen flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-[#3d6bff] border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <ServicesContent />
    </Suspense>
  );
}
