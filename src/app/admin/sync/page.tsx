'use client';

import { useState, useEffect, useMemo } from 'react';
import {
  Activity,
  Ban,
  Check,
  CircleAlert,
  Database,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Server,
  X,
} from 'lucide-react';
import { adminApi } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { formatCurrency } from '@/lib/utils';
import Modal from '@/components/ui/Modal';
import {
  AdminEmpty,
  AdminPageHeader,
  AdminSkeleton,
  AdminStatCard,
  adminCard,
  adminField,
  adminFocus,
  adminGhostBtn,
  adminLabel,
  adminPrimaryBtn,
} from '@/components/admin/ui/Kit';

interface Service {
  id: number;
  external_id: number;
  name: string;
  category_name: string;
  user_rate: string;
  min_quantity: number;
  max_quantity: number;
  is_active: boolean;
  provider_is_active: boolean;
  has_refill: boolean;
  has_cancel: boolean;
  provider_name: string;
}

interface Provider {
  id: number;
  name: string;
  slug: string;
  api_url: string;
  currency: string;
  exchange_rate: string;
  is_active: boolean;
  show_inactive_services: boolean;
  sort_order: number;
  service_count: number;
  active_service_count: number;
}

const modalPanel =
  'max-h-[calc(100dvh-2rem)] w-full overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 text-slate-900 shadow-[0_32px_80px_-24px_rgba(15,23,42,0.4)] sm:p-6 dark:border-white/9 dark:bg-[#0d111c] dark:text-[#eef1f7] dark:shadow-[0_32px_80px_-24px_rgba(0,0,0,0.85)]';
const roseBtn =
  'inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-xl bg-rose-600 px-3.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#ff5a52] dark:hover:bg-[#ff6e67]';
const emeraldBtn =
  'inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-600 px-3.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-emerald-500 dark:hover:bg-emerald-400 dark:text-[#04140f]';
const emeraldChip =
  'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-[#3ee6b4]/25 dark:bg-[#3ee6b4]/10 dark:text-[#7ff0cd]';
const roseChip =
  'border-rose-200 bg-rose-50 text-rose-700 dark:border-[#ff5a52]/25 dark:bg-[#ff5a52]/10 dark:text-[#ff7f76]';
const neutralChip =
  'border-slate-200 bg-slate-100 text-slate-600 dark:border-white/9 dark:bg-white/5 dark:text-[#a6b0c3]';

function ProviderToggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={`relative h-5 w-9 shrink-0 cursor-pointer rounded-full transition-colors ${adminFocus} ${
        checked ? 'bg-primary dark:bg-[#3d6bff]' : 'bg-slate-200 dark:bg-white/[0.14]'
      }`}
    >
      <span
        className={`absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${
          checked ? 'translate-x-4' : ''
        }`}
      />
    </button>
  );
}

