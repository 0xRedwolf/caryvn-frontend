'use client';

import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  Activity as ActivityIcon,
  Coins,
  Lock,
  Search,
  ShieldAlert,
  Trash2,
  Unlock,
  Users as UsersIcon,
  Wallet,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { adminApi } from '@/lib/api';
import { formatCurrency, formatDate, formatRelativeTime } from '@/lib/utils';
import CustomSelect from '@/components/CustomSelect';
import Modal from '@/components/ui/Modal';
import {
  AdminEmpty,
  AdminPageHeader,
  AdminSkeleton,
  adminCard,
  adminField,
  adminFocus,
  adminGhostBtn,
  adminLabel,
  adminPrimaryBtn,
} from '@/components/admin/ui/Kit';

interface Activity {
  id: string;
  action: string;
  page: string;
  metadata: Record<string, unknown>;
  ip_address: string;
  user_agent: string;
  created_at: string;
}

interface User {
  id: string;
  email: string;
  username: string;
  first_name: string;
  last_name: string;
  balance: string;
  total_orders: number;
  total_spent: string;
  is_active: boolean;
  date_joined: string;
  last_login: string | null;
}

const USER_SORT_OPTIONS = [
  { value: 'recent', label: 'Newest registered', sublabel: 'Newest accounts first', badge: 'Default' },
  { value: 'oldest', label: 'Oldest registered', sublabel: 'Earliest accounts first' },
  { value: 'name_asc', label: 'Name A → Z', sublabel: 'First name, then username' },
  { value: 'name_desc', label: 'Name Z → A', sublabel: 'First name, then username' },
  { value: 'username_asc', label: 'Username A → Z', sublabel: 'Alphabetical username' },
  { value: 'username_desc', label: 'Username Z → A', sublabel: 'Reverse alphabetical username' },
  { value: 'last_login_desc', label: 'Recently active', sublabel: 'Most recent login first' },
  { value: 'last_login_asc', label: 'Least recently active', sublabel: 'Oldest login first, never-logged-in last' },
  { value: 'balance_desc', label: 'Balance: high → low', sublabel: 'Highest wallet balance first' },
  { value: 'balance_asc', label: 'Balance: low → high', sublabel: 'Lowest wallet balance first' },
  { value: 'orders_desc', label: 'Most orders', sublabel: 'Highest order count first' },
  { value: 'orders_asc', label: 'Fewest orders', sublabel: 'Lowest order count first' },
  { value: 'spent_desc', label: 'Top spenders', sublabel: 'Highest completed spend first' },
  { value: 'spent_asc', label: 'Lowest spenders', sublabel: 'Lowest completed spend first' },
];

const STATUS_FILTERS: { value: 'all' | 'active' | 'inactive'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Locked' },
];

interface Transaction {
  id: string;
  type: string;
  amount: string;
  description: string;
  balance_after: string;
  status: string;
  created_at: string;
}

const userCardBtn =
  'inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2 text-[11px] font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/10 dark:bg-white/4 dark:text-[#c3cbdb] dark:hover:bg-white/8';

const userCardBtnDanger =
  'inline-flex cursor-pointer items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-700 transition-colors hover:bg-rose-100 dark:border-[#ff5a52]/25 dark:bg-[#ff5a52]/10 dark:text-[#ffb3ad] dark:hover:bg-[#ff5a52]/18';

const MODAL_PANEL =
  'w-full max-h-[calc(100dvh-2rem)] overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-[0_32px_80px_-24px_rgba(15,23,42,0.4)] dark:border-white/9 dark:bg-[#0d111c] dark:text-[#eef1f7] dark:shadow-[0_32px_80px_-24px_rgba(0,0,0,0.85)] flex flex-col';

