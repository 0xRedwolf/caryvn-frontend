'use client';

import { useState, useEffect, useRef } from 'react';
import {
  Check,
  Info,
  Layers,
  Pause,
  Percent,
  Play,
  Plus,
  SlidersHorizontal,
  Trash2,
  X,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { adminApi } from '@/lib/api';
import Modal from '@/components/ui/Modal';
import {
  AdminEmpty,
  AdminPageHeader,
  AdminSkeleton,
  AdminStatCard,
  adminCard,
  adminDangerBtn,
  adminField,
  adminFocus,
  adminGhostBtn,
  adminLabel,
  adminPrimaryBtn,
} from '@/components/admin/ui/Kit';

interface MarkupRule {
  id: number;
  name: string;
  level: string;
  platform: string | null;
  category: number | null;
  category_name: string | null;
  service: number | null;
  percentage: string;
  fixed_addition: string;
  is_active: boolean;
  priority: number;
}

interface ServiceOption {
  id: number;
  name: string;
  category_name: string;
}

const LEVEL_META: Record<string, { label: string; chip: string }> = {
  global: {
    label: 'Global',
    chip: 'border-purple-200 bg-purple-50 text-purple-700 dark:border-[#a07aff]/25 dark:bg-[#a07aff]/12 dark:text-[#c9b6ff]',
  },
  platform: {
    label: 'Platform',
    chip: 'border-blue-200 bg-blue-50 text-blue-700 dark:border-[#3d6bff]/25 dark:bg-[#3d6bff]/12 dark:text-[#9cc2ff]',
  },
  category: {
    label: 'Category',
    chip: 'border-amber-200 bg-amber-50 text-amber-700 dark:border-[#ffcf6b]/25 dark:bg-[#ffcf6b]/10 dark:text-[#ffd98a]',
  },
  service: {
    label: 'Service',
    chip: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-[#3ee6b4]/25 dark:bg-[#3ee6b4]/10 dark:text-[#7ff0cd]',
  },
};

const NEUTRAL_CHIP =
  'border-slate-200 bg-slate-100 text-slate-600 dark:border-white/9 dark:bg-white/5 dark:text-[#a6b0c3]';

const modalPanel =
  'max-h-[calc(100dvh-2rem)] w-full overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 text-slate-900 shadow-[0_32px_80px_-24px_rgba(15,23,42,0.4)] sm:p-6 dark:border-white/9 dark:bg-[#0d111c] dark:text-[#eef1f7] dark:shadow-[0_32px_80px_-24px_rgba(0,0,0,0.85)]';
const cell = 'px-3 py-3 align-middle';
const headCell =
  'px-3 py-3 text-left font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500 dark:text-[#8a94a8]';
const roseBtn =
  'inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl bg-rose-600 px-3.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#ff5a52] dark:hover:bg-[#ff6e67]';
const amberToggle =
  'inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2.5 text-xs font-semibold text-amber-700 transition-colors hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#ffcf6b]/25 dark:bg-[#ffcf6b]/10 dark:text-[#ffd98a] dark:hover:bg-[#ffcf6b]/16';
const emeraldToggle =
  'inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#3ee6b4]/25 dark:bg-[#3ee6b4]/10 dark:text-[#7ff0cd] dark:hover:bg-[#3ee6b4]/16';

function markupSummary(rule: MarkupRule): string {
  const pct = parseFloat(rule.percentage);
  const fixed = parseFloat(rule.fixed_addition);
  if (pct > 0 && fixed > 0) return `${pct}% + ₦${fixed}`;
  if (pct > 0) return `${pct}%`;
  if (fixed > 0) return `₦${fixed}`;
  return '0%';
}

function ruleTarget(rule: MarkupRule): string {
  return (
    rule.platform ||
    (rule.category_name ? rule.category_name : rule.category ? `Category #${rule.category}` : 'All services')
  );
}

function FormSelect({
  value,
  onChange,
  children,
  required,
  size,
}: {
  value: string;
  onChange: (v: string) => void;
  children: React.ReactNode;
  required?: boolean;
  size?: number;
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        size={size}
        className={`${adminField} appearance-none ${size ? 'h-auto py-2' : ''}`}
      >
        {children}
      </select>
      {!size && (
        <svg
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-[#6b7386]"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      )}
    </div>
  );
}

export default function AdminMarkupPage() {
  const { token } = useAuth();
  const [rules, setRules] = useState<MarkupRule[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [categories, setCategories] = useState<string[]>([]);
  const [services, setServices] = useState<ServiceOption[]>([]);
  const [serviceSearch, setServiceSearch] = useState('');
  const formRef = useRef<HTMLDivElement>(null);
  const [formData, setFormData] = useState({
    name: '',
    level: 'global',
    platform: '',
    category: '',
    service_id: '',
    percentage: '20',
    fixed_addition: '0',
    priority: 0,
  });
  const [saving, setSaving] = useState(false);
  const [toggleLoading, setToggleLoading] = useState<number | null>(null);
  const [deleteRule, setDeleteRule] = useState<MarkupRule | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    if (token) {
      loadRules();
      loadCategories();
      loadServices();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  useEffect(() => {
    if (showForm && formRef.current) {
      formRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [showForm]);

  async function loadRules() {
    if (!token) return;
    const result = await adminApi.getMarkupRules(token);
    if (result.data) {
      setRules(Array.isArray(result.data) ? result.data : []);
    }
    setLoading(false);
  }

  async function loadCategories() {
    if (!token) return;
    const result = await adminApi.getServiceCategories(token);
    if (result.data) {
      const d = result.data as { categories: string[] };
      setCategories(d.categories || []);
    }
  }

  async function loadServices() {
    if (!token) return;
    const result = await adminApi.getAllServices(token);
    if (result.data) {
      const d = result.data as { services: ServiceOption[] };
      setServices(d.services || []);
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setSaving(true);

    const ruleName = formData.name || `${formData.level} ${formData.percentage}%`;
    const payload: Record<string, unknown> = {
      name: ruleName,
      level: formData.level,
      platform: formData.platform || '',
      category_name: formData.level === 'category' ? formData.category : '',
      service: formData.level === 'service' && formData.service_id ? parseInt(formData.service_id) : null,
      percentage: parseFloat(formData.percentage) || 0,
      fixed_addition: parseFloat(formData.fixed_addition) || 0,
      priority: formData.priority,
      is_active: true,
    };

    const result = await adminApi.createMarkupRule(payload, token);
    if (result.data) {
      setShowForm(false);
      setFormData({ name: '', level: 'global', platform: '', category: '', service_id: '', percentage: '20', fixed_addition: '0', priority: 0 });
      loadRules();
    }
    setSaving(false);
  };

  const handleDelete = async () => {
    if (!token || !deleteRule) return;
    setDeleteLoading(true);
    await adminApi.deleteMarkupRule(deleteRule.id, token);
    setDeleteLoading(false);
    setDeleteRule(null);
    loadRules();
  };

  const handleTogglePause = async (rule: MarkupRule) => {
    if (!token) return;
    setToggleLoading(rule.id);
    await adminApi.updateMarkupRule(rule.id, { is_active: !rule.is_active }, token);
    setToggleLoading(null);
    loadRules();
  };

  const filteredServices = serviceSearch
    ? services.filter((s) => s.name.toLowerCase().includes(serviceSearch.toLowerCase()))
    : services.slice(0, 30);

  const activeCount = rules.filter((r) => r.is_active).length;
  const topPriority = rules.reduce((max, r) => Math.max(max, r.priority), 0);

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Markup rules"
        description="Configure pricing margins and profit rules. The rule with the highest priority number always wins."
        actions={
          <button type="button" onClick={() => setShowForm(true)} className={`${adminPrimaryBtn} ${adminFocus}`}>
            <Plus size={14} strokeWidth={2.4} aria-hidden="true" />
            Add rule
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <AdminStatCard label="Total rules" value={rules.length} icon={SlidersHorizontal} tone="blue" loading={loading} />
        <AdminStatCard label="Active rules" value={activeCount} hint={`${rules.length - activeCount} paused`} icon={Check} tone="mint" loading={loading} />
        <AdminStatCard label="Highest priority" value={topPriority} hint="Service 30 · Category 20 · Platform 10 · Global 0" icon={Layers} tone="violet" loading={loading} />
      </div>

      <div className="flex items-start gap-3 rounded-2xl border border-blue-200 bg-blue-50 p-4 dark:border-[#3d6bff]/25 dark:bg-[#3d6bff]/10">
        <Info size={16} strokeWidth={2} aria-hidden="true" className="mt-0.5 shrink-0 text-primary dark:text-[#8ab4ff]" />
        <p className="text-xs leading-relaxed text-blue-700 dark:text-[#9cc2ff]">
          <strong className="font-semibold">Priority system:</strong> the rule with the highest priority number always wins.
          Recommended: service 30, category 20, platform 10, global 0.
        </p>
      </div>

      {showForm && (
        <div ref={formRef} className={`${adminCard} scroll-mt-4 p-4 sm:p-6`}>
          <div className="mb-5 flex items-center justify-between gap-3">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-[#eef1f7]">New markup rule</h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              aria-label="Close new rule form"
              className={`${adminFocus} inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 dark:text-[#6b7386] dark:hover:bg-white/6 dark:hover:text-white`}
            >
              <X size={16} strokeWidth={2.2} aria-hidden="true" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label htmlFor="rule-name" className={adminLabel}>
                  Rule name <span className="font-normal normal-case tracking-normal text-slate-400 dark:text-[#6b7386]">(optional)</span>
                </label>
                <input
                  id="rule-name"
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className={adminField}
                  placeholder="Auto-generated if blank"
                />
              </div>

              <div>
                <label htmlFor="rule-level" className={adminLabel}>Level</label>
                <FormSelect
                  value={formData.level}
                  onChange={(v) => setFormData({ ...formData, level: v, category: '', platform: '', service_id: '' })}
                >
                  <option value="global">Global (all services)</option>
                  <option value="platform">Platform (e.g. Instagram)</option>
                  <option value="category">Category (specific category)</option>
                  <option value="service">Service (single service)</option>
                </FormSelect>
              </div>

              {formData.level === 'platform' && (
                <div>
                  <label htmlFor="rule-platform" className={adminLabel}>Platform name</label>
                  <input
                    id="rule-platform"
                    type="text"
                    value={formData.platform}
                    onChange={(e) => setFormData({ ...formData, platform: e.target.value })}
                    className={adminField}
                    placeholder="e.g. Instagram, TikTok"
                  />
                </div>
              )}

              {formData.level === 'category' && (
                <div>
                  <label htmlFor="rule-category" className={adminLabel}>Category</label>
                  <FormSelect
                    value={formData.category}
                    onChange={(v) => setFormData({ ...formData, category: v })}
                    required
                  >
                    <option value="">— Select a category —</option>
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </FormSelect>
                  <p className="mt-1 text-[11px] text-slate-400 dark:text-[#6b7386]">Populated from your service database</p>
                </div>
              )}

              {formData.level === 'service' && (
                <div className="md:col-span-2">
                  <label htmlFor="rule-service-search" className={adminLabel}>Service</label>
                  <input
                    id="rule-service-search"
                    type="text"
                    placeholder="Search services..."
                    value={serviceSearch}
                    onChange={(e) => setServiceSearch(e.target.value)}
                    className={`${adminField} mb-2`}
                  />
                  <FormSelect
                    value={formData.service_id}
                    onChange={(v) => setFormData({ ...formData, service_id: v })}
                    required
                    size={5}
                  >
                    <option value="">— Select a service —</option>
                    {filteredServices.map((s) => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </FormSelect>
                </div>
              )}

              <div>
                <label htmlFor="rule-percentage" className={adminLabel}>Percentage markup (%)</label>
                <input
                  id="rule-percentage"
                  type="number"
                  value={formData.percentage}
                  onChange={(e) => setFormData({ ...formData, percentage: e.target.value })}
                  className={`${adminField} font-mono tabular-nums`}
                  step="0.01"
                  min="0"
                  placeholder="e.g. 20 for 20%"
                />
              </div>

              <div>
                <label htmlFor="rule-fixed" className={adminLabel}>Fixed addition (₦)</label>
                <input
                  id="rule-fixed"
                  type="number"
                  value={formData.fixed_addition}
                  onChange={(e) => setFormData({ ...formData, fixed_addition: e.target.value })}
                  className={`${adminField} font-mono tabular-nums`}
                  step="0.01"
                  min="0"
                  placeholder="Optional fixed amount to add"
                />
              </div>

              <div>
                <label htmlFor="rule-priority" className={adminLabel}>Priority</label>
                <input
                  id="rule-priority"
                  type="number"
                  value={formData.priority}
                  onChange={(e) => setFormData({ ...formData, priority: parseInt(e.target.value) || 0 })}
                  className={`${adminField} font-mono tabular-nums`}
                  min="0"
                  max="1000"
                  placeholder="0-1000 (higher = wins)"
                />
                <p className="mt-1 text-[11px] text-slate-400 dark:text-[#6b7386]">Service 30 · Category 20 · Platform 10 · Global 0</p>
              </div>
            </div>

            <div className="flex gap-2.5 border-t border-slate-100 pt-4 dark:border-white/6">
              <button type="button" onClick={() => setShowForm(false)} className={`${adminGhostBtn} h-10 flex-1 ${adminFocus}`}>
                Cancel
              </button>
              <button type="submit" disabled={saving} className={`${adminPrimaryBtn} h-10 flex-1 ${adminFocus}`}>
                {saving ? 'Saving…' : 'Create rule'}
              </button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <AdminSkeleton rows={5} className="h-14" />
      ) : rules.length === 0 ? (
        <div className={`${adminCard} p-5`}>
          <AdminEmpty
            icon={Percent}
            title="No markup rules configured"
            hint="Add a global rule to apply a default margin, then override per platform, category, or service."
            action={
              <button type="button" onClick={() => setShowForm(true)} className={`${adminPrimaryBtn} ${adminFocus} mt-2`}>
                <Plus size={14} strokeWidth={2.4} aria-hidden="true" />
                Create your first rule
              </button>
            }
          />
        </div>
      ) : (
        <>
          <div className="space-y-3 sm:hidden">
            {rules.map((rule) => {
              const levelMeta = LEVEL_META[rule.level] ?? { label: rule.level, chip: NEUTRAL_CHIP };
              return (
                <div key={rule.id} className={`${adminCard} space-y-3 p-4 ${rule.is_active ? '' : 'opacity-60'}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900 dark:text-[#eef1f7]">{rule.name}</p>
                      <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-slate-500 dark:text-[#8a94a8]">
                        Priority {rule.priority}
                      </p>
                    </div>
                    <span className={`shrink-0 rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] ${levelMeta.chip}`}>
                      {levelMeta.label}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div className="rounded-xl border border-slate-100 bg-slate-50 p-2.5 text-center dark:border-white/5 dark:bg-white/3">
                      <p className="mb-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-slate-500 dark:text-[#8a94a8]">Target</p>
                      <p className="truncate text-[11px] font-semibold text-slate-700 dark:text-[#c3cbdb]">{ruleTarget(rule)}</p>
                    </div>
                    <div className="rounded-xl border border-blue-100 bg-blue-50 p-2.5 text-center dark:border-[#3d6bff]/20 dark:bg-[#3d6bff]/10">
                      <p className="mb-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-slate-500 dark:text-[#8ab4ff]">Markup</p>
                      <p className="text-[11px] font-semibold text-primary dark:text-[#9cc2ff]">{markupSummary(rule)}</p>
                    </div>
                    <div className={`rounded-xl border p-2.5 text-center ${rule.is_active ? 'border-emerald-100 bg-emerald-50 dark:border-[#3ee6b4]/20 dark:bg-[#3ee6b4]/10' : 'border-slate-100 bg-slate-50 dark:border-white/5 dark:bg-white/3'}`}>
                      <p className="mb-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-slate-500 dark:text-[#8a94a8]">Status</p>
                      <p className={`text-[11px] font-semibold ${rule.is_active ? 'text-emerald-700 dark:text-[#7ff0cd]' : 'text-slate-500 dark:text-[#8a94a8]'}`}>
                        {rule.is_active ? 'Active' : 'Paused'}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-2 border-t border-slate-100 pt-3 dark:border-white/6">
                    <button
                      type="button"
                      onClick={() => handleTogglePause(rule)}
                      disabled={toggleLoading === rule.id}
                      className={`${rule.is_active ? amberToggle : emeraldToggle} h-9 flex-1 justify-center ${adminFocus}`}
                    >
                      {rule.is_active ? <Pause size={13} strokeWidth={2.2} aria-hidden="true" /> : <Play size={13} strokeWidth={2.2} aria-hidden="true" />}
                      {toggleLoading === rule.id ? '…' : rule.is_active ? 'Pause' : 'Resume'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteRule(rule)}
                      className={`${adminDangerBtn} h-9 flex-1 justify-center ${adminFocus}`}
                    >
                      <Trash2 size={13} strokeWidth={2} aria-hidden="true" />
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className={`${adminCard} hidden overflow-hidden sm:block`}>
            <div className="overflow-x-auto">
              <table className="w-full min-w-205 text-sm">
                <thead className="border-b border-slate-200 bg-slate-50/80 dark:border-white/[0.07] dark:bg-white/2">
                  <tr>
                    <th className={headCell}>Name</th>
                    <th className={headCell}>Level</th>
                    <th className={headCell}>Target</th>
                    <th className={headCell}>Markup</th>
                    <th className={headCell}>Priority</th>
                    <th className={headCell}>Status</th>
                    <th className={`${headCell} text-right`}>Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                  {rules.map((rule) => {
                    const levelMeta = LEVEL_META[rule.level] ?? { label: rule.level, chip: NEUTRAL_CHIP };
                    return (
                      <tr
                        key={rule.id}
                        className={`transition-colors hover:bg-slate-50/80 dark:hover:bg-white/2 ${rule.is_active ? '' : 'opacity-60'}`}
                      >
                        <td className={`${cell} text-xs font-semibold text-slate-900 dark:text-[#eef1f7]`}>{rule.name}</td>
                        <td className={cell}>
                          <span className={`inline-flex rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] ${levelMeta.chip}`}>
                            {levelMeta.label}
                          </span>
                        </td>
                        <td className={`${cell} text-xs text-slate-600 dark:text-[#9aa3b5]`}>{ruleTarget(rule)}</td>
                        <td className={`${cell} font-mono text-xs font-semibold tabular-nums text-primary dark:text-[#9cc2ff]`}>
                          {markupSummary(rule)}
                        </td>
                        <td className={`${cell} font-mono text-xs font-medium tabular-nums text-slate-700 dark:text-[#c3cbdb]`}>
                          {rule.priority}
                        </td>
                        <td className={cell}>
                          <span
                            className={`inline-flex rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] ${
                              rule.is_active
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-[#3ee6b4]/25 dark:bg-[#3ee6b4]/10 dark:text-[#7ff0cd]'
                                : NEUTRAL_CHIP
                            }`}
                          >
                            {rule.is_active ? 'Active' : 'Paused'}
                          </span>
                        </td>
                        <td className={`${cell} text-right`}>
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleTogglePause(rule)}
                              disabled={toggleLoading === rule.id}
                              className={`${rule.is_active ? amberToggle : emeraldToggle} ${adminFocus}`}
                            >
                              {rule.is_active ? <Pause size={12} strokeWidth={2.2} aria-hidden="true" /> : <Play size={12} strokeWidth={2.2} aria-hidden="true" />}
                              {toggleLoading === rule.id ? '…' : rule.is_active ? 'Pause' : 'Resume'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteRule(rule)}
                              aria-label={`Delete rule ${rule.name}`}
                              className={`${adminFocus} inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:text-[#6b7386] dark:hover:bg-[#ff5a52]/10 dark:hover:text-[#ff7f76]`}
                            >
                              <Trash2 size={14} strokeWidth={2} aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      <Modal
        open={deleteRule !== null}
        onClose={() => setDeleteRule(null)}
        labelledBy="delete-rule-title"
        showClose={false}
        panelClassName={`${modalPanel} max-w-sm`}
      >
        {deleteRule && (
          <>
            <div className="mb-5 flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-600 dark:border-[#ff5a52]/25 dark:bg-[#ff5a52]/10 dark:text-[#ff7f76]">
                <Trash2 size={18} strokeWidth={2} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2 id="delete-rule-title" className="text-sm font-semibold text-slate-900 dark:text-[#eef1f7]">
                  Delete markup rule?
                </h2>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-500 dark:text-[#8a94a8]">
                  <span className="font-semibold text-slate-900 dark:text-[#eef1f7]">{deleteRule.name}</span> ({markupSummary(deleteRule)})
                  will be removed. Prices fall back to the next matching rule.
                </p>
              </div>
            </div>
            <div className="flex gap-2.5">
              <button type="button" onClick={() => setDeleteRule(null)} disabled={deleteLoading} className={`${adminGhostBtn} h-10 flex-1 ${adminFocus}`}>
                Cancel
              </button>
              <button type="button" onClick={handleDelete} disabled={deleteLoading} className={`${roseBtn} flex-1 ${adminFocus}`}>
                <Trash2 size={14} strokeWidth={2} aria-hidden="true" />
                {deleteLoading ? 'Deleting…' : 'Delete rule'}
              </button>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}
