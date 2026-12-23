'use client';

import Image from 'next/image';

import { useState, useEffect } from 'react';
import {
  AlertTriangle,
  Check,
  ChevronLeft,
  ChevronRight,
  Code2,
  Copy,
  Globe,
  Inbox,
  RefreshCw,
  Search,
  Smartphone,
  Trash2,
  X,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { adminApi, adminOtpApi, OTPOrder } from '@/lib/api';
import { formatCurrency, formatDate, getStatusColor } from '@/lib/utils';
import Modal from '@/components/ui/Modal';
import {
  AdminEmpty,
  AdminPageHeader,
  AdminSkeleton,
  AdminTabs,
  adminCard,
  adminField,
  adminFocus,
  adminGhostBtn,
  adminPrimaryBtn,
} from '@/components/admin/ui/Kit';

interface Order {
  id: string;
  user_email: string;
  service_id?: number | null;
  service_external_id?: number | null;
  service_name: string;
  link: string;
  quantity: number;
  charge: string;
  profit: string;
  status: string;
  source?: string;
  start_count?: number | null;
  remains?: number | null;
  service_has_refill?: boolean;
  provider_order_id?: string;
  created_at: string;
}

const STATUS_LIST = ['All', 'pending', 'processing', 'in_progress', 'completed', 'partial', 'canceled', 'failed'];
const SOURCE_OPTIONS: Array<{ value: 'all' | 'web' | 'api'; label: string; icon?: typeof Globe }> = [
  { value: 'all', label: 'All channels' },
  { value: 'web', label: 'Web', icon: Globe },
  { value: 'api', label: 'API', icon: Code2 },
];
const OTP_STATUS_LIST = ['All', 'RECEIVED', 'PENDING', 'EXPIRED', 'CANCELED'];

const ACTIVE_STATUSES = ['pending', 'processing', 'in_progress'];

const cell = 'px-3 py-3 align-middle';
const headCell =
  'px-3 py-3 text-left font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500 dark:text-[#8a94a8]';

const emeraldBtn =
  'inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-600 px-3.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-emerald-500 dark:hover:bg-emerald-400 dark:text-[#04140f]';
const roseBtn =
  'inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-xl bg-rose-600 px-3.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#ff5a52] dark:hover:bg-[#ff6e67]';
const amberBtn =
  'inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3.5 text-xs font-semibold text-amber-800 transition-colors hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#ffcf6b]/30 dark:bg-[#ffcf6b]/10 dark:text-[#ffcf6b] dark:hover:bg-[#ffcf6b]/16';
const amberSolidBtn =
  'inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-xl bg-amber-600 px-3.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#ffcf6b] dark:text-[#1a1305] dark:hover:bg-[#ffd98a]';

const iconBtn = `${adminFocus} inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg transition-colors disabled:cursor-not-allowed disabled:opacity-50`;
const iconBlue = 'text-primary hover:bg-blue-50 dark:text-[#8ab4ff] dark:hover:bg-[#3d6bff]/12';
const iconEmerald = 'text-emerald-600 hover:bg-emerald-50 dark:text-[#3ee6b4] dark:hover:bg-[#3ee6b4]/10';
const iconRose = 'text-rose-600 hover:bg-rose-50 dark:text-[#ff7f76] dark:hover:bg-[#ff5a52]/10';
const iconMuted = 'text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:text-[#6b7386] dark:hover:bg-[#ff5a52]/10 dark:hover:text-[#ff7f76]';

const modalPanel =
  'max-h-[calc(100dvh-2rem)] w-full overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 text-slate-900 shadow-[0_32px_80px_-24px_rgba(15,23,42,0.4)] sm:p-6 dark:border-white/9 dark:bg-[#0d111c] dark:text-[#eef1f7] dark:shadow-[0_32px_80px_-24px_rgba(0,0,0,0.85)]';
const infoBox =
  'space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs dark:border-white/[0.07] dark:bg-[#121828]/60';
const infoLabel = 'shrink-0 text-slate-500 dark:text-[#8a94a8]';
const infoValue = 'min-w-0 font-semibold text-slate-900 dark:text-[#eef1f7]';

function otpStatusClass(status: string): string {
  switch (status?.toUpperCase()) {
    case 'RECEIVED':
    case 'COMPLETED':
      return 'status-pill status-completed';
    case 'PENDING':
      return 'status-pill status-pending';
    case 'CANCELED':
    case 'CANCELLED':
    case 'REFUNDED':
      return 'status-pill status-canceled';
    default:
      return 'status-pill border border-slate-200 bg-slate-100 text-slate-500 dark:border-white/8 dark:bg-white/5 dark:text-[#8a94a8]';
  }
}

function CountryFlag({
  code,
  name,
  className = 'h-3.5 w-5',
}: {
  code: string;
  name?: string;
  className?: string;
}) {
  const [imgError, setImgError] = useState(false);
  const lc = (code || '').toLowerCase();

  if (imgError || !code) {
    return (
      <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase text-slate-700 dark:bg-white/6 dark:text-[#c3cbdb]">
        {code}
      </span>
    );
  }

  return (
    <Image
      src={`/flags/${lc}.svg`}
      alt={name || code}
      width={20}
      height={14}
      onError={() => setImgError(true)}
      className={`${className} shrink-0 rounded-xs border border-slate-200/80 object-cover shadow-2xs dark:border-white/12`}
      loading="lazy"
      unoptimized
    />
  );
}

function FilterPills({
  value,
  onChange,
  options,
  label,
}: {
  value: string;
  onChange: (value: string) => void;
  options: Array<{ value: string; label: string }>;
  label: string;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-1.5">
      {options.map((opt) => {
        const selected = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(opt.value)}
            className={`inline-flex h-8 shrink-0 cursor-pointer items-center rounded-lg px-2.5 text-[11px] font-semibold capitalize transition-colors ${adminFocus} ${
              selected
                ? 'bg-slate-900 text-white dark:bg-white dark:text-[#0a0e19]'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:border-white/8 dark:bg-white/3 dark:text-[#9aa3b5] dark:hover:bg-white/[0.07] dark:hover:text-white'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

function Pagination({
  page,
  pages,
  total,
  unit,
  onPrev,
  onNext,
}: {
  page: number;
  pages: number;
  total: number;
  unit: string;
  onPrev: () => void;
  onNext: () => void;
}) {
  if (pages <= 1) return null;
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-500 dark:text-[#8a94a8]">
        Page {page} of {pages} · {total.toLocaleString()} {unit}
      </p>
      <div className="flex gap-2">
        <button type="button" onClick={onPrev} disabled={page <= 1} className={`${adminGhostBtn} ${adminFocus}`}>
          <ChevronLeft size={14} strokeWidth={2.2} aria-hidden="true" />
          Previous
        </button>
        <button type="button" onClick={onNext} disabled={page >= pages} className={`${adminGhostBtn} ${adminFocus}`}>
          Next
          <ChevronRight size={14} strokeWidth={2.2} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export default function AdminOrdersPage() {
  const { token } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [sourceFilter, setSourceFilter] = useState<'all' | 'web' | 'api'>('all');
  const [search, setSearch] = useState('');
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const PAGE_SIZE = 50;
  const [actionResult, setActionResult] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [completeLoading, setCompleteLoading] = useState<string | null>(null);
  const [refillLoading, setRefillLoading] = useState<string | null>(null);
  const [refreshLoading, setRefreshLoading] = useState<string | null>(null);
  const [selectedOrders, setSelectedOrders] = useState<Set<string>>(new Set());
  const [bulkActionLoading, setBulkActionLoading] = useState(false);
  const [bulkCompleteOpen, setBulkCompleteOpen] = useState(false);

  const [cancelModalOrder, setCancelModalOrder] = useState<Order | null>(null);
  const [cancelBulkOpen, setCancelBulkOpen] = useState(false);
  const [cancelLoading, setCancelLoading] = useState(false);
  const [upstreamErrorWarning, setUpstreamErrorWarning] = useState<string | null>(null);

  const [smmCompleteConfirmOrder, setSmmCompleteConfirmOrder] = useState<Order | null>(null);
  const [otpCompleteConfirmOrder, setOtpCompleteConfirmOrder] = useState<OTPOrder | null>(null);

  const [verticalTab, setVerticalTab] = useState<'smm' | 'otp'>('smm');

  const [otpOrders, setOtpOrders] = useState<OTPOrder[]>([]);
  const [otpTotal, setOtpTotal] = useState(0);
  const [otpLoading, setOtpLoading] = useState(false);
  const [otpSearch, setOtpSearch] = useState('');
  const [otpStatusFilter, setOtpStatusFilter] = useState('All');
  const [otpPage, setOtpPage] = useState(1);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [otpSyncLoading, setOtpSyncLoading] = useState<string | null>(null);
  const [otpSyncAllLoading, setOtpSyncAllLoading] = useState(false);
  const [otpCompleteLoading, setOtpCompleteLoading] = useState<string | null>(null);
  const [otpDeleteConfirm, setOtpDeleteConfirm] = useState<string | null>(null);
  const [otpDeleteLoading, setOtpDeleteLoading] = useState(false);
  const [otpCancelModalOrder, setOtpCancelModalOrder] = useState<OTPOrder | null>(null);
  const [otpCancelLoading, setOtpCancelLoading] = useState(false);
  const [otpUpstreamErrorWarning, setOtpUpstreamErrorWarning] = useState<string | null>(null);

  useEffect(() => {
    if (token) loadOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, statusFilter, sourceFilter, search, offset]);

  useEffect(() => {
    if (token) loadOtpOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, otpPage, otpStatusFilter, otpSearch]);

  useEffect(() => {
    if (actionResult) {
      const timer = setTimeout(() => setActionResult(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [actionResult]);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  async function loadOtpOrders() {
    if (!token) return;
    setOtpLoading(true);
    const result = await adminOtpApi.getOrders(
      {
        page: otpPage,
        status: otpStatusFilter === 'All' ? undefined : otpStatusFilter || undefined,
        search: otpSearch || undefined,
      },
      token
    );
    if (result.data) {
      setOtpOrders(result.data.results || []);
      setOtpTotal(result.data.count || 0);
    }
    setOtpLoading(false);
  }

  const handleSyncOtpOrder = async (orderId: string) => {
    if (!token) return;
    setOtpSyncLoading(orderId);
    const result = await adminOtpApi.syncOrder(orderId, token);
    setOtpSyncLoading(null);
    if (result.data) {
      const updated = result.data.order;
      setOtpOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      setActionResult({
        type: 'success',
        message: result.data.message || 'OTP Order synced with ZapOTP successfully',
      });
      window.dispatchEvent(new CustomEvent('admin-notifications-refresh'));
    } else {
      setActionResult({ type: 'error', message: result.error || 'Failed to sync with ZapOTP' });
    }
  };

  const handleSyncAllActiveOtpOrders = async () => {
    if (!token) return;
    const pendingOrders = otpOrders.filter((o) => o.status === 'PENDING');
    if (pendingOrders.length === 0) {
      setActionResult({ type: 'success', message: 'No pending virtual numbers to sync' });
      return;
    }
    setOtpSyncAllLoading(true);
    let syncedCount = 0;
    for (const ord of pendingOrders) {
      try {
        const res = await adminOtpApi.syncOrder(ord.id, token);
        if (res.data?.order) {
          setOtpOrders((prev) => prev.map((o) => (o.id === ord.id ? res.data!.order : o)));
          syncedCount++;
        }
      } catch {
        // continue
      }
    }
    setOtpSyncAllLoading(false);
    setActionResult({
      type: 'success',
      message: `Checked ${pendingOrders.length} active number(s) with ZapOTP. Synced ${syncedCount} order(s).`,
    });
    window.dispatchEvent(new CustomEvent('admin-notifications-refresh'));
  };

  const handleCompleteOtpOrder = async (orderId: string) => {
    if (!token) return;
    setOtpCompleteLoading(orderId);
    const result = await adminOtpApi.completeOrder(orderId, token);
    setOtpCompleteLoading(null);
    if (result.data) {
      const updated = result.data.order;
      setOtpOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      setActionResult({ type: 'success', message: 'Order marked as completed (Received)' });
      window.dispatchEvent(new CustomEvent('admin-notifications-refresh'));
    } else {
      setActionResult({ type: 'error', message: result.error || 'Failed to complete order' });
    }
  };

  const handleOpenOtpCancelModal = (order: OTPOrder) => {
    setOtpCancelModalOrder(order);
    setOtpUpstreamErrorWarning(null);
  };

  const handleExecuteOtpCancel = async (force: boolean = false, refund: boolean = true) => {
    if (!token || !otpCancelModalOrder) return;
    setOtpCancelLoading(true);

    const res = await adminOtpApi.cancelRefundOrder(otpCancelModalOrder.id, token, force, refund);
    setOtpCancelLoading(false);

    if (res.error) {
      if (force) {
        setActionResult({ type: 'error', message: res.error });
        setOtpCancelModalOrder(null);
      } else {
        setOtpUpstreamErrorWarning(res.error);
      }
    } else {
      const updated = res.data?.order;
      if (updated) {
        setOtpOrders((prev) => prev.map((o) => (o.id === otpCancelModalOrder.id ? updated : o)));
      }
      setActionResult({
        type: 'success',
        message:
          res.data?.message ||
          (refund
            ? `Order #${otpCancelModalOrder.id.slice(0, 8).toUpperCase()} canceled and refunded`
            : `Order #${otpCancelModalOrder.id.slice(0, 8).toUpperCase()} canceled without refund`),
      });
      setOtpCancelModalOrder(null);
      window.dispatchEvent(new CustomEvent('admin-notifications-refresh'));
    }
  };

  const handleDeleteOtpOrder = async (orderId: string) => {
    if (!token) return;
    setOtpDeleteLoading(true);
    const result = await adminOtpApi.deleteOrder(orderId, token);
    setOtpDeleteLoading(false);
    setOtpDeleteConfirm(null);
    if (result.data) {
      setOtpOrders((prev) => prev.filter((o) => o.id !== orderId));
      setOtpTotal((prev) => Math.max(0, prev - 1));
      setActionResult({ type: 'success', message: 'Virtual number order deleted' });
      window.dispatchEvent(new CustomEvent('admin-notifications-refresh'));
    } else {
      setActionResult({ type: 'error', message: result.error || 'Failed to delete order' });
    }
  };

  async function loadOrders() {
    if (!token) return;
    setLoading(true);
    const result = await adminApi.getOrders(token, {
      status: statusFilter === 'All' ? undefined : statusFilter,
      source: sourceFilter === 'all' ? undefined : sourceFilter,
      search: search || undefined,
      limit: PAGE_SIZE,
      offset,
    });
    if (result.data) {
      const data = result.data as { orders: Order[]; total: number };
      setOrders(data.orders || []);
      setTotal(data.total || 0);
    }
    setLoading(false);
    setSelectedOrders(new Set());
  }

  const handleDeleteOrder = async (orderId: string) => {
    if (!token) return;
    setDeleteLoading(true);
    const result = await adminApi.deleteOrder(orderId, token);
    setDeleteLoading(false);
    setDeleteConfirm(null);
    if (result.data) {
      setOrders((prev) => prev.filter((o) => o.id !== orderId));
      setTotal((prev) => prev - 1);
      setActionResult({ type: 'success', message: 'Order deleted' });
      window.dispatchEvent(new CustomEvent('admin-notifications-refresh'));
    } else {
      setActionResult({ type: 'error', message: result.error || 'Failed to delete' });
    }
  };

  const handleMarkCompleted = async (orderId: string) => {
    if (!token) return;
    setCompleteLoading(orderId);
    const result = await adminApi.markOrderCompleted(orderId, token);
    setCompleteLoading(null);
    if (result.data) {
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status: 'completed' } : o)));
      setActionResult({ type: 'success', message: 'Order marked as completed' });
      window.dispatchEvent(new CustomEvent('admin-notifications-refresh'));
    } else {
      setActionResult({ type: 'error', message: result.error || 'Failed to mark order' });
    }
  };

  const handleRefill = async (orderId: string) => {
    if (!token) return;
    setRefillLoading(orderId);
    const result = await adminApi.refillOrder(orderId, token);
    setRefillLoading(null);
    if (result.data) {
      const data = result.data as { message?: string };
      setActionResult({ type: 'success', message: data.message || 'Refill requested' });
    } else {
      setActionResult({ type: 'error', message: result.error || 'Failed to refill' });
    }
  };

  const handleForceRefresh = async (orderId: string) => {
    if (!token) return;
    setRefreshLoading(orderId);
    const result = await adminApi.checkOrderStatus([orderId], token);
    setRefreshLoading(null);
    if (result.data) {
      const data = result.data as { updated: number; skipped: number; errors: string[] };
      if (data.updated > 0) {
        setActionResult({ type: 'success', message: 'Status updated from provider' });
        loadOrders();
      } else if (data.errors?.length > 0) {
        setActionResult({ type: 'error', message: data.errors[0] });
      } else {
        setActionResult({ type: 'success', message: 'Status already up-to-date' });
      }
    } else {
      setActionResult({ type: 'error', message: result.error || 'Failed to refresh' });
    }
  };

  const handleOpenCancelModal = (order: Order) => {
    setCancelModalOrder(order);
    setUpstreamErrorWarning(null);
  };

  const handleExecuteCancel = async (force: boolean = false, refund: boolean = true) => {
    if (!token || !cancelModalOrder) return;
    setCancelLoading(true);

    const res = await adminApi.cancelRefundOrders([cancelModalOrder.id], token, force, refund);
    setCancelLoading(false);

    if (res.error) {
      if (force) {
        setActionResult({ type: 'error', message: res.error });
        setCancelModalOrder(null);
      } else {
        setUpstreamErrorWarning(res.error);
      }
      return;
    } else {
      const data = res.data as { refunded?: number; canceled?: number; errors?: string[] };
      if (refund && data?.refunded && data.refunded > 0) {
        setActionResult({
          type: 'success',
          message: `Order #${cancelModalOrder.id.slice(0, 8).toUpperCase()} canceled & ₦${parseFloat(cancelModalOrder.charge).toLocaleString()} refunded`,
        });
      } else if (!refund) {
        setActionResult({
          type: 'success',
          message: `Order #${cancelModalOrder.id.slice(0, 8).toUpperCase()} canceled without refund`,
        });
      } else if (data?.errors && data.errors.length > 0) {
        setUpstreamErrorWarning(data.errors[0]);
        return;
      } else {
        setActionResult({
          type: 'success',
          message: refund ? 'Order canceled & refunded' : 'Order canceled without refund',
        });
      }
      setCancelModalOrder(null);
      loadOrders();
      window.dispatchEvent(new CustomEvent('admin-notifications-refresh'));
    }
  };

  const handleBulkCancelRefund = async (force: boolean = false) => {
    if (!token || selectedOrders.size === 0) return;
    setBulkActionLoading(true);
    const orderIds = Array.from(selectedOrders);
    const res = await adminApi.cancelRefundOrders(orderIds, token, force);
    setBulkActionLoading(false);
    setCancelBulkOpen(false);

    if (res.data) {
      const data = res.data as { refunded?: number; errors?: string[] };
      if (data.refunded && data.refunded > 0) {
        setActionResult({
          type: 'success',
          message: `Successfully canceled & refunded ${data.refunded} order(s)`,
        });
        loadOrders();
        window.dispatchEvent(new CustomEvent('admin-notifications-refresh'));
      } else if (data.errors && data.errors.length > 0) {
        setActionResult({ type: 'error', message: data.errors.join('; ') });
      }
    } else {
      setActionResult({ type: 'error', message: res.error || 'Failed to cancel orders' });
    }
  };

  const toggleSelectAll = () => {
    setSelectedOrders(selectedOrders.size === orders.length ? new Set() : new Set(orders.map((o) => o.id)));
  };

  const toggleSelectOrder = (id: string) => {
    const s = new Set(selectedOrders);
    if (s.has(id)) {
      s.delete(id);
    } else {
      s.add(id);
    }
    setSelectedOrders(s);
  };

  const handleBulkRefresh = async () => {
    if (!token || selectedOrders.size === 0) return;
    setBulkActionLoading(true);
    const result = await adminApi.checkOrderStatus(Array.from(selectedOrders), token);
    setBulkActionLoading(false);
    if (result.data) {
      const data = result.data as { updated: number; skipped: number; errors: string[] };
      setActionResult({
        type: 'success',
        message: `Updated ${data.updated} orders. Skipped ${data.skipped}.` + (data.errors?.length ? ` (${data.errors.length} errors)` : ''),
      });
      setSelectedOrders(new Set());
      loadOrders();
    } else {
      setActionResult({ type: 'error', message: result.error || 'Bulk refresh failed' });
    }
  };

  const executeBulkMarkCompleted = async () => {
    if (!token || selectedOrders.size === 0) return;
    setBulkCompleteOpen(false);
    setBulkActionLoading(true);
    let ok = 0;
    let fail = 0;
    for (const id of Array.from(selectedOrders)) {
      const res = await adminApi.markOrderCompleted(id, token);
      if (res.data) {
        ok++;
      } else {
        fail++;
      }
    }
    setBulkActionLoading(false);
    if (ok > 0) {
      setActionResult({ type: 'success', message: `Marked ${ok} completed.${fail > 0 ? ` Failed: ${fail}` : ''}` });
      setSelectedOrders(new Set());
      loadOrders();
    } else {
      setActionResult({ type: 'error', message: `Failed to mark orders (${fail} failed)` });
    }
  };

  const statusOptions = STATUS_LIST.map((s) => ({
    value: s,
    label: s === 'All' ? 'All statuses' : s.replace('_', ' '),
  }));
  const otpStatusOptions = OTP_STATUS_LIST.map((s) => ({
    value: s,
    label: s === 'All' ? 'All statuses' : s.toLowerCase(),
  }));

  const totalPages = Math.ceil(total / PAGE_SIZE);
  const currentPage = Math.floor(offset / PAGE_SIZE) + 1;
  const otpTotalPages = Math.ceil(otpTotal / 20);

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Orders"
        description={
          verticalTab === 'smm'
            ? `${total.toLocaleString()} SMM orders across every channel.`
            : `${otpTotal.toLocaleString()} virtual number rentals.`
        }
        actions={
          <button
            type="button"
            onClick={verticalTab === 'smm' ? loadOrders : loadOtpOrders}
            className={`${adminGhostBtn} ${adminFocus}`}
          >
            <RefreshCw size={14} strokeWidth={2.1} aria-hidden="true" />
            Refresh
          </button>
        }
      />

      <AdminTabs
        label="Order type"
        value={verticalTab}
        onChange={setVerticalTab}
        tabs={[
          { id: 'smm', label: 'SMM boosts', icon: Globe, count: total },
          { id: 'otp', label: 'Virtual numbers', icon: Smartphone, count: otpTotal },
        ]}
      />

      {actionResult && (
        <div
          role="status"
          className={`flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-xs font-medium ${
            actionResult.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-[#3ee6b4]/25 dark:bg-[#3ee6b4]/10 dark:text-[#7ff0cd]'
              : 'border-rose-200 bg-rose-50 text-rose-700 dark:border-[#ff5a52]/25 dark:bg-[#ff5a52]/10 dark:text-[#ffb3ad]'
          }`}
        >
          <span className="min-w-0 wrap-break-word">{actionResult.message}</span>
          <button
            type="button"
            onClick={() => setActionResult(null)}
            aria-label="Dismiss message"
            className="shrink-0 cursor-pointer rounded-md p-0.5 opacity-70 transition-opacity hover:opacity-100"
          >
            <X size={13} strokeWidth={2.2} aria-hidden="true" />
          </button>
        </div>
      )}

      {verticalTab === 'smm' ? (
        <>
          <div className={`${adminCard} space-y-3 p-3.5`}>
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <div className="relative min-w-0 flex-1">
                <Search
                  size={14}
                  strokeWidth={2}
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-[#6b7386]"
                />
                <input
                  type="text"
                  placeholder="Search by user, service, or order ID..."
                  aria-label="Search SMM orders"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setOffset(0);
                  }}
                  className={`${adminField} pl-9`}
                />
              </div>
              <div
                role="group"
                aria-label="Order channel"
                className="flex w-fit shrink-0 gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-white/[0.07] dark:bg-white/3"
              >
                {SOURCE_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  const selected = sourceFilter === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => {
                        setSourceFilter(opt.value);
                        setOffset(0);
                      }}
                      className={`inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-[11px] font-semibold transition-colors ${adminFocus} ${
                        selected
                          ? 'bg-white text-slate-900 shadow-xs dark:bg-white/10 dark:text-white'
                          : 'text-slate-500 hover:text-slate-900 dark:text-[#9aa3b5] dark:hover:text-white'
                      }`}
                    >
                      {Icon && <Icon size={12} strokeWidth={2} aria-hidden="true" />}
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
            <FilterPills
              label="Filter SMM orders by status"
              value={statusFilter}
              onChange={(v) => {
                setStatusFilter(v);
                setOffset(0);
              }}
              options={statusOptions}
            />
          </div>

          {selectedOrders.size > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary/25 bg-blue-50/60 p-3.5 dark:border-[#3d6bff]/30 dark:bg-[#3d6bff]/10">
              <p className="text-xs font-semibold text-primary dark:text-[#9cc2ff]">
                {selectedOrders.size} order{selectedOrders.size === 1 ? '' : 's'} selected
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleBulkRefresh}
                  disabled={bulkActionLoading}
                  className={`${adminPrimaryBtn} ${adminFocus}`}
                >
                  {bulkActionLoading ? (
                    <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  ) : (
                    <RefreshCw size={14} strokeWidth={2.1} aria-hidden="true" />
                  )}
                  Sync status
                </button>
                <button
                  type="button"
                  onClick={() => setBulkCompleteOpen(true)}
                  disabled={bulkActionLoading}
                  className={`${emeraldBtn} ${adminFocus}`}
                >
                  <Check size={14} strokeWidth={2.2} aria-hidden="true" />
                  Mark completed
                </button>
                <button
                  type="button"
                  onClick={() => setCancelBulkOpen(true)}
                  disabled={bulkActionLoading}
                  className={`${roseBtn} ${adminFocus}`}
                >
                  <X size={14} strokeWidth={2.2} aria-hidden="true" />
                  Cancel &amp; refund ({selectedOrders.size})
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedOrders(new Set())}
                  disabled={bulkActionLoading}
                  className={`${adminGhostBtn} ${adminFocus}`}
                >
                  Deselect all
                </button>
              </div>
            </div>
          )}

          {loading ? (
            <AdminSkeleton rows={6} className="h-14" />
          ) : orders.length === 0 ? (
            <div className={`${adminCard} p-5`}>
              <AdminEmpty
                icon={Inbox}
                title="No orders found"
                hint="Try a different status, channel, or search term."
              />
            </div>
          ) : (
            <>
              <div className="space-y-3 sm:hidden">
                {orders.map((order) => {
                  const selected = selectedOrders.has(order.id);
                  return (
                    <div
                      key={order.id}
                      className={`${adminCard} space-y-3 p-4 transition-colors ${
                        selected ? 'border-primary/35 dark:border-[#3d6bff]/40' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2">
                          <input
                            type="checkbox"
                            aria-label={`Select order ${order.id.slice(0, 8)}`}
                            className="h-4 w-4 shrink-0 rounded border-slate-300 text-primary focus:ring-primary dark:border-white/20 dark:bg-white/4"
                            checked={selected}
                            onChange={() => toggleSelectOrder(order.id)}
                          />
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <p className="font-mono text-sm font-semibold text-slate-900 dark:text-[#eef1f7]">
                                {order.id.slice(0, 8).toUpperCase()}
                              </p>
                              {order.source === 'api' && (
                                <span className="rounded border border-cyan-200 bg-cyan-50 px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-cyan-700 dark:border-[#5ad8ff]/25 dark:bg-[#5ad8ff]/10 dark:text-[#8fe6ff]">
                                  API
                                </span>
                              )}
                            </div>
                            <p className="truncate text-[11px] text-slate-500 dark:text-[#8a94a8]">{order.user_email}</p>
                          </div>
                        </div>
                        <span className={`status-pill shrink-0 ${getStatusColor(order.status)}`}>
                          {order.status.replace('_', ' ')}
                        </span>
                      </div>

                      <div>
                        {(order.service_id || order.service_external_id) && (
                          <div className="mb-1 flex flex-wrap items-center gap-1.5">
                            {order.service_id && (
                              <span className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-700 dark:border-white/8 dark:bg-white/5 dark:text-[#c3cbdb]">
                                #{order.service_id}
                              </span>
                            )}
                            {order.service_external_id && (
                              <span className="font-mono text-[10px] font-medium text-slate-400 dark:text-[#6b7386]">
                                upstream #{order.service_external_id}
                              </span>
                            )}
                          </div>
                        )}
                        <p className="line-clamp-2 text-xs font-medium leading-snug text-slate-700 dark:text-[#c3cbdb]">
                          {order.service_name}
                        </p>
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        <div className="rounded-xl border border-slate-100 bg-slate-50 p-2.5 text-center dark:border-white/5 dark:bg-white/3">
                          <p className="mb-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-slate-500 dark:text-[#8a94a8]">
                            Qty
                          </p>
                          <p className="text-xs font-semibold tabular-nums text-slate-900 dark:text-[#eef1f7]">
                            {order.quantity.toLocaleString()}
                          </p>
                        </div>
                        <div className="rounded-xl border border-blue-100 bg-blue-50 p-2.5 text-center dark:border-[#3d6bff]/20 dark:bg-[#3d6bff]/10">
                          <p className="mb-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-slate-500 dark:text-[#8ab4ff]">
                            Charge
                          </p>
                          <p className="text-xs font-semibold tabular-nums text-primary dark:text-[#9cc2ff]">
                            {formatCurrency(order.charge)}
                          </p>
                        </div>
                        <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-2.5 text-center dark:border-[#3ee6b4]/20 dark:bg-[#3ee6b4]/10">
                          <p className="mb-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-slate-500 dark:text-[#3ee6b4]">
                            Profit
                          </p>
                          <p className="text-xs font-semibold tabular-nums text-emerald-700 dark:text-[#7ff0cd]">
                            {formatCurrency(order.profit)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5 dark:border-white/5">
                        <span className="text-[10px] text-slate-400 dark:text-[#6b7386]">{formatDate(order.created_at)}</span>
                        <div className="flex items-center gap-1">
                          {ACTIVE_STATUSES.includes(order.status) && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleForceRefresh(order.id)}
                                disabled={refreshLoading === order.id}
                                className={`${iconBtn} ${iconBlue}`}
                                title="Force refresh"
                                aria-label="Force refresh"
                              >
                                {refreshLoading === order.id ? (
                                  <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
                                ) : (
                                  <RefreshCw size={15} strokeWidth={2} aria-hidden="true" />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => setSmmCompleteConfirmOrder(order)}
                                disabled={completeLoading === order.id}
                                className={`${iconBtn} ${iconEmerald}`}
                                title="Mark completed"
                                aria-label="Mark completed"
                              >
                                {completeLoading === order.id ? (
                                  <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
                                ) : (
                                  <Check size={15} strokeWidth={2.2} aria-hidden="true" />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleOpenCancelModal(order)}
                                className={`${iconBtn} ${iconRose}`}
                                title="Cancel & refund"
                                aria-label="Cancel and refund"
                              >
                                <X size={15} strokeWidth={2.2} aria-hidden="true" />
                              </button>
                            </>
                          )}
                          {order.service_has_refill && order.status === 'completed' && (
                            <button
                              type="button"
                              onClick={() => handleRefill(order.id)}
                              disabled={refillLoading === order.id}
                              className={`${iconBtn} ${iconBlue}`}
                              title="Refill"
                              aria-label="Refill"
                            >
                              {refillLoading === order.id ? (
                                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
                              ) : (
                                <RefreshCw size={15} strokeWidth={2} aria-hidden="true" />
                              )}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setDeleteConfirm(order.id)}
                            className={`${iconBtn} ${iconMuted}`}
                            title="Delete"
                            aria-label="Delete order"
                          >
                            <Trash2 size={15} strokeWidth={2} aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className={`${adminCard} hidden overflow-hidden sm:block`}>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-245 text-sm">
                    <thead className="border-b border-slate-200 bg-slate-50/80 dark:border-white/[0.07] dark:bg-white/2">
                      <tr>
                        <th className="w-12 px-4 py-3">
                          <input
                            type="checkbox"
                            aria-label="Select all orders on page"
                            className="h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary dark:border-white/20 dark:bg-white/4"
                            checked={orders.length > 0 && selectedOrders.size === orders.length}
                            onChange={toggleSelectAll}
                          />
                        </th>
                        <th className={headCell}>ID</th>
                        <th className={headCell}>User</th>
                        <th className={headCell}>Service</th>
                        <th className={headCell}>Qty</th>
                        <th className={headCell}>Charge</th>
                        <th className={headCell}>Profit</th>
                        <th className={headCell}>Status</th>
                        <th className={headCell}>Provider</th>
                        <th className={headCell}>Date</th>
                        <th className={`${headCell} text-right`}>Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                      {orders.map((order) => {
                        const selected = selectedOrders.has(order.id);
                        return (
                          <tr
                            key={order.id}
                            className={`group transition-colors ${
                              selected
                                ? 'bg-blue-50/60 dark:bg-[#3d6bff]/10'
                                : 'hover:bg-slate-50/80 dark:hover:bg-white/2'
                            }`}
                          >
                            <td className={cell}>
                              <input
                                type="checkbox"
                                aria-label={`Select order ${order.id.slice(0, 8)}`}
                                className="h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary dark:border-white/20 dark:bg-white/4"
                                checked={selected}
                                onChange={() => toggleSelectOrder(order.id)}
                              />
                            </td>
                            <td className={cell}>
                              <div className="flex items-center gap-1.5">
                                <span
                                  className="font-mono text-xs font-semibold text-slate-700 dark:text-[#c3cbdb]"
                                  title={order.id}
                                >
                                  {order.id.slice(0, 8).toUpperCase()}
                                </span>
                                {order.source === 'api' && (
                                  <span className="rounded border border-cyan-200 bg-cyan-50 px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-cyan-700 dark:border-[#5ad8ff]/25 dark:bg-[#5ad8ff]/10 dark:text-[#8fe6ff]">
                                    API
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className={cell}>
                              <span className="block max-w-32 truncate text-xs text-slate-600 dark:text-[#9aa3b5]" title={order.user_email}>
                                {order.user_email}
                              </span>
                            </td>
                            <td className={cell}>
                              <div className="min-w-0 max-w-44">
                                {(order.service_id || order.service_external_id) && (
                                  <div className="mb-1 flex flex-wrap items-center gap-1.5">
                                    {order.service_id && (
                                      <span className="shrink-0 rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-700 dark:border-white/8 dark:bg-white/5 dark:text-[#c3cbdb]">
                                        #{order.service_id}
                                      </span>
                                    )}
                                    {order.service_external_id && (
                                      <span
                                        className="shrink-0 font-mono text-[10px] font-medium text-slate-400 dark:text-[#6b7386]"
                                        title={`Upstream provider service #${order.service_external_id}`}
                                      >
                                        upstream #{order.service_external_id}
                                      </span>
                                    )}
                                  </div>
                                )}
                                <span
                                  className="block truncate text-xs font-medium text-slate-800 dark:text-[#eef1f7]"
                                  title={order.service_name}
                                >
                                  {order.service_name}
                                </span>
                              </div>
                            </td>
                            <td className={`${cell} text-xs font-semibold tabular-nums text-slate-800 dark:text-[#eef1f7]`}>
                              {order.quantity.toLocaleString()}
                            </td>
                            <td className={`${cell} text-xs font-semibold tabular-nums text-primary dark:text-[#9cc2ff]`}>
                              {formatCurrency(order.charge)}
                            </td>
                            <td className={`${cell} text-xs font-semibold tabular-nums text-emerald-700 dark:text-[#7ff0cd]`}>
                              {formatCurrency(order.profit)}
                            </td>
                            <td className={cell}>
                              <div className="flex flex-col gap-1">
                                <span className={`status-pill w-fit ${getStatusColor(order.status)}`}>
                                  {order.status.replace('_', ' ')}
                                </span>
                                {((order.start_count !== null && order.start_count !== undefined) ||
                                  (order.remains !== null && order.remains !== undefined)) && (
                                  <div className="flex gap-2 font-mono text-[10px] text-slate-400 dark:text-[#6b7386]">
                                    {order.start_count !== null && order.start_count !== undefined && (
                                      <span>
                                        S:{' '}
                                        <span className="font-medium text-slate-700 dark:text-[#c3cbdb]">{order.start_count}</span>
                                      </span>
                                    )}
                                    {order.remains !== null && order.remains !== undefined && (
                                      <span>
                                        R:{' '}
                                        <span className="font-medium text-slate-700 dark:text-[#c3cbdb]">{order.remains}</span>
                                      </span>
                                    )}
                                  </div>
                                )}
                              </div>
                            </td>
                            <td className={cell}>
                              {order.provider_order_id ? (
                                <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-[#3ee6b4]">
                                  <Check size={13} strokeWidth={2.2} aria-hidden="true" />
                                  {order.provider_order_id}
                                </span>
                              ) : (
                                <span className="text-xs text-slate-400 dark:text-[#6b7386]">—</span>
                              )}
                            </td>
                            <td className={`${cell} text-xs whitespace-nowrap text-slate-500 dark:text-[#8a94a8]`}>
                              {formatDate(order.created_at)}
                            </td>
                            <td className={cell}>
                              <div className="flex items-center justify-end gap-0.5">
                                {ACTIVE_STATUSES.includes(order.status) && (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => handleForceRefresh(order.id)}
                                      disabled={refreshLoading === order.id}
                                      className={`${iconBtn} ${iconBlue}`}
                                      title="Force refresh"
                                      aria-label="Force refresh"
                                    >
                                      {refreshLoading === order.id ? (
                                        <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
                                      ) : (
                                        <RefreshCw size={15} strokeWidth={2} aria-hidden="true" />
                                      )}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setSmmCompleteConfirmOrder(order)}
                                      disabled={completeLoading === order.id}
                                      className={`${iconBtn} ${iconEmerald}`}
                                      title="Mark completed"
                                      aria-label="Mark completed"
                                    >
                                      {completeLoading === order.id ? (
                                        <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
                                      ) : (
                                        <Check size={15} strokeWidth={2.2} aria-hidden="true" />
                                      )}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleOpenCancelModal(order)}
                                      className={`${iconBtn} ${iconRose}`}
                                      title="Cancel & refund"
                                      aria-label="Cancel and refund"
                                    >
                                      <X size={15} strokeWidth={2.2} aria-hidden="true" />
                                    </button>
                                  </>
                                )}
                                {order.service_has_refill && order.status === 'completed' && (
                                  <button
                                    type="button"
                                    onClick={() => handleRefill(order.id)}
                                    disabled={refillLoading === order.id}
                                    className={`${iconBtn} ${iconBlue}`}
                                    title="Refill"
                                    aria-label="Refill"
                                  >
                                    {refillLoading === order.id ? (
                                      <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
                                    ) : (
                                      <RefreshCw size={15} strokeWidth={2} aria-hidden="true" />
                                    )}
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => setDeleteConfirm(order.id)}
                                  className={`${iconBtn} ${iconMuted} opacity-0 group-hover:opacity-100 focus-visible:opacity-100`}
                                  title="Delete"
                                  aria-label="Delete order"
                                >
                                  <Trash2 size={15} strokeWidth={2} aria-hidden="true" />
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

              <Pagination
                page={currentPage}
                pages={totalPages}
                total={total}
                unit="orders"
                onPrev={() => setOffset(Math.max(0, offset - PAGE_SIZE))}
                onNext={() => setOffset(offset + PAGE_SIZE)}
              />
            </>
          )}
        </>
      ) : (
        <>
          <div className={`${adminCard} flex flex-col gap-3 p-3.5`}>
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <div className="relative min-w-0 flex-1">
                <Search
                  size={14}
                  strokeWidth={2}
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-[#6b7386]"
                />
                <input
                  type="text"
                  placeholder="Search by customer email, service, phone number, or ID..."
                  aria-label="Search virtual number orders"
                  value={otpSearch}
                  onChange={(e) => {
                    setOtpSearch(e.target.value);
                    setOtpPage(1);
                  }}
                  className={`${adminField} pl-9`}
                />
              </div>
              <button
                type="button"
                onClick={handleSyncAllActiveOtpOrders}
                disabled={otpSyncAllLoading}
                className={`${adminPrimaryBtn} ${adminFocus} shrink-0`}
                title="Sync all pending virtual numbers from ZapOTP"
              >
                {otpSyncAllLoading ? (
                  <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                ) : (
                  <RefreshCw size={14} strokeWidth={2.1} aria-hidden="true" />
                )}
                Sync active
              </button>
            </div>
            <FilterPills
              label="Filter virtual number orders by status"
              value={otpStatusFilter}
              onChange={(v) => {
                setOtpStatusFilter(v);
                setOtpPage(1);
              }}
              options={otpStatusOptions}
            />
          </div>

          {otpLoading ? (
            <AdminSkeleton rows={6} className="h-14" />
          ) : otpOrders.length === 0 ? (
            <div className={`${adminCard} p-5`}>
              <AdminEmpty
                icon={Smartphone}
                title="No virtual number rentals found"
                hint="No orders match your filter criteria."
              />
            </div>
          ) : (
            <>
              <div className="space-y-3 sm:hidden">
                {otpOrders.map((order) => {
                  const profitNum = typeof order.profit === 'number' ? order.profit : parseFloat(String(order.profit || '0'));
                  return (
                    <div key={order.id} className={`${adminCard} space-y-3 p-4`}>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-1.5">
                          <span className="truncate font-mono text-xs font-semibold text-slate-900 dark:text-[#eef1f7]">
                            #{order.id.slice(0, 8)}
                          </span>
                          <button
                            type="button"
                            onClick={() => copyToClipboard(order.id, order.id)}
                            className={`${iconBtn} h-7 w-7 ${iconMuted}`}
                            title="Copy full ID"
                            aria-label="Copy order ID"
                          >
                            {copiedId === order.id ? (
                              <Check size={13} strokeWidth={2.2} aria-hidden="true" className="text-emerald-600 dark:text-[#3ee6b4]" />
                            ) : (
                              <Copy size={13} strokeWidth={2} aria-hidden="true" />
                            )}
                          </button>
                        </div>
                        <span className={`${otpStatusClass(order.status)} shrink-0`}>
                          {order.formatted_status || order.status}
                        </span>
                      </div>

                      <div className="space-y-1">
                        <p className="truncate text-xs font-semibold text-slate-800 dark:text-[#eef1f7]">{order.user_email || '—'}</p>
                        <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-[#9aa3b5]">
                          <CountryFlag code={order.country} />
                          <span className="font-medium">{order.service_name}</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3 dark:border-white/5 dark:bg-white/3">
                        <div className="min-w-0">
                          <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-slate-500 dark:text-[#8a94a8]">
                            Phone
                          </p>
                          <p className="truncate font-mono text-xs font-semibold text-slate-800 dark:text-[#eef1f7]">{order.phone_number}</p>
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-slate-500 dark:text-[#8a94a8]">
                            SMS code
                          </p>
                          {order.sms_code ? (
                            <span className="rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-mono text-xs font-bold tracking-wider text-emerald-600 dark:border-[#3ee6b4]/25 dark:bg-[#3ee6b4]/10 dark:text-[#3ee6b4]">
                              {order.sms_code}
                            </span>
                          ) : order.status === 'PENDING' ? (
                            <span className="flex items-center justify-end gap-1 text-[11px] font-medium text-amber-600 dark:text-[#ffcf6b]">
                              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-500" />
                              Waiting
                            </span>
                          ) : (
                            <span className="text-xs text-slate-400 dark:text-[#6b7386]">—</span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-xs dark:border-white/5">
                        <span className="text-[10px] text-slate-400 dark:text-[#6b7386]">{formatDate(order.created_at)}</span>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-semibold text-slate-700 dark:text-[#c3cbdb]">
                            ₦{parseFloat(String(order.user_charge || 0)).toLocaleString()}
                          </span>
                          {profitNum > 0 && (
                            <span className="rounded bg-emerald-50 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-600 dark:bg-[#3ee6b4]/10 dark:text-[#3ee6b4]">
                              +₦{profitNum.toLocaleString()}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-end gap-1 border-t border-slate-100 pt-2.5 dark:border-white/5">
                        <button
                          type="button"
                          onClick={() => handleSyncOtpOrder(order.id)}
                          disabled={otpSyncLoading === order.id}
                          className={`${iconBtn} ${iconBlue}`}
                          title="Force refresh / sync with ZapOTP"
                          aria-label="Sync with ZapOTP"
                        >
                          {otpSyncLoading === order.id ? (
                            <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
                          ) : (
                            <RefreshCw size={15} strokeWidth={2} aria-hidden="true" />
                          )}
                        </button>
                        {order.status !== 'RECEIVED' && (
                          <button
                            type="button"
                            onClick={() => setOtpCompleteConfirmOrder(order)}
                            disabled={otpCompleteLoading === order.id}
                            className={`${iconBtn} ${iconEmerald}`}
                            title="Force completed"
                            aria-label="Force completed"
                          >
                            {otpCompleteLoading === order.id ? (
                              <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
                            ) : (
                              <Check size={15} strokeWidth={2.2} aria-hidden="true" />
                            )}
                          </button>
                        )}
                        {order.status !== 'CANCELED' && (
                          <button
                            type="button"
                            onClick={() => handleOpenOtpCancelModal(order)}
                            className={`${iconBtn} ${iconRose}`}
                            title="Cancel & refund"
                            aria-label="Cancel and refund"
                          >
                            <X size={15} strokeWidth={2.2} aria-hidden="true" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setOtpDeleteConfirm(order.id)}
                          className={`${iconBtn} ${iconMuted}`}
                          title="Delete order"
                          aria-label="Delete order"
                        >
                          <Trash2 size={15} strokeWidth={2} aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className={`${adminCard} hidden overflow-hidden sm:block`}>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-250 text-sm">
                    <thead className="border-b border-slate-200 bg-slate-50/80 dark:border-white/[0.07] dark:bg-white/2">
                      <tr>
                        <th className={headCell}>Order ID</th>
                        <th className={headCell}>Customer</th>
                        <th className={headCell}>Service / Country</th>
                        <th className={headCell}>Phone number</th>
                        <th className={headCell}>SMS / OTP</th>
                        <th className={`${headCell} text-right`}>Financials</th>
                        <th className={headCell}>Status</th>
                        <th className={headCell}>Date</th>
                        <th className={`${headCell} text-right`}>Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                      {otpOrders.map((order) => {
                        const profitNum = typeof order.profit === 'number' ? order.profit : parseFloat(String(order.profit || '0'));
                        const chargeNum = typeof order.user_charge === 'number' ? order.user_charge : parseFloat(String(order.user_charge || '0'));
                        const costNum = typeof order.provider_cost === 'number' ? order.provider_cost : parseFloat(String(order.provider_cost || '0'));
                        return (
                          <tr key={order.id} className="transition-colors hover:bg-slate-50/80 dark:hover:bg-white/2">
                            <td className={cell}>
                              <div className="flex items-center gap-1">
                                <span className="font-mono text-xs font-semibold text-slate-900 dark:text-[#eef1f7]">#{order.id.slice(0, 8)}</span>
                                <button
                                  type="button"
                                  onClick={() => copyToClipboard(order.id, order.id)}
                                  className={`${iconBtn} h-7 w-7 ${iconMuted}`}
                                  title="Copy order ID"
                                  aria-label="Copy order ID"
                                >
                                  {copiedId === order.id ? (
                                    <Check size={13} strokeWidth={2.2} aria-hidden="true" className="text-emerald-600 dark:text-[#3ee6b4]" />
                                  ) : (
                                    <Copy size={13} strokeWidth={2} aria-hidden="true" />
                                  )}
                                </button>
                              </div>
                            </td>
                            <td className={cell}>
                              <p className="max-w-28 truncate text-xs font-semibold text-slate-900 dark:text-[#eef1f7]" title={order.user_email}>
                                {order.user_email || '—'}
                              </p>
                              <p className="text-[11px] text-slate-400 dark:text-[#6b7386]">@{order.user_username || 'user'}</p>
                            </td>
                            <td className={cell}>
                              <div className="flex items-center gap-2">
                                <CountryFlag code={order.country} />
                                <span className="text-xs font-medium text-slate-900 dark:text-[#eef1f7]">{order.service_name}</span>
                              </div>
                            </td>
                            <td className={cell}>
                              <div className="flex items-center gap-1">
                                <span className="font-mono text-xs font-semibold text-slate-800 dark:text-[#eef1f7]">{order.phone_number}</span>
                                <button
                                  type="button"
                                  onClick={() => copyToClipboard(order.phone_number, `p-${order.id}`)}
                                  className={`${iconBtn} h-7 w-7 ${iconMuted}`}
                                  title="Copy phone"
                                  aria-label="Copy phone number"
                                >
                                  {copiedId === `p-${order.id}` ? (
                                    <Check size={12} strokeWidth={2.2} aria-hidden="true" className="text-emerald-600 dark:text-[#3ee6b4]" />
                                  ) : (
                                    <Copy size={12} strokeWidth={2} aria-hidden="true" />
                                  )}
                                </button>
                              </div>
                            </td>
                            <td className={cell}>
                              {order.sms_code ? (
                                <div className="flex items-center gap-1">
                                  <span className="rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-mono text-xs font-bold tracking-wider text-emerald-600 dark:border-[#3ee6b4]/25 dark:bg-[#3ee6b4]/10 dark:text-[#3ee6b4]">
                                    {order.sms_code}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => copyToClipboard(order.sms_code!, `c-${order.id}`)}
                                    className={`${iconBtn} h-7 w-7 ${iconMuted}`}
                                    title="Copy SMS code"
                                    aria-label="Copy SMS code"
                                  >
                                    {copiedId === `c-${order.id}` ? (
                                      <Check size={12} strokeWidth={2.2} aria-hidden="true" className="text-emerald-600 dark:text-[#3ee6b4]" />
                                    ) : (
                                      <Copy size={12} strokeWidth={2} aria-hidden="true" />
                                    )}
                                  </button>
                                </div>
                              ) : order.status === 'PENDING' ? (
                                <span className="flex items-center gap-1.5 text-xs font-medium text-amber-600 dark:text-[#ffcf6b]">
                                  <span className="h-2 w-2 animate-pulse rounded-full bg-amber-500" />
                                  Waiting for SMS
                                </span>
                              ) : (
                                <span className="text-xs text-slate-400 dark:text-[#6b7386]">—</span>
                              )}
                            </td>
                            <td className={`${cell} text-right`}>
                              <div className="font-mono text-xs font-semibold text-slate-800 dark:text-[#eef1f7]">
                                ₦{chargeNum.toLocaleString()}
                              </div>
                              <div className="flex items-center justify-end gap-1.5 text-[10px]">
                                {costNum > 0 && (
                                  <span className="text-slate-400 dark:text-[#6b7386]">cost ₦{costNum.toLocaleString()}</span>
                                )}
                                {profitNum > 0 && (
                                  <span className="rounded bg-emerald-50 px-1 py-0.5 font-mono font-semibold text-emerald-600 dark:bg-[#3ee6b4]/10 dark:text-[#3ee6b4]">
                                    +₦{profitNum.toLocaleString()}
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className={cell}>
                              <span className={`${otpStatusClass(order.status)} w-fit`}>
                                {order.formatted_status || order.status}
                              </span>
                            </td>
                            <td className={`${cell} text-xs whitespace-nowrap text-slate-500 dark:text-[#8a94a8]`}>
                              {formatDate(order.created_at)}
                            </td>
                            <td className={`${cell} text-right whitespace-nowrap`}>
                              <div className="flex items-center justify-end gap-0.5">
                                <button
                                  type="button"
                                  onClick={() => handleSyncOtpOrder(order.id)}
                                  disabled={otpSyncLoading === order.id}
                                  className={`${iconBtn} ${iconBlue}`}
                                  title="Force refresh / sync with ZapOTP"
                                  aria-label="Sync with ZapOTP"
                                >
                                  {otpSyncLoading === order.id ? (
                                    <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
                                  ) : (
                                    <RefreshCw size={15} strokeWidth={2} aria-hidden="true" />
                                  )}
                                </button>
                                {order.status !== 'RECEIVED' && (
                                  <button
                                    type="button"
                                    onClick={() => setOtpCompleteConfirmOrder(order)}
                                    disabled={otpCompleteLoading === order.id}
                                    className={`${iconBtn} ${iconEmerald}`}
                                    title="Force mark completed (received)"
                                    aria-label="Force mark completed"
                                  >
                                    {otpCompleteLoading === order.id ? (
                                      <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
                                    ) : (
                                      <Check size={15} strokeWidth={2.2} aria-hidden="true" />
                                    )}
                                  </button>
                                )}
                                {order.status !== 'CANCELED' && (
                                  <button
                                    type="button"
                                    onClick={() => handleOpenOtpCancelModal(order)}
                                    className={`${iconBtn} ${iconRose}`}
                                    title="Cancel & refund"
                                    aria-label="Cancel and refund"
                                  >
                                    <X size={15} strokeWidth={2.2} aria-hidden="true" />
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => setOtpDeleteConfirm(order.id)}
                                  className={`${iconBtn} ${iconMuted}`}
                                  title="Delete order"
                                  aria-label="Delete order"
                                >
                                  <Trash2 size={15} strokeWidth={2} aria-hidden="true" />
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

              <Pagination
                page={otpPage}
                pages={otpTotalPages}
                total={otpTotal}
                unit="rentals"
                onPrev={() => setOtpPage((p) => Math.max(1, p - 1))}
                onNext={() => setOtpPage((p) => p + 1)}
              />
            </>
          )}
        </>
      )}

      <Modal
        open={smmCompleteConfirmOrder !== null}
        onClose={() => setSmmCompleteConfirmOrder(null)}
        labelledBy="smm-complete-title"
        showClose={false}
        panelClassName={`${modalPanel} max-w-sm`}
      >
        {smmCompleteConfirmOrder && (
          <>
            <div className="mb-5 flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-600 dark:border-[#3ee6b4]/25 dark:bg-[#3ee6b4]/10 dark:text-[#3ee6b4]">
                <Check size={18} strokeWidth={2.2} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2 id="smm-complete-title" className="text-sm font-semibold text-slate-900 dark:text-[#eef1f7]">
                  Mark order completed?
                </h2>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-500 dark:text-[#8a94a8]">
                  Manually complete SMM order{' '}
                  <span className="font-mono font-semibold text-slate-900 dark:text-[#eef1f7]">
                    #{smmCompleteConfirmOrder.id.slice(0, 8).toUpperCase()}
                  </span>
                  .
                </p>
              </div>
            </div>
            <div className={`${infoBox} mb-5`}>
              <div className="flex items-center justify-between gap-3">
                <span className={infoLabel}>Service</span>
                <span className={`${infoValue} max-w-52 truncate`} title={smmCompleteConfirmOrder.service_name}>
                  {smmCompleteConfirmOrder.service_name}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className={infoLabel}>Quantity</span>
                <span className={`${infoValue} font-mono tabular-nums`}>{smmCompleteConfirmOrder.quantity.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className={infoLabel}>Customer</span>
                <span className={`${infoValue} max-w-52 truncate`}>{smmCompleteConfirmOrder.user_email || 'User'}</span>
              </div>
            </div>
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => setSmmCompleteConfirmOrder(null)}
                disabled={completeLoading === smmCompleteConfirmOrder.id}
                className={`${adminGhostBtn} h-10 flex-1 ${adminFocus}`}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  const id = smmCompleteConfirmOrder.id;
                  setSmmCompleteConfirmOrder(null);
                  await handleMarkCompleted(id);
                }}
                disabled={completeLoading === smmCompleteConfirmOrder.id}
                className={`${emeraldBtn} h-10 flex-1 ${adminFocus}`}
              >
                Confirm completed
              </button>
            </div>
          </>
        )}
      </Modal>

      <Modal
        open={otpCompleteConfirmOrder !== null}
        onClose={() => setOtpCompleteConfirmOrder(null)}
        labelledBy="otp-complete-title"
        showClose={false}
        panelClassName={`${modalPanel} max-w-sm`}
      >
        {otpCompleteConfirmOrder && (
          <>
            <div className="mb-5 flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-600 dark:border-[#3ee6b4]/25 dark:bg-[#3ee6b4]/10 dark:text-[#3ee6b4]">
                <Check size={18} strokeWidth={2.2} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2 id="otp-complete-title" className="text-sm font-semibold text-slate-900 dark:text-[#eef1f7]">
                  Mark virtual number completed?
                </h2>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-500 dark:text-[#8a94a8]">
                  Mark order{' '}
                  <span className="font-mono font-semibold text-slate-900 dark:text-[#eef1f7]">
                    #{otpCompleteConfirmOrder.id.slice(0, 8).toUpperCase()}
                  </span>{' '}
                  as received.
                </p>
              </div>
            </div>
            <div className={`${infoBox} mb-5`}>
              <div className="flex items-center justify-between gap-3">
                <span className={infoLabel}>Service</span>
                <span className={infoValue}>{otpCompleteConfirmOrder.service_name}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className={infoLabel}>Phone</span>
                <span className={`${infoValue} font-mono`}>{otpCompleteConfirmOrder.phone_number}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className={infoLabel}>Customer</span>
                <span className={`${infoValue} max-w-52 truncate`}>{otpCompleteConfirmOrder.user_email || 'User'}</span>
              </div>
            </div>
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => setOtpCompleteConfirmOrder(null)}
                disabled={otpCompleteLoading === otpCompleteConfirmOrder.id}
                className={`${adminGhostBtn} h-10 flex-1 ${adminFocus}`}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  const id = otpCompleteConfirmOrder.id;
                  setOtpCompleteConfirmOrder(null);
                  await handleCompleteOtpOrder(id);
                }}
                disabled={otpCompleteLoading === otpCompleteConfirmOrder.id}
                className={`${emeraldBtn} h-10 flex-1 ${adminFocus}`}
              >
                Confirm completed
              </button>
            </div>
          </>
        )}
      </Modal>

      <Modal
        open={deleteConfirm !== null}
        onClose={() => setDeleteConfirm(null)}
        labelledBy="delete-order-title"
        showClose={false}
        panelClassName={`${modalPanel} max-w-sm`}
      >
        <div className="mb-5 flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-600 dark:border-[#ff5a52]/25 dark:bg-[#ff5a52]/10 dark:text-[#ff7f76]">
            <AlertTriangle size={18} strokeWidth={2} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 id="delete-order-title" className="text-sm font-semibold text-slate-900 dark:text-[#eef1f7]">
              Delete order
            </h2>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-500 dark:text-[#8a94a8]">
              This action is permanent and cannot be undone.
            </p>
          </div>
        </div>
        <div className="flex gap-2.5">
          <button type="button" onClick={() => setDeleteConfirm(null)} className={`${adminGhostBtn} h-10 flex-1 ${adminFocus}`}>
            Cancel
          </button>
          {deleteConfirm !== null && (
            <button
              type="button"
              onClick={() => handleDeleteOrder(deleteConfirm)}
              disabled={deleteLoading}
              className={`${roseBtn} h-10 flex-1 ${adminFocus}`}
            >
              {deleteLoading ? (
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              ) : (
                <Trash2 size={14} strokeWidth={2} aria-hidden="true" />
              )}
              {deleteLoading ? 'Deleting…' : 'Delete'}
            </button>
          )}
        </div>
      </Modal>

      <Modal
        open={cancelModalOrder !== null}
        onClose={() => setCancelModalOrder(null)}
        labelledBy="cancel-order-title"
        showClose={false}
        panelClassName={`${modalPanel} max-w-lg`}
      >
        {cancelModalOrder && (
          <>
            <div className="mb-5 flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-600 dark:border-[#ff5a52]/25 dark:bg-[#ff5a52]/10 dark:text-[#ff7f76]">
                <X size={18} strokeWidth={2.2} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2 id="cancel-order-title" className="text-sm font-semibold text-slate-900 dark:text-[#eef1f7]">
                  Cancel &amp; refund order
                </h2>
                <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-[#8a94a8]">
                  #{cancelModalOrder.id.slice(0, 8).toUpperCase()} · {cancelModalOrder.user_email}
                </p>
              </div>
            </div>

            {upstreamErrorWarning && (
              <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900 dark:border-[#ffcf6b]/25 dark:bg-[#ffcf6b]/10 dark:text-[#ffe3a8]">
                <div className="mb-1 flex items-center gap-2 font-semibold text-amber-800 dark:text-[#ffcf6b]">
                  <AlertTriangle size={14} strokeWidth={2} aria-hidden="true" className="shrink-0" />
                  Upstream provider rejected cancellation
                </div>
                <p className="mb-2 rounded-lg border border-amber-200 bg-white/70 p-2 font-mono text-[11px] dark:border-[#ffcf6b]/20 dark:bg-black/20">
                  {upstreamErrorWarning}
                </p>
                <p className="text-[11px] leading-relaxed text-amber-700 dark:text-[#ffe3a8]/80">
                  The upstream provider refused to cancel this order (it may already be executing). If you force cancel locally,
                  the provider may still fulfill it and deduct from your balance.
                </p>
              </div>
            )}

            <div className={`${infoBox} mb-5`}>
              <div className="flex items-start justify-between gap-3">
                <span className={infoLabel}>Service</span>
                <div className="min-w-0 text-right">
                  {(cancelModalOrder.service_id || cancelModalOrder.service_external_id) && (
                    <span className="mr-1.5 inline-block rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-700 dark:border-white/8 dark:bg-white/4 dark:text-[#c3cbdb]">
                      #{cancelModalOrder.service_id || cancelModalOrder.service_external_id}
                    </span>
                  )}
                  <span className={`${infoValue} inline-block max-w-48 truncate align-bottom`} title={cancelModalOrder.service_name}>
                    {cancelModalOrder.service_name}
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className={infoLabel}>Quantity</span>
                <span className={`${infoValue} tabular-nums`}>{cancelModalOrder.quantity.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className={infoLabel}>Provider ID</span>
                <span className="font-mono text-slate-600 dark:text-[#c3cbdb]">
                  {cancelModalOrder.provider_order_id || 'None (unsubmitted)'}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 border-t border-slate-200/70 pt-2 dark:border-white/[0.07]">
                <span className="font-semibold text-slate-600 dark:text-[#c3cbdb]">Refund to wallet</span>
                <span className="font-mono text-sm font-bold tabular-nums text-rose-600 dark:text-[#ff7f76]">
                  ₦{parseFloat(cancelModalOrder.charge).toLocaleString()}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <button
                type="button"
                onClick={() => setCancelModalOrder(null)}
                disabled={cancelLoading}
                className={`${adminGhostBtn} h-10 w-full px-2 ${adminFocus}`}
              >
                Keep active
              </button>
              {upstreamErrorWarning ? (
                <>
                  <button
                    type="button"
                    onClick={() => handleExecuteCancel(true, false)}
                    disabled={cancelLoading}
                    className={`${amberBtn} h-10 w-full px-2 ${adminFocus}`}
                    title="Force cancel order status without issuing a wallet refund"
                  >
                    Force (no refund)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExecuteCancel(true, true)}
                    disabled={cancelLoading}
                    className={`${amberSolidBtn} h-10 w-full px-2 ${adminFocus}`}
                  >
                    Force &amp; refund
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => handleExecuteCancel(false, false)}
                    disabled={cancelLoading}
                    className={`${adminGhostBtn} h-10 w-full px-2 ${adminFocus}`}
                    title="Cancel order status without refunding customer wallet"
                  >
                    Cancel (no refund)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExecuteCancel(false, true)}
                    disabled={cancelLoading}
                    className={`${roseBtn} h-10 w-full px-2 ${adminFocus}`}
                    title="Cancel order status and refund 100% to customer wallet"
                  >
                    Cancel &amp; refund
                  </button>
                </>
              )}
            </div>
          </>
        )}
      </Modal>

      <Modal
        open={cancelBulkOpen}
        onClose={() => setCancelBulkOpen(false)}
        labelledBy="cancel-bulk-title"
        showClose={false}
        panelClassName={`${modalPanel} max-w-sm`}
      >
        <div className="mb-5 flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-600 dark:border-[#ff5a52]/25 dark:bg-[#ff5a52]/10 dark:text-[#ff7f76]">
            <AlertTriangle size={18} strokeWidth={2} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 id="cancel-bulk-title" className="text-sm font-semibold text-slate-900 dark:text-[#eef1f7]">
              Cancel &amp; refund selected
            </h2>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-500 dark:text-[#8a94a8]">
              Upstream providers will be notified and matching customer wallets will be 100% refunded.
            </p>
          </div>
        </div>
        <p className="mb-5 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-xs text-slate-600 dark:border-white/[0.07] dark:bg-[#121828]/60 dark:text-[#c3cbdb]">
          Request cancellation for{' '}
          <strong className="font-semibold text-slate-900 dark:text-[#eef1f7]">{selectedOrders.size} selected order(s)</strong>?
        </p>
        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={() => setCancelBulkOpen(false)}
            disabled={bulkActionLoading}
            className={`${adminGhostBtn} h-10 flex-1 ${adminFocus}`}
          >
            Abort
          </button>
          <button
            type="button"
            onClick={() => handleBulkCancelRefund(false)}
            disabled={bulkActionLoading}
            className={`${roseBtn} h-10 flex-1 ${adminFocus}`}
          >
            {bulkActionLoading && (
              <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
            )}
            Confirm cancel
          </button>
        </div>
      </Modal>

      <Modal
        open={bulkCompleteOpen}
        onClose={() => setBulkCompleteOpen(false)}
        labelledBy="bulk-complete-title"
        showClose={false}
        panelClassName={`${modalPanel} max-w-sm`}
      >
        <div className="mb-5 flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-600 dark:border-[#3ee6b4]/25 dark:bg-[#3ee6b4]/10 dark:text-[#3ee6b4]">
            <Check size={18} strokeWidth={2.2} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 id="bulk-complete-title" className="text-sm font-semibold text-slate-900 dark:text-[#eef1f7]">
              Mark selected completed?
            </h2>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-500 dark:text-[#8a94a8]">
              Manually complete {selectedOrders.size} selected order(s). This updates status only.
            </p>
          </div>
        </div>
        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={() => setBulkCompleteOpen(false)}
            disabled={bulkActionLoading}
            className={`${adminGhostBtn} h-10 flex-1 ${adminFocus}`}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={executeBulkMarkCompleted}
            disabled={bulkActionLoading}
            className={`${emeraldBtn} h-10 flex-1 ${adminFocus}`}
          >
            Confirm
          </button>
        </div>
      </Modal>

      <Modal
        open={otpCancelModalOrder !== null}
        onClose={() => setOtpCancelModalOrder(null)}
        labelledBy="otp-cancel-title"
        showClose={false}
        panelClassName={`${modalPanel} max-w-lg`}
      >
        {otpCancelModalOrder && (
          <>
            <div className="mb-5 flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-600 dark:border-[#ff5a52]/25 dark:bg-[#ff5a52]/10 dark:text-[#ff7f76]">
                <X size={18} strokeWidth={2.2} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2 id="otp-cancel-title" className="text-sm font-semibold text-slate-900 dark:text-[#eef1f7]">
                  Cancel virtual number
                </h2>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-500 dark:text-[#8a94a8]">
                  Order{' '}
                  <span className="font-mono font-semibold text-slate-900 dark:text-[#eef1f7]">
                    #{otpCancelModalOrder.id.slice(0, 8).toUpperCase()}
                  </span>{' '}
                  for {otpCancelModalOrder.service_name} ({otpCancelModalOrder.phone_number}).
                </p>
              </div>
            </div>

            {otpUpstreamErrorWarning && (
              <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900 dark:border-[#ffcf6b]/25 dark:bg-[#ffcf6b]/10 dark:text-[#ffe3a8]">
                <div className="mb-1 flex items-center gap-2 font-semibold text-amber-800 dark:text-[#ffcf6b]">
                  <AlertTriangle size={14} strokeWidth={2} aria-hidden="true" className="shrink-0" />
                  Provider notice
                </div>
                <p className="text-[11px] leading-relaxed text-amber-700 dark:text-[#ffe3a8]/80">{otpUpstreamErrorWarning}</p>
              </div>
            )}

            <div className={`${infoBox} mb-5`}>
              <div className="flex items-center justify-between gap-3">
                <span className={infoLabel}>Service</span>
                <span className={infoValue}>{otpCancelModalOrder.service_name}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className={infoLabel}>Phone</span>
                <span className={`${infoValue} font-mono`}>{otpCancelModalOrder.phone_number}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className={infoLabel}>Customer</span>
                <span className={`${infoValue} max-w-52 truncate`}>{otpCancelModalOrder.user_email || 'User'}</span>
              </div>
              <div className="flex items-center justify-between gap-3 border-t border-slate-200/70 pt-2 dark:border-white/[0.07]">
                <span className="font-semibold text-slate-600 dark:text-[#c3cbdb]">Refund to wallet</span>
                <span className="font-mono text-sm font-bold tabular-nums text-rose-600 dark:text-[#ff7f76]">
                  ₦{parseFloat(String(otpCancelModalOrder.user_charge || 0)).toLocaleString()}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <button
                type="button"
                onClick={() => setOtpCancelModalOrder(null)}
                disabled={otpCancelLoading}
                className={`${adminGhostBtn} h-10 w-full px-2 ${adminFocus}`}
              >
                Keep active
              </button>
              {otpUpstreamErrorWarning ? (
                <>
                  <button
                    type="button"
                    onClick={() => handleExecuteOtpCancel(true, false)}
                    disabled={otpCancelLoading}
                    className={`${amberBtn} h-10 w-full px-2 ${adminFocus}`}
                    title="Force cancel without issuing a refund"
                  >
                    Force (no refund)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExecuteOtpCancel(true, true)}
                    disabled={otpCancelLoading}
                    className={`${amberSolidBtn} h-10 w-full px-2 ${adminFocus}`}
                  >
                    Force &amp; refund
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => handleExecuteOtpCancel(false, false)}
                    disabled={otpCancelLoading}
                    className={`${adminGhostBtn} h-10 w-full px-2 ${adminFocus}`}
                    title="Cancel virtual number without refunding wallet"
                  >
                    Cancel (no refund)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExecuteOtpCancel(false, true)}
                    disabled={otpCancelLoading}
                    className={`${roseBtn} h-10 w-full px-2 ${adminFocus}`}
                    title="Cancel virtual number and refund 100% to wallet"
                  >
                    Cancel &amp; refund
                  </button>
                </>
              )}
            </div>
          </>
        )}
      </Modal>

      <Modal
        open={otpDeleteConfirm !== null}
        onClose={() => setOtpDeleteConfirm(null)}
        labelledBy="otp-delete-title"
        showClose={false}
        panelClassName={`${modalPanel} max-w-sm`}
      >
        <div className="mb-5 flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-600 dark:border-[#ff5a52]/25 dark:bg-[#ff5a52]/10 dark:text-[#ff7f76]">
            <Trash2 size={18} strokeWidth={2} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 id="otp-delete-title" className="text-sm font-semibold text-slate-900 dark:text-[#eef1f7]">
              Delete virtual number order?
            </h2>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-500 dark:text-[#8a94a8]">
              Order{' '}
              <span className="font-mono font-semibold text-slate-900 dark:text-[#eef1f7]">
                #{otpDeleteConfirm !== null ? otpDeleteConfirm.slice(0, 8).toUpperCase() : ''}
              </span>{' '}
              will be permanently deleted. This cannot be undone.
            </p>
          </div>
        </div>
        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={() => setOtpDeleteConfirm(null)}
            disabled={otpDeleteLoading}
            className={`${adminGhostBtn} h-10 flex-1 ${adminFocus}`}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => otpDeleteConfirm !== null && handleDeleteOtpOrder(otpDeleteConfirm)}
            disabled={otpDeleteLoading}
            className={`${roseBtn} h-10 flex-1 ${adminFocus}`}
          >
            {otpDeleteLoading && (
              <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
            )}
            {otpDeleteLoading ? 'Deleting…' : 'Delete record'}
          </button>
        </div>
      </Modal>
    </div>
  );
}