export default function AdminUsersPage() {
  const { token } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [sortBy, setSortBy] = useState('recent');
  const [total, setTotal] = useState(0);
  const [counts, setCounts] = useState({ all: 0, active: 0, inactive: 0 });
  const [actionLoading, setActionLoading] = useState('');
  const [actionResult, setActionResult] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<User | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [offset, setOffset] = useState(0);
  const PAGE_SIZE = 20;

  const [txModalUser, setTxModalUser] = useState<string | null>(null);
  const [txModalEmail, setTxModalEmail] = useState('');
  const [txModalBalance, setTxModalBalance] = useState('');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [txLoading, setTxLoading] = useState(false);
  const [txActionLoading, setTxActionLoading] = useState<string | null>(null);
  const [failTxId, setFailTxId] = useState<string | null>(null);

  const [actModalUser, setActModalUser] = useState<string | null>(null);
  const [actModalEmail, setActModalEmail] = useState('');
  const [activities, setActivities] = useState<Activity[]>([]);
  const [actLoading, setActLoading] = useState(false);
  const actPollRef = useRef<NodeJS.Timeout | null>(null);

  const [adjustModalUser, setAdjustModalUser] = useState<User | null>(null);
  const [adjustAction, setAdjustAction] = useState<'credit' | 'deduct'>('credit');
  const [adjustAmount, setAdjustAmount] = useState('');
  const [adjustLoading, setAdjustLoading] = useState(false);

  useEffect(() => {
    if (!token) return;
    let active = true;
    (async () => {
      const result = await adminApi.getUsers(token, {
        search: search || undefined,
        status: statusFilter === 'all' ? undefined : statusFilter,
        sort: sortBy,
        limit: PAGE_SIZE,
        offset,
      });
      if (!active) return;
      if (result.data) {
        const data = result.data as {
          users: User[];
          total: number;
          counts?: { all: number; active: number; inactive: number };
        };
        setUsers(data.users || []);
        setTotal(data.total || 0);
        if (data.counts) setCounts(data.counts);
      }
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [token, search, statusFilter, sortBy, offset]);


  useEffect(() => {
    if (actionResult) {
      const timer = setTimeout(() => setActionResult(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [actionResult]);

  const handleToggleActive = async (userId: string, email: string) => {
    if (!token) return;
    setActionLoading(userId);
    const result = await adminApi.toggleUserActive(userId, token);
    setActionLoading('');

    if (result.data) {
      const data = result.data as { is_active: boolean; message: string };
      setActionResult({
        type: 'success',
        message: `${email} is now ${data.is_active ? 'Active' : 'Locked/Deactivated'}`,
      });
      setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, is_active: data.is_active } : u)));
    } else {
      setActionResult({ type: 'error', message: result.error || 'Failed to update user status' });
    }
  };

  const handleDeleteUser = async () => {
    if (!token || !deleteConfirm) return;
    setDeleteLoading(true);
    const result = await adminApi.deleteUser(deleteConfirm.id, token);
    setDeleteLoading(false);

    if (result.data) {
      setActionResult({ type: 'success', message: `${deleteConfirm.email} was deleted successfully.` });
      setUsers((prev) => prev.filter((u) => u.id !== deleteConfirm.id));
      setDeleteConfirm(null);
    } else {
      setActionResult({ type: 'error', message: result.error || 'Failed to delete user' });
    }
  };

  const handleViewTransactions = async (userId: string, email: string, balance?: string) => {
    if (!token) return;
    setTxModalUser(userId);
    setTxModalEmail(email);
    if (balance) setTxModalBalance(balance);
    setTxLoading(true);
    const result = await adminApi.getUserTransactions(userId, token);
    if (result.data) {
      const data = result.data as { transactions: Transaction[] };
      setTransactions(data.transactions || []);
    }
    setTxLoading(false);
  };

  const handleVerifyTx = async (txId: string) => {
    if (!token || !txModalUser) return;
    setTxActionLoading(txId);
    const result = await adminApi.verifyTransaction(txId, token);
    setTxActionLoading(null);
    if (result.data) {
      const data = result.data as { message: string; new_balance: string };
      setTxModalBalance(data.new_balance);
      handleViewTransactions(txModalUser, txModalEmail);
      setUsers((prev) => prev.map((u) => (u.id === txModalUser ? { ...u, balance: data.new_balance } : u)));
    }
  };

  const handleFailTx = (txId: string) => {
    setFailTxId(txId);
  };

  const confirmFailTx = async () => {
    if (!token || !txModalUser || !failTxId) return;
    const txId = failTxId;
    setFailTxId(null);
    setTxActionLoading(txId);
    const result = await adminApi.failTransaction(txId, token);
    setTxActionLoading(null);
    if (result.data) {
      handleViewTransactions(txModalUser, txModalEmail);
    }
  };

  const fetchActivity = useCallback(
    async (userId: string) => {
      if (!token) return;
      const result = await adminApi.getUserActivity(userId, token);
      if (result.data) {
        const data = result.data as { activities: Activity[] };
        setActivities(data.activities || []);
      }
    },
    [token]
  );

  const handleViewActivity = async (userId: string, email: string) => {
    if (!token) return;
    setActModalUser(userId);
    setActModalEmail(email);
    setActLoading(true);
    await fetchActivity(userId);
    setActLoading(false);

    if (actPollRef.current) clearInterval(actPollRef.current);
    actPollRef.current = setInterval(() => fetchActivity(userId), 5000);
  };

  const closeActivityModal = () => {
    setActModalUser(null);
    setActivities([]);
    if (actPollRef.current) {
      clearInterval(actPollRef.current);
      actPollRef.current = null;
    }
  };

  const handleAdjustBalance = async () => {
    if (!token || !adjustModalUser || !adjustAmount) return;
    setAdjustLoading(true);
    const amountNum = parseFloat(adjustAmount);

    if (isNaN(amountNum) || amountNum <= 0) {
      setActionResult({ type: 'error', message: 'Invalid amount' });
      setAdjustLoading(false);
      return;
    }

    const result = await adminApi.adjustUserBalance(adjustModalUser.id, adjustAction, amountNum, token);
    setAdjustLoading(false);

    if (result.data) {
      const data = result.data as { message: string; new_balance: string };
      setActionResult({ type: 'success', message: `${adjustModalUser.email}: ${data.message}` });
      setUsers((prev) => prev.map((u) => (u.id === adjustModalUser.id ? { ...u, balance: data.new_balance } : u)));
      setAdjustModalUser(null);
      setAdjustAmount('');
    } else {
      setActionResult({ type: 'error', message: result.error || 'Failed to adjust balance' });
    }
  };

  useEffect(() => {
    return () => {
      if (actPollRef.current) clearInterval(actPollRef.current);
    };
  }, []);

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      if (statusFilter === 'active') return u.is_active;
      if (statusFilter === 'inactive') return !u.is_active;
      return true;
    });
  }, [users, statusFilter]);

  const pageCount = Math.ceil(total / PAGE_SIZE);

  return (
    <div className="animate-in fade-in space-y-6 pb-12 text-slate-900 duration-200 dark:text-[#eef1f7]">
      <AdminPageHeader
        title="User management"
        description="Monitor, adjust balances, and manage customer accounts."
        actions={
          <span className="inline-flex h-9 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 font-mono text-[11px] text-slate-500 shadow-xs dark:border-white/9 dark:bg-[#0d111c] dark:text-[#8a94a8]">
            Total registered
            <strong className="font-semibold tabular-nums text-slate-900 dark:text-[#eef1f7]">{counts.all.toLocaleString()}</strong>
          </span>
        }
      />

      {actionResult && (
        <div
          role="status"
          className={`flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-xs font-medium ${
            actionResult.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-[#3ee6b4]/25 dark:bg-[#3ee6b4]/10 dark:text-[#7ff0cd]'
              : 'border-rose-200 bg-rose-50 text-rose-800 dark:border-[#ff5a52]/25 dark:bg-[#ff5a52]/10 dark:text-[#ffb3ad]'
          }`}
        >
          <span>{actionResult.message}</span>
          <button
            type="button"
            onClick={() => setActionResult(null)}
            aria-label="Dismiss message"
            className="cursor-pointer opacity-60 transition-opacity hover:opacity-100"
          >
            ✕
          </button>
        </div>
      )}

      {/* Toolbar */}
      <section className={`${adminCard} space-y-4 p-4 sm:p-5`}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative min-w-0 flex-1">
            <Search
              size={15}
              strokeWidth={2}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-[#6b7386]"
              aria-hidden="true"
            />
            <label htmlFor="admin-users-search" className="sr-only">
              Search users
            </label>
            <input
              id="admin-users-search"
              type="text"
              placeholder="Search by name, username, or email…"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setOffset(0); }}
              className={`${adminField} h-11 pl-10`}
            />
          </div>
          <div className="w-full shrink-0 sm:w-64">
            <CustomSelect
              options={USER_SORT_OPTIONS}
              value={sortBy}
              onChange={(value) => { setSortBy(String(value)); setOffset(0); }}
              placeholder="Sort users…"
            />
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none" role="group" aria-label="Filter by status">
          {STATUS_FILTERS.map((filter) => {
            const selected = statusFilter === filter.value;
            return (
              <button
                key={filter.value}
                type="button"
                aria-pressed={selected}
                onClick={() => { setStatusFilter(filter.value); setOffset(0); }}
                className={`inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors ${adminFocus} ${
                  selected
                    ? 'border-transparent bg-slate-900 text-white dark:bg-white dark:text-[#0a0e19]'
                    : 'border-slate-200 bg-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900 dark:border-white/8 dark:text-[#9aa3b5] dark:hover:border-white/20 dark:hover:text-white'
                }`}
              >
                <span>{filter.label}</span>
                <span className={`font-mono text-[10px] tabular-nums ${selected ? 'opacity-70' : 'text-slate-400 dark:text-[#6b7386]'}`}>
                  {counts[filter.value]}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Users grid */}
      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-64 rounded-2xl skeleton" />
          ))}
        </div>
      ) : filteredUsers.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredUsers.map((user) => {
            const displayName = user.first_name
              ? `${user.first_name} ${user.last_name || ''}`.trim()
              : user.username || user.email.split('@')[0];
            const initial = (user.first_name?.[0] || user.username?.[0] || user.email[0] || 'U').toUpperCase();
            return (
              <article key={user.id} className={`${adminCard} flex flex-col justify-between gap-4 p-5 transition-colors hover:border-[#6fa8ff]/40`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 text-sm font-semibold text-blue-700 dark:border-[#3d6bff]/25 dark:bg-[#3d6bff]/12 dark:text-[#9cc2ff]"
                      aria-hidden="true"
                    >
                      {initial}
                    </span>
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-semibold">{displayName}</h3>
                      <p className="truncate text-[11px] text-slate-500 dark:text-[#8a94a8]">
                        @{user.username || 'user'} · {user.email}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-slate-400 dark:text-[#6b7386]">
                        {user.last_login ? `Last seen ${formatRelativeTime(user.last_login)}` : 'Never signed in'}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] ${
                      user.is_active
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-[#3ee6b4]/25 dark:bg-[#3ee6b4]/10 dark:text-[#7ff0cd]'
                        : 'border-rose-200 bg-rose-50 text-rose-700 dark:border-[#ff5a52]/25 dark:bg-[#ff5a52]/10 dark:text-[#ffb3ad]'
                    }`}
                  >
                    {user.is_active ? 'Active' : 'Locked'}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-white/[0.07] dark:bg-[#121828]/60">
                  <div>
                    <span className="block font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500 dark:text-[#8a94a8]">
                      Balance
                    </span>
                    <span className="font-mono text-lg font-semibold tabular-nums">{formatCurrency(user.balance || '0')}</span>
                  </div>
                  <div className="text-right">
                    <span className="block font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500 dark:text-[#8a94a8]">
                      Orders
                    </span>
                    <span className="font-mono text-sm font-semibold tabular-nums text-primary dark:text-[#8ab4ff]">
                      {(user.total_orders || 0).toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-[1fr_1fr_1fr_auto_auto] items-center gap-1.5 border-t border-slate-100 pt-3 dark:border-white/6">
                  <button
                    type="button"
                    onClick={() => {
                      setAdjustModalUser(user);
                      setAdjustAmount('');
                    }}
                    className={`${userCardBtn} h-8 min-w-0 ${adminFocus}`}
                  >
                    <Coins size={13} strokeWidth={2} aria-hidden="true" />
                    <span>Balance</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleActive(user.id, user.email)}
                    disabled={actionLoading === user.id}
                    className={`${userCardBtn} h-8 min-w-0 ${adminFocus}`}
                  >
                    {user.is_active ? (
                      <Lock size={13} strokeWidth={2} aria-hidden="true" />
                    ) : (
                      <Unlock size={13} strokeWidth={2} aria-hidden="true" />
                    )}
                    <span>{actionLoading === user.id ? '…' : user.is_active ? 'Lock' : 'Unlock'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleViewTransactions(user.id, user.email, user.balance)}
                    className={`${userCardBtn} h-8 min-w-0 ${adminFocus}`}
                  >
                    <Wallet size={13} strokeWidth={2} aria-hidden="true" />
                    <span>Txns</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleViewActivity(user.id, user.email)}
                    aria-label={`View live activity for ${user.email}`}
                    className={`${userCardBtn} h-8 w-8 px-0 ${adminFocus}`}
                  >
                    <ActivityIcon size={13} strokeWidth={2} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteConfirm(user)}
                    aria-label={`Delete ${user.email}`}
                    className={`${userCardBtnDanger} h-8 w-8 px-0 ${adminFocus}`}
                  >
                    <Trash2 size={13} strokeWidth={2} aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <AdminEmpty
          icon={UsersIcon}
          title="No users match your filter"
          hint="Try adjusting your search query or status filter."
        />
      )}

      {pageCount > 1 && (
        <div className="flex flex-col gap-2 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between dark:text-[#8a94a8]">
          <p className="tabular-nums">
            Page <strong className="font-semibold text-slate-900 dark:text-[#eef1f7]">{Math.floor(offset / PAGE_SIZE) + 1}</strong> of{' '}
            <strong className="font-semibold text-slate-900 dark:text-[#eef1f7]">{pageCount}</strong>
            <span className="text-slate-400 dark:text-[#6b7386]"> · {total.toLocaleString()} users</span>
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setOffset(Math.max(0, offset - PAGE_SIZE))}
              disabled={offset === 0}
              className={`${adminGhostBtn} h-8 px-2.5 ${adminFocus}`}
            >
              Previous
            </button>
            <button
              type="button"
              onClick={() => setOffset(offset + PAGE_SIZE)}
              disabled={offset + PAGE_SIZE >= total}
              className={`${adminGhostBtn} h-8 px-2.5 ${adminFocus}`}
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Adjust balance modal */}
      <Modal
        open={!!adjustModalUser}
        onClose={() => setAdjustModalUser(null)}
        labelledBy="adjust-balance-title"
        panelClassName={`${MODAL_PANEL} max-w-md`}
      >
        {adjustModalUser && (
          <>
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/60 px-5 py-4 dark:border-white/[0.07] dark:bg-white/2">
              <div className="min-w-0">
                <h2 id="adjust-balance-title" className="text-sm font-semibold">Adjust user balance</h2>
                <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-[#8a94a8]">{adjustModalUser.email}</p>
              </div>
              <button
                type="button"
                onClick={() => setAdjustModalUser(null)}
                aria-label="Close dialog"
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:text-[#8a94a8] dark:hover:bg-white/6 dark:hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="space-y-5 overflow-y-auto p-5">
              <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-3 text-xs dark:border-white/[0.07] dark:bg-[#121828]/60">
                <span className="text-slate-500 dark:text-[#8a94a8]">Current balance</span>
                <span className="font-mono font-semibold tabular-nums">{formatCurrency(adjustModalUser.balance)}</span>
              </div>

              <div className="grid grid-cols-2 gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-white/[0.07] dark:bg-white/4">
                <button
                  type="button"
                  onClick={() => setAdjustAction('credit')}
                  className={`h-9 cursor-pointer rounded-lg text-xs font-semibold transition-colors ${
                    adjustAction === 'credit'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 dark:text-[#9aa3b5] dark:hover:text-white'
                  }`}
                >
                  + Credit
                </button>
                <button
                  type="button"
                  onClick={() => setAdjustAction('deduct')}
                  className={`h-9 cursor-pointer rounded-lg text-xs font-semibold transition-colors ${
                    adjustAction === 'deduct'
                      ? 'bg-rose-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 dark:text-[#9aa3b5] dark:hover:text-white'
                  }`}
                >
                  − Deduct
                </button>
              </div>

              <div>
                <label htmlFor="adjust-amount" className={adminLabel}>
                  Amount
                </label>
                <input
                  id="adjust-amount"
                  type="number"
                  step="0.01"
                  placeholder="e.g. 500"
                  value={adjustAmount}
                  onChange={(e) => setAdjustAmount(e.target.value)}
                  className={`${adminField} h-11 font-mono tabular-nums`}
                />
              </div>

              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setAdjustModalUser(null)}
                  className={`${adminGhostBtn} h-10 flex-1 ${adminFocus}`}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleAdjustBalance}
                  disabled={adjustLoading || !adjustAmount}
                  className={`${adminPrimaryBtn} h-10 flex-1 ${adminFocus}`}
                >
                  {adjustLoading ? 'Updating…' : 'Confirm update'}
                </button>
              </div>
            </div>
          </>
        )}
      </Modal>

      {/* Transactions modal */}
      <Modal
        open={!!txModalUser}
        onClose={() => setTxModalUser(null)}
        labelledBy="user-tx-title"
        panelClassName={`${MODAL_PANEL} max-w-2xl`}
      >
        {txModalUser && (
          <>
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/60 px-5 py-4 dark:border-white/[0.07] dark:bg-white/2">
              <div className="min-w-0">
                <h2 id="user-tx-title" className="text-sm font-semibold">Transaction history</h2>
                <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-[#8a94a8]">
                  {txModalEmail} · Balance {formatCurrency(txModalBalance)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTxModalUser(null)}
                aria-label="Close dialog"
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:text-[#8a94a8] dark:hover:bg-white/6 dark:hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="flex-1 space-y-2.5 overflow-y-auto p-5">
              {txLoading ? (
                <AdminSkeleton rows={4} className="h-16" />
              ) : transactions.length > 0 ? (
                transactions.map((tx) => (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs dark:border-white/[0.07] dark:bg-[#121828]/60"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold capitalize">{tx.type}</span>
                        <span
                          className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] ${
                            tx.status === 'success'
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-[#3ee6b4]/25 dark:bg-[#3ee6b4]/10 dark:text-[#7ff0cd]'
                              : tx.status === 'pending'
                                ? 'border-amber-200 bg-amber-50 text-amber-700 dark:border-[#ffcf6b]/25 dark:bg-[#ffcf6b]/10 dark:text-[#ffd98a]'
                                : 'border-rose-200 bg-rose-50 text-rose-700 dark:border-[#ff5a52]/25 dark:bg-[#ff5a52]/10 dark:text-[#ffb3ad]'
                          }`}
                        >
                          {tx.status}
                        </span>
                      </div>
                      <p className="mt-1 truncate text-[11px] text-slate-600 dark:text-[#a6b0c3]">{tx.description}</p>
                      <p className="mt-0.5 text-[11px] tabular-nums text-slate-400 dark:text-[#6b7386]">{formatDate(tx.created_at)}</p>
                    </div>

                    <div className="shrink-0 text-right">
                      <p className="font-mono text-sm font-semibold tabular-nums">{formatCurrency(tx.amount)}</p>
                      {tx.status === 'pending' && (
                        <div className="mt-1.5 flex justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleVerifyTx(tx.id)}
                            disabled={txActionLoading === tx.id}
                            className="cursor-pointer rounded-lg bg-emerald-600 px-2.5 py-1 text-[10px] font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-50"
                          >
                            Verify
                          </button>
                          <button
                            type="button"
                            onClick={() => handleFailTx(tx.id)}
                            disabled={txActionLoading === tx.id}
                            className="cursor-pointer rounded-lg bg-rose-600 px-2.5 py-1 text-[10px] font-semibold text-white transition-colors hover:bg-rose-700 disabled:opacity-50"
                          >
                            Fail
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <AdminEmpty icon={Wallet} title="No transactions yet" hint="This account has no recorded wallet activity." />
              )}
            </div>
          </>
        )}
      </Modal>

      {/* Activity modal */}
      <Modal
        open={!!actModalUser}
        onClose={closeActivityModal}
        labelledBy="user-activity-title"
        panelClassName={`${MODAL_PANEL} max-w-xl`}
      >
        {actModalUser && (
          <>
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/60 px-5 py-4 dark:border-white/[0.07] dark:bg-white/2">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500 dark:bg-[#3ee6b4]" />
                  </span>
                  <h2 id="user-activity-title" className="text-sm font-semibold">Live activity stream</h2>
                </div>
                <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-[#8a94a8]">{actModalEmail}</p>
              </div>
              <button
                type="button"
                onClick={closeActivityModal}
                aria-label="Close dialog"
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:text-[#8a94a8] dark:hover:bg-white/6 dark:hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="flex-1 space-y-2 overflow-y-auto p-5">
              {actLoading ? (
                <AdminSkeleton rows={4} className="h-14" />
              ) : activities.length > 0 ? (
                activities.map((act) => (
                  <div
                    key={act.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs dark:border-white/[0.07] dark:bg-[#121828]/60"
                  >
                    <p className="font-semibold capitalize">{act.action.replace('_', ' ')}</p>
                    <p className="mt-0.5 truncate text-[11px] text-slate-600 dark:text-[#a6b0c3]">{act.page}</p>
                    <p className="mt-0.5 font-mono text-[10px] text-slate-400 dark:text-[#6b7386]">
                      {act.ip_address || 'no IP'} · {formatDate(act.created_at)}
                    </p>
                  </div>
                ))
              ) : (
                <AdminEmpty icon={ActivityIcon} title="No recent activity" hint="Events appear here as the customer uses the dashboard." />
              )}
            </div>
          </>
        )}
      </Modal>

      {/* Delete confirm */}
      <Modal
        open={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        labelledBy="delete-user-title"
        panelClassName={`${MODAL_PANEL} max-w-sm`}
      >
        {deleteConfirm && (
          <div className="space-y-4 p-6">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-rose-200 bg-rose-50 text-rose-600 dark:border-[#ff5a52]/25 dark:bg-[#ff5a52]/10 dark:text-[#ff8c84]">
              <ShieldAlert size={22} strokeWidth={1.9} aria-hidden="true" />
            </div>
            <div className="text-center">
              <h2 id="delete-user-title" className="text-base font-semibold">Delete user account?</h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-[#8a94a8]">
                This permanently removes <strong className="font-semibold text-slate-900 dark:text-[#eef1f7]">{deleteConfirm.email}</strong> and cannot be undone.
              </p>
            </div>
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteConfirm(null)}
                className={`${adminGhostBtn} h-10 flex-1 ${adminFocus}`}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteUser}
                disabled={deleteLoading}
                className="inline-flex h-10 flex-1 cursor-pointer items-center justify-center rounded-xl bg-rose-600 text-xs font-semibold text-white transition-colors hover:bg-rose-700 disabled:opacity-50"
              >
                {deleteLoading ? 'Deleting…' : 'Delete user'}
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Fail transaction confirm */}
      <Modal
        open={failTxId !== null}
        onClose={() => setFailTxId(null)}
        labelledBy="fail-tx-title"
        showClose={false}
        panelClassName={`${MODAL_PANEL} max-w-sm`}
      >
        <div className="space-y-4 p-6">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-rose-200 bg-rose-50 text-rose-600 dark:border-[#ff5a52]/25 dark:bg-[#ff5a52]/10 dark:text-[#ff8c84]">
            <ShieldAlert size={22} strokeWidth={1.9} aria-hidden="true" />
          </div>
          <div className="text-center">
            <h2 id="fail-tx-title" className="text-base font-semibold">Mark deposit as failed?</h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-[#8a94a8]">
              This terminates the pending deposit for{' '}
              <strong className="font-semibold text-slate-900 dark:text-[#eef1f7]">{txModalEmail}</strong> and prevents wallet crediting.
            </p>
          </div>
          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={() => setFailTxId(null)}
              className={`${adminGhostBtn} h-10 flex-1 ${adminFocus}`}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={confirmFailTx}
              className="inline-flex h-10 flex-1 cursor-pointer items-center justify-center rounded-xl bg-rose-600 text-xs font-semibold text-white transition-colors hover:bg-rose-700"
            >
              Mark failed
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