export default function AdminSyncPage() {
  const { token } = useAuth();
  const [providers, setProviders] = useState<Provider[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncingServices, setSyncingServices] = useState<string | null>(null);
  const [syncingOrders, setSyncingOrders] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const [selectedProvider, setSelectedProvider] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'active' | 'inactive'>('active');
  const [serviceSearch, setServiceSearch] = useState('');
  const [showOnlyAvailableUpstream, setShowOnlyAvailableUpstream] = useState(false);
  const [showOnlyDeadUpstream, setShowOnlyDeadUpstream] = useState(false);
  const [togglingId, setTogglingId] = useState<number | null>(null);

  const [selectedServices, setSelectedServices] = useState<Set<number>>(new Set());
  const [bulkToggling, setBulkToggling] = useState(false);

  useEffect(() => {
    setSelectedServices(new Set());
  }, [activeTab, selectedProvider, serviceSearch]);

  const [showAddProvider, setShowAddProvider] = useState(false);
  const [newProviderForm, setNewProviderForm] = useState({ name: '', api_url: '', api_key: '', currency: 'USD', exchange_rate: '1.0' });
  const [addingProvider, setAddingProvider] = useState(false);

  const [editingRate, setEditingRate] = useState<string | null>(null);
  const [rateValue, setRateValue] = useState('');
  const [savingRate, setSavingRate] = useState(false);

  useEffect(() => {
    if (token) {
      loadData(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  async function loadData(showLoader = true) {
    if (!token) return;
    if (showLoader) setLoading(true);

    const [providersRes, servicesRes] = await Promise.all([
      adminApi.getProviders(token),
      adminApi.getAllServices(token),
    ]);

    if (providersRes.data) {
      const provs = (providersRes.data as { providers: Provider[] }).providers || [];
      setProviders(provs);
      if (provs.length > 0 && !selectedProvider) {
        setSelectedProvider(provs[0].slug);
      }
    }

    if (servicesRes.data) {
      const data = servicesRes.data as { services: Service[] };
      setServices(data.services || []);
    }

    setLoading(false);
  }

  const currentProvider = useMemo(
    () => providers.find((p) => p.slug === selectedProvider),
    [providers, selectedProvider]
  );

  const filteredServices = useMemo(() => {
    let filtered = services.filter((s) => s.provider_name === currentProvider?.name);

    if (activeTab === 'active') {
      filtered = filtered.filter((s) => s.is_active);
      if (showOnlyDeadUpstream) {
        filtered = filtered.filter((s) => !s.provider_is_active);
      }
    } else {
      filtered = filtered.filter((s) => !s.is_active);
      if (showOnlyAvailableUpstream) {
        filtered = filtered.filter((s) => s.provider_is_active);
      }
    }

    if (serviceSearch) {
      const search = serviceSearch.toLowerCase();
      filtered = filtered.filter(
        (s) =>
          s.name.toLowerCase().includes(search) ||
          s.category_name.toLowerCase().includes(search) ||
          String(s.external_id).includes(serviceSearch)
      );
    }

    return filtered;
  }, [services, currentProvider, activeTab, serviceSearch, showOnlyAvailableUpstream, showOnlyDeadUpstream]);

  const activeCount = useMemo(
    () => services.filter((s) => s.provider_name === currentProvider?.name && s.is_active).length,
    [services, currentProvider]
  );
  const inactiveCount = useMemo(
    () => services.filter((s) => s.provider_name === currentProvider?.name && !s.is_active).length,
    [services, currentProvider]
  );
  const deadUpstreamCount = useMemo(
    () => services.filter((s) => s.provider_name === currentProvider?.name && s.is_active && !s.provider_is_active).length,
    [services, currentProvider]
  );
  const availableUpstreamCount = useMemo(
    () => services.filter((s) => s.provider_name === currentProvider?.name && !s.is_active && s.provider_is_active).length,
    [services, currentProvider]
  );

  const handleSyncServices = async (providerSlug: string) => {
    if (!token) return;
    setSyncingServices(providerSlug);
    setMessage('');
    setError('');

    const result = await adminApi.syncServices(token, providerSlug);
    if (result.data) {
      const data = result.data as { message: string };
      setMessage(data.message);
      loadData(false);
    } else {
      setError(result.error || 'Failed to sync services');
    }
    setSyncingServices(null);
  };

  const handleSyncOrders = async (providerSlug: string) => {
    if (!token) return;
    setSyncingOrders(providerSlug);
    setMessage('');
    setError('');

    const result = await adminApi.syncOrders(token);
    if (result.data) {
      const data = result.data as { message: string };
      setMessage(data.message);
    } else {
      setError(result.error || 'Failed to sync orders');
    }
    setSyncingOrders(null);
  };

  const handleToggleActive = async (serviceId: number, currentActive: boolean) => {
    if (!token) return;
    setTogglingId(serviceId);
    const result = await adminApi.toggleServiceActive(serviceId, token);
    setTogglingId(null);
    if (result.data) {
      setServices((prev) =>
        prev.map((s) => (s.id === serviceId ? { ...s, is_active: !currentActive } : s))
      );
    }
  };

  const handleToggleShowInactive = async (providerSlug: string) => {
    if (!token) return;
    const result = await adminApi.toggleProviderShowInactive(providerSlug, token);
    if (result.data) {
      const data = result.data as { show_inactive_services: boolean };
      setProviders((prev) =>
        prev.map((p) =>
          p.slug === providerSlug ? { ...p, show_inactive_services: data.show_inactive_services } : p
        )
      );
    }
  };

  const handleAddProvider = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setAddingProvider(true);
    setError('');
    setMessage('');

    const result = await adminApi.createProvider(newProviderForm, token);
    setAddingProvider(false);

    if (result.data) {
      setMessage('Provider added successfully');
      setShowAddProvider(false);
      setNewProviderForm({ name: '', api_url: '', api_key: '', currency: 'USD', exchange_rate: '1.0' });
      loadData(true);
    } else {
      setError(result.error || 'Failed to add provider');
    }
  };

  const handleSelectAll = () => {
    if (selectedServices.size === filteredServices.length) {
      setSelectedServices(new Set());
    } else {
      setSelectedServices(new Set(filteredServices.map((s) => s.id)));
    }
  };

  const handleToggleSelect = (id: number) => {
    const newSet = new Set(selectedServices);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setSelectedServices(newSet);
  };

  const handleBulkToggle = async (isActive: boolean) => {
    if (!token || selectedServices.size === 0) return;
    setBulkToggling(true);
    const result = await adminApi.bulkToggleServiceActive(Array.from(selectedServices), isActive, token);
    setBulkToggling(false);

    if (result.data) {
      setMessage(`Successfully ${isActive ? 'activated' : 'deactivated'} ${selectedServices.size} services.`);
      setSelectedServices(new Set());
      loadData(false);
    } else {
      setError(result.error || 'Failed to bulk toggle services');
    }
  };

  const handleToggleProviderActive = async (providerSlug: string, isActive: boolean) => {
    if (!token) return;
    const result = await adminApi.updateProvider(providerSlug, { is_active: !isActive }, token);
    if (result.data) {
      loadData(false);
    }
  };

  const handleSaveExchangeRate = async (providerSlug: string) => {
    if (!token || !rateValue) return;
    setSavingRate(true);
    const result = await adminApi.updateProvider(providerSlug, { exchange_rate: rateValue }, token);
    if (result.data) {
      const data = result.data as { provider: { exchange_rate: string } };
      setProviders((prev) =>
        prev.map((p) => (p.slug === providerSlug ? { ...p, exchange_rate: data.provider.exchange_rate } : p))
      );
      setMessage(`Exchange rate updated to ${data.provider.exchange_rate}`);
      setEditingRate(null);
    } else {
      setError(result.error || 'Failed to update exchange rate');
    }
    setSavingRate(false);
  };

  if (loading) {
    return (
      <div className="space-y-5">
        <AdminPageHeader
          title="Service providers & sync"
          description="Manage upstream catalog feeds, sync rates, and toggle services from connected SMM providers."
        />
        <AdminSkeleton rows={5} className="h-24" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Service providers & sync"
        description="Manage upstream catalog feeds, sync rates, and toggle services from connected SMM providers."
        actions={
          <button type="button" onClick={() => setShowAddProvider(true)} className={`${adminPrimaryBtn} ${adminFocus}`}>
            <Plus size={14} strokeWidth={2.4} aria-hidden="true" />
            Add provider
          </button>
        }
      />

      {message && (
        <div
          role="status"
          className="flex items-start justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-700 dark:border-[#3ee6b4]/25 dark:bg-[#3ee6b4]/10 dark:text-[#7ff0cd]"
        >
          <span className="min-w-0 wrap-break-word">{message}</span>
          <button
            type="button"
            onClick={() => setMessage('')}
            aria-label="Dismiss message"
            className="shrink-0 cursor-pointer rounded-md p-0.5 opacity-70 transition-opacity hover:opacity-100"
          >
            <X size={13} strokeWidth={2.2} aria-hidden="true" />
          </button>
        </div>
      )}
      {error && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700 dark:border-[#ff5a52]/25 dark:bg-[#ff5a52]/10 dark:text-[#ffb3ad]"
        >
          <span className="min-w-0 wrap-break-word">{error}</span>
          <button
            type="button"
            onClick={() => setError('')}
            aria-label="Dismiss error"
            className="shrink-0 cursor-pointer rounded-md p-0.5 opacity-70 transition-opacity hover:opacity-100"
          >
            <X size={13} strokeWidth={2.2} aria-hidden="true" />
          </button>
        </div>
      )}

      <div className="flex flex-wrap gap-1.5">
        {providers.map((provider) => {
          const isSelected = selectedProvider === provider.slug;
          return (
            <button
              key={provider.slug}
              type="button"
              aria-pressed={isSelected}
              onClick={() => {
                setSelectedProvider(provider.slug);
                setActiveTab('active');
                setServiceSearch('');
              }}
              className={`inline-flex h-9 cursor-pointer items-center gap-2 rounded-xl px-3 text-xs font-semibold transition-colors ${adminFocus} ${
                isSelected
                  ? 'bg-slate-900 text-white shadow-sm dark:bg-white dark:text-[#0a0e19]'
                  : 'border border-slate-200 bg-white text-slate-600 shadow-xs hover:bg-slate-50 hover:text-slate-900 dark:border-white/8 dark:bg-white/3 dark:text-[#9aa3b5] dark:hover:bg-white/[0.07] dark:hover:text-white'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                  provider.is_active ? 'bg-emerald-400' : 'bg-rose-400'
                }`}
              />
              {provider.name}
              <span
                className={`font-mono text-[10px] font-medium ${
                  isSelected ? 'text-white/70 dark:text-[#0a0e19]/60' : 'text-slate-400 dark:text-[#6b7386]'
                }`}
              >
                {provider.currency}
              </span>
            </button>
          );
        })}
      </div>

      {currentProvider && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
            <AdminStatCard label="Catalog services" value={currentProvider.service_count} icon={Database} tone="blue" />
            <AdminStatCard label="Active" value={activeCount} hint="Shown in storefront" icon={Check} tone="mint" />
            <AdminStatCard label="Inactive" value={inactiveCount} hint="Hidden from users" icon={Ban} tone="neutral" />
            <AdminStatCard
              label="Dead upstream"
              value={deadUpstreamCount}
              hint="Active locally, disabled upstream"
              icon={CircleAlert}
              tone={deadUpstreamCount > 0 ? 'amber' : 'neutral'}
            />
          </div>

          <div className={`${adminCard} p-4 sm:p-5`}>
            <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 pb-4 dark:border-white/6">
              <button
                type="button"
                onClick={() => handleSyncServices(currentProvider.slug)}
                disabled={syncingServices === currentProvider.slug}
                className={`${adminPrimaryBtn} ${adminFocus}`}
              >
                {syncingServices === currentProvider.slug ? (
                  <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white dark:border-[#0a0e19]/40 dark:border-t-[#0a0e19]" />
                ) : (
                  <RefreshCw size={14} strokeWidth={2.1} aria-hidden="true" />
                )}
                {syncingServices === currentProvider.slug ? 'Syncing catalog…' : 'Sync services'}
              </button>

              <button
                type="button"
                onClick={() => handleSyncOrders(currentProvider.slug)}
                disabled={syncingOrders === currentProvider.slug}
                className={`${adminGhostBtn} ${adminFocus}`}
              >
                {syncingOrders === currentProvider.slug ? (
                  <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
                ) : (
                  <Activity size={14} strokeWidth={2.1} aria-hidden="true" />
                )}
                {syncingOrders === currentProvider.slug ? 'Syncing orders…' : 'Sync order status'}
              </button>

              <div className="flex-1" />

              <button
                type="button"
                onClick={() => handleToggleProviderActive(currentProvider.slug, currentProvider.is_active)}
                className={`inline-flex h-9 cursor-pointer items-center gap-2 rounded-xl border px-3 text-xs font-semibold transition-colors ${adminFocus} ${
                  currentProvider.is_active ? emeraldChip : roseChip
                }`}
                title={currentProvider.is_active ? 'Click to disable provider' : 'Click to enable provider'}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${currentProvider.is_active ? 'bg-emerald-500 dark:bg-[#3ee6b4]' : 'bg-rose-500 dark:bg-[#ff7f76]'}`} />
                {currentProvider.is_active ? 'Provider active' : 'Provider disabled'}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 pt-4 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500 dark:text-[#8a94a8]">
                  Exchange rate
                </span>
                {editingRate === currentProvider.slug ? (
                  <div className="flex items-center gap-1.5">
                    <span className="font-medium text-slate-600 dark:text-[#9aa3b5]">1 {currentProvider.currency} =</span>
                    <input
                      type="number"
                      step="0.01"
                      aria-label={`Exchange rate for ${currentProvider.name}`}
                      value={rateValue}
                      onChange={(e) => setRateValue(e.target.value)}
                      className={`${adminField} h-8 w-24 px-2 py-1 font-mono text-xs`}
                      autoFocus
                    />
                    <span className="font-medium text-slate-600 dark:text-[#9aa3b5]">NGN</span>
                    <button
                      type="button"
                      onClick={() => handleSaveExchangeRate(currentProvider.slug)}
                      disabled={savingRate}
                      className={`${adminPrimaryBtn} h-8 px-2.5 ${adminFocus}`}
                    >
                      {savingRate ? '…' : 'Save'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingRate(null)}
                      className={`${adminGhostBtn} h-8 px-2.5 ${adminFocus}`}
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingRate(currentProvider.slug);
                      setRateValue(currentProvider.exchange_rate);
                    }}
                    className={`${adminFocus} inline-flex cursor-pointer items-center gap-1.5 rounded-md font-mono text-xs font-semibold text-slate-900 transition-colors hover:text-primary dark:text-[#eef1f7] dark:hover:text-[#8ab4ff]`}
                  >
                    {currentProvider.currency === 'NGN'
                      ? '1.00 (native NGN)'
                      : `1 ${currentProvider.currency} = ₦${currentProvider.exchange_rate}`}
                    {currentProvider.currency !== 'NGN' && (
                      <Pencil size={12} strokeWidth={1.9} aria-hidden="true" className="text-slate-400 dark:text-[#6b7386]" />
                    )}
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500 dark:text-[#8a94a8]">
                  Show inactive in storefront
                </span>
                <ProviderToggle
                  checked={currentProvider.show_inactive_services}
                  onChange={() => handleToggleShowInactive(currentProvider.slug)}
                  label="Show inactive services in storefront"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <div
                role="group"
                aria-label="Service status"
                className="flex w-fit gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-white/[0.07] dark:bg-white/3"
              >
                <button
                  type="button"
                  aria-pressed={activeTab === 'active'}
                  onClick={() => {
                    setActiveTab('active');
                    setSelectedServices(new Set());
                  }}
                  className={`inline-flex h-8 cursor-pointer items-center rounded-lg px-3 text-[11px] font-semibold transition-colors ${adminFocus} ${
                    activeTab === 'active'
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-white/10 dark:text-white'
                      : 'text-slate-500 hover:text-slate-900 dark:text-[#9aa3b5] dark:hover:text-white'
                  }`}
                >
                  Active ({activeCount})
                </button>
                <button
                  type="button"
                  aria-pressed={activeTab === 'inactive'}
                  onClick={() => {
                    setActiveTab('inactive');
                    setSelectedServices(new Set());
                  }}
                  className={`inline-flex h-8 cursor-pointer items-center rounded-lg px-3 text-[11px] font-semibold transition-colors ${adminFocus} ${
                    activeTab === 'inactive'
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-white/10 dark:text-white'
                      : 'text-slate-500 hover:text-slate-900 dark:text-[#9aa3b5] dark:hover:text-white'
                  }`}
                >
                  Inactive ({inactiveCount})
                </button>
              </div>

              {activeTab === 'active' ? (
                <button
                  type="button"
                  aria-pressed={showOnlyDeadUpstream}
                  onClick={() => setShowOnlyDeadUpstream(!showOnlyDeadUpstream)}
                  className={`inline-flex h-8 cursor-pointer items-center gap-2 rounded-lg border px-2.5 text-[11px] font-semibold transition-colors ${adminFocus} ${
                    showOnlyDeadUpstream ? roseChip : `bg-white text-slate-600 dark:bg-white/3 dark:text-[#9aa3b5] ${neutralChip}`
                  }`}
                  title="Show active Caryvn services that are disabled or removed upstream"
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${showOnlyDeadUpstream ? 'animate-pulse bg-rose-500 dark:bg-[#ff7f76]' : 'bg-slate-300 dark:bg-white/20'}`} />
                  Dead upstream
                  {deadUpstreamCount > 0 && (
                    <span className="rounded-full bg-rose-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-rose-700 dark:bg-[#ff5a52]/15 dark:text-[#ff9c97]">
                      {deadUpstreamCount}
                    </span>
                  )}
                </button>
              ) : (
                <button
                  type="button"
                  aria-pressed={showOnlyAvailableUpstream}
                  onClick={() => setShowOnlyAvailableUpstream(!showOnlyAvailableUpstream)}
                  className={`inline-flex h-8 cursor-pointer items-center gap-2 rounded-lg border px-2.5 text-[11px] font-semibold transition-colors ${adminFocus} ${
                    showOnlyAvailableUpstream ? emeraldChip : `bg-white text-slate-600 dark:bg-white/3 dark:text-[#9aa3b5] ${neutralChip}`
                  }`}
                  title="Show inactive Caryvn services that are available and healthy upstream"
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${showOnlyAvailableUpstream ? 'bg-emerald-500 dark:bg-[#3ee6b4]' : 'bg-slate-300 dark:bg-white/20'}`} />
                  Available upstream
                  {availableUpstreamCount > 0 && (
                    <span className="rounded-full bg-emerald-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-700 dark:bg-[#3ee6b4]/15 dark:text-[#7ff0cd]">
                      {availableUpstreamCount}
                    </span>
                  )}
                </button>
              )}
            </div>

            <div className="relative w-full lg:w-72">
              <Search
                size={14}
                strokeWidth={2}
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-[#6b7386]"
              />
              <input
                type="text"
                aria-label="Search services"
                placeholder="Search name, ID, or category…"
                value={serviceSearch}
                onChange={(e) => setServiceSearch(e.target.value)}
                className={`${adminField} pl-9`}
              />
            </div>
          </div>

          {selectedServices.size > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary/25 bg-blue-50/60 p-3.5 dark:border-[#3d6bff]/30 dark:bg-[#3d6bff]/10">
              <div className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary dark:bg-[#6fa8ff]" />
                <span className="text-xs font-semibold text-primary dark:text-[#9cc2ff]">
                  {selectedServices.size} {selectedServices.size === 1 ? 'service' : 'services'} selected
                </span>
              </div>
              {activeTab === 'active' ? (
                <button
                  type="button"
                  onClick={() => handleBulkToggle(false)}
                  disabled={bulkToggling}
                  className={`${roseBtn} ${adminFocus}`}
                >
                  <Ban size={14} strokeWidth={2.1} aria-hidden="true" />
                  Deactivate selected
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleBulkToggle(true)}
                  disabled={bulkToggling}
                  className={`${emeraldBtn} ${adminFocus}`}
                >
                  <Check size={14} strokeWidth={2.3} aria-hidden="true" />
                  Activate selected
                </button>
              )}
            </div>
          )}

          <div className={`${adminCard} overflow-hidden`}>
            <div className="flex items-center gap-2.5 border-b border-slate-100 bg-slate-50/60 px-4 py-3 dark:border-white/6 dark:bg-white/2">
              <input
                type="checkbox"
                aria-label="Select all filtered services"
                checked={filteredServices.length > 0 && selectedServices.size === filteredServices.length}
                onChange={handleSelectAll}
                className="h-4 w-4 cursor-pointer rounded border-slate-300 text-primary focus:ring-primary dark:border-white/20 dark:bg-white/4"
              />
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500 dark:text-[#8a94a8]">
                Select all ({filteredServices.length})
              </span>
            </div>

            {filteredServices.length === 0 ? (
              <div className="p-5">
                <AdminEmpty icon={Server} title="No services match your filters" hint="Try a different status, search term, or provider." />
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-white/5">
                {filteredServices.map((service) => (
                  <div
                    key={service.id}
                    className="flex flex-col justify-between gap-3 p-4 text-xs transition-colors hover:bg-slate-50/70 sm:flex-row sm:items-center dark:hover:bg-white/2"
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <input
                        type="checkbox"
                        aria-label={`Select ${service.name}`}
                        checked={selectedServices.has(service.id)}
                        onChange={() => handleToggleSelect(service.id)}
                        className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-slate-300 text-primary focus:ring-primary dark:border-white/20 dark:bg-white/4"
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-xs font-semibold text-slate-900 dark:text-[#eef1f7]">{service.name}</span>
                          <span className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-600 dark:border-white/8 dark:bg-white/5 dark:text-[#a6b0c3]">
                            #{service.external_id}
                          </span>
                          {service.is_active && !service.provider_is_active && (
                            <span className="rounded-full border border-rose-200 bg-rose-50 px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.06em] text-rose-700 dark:border-[#ff5a52]/25 dark:bg-[#ff5a52]/10 dark:text-[#ff7f76]">
                              Dead upstream
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-[11px] text-slate-500 dark:text-[#8a94a8]">{service.category_name}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 self-end sm:self-center">
                      <div className="text-right">
                        <p className="font-mono text-xs font-semibold tabular-nums text-slate-900 dark:text-[#eef1f7]">
                          {formatCurrency(service.user_rate)}
                        </p>
                        <p className="font-mono text-[9px] uppercase tracking-[0.06em] text-slate-400 dark:text-[#6b7386]">per 1,000</p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleToggleActive(service.id, service.is_active)}
                        disabled={togglingId === service.id}
                        className={`inline-flex h-8 min-w-20 cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-2.5 text-[11px] font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${adminFocus} ${
                          service.is_active ? roseChip : emeraldChip
                        }`}
                      >
                        {togglingId === service.id ? '…' : service.is_active ? 'Deactivate' : 'Activate'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <Modal
        open={showAddProvider}
        onClose={() => setShowAddProvider(false)}
        labelledBy="add-provider-title"
        showClose={false}
        panelClassName={`${modalPanel} max-w-md`}
      >
        <div className="mb-5 flex items-start gap-3 pr-8">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 text-primary dark:border-[#3d6bff]/25 dark:bg-[#3d6bff]/12 dark:text-[#8ab4ff]">
            <Server size={18} strokeWidth={1.9} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 id="add-provider-title" className="text-sm font-semibold text-slate-900 dark:text-[#eef1f7]">
              Add SMM provider
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-[#8a94a8]">
              Connect an upstream catalog feed. Sync services after saving.
            </p>
          </div>
        </div>

        <form onSubmit={handleAddProvider} className="space-y-4">
          <div>
            <label htmlFor="provider-name" className={adminLabel}>Provider name</label>
            <input
              id="provider-name"
              type="text"
              required
              value={newProviderForm.name}
              onChange={(e) => setNewProviderForm({ ...newProviderForm, name: e.target.value })}
              className={adminField}
              placeholder="e.g. SMMRocket"
            />
          </div>
          <div>
            <label htmlFor="provider-url" className={adminLabel}>API URL (must end with /)</label>
            <input
              id="provider-url"
              type="url"
              required
              value={newProviderForm.api_url}
              onChange={(e) => setNewProviderForm({ ...newProviderForm, api_url: e.target.value })}
              className={`${adminField} font-mono`}
              placeholder="https://smmrocket.com/api/v2/"
            />
          </div>
          <div>
            <label htmlFor="provider-key" className={adminLabel}>API key</label>
            <input
              id="provider-key"
              type="text"
              required
              value={newProviderForm.api_key}
              onChange={(e) => setNewProviderForm({ ...newProviderForm, api_key: e.target.value })}
              className={`${adminField} font-mono`}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="provider-currency" className={adminLabel}>Currency</label>
              <input
                id="provider-currency"
                type="text"
                required
                value={newProviderForm.currency}
                onChange={(e) => setNewProviderForm({ ...newProviderForm, currency: e.target.value })}
                className={adminField}
                placeholder="USD"
              />
            </div>
            <div>
              <label htmlFor="provider-rate" className={adminLabel}>Rate to NGN</label>
              <input
                id="provider-rate"
                type="number"
                step="0.01"
                required
                value={newProviderForm.exchange_rate}
                onChange={(e) => setNewProviderForm({ ...newProviderForm, exchange_rate: String(e.target.value) })}
                className={`${adminField} font-mono tabular-nums`}
              />
            </div>
          </div>

          <div className="flex gap-2.5 border-t border-slate-100 pt-4 dark:border-white/6">
            <button type="button" onClick={() => setShowAddProvider(false)} className={`${adminGhostBtn} h-10 flex-1 ${adminFocus}`}>
              Cancel
            </button>
            <button type="submit" disabled={addingProvider} className={`${adminPrimaryBtn} h-10 flex-1 ${adminFocus}`}>
              {addingProvider ? 'Adding…' : 'Add provider'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
