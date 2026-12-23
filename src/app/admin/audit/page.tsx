'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  KeyRound,
  MonitorSmartphone,
  RefreshCw,
  Search,
  ShieldCheck,
  UserRound,
  XCircle,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { adminApi, AuditLogItem } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import Modal from '@/components/ui/Modal';

type AuditTab = 'staff_audit' | 'system' | 'logins' | 'user';

interface APILog {
  id: number;
  action: string;
  user_email?: string | null;
  order?: number | null;
  response_code: number | null;
  error: string;
  duration_ms: number | null;
  created_at: string;
  request_data?: Record<string, unknown>;
  response_data?: Record<string, unknown>;
}

interface UserActivity {
  id: string;
  action: string;
  page: string;
  ip_address: string;
  user_agent: string;
  created_at: string;
  user_email?: string;
  user_username?: string;
}

interface UserItem {
  id: string;
  email: string;
  username?: string;
  first_name?: string;
  last_name?: string;
}

const TABS: Array<{ id: AuditTab; label: string; short: string; icon: React.ComponentType<{ size?: number; strokeWidth?: number }> }> = [
  { id: 'staff_audit', label: 'Staff & Admin Operations', short: 'Staff', icon: ShieldCheck },
  { id: 'system', label: 'System API Logs', short: 'System', icon: Activity },
  { id: 'logins', label: 'User Login & Sessions', short: 'Logins', icon: KeyRound },
  { id: 'user', label: 'Per-User Activity', short: 'User', icon: UserRound },
];

const ACTION_PILLS: Array<{ label: string; value: string }> = [
  { label: 'All operations', value: '' },
  { label: 'Deposits & balance', value: 'balance_adjustment' },
  { label: 'Order overrides', value: 'order_status_override' },
  { label: 'Price & markup', value: 'service_price_update' },
  { label: 'Provider keys', value: 'provider_update' },
  { label: 'Permissions', value: 'user_role_change' },
];

const ACTION_TONES: Record<string, { chip: string; dot: string }> = {
  balance_adjustment: {
    chip: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-[#3ee6b4]/10 dark:text-[#7ff0cd] dark:border-[#3ee6b4]/25',
    dot: 'bg-emerald-500 dark:bg-[#3ee6b4]',
  },
  order_status_override: {
    chip: 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-[#ff5a52]/10 dark:text-[#ffb3ad] dark:border-[#ff5a52]/25',
    dot: 'bg-rose-500 dark:bg-[#ff7f76]',
  },
  service_price_update: {
    chip: 'bg-blue-50 text-blue-800 border-blue-200 dark:bg-[#3d6bff]/12 dark:text-[#9cc2ff] dark:border-[#3d6bff]/25',
    dot: 'bg-blue-500 dark:bg-[#6fa8ff]',
  },
  provider_update: {
    chip: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-[#ffcf6b]/10 dark:text-[#ffd98a] dark:border-[#ffcf6b]/25',
    dot: 'bg-amber-500 dark:bg-[#ffcf6b]',
  },
  user_role_change: {
    chip: 'bg-purple-50 text-purple-800 border-purple-200 dark:bg-[#a07aff]/12 dark:text-[#c9b6ff] dark:border-[#a07aff]/25',
    dot: 'bg-purple-500 dark:bg-[#b9a2ff]',
  },
};

const NEUTRAL_TONE = {
  chip: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-white/6 dark:text-[#c3cbdb] dark:border-white/10',
  dot: 'bg-slate-400 dark:bg-[#8a94a8]',
};

const FOCUS =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3d6bff]/50 dark:focus-visible:ring-[#6fa8ff]/50 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#070a12]';

const CARD = 'rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-white/[0.07] dark:bg-[#0d111c]';
const TH = 'px-4 py-3 text-left font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500 dark:text-[#8a94a8]';
const TD = 'px-4 py-3 align-middle';

function SkeletonRows({ cols, rows = 6 }: { cols: number; rows?: number }) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-white/[0.07]">
      <div className="flex gap-4 border-b border-slate-200 bg-slate-50/80 px-4 py-3 dark:border-white/[0.07] dark:bg-white/2">
        {Array.from({ length: cols }).map((_, i) => (
          <div key={i} className="h-2.5 w-20 rounded skeleton" />
        ))}
      </div>
      <div className="divide-y divide-slate-100 dark:divide-white/6">
        {Array.from({ length: rows }).map((_, r) => (
          <div key={r} className="flex items-center gap-4 px-4 py-5">
            {Array.from({ length: cols }).map((_, c) => (
              <div key={c} className="h-3 flex-1 rounded skeleton" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function EmptyState({
  icon: Icon,
  title,
  hint,
  action,
}: {
  icon: React.ComponentType<{ size?: number; strokeWidth?: number }>;
  title: string;
  hint: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-2.5 rounded-xl border border-dashed border-slate-200 px-6 py-14 text-center dark:border-white/9">
      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-500 dark:bg-white/5 dark:text-[#8a94a8]">
        <Icon size={20} strokeWidth={1.8} />
      </span>
      <p className="text-sm font-semibold text-slate-900 dark:text-[#eef1f7]">{title}</p>
      <p className="max-w-xs text-xs leading-relaxed text-slate-500 dark:text-[#8a94a8]">{hint}</p>
      {action}
    </div>
  );
}

function ActorCell({ actor }: { actor: AuditLogItem['actor'] }) {
  if (!actor) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-[#8a94a8]">
        <span className="h-1.5 w-1.5 rounded-full bg-slate-400 dark:bg-[#5f687c]" aria-hidden="true" />
        System
      </span>
    );
  }
  const initials = (actor.first_name?.[0] || actor.email?.[0] || '?').toUpperCase();
  return (
    <span className="flex min-w-0 items-center gap-2">
      <span
        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-blue-50 text-[10px] font-semibold text-blue-700 dark:bg-[#3d6bff]/15 dark:text-[#9cc2ff]"
        aria-hidden="true"
      >
        {initials}
      </span>
      <span className="min-w-0 flex-1 truncate text-xs font-medium text-slate-900 dark:text-[#eef1f7]" title={actor.email}>
        {actor.email}
      </span>
    </span>
  );
}

function ActivityRow({ activity, tone }: { activity: UserActivity; tone: 'emerald' | 'blue' }) {
  const iconWrap =
    tone === 'emerald'
      ? 'bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-[#3ee6b4]/10 dark:text-[#3ee6b4] dark:border-[#3ee6b4]/20'
      : 'bg-blue-50 text-blue-600 border-blue-100 dark:bg-[#3d6bff]/12 dark:text-[#7fb0ff] dark:border-[#3d6bff]/25';
  return (
    <li className="flex flex-col gap-2.5 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 text-xs sm:flex-row sm:items-start sm:justify-between dark:border-white/6 dark:bg-[#121828]/60">
      <div className="flex min-w-0 items-start gap-3">
        <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${iconWrap}`}>
          <MonitorSmartphone size={15} strokeWidth={1.9} aria-hidden="true" />
        </span>
        <div className="min-w-0 space-y-0.5">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <p className="text-[13px] font-semibold text-slate-900 dark:text-[#eef1f7]">
              {activity.user_email || activity.action.replace(/_/g, ' ')}
            </p>
            {activity.user_email && (
              <span className="rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-medium capitalize text-slate-600 dark:border-white/8 dark:bg-white/4 dark:text-[#c3cbdb]">
                {activity.action.replace(/_/g, ' ')}
              </span>
            )}
          </div>
          <p className="truncate text-[11px] text-slate-600 dark:text-[#a6b0c3]">
            <span className="text-slate-400 dark:text-[#6b7686]">Page</span>{' '}
            <span className="font-medium text-slate-800 dark:text-[#dde3ee]">{activity.page}</span>
          </p>
          <p className="truncate font-mono text-[10px] text-slate-400 dark:text-[#6b7686]">
            {activity.ip_address || 'no IP'} · {activity.user_agent ? activity.user_agent.slice(0, 64) : 'unknown agent'}
          </p>
        </div>
      </div>
      <span className="shrink-0 whitespace-nowrap font-mono text-[11px] tabular-nums text-slate-500 sm:pt-1 dark:text-[#8a94a8]">
        {formatDate(activity.created_at)}
      </span>
    </li>
  );
}

function DetailRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[104px_minmax(0,1fr)] items-start gap-3 border-b border-slate-100 py-2.5 text-xs last:border-b-0 dark:border-white/6">
      <span className="text-slate-500 dark:text-[#8a94a8]">{label}</span>
      <span className="min-w-0 wrap-break-word font-medium text-slate-900 dark:text-[#eef1f7]">{children}</span>
    </div>
  );
}

export default function SecurityAuditHubPage() {
  const { token } = useAuth();
  const [activeTab, setActiveTab] = useState<AuditTab>('staff_audit');
  const [loading, setLoading] = useState(true);

  // Tab 1: Staff audit logs
  const [staffLogs, setStaffLogs] = useState<AuditLogItem[]>([]);
  const [selectedStaffLog, setSelectedStaffLog] = useState<AuditLogItem | null>(null);
  const [staffActionFilter, setStaffActionFilter] = useState('');
  const [staffSearch, setStaffSearch] = useState('');
  const [staffPage, setStaffPage] = useState(1);
  const [staffTotalPages, setStaffTotalPages] = useState(1);
  const [staffTotalCount, setStaffTotalCount] = useState(0);

  // Tab 2: System API logs
  const [systemLogs, setSystemLogs] = useState<APILog[]>([]);
  const [selectedLog, setSelectedLog] = useState<APILog | null>(null);

  // Tab 3: Logins & sessions
  const [loginActivities, setLoginActivities] = useState<UserActivity[]>([]);
  const [loginLoaded, setLoginLoaded] = useState(false);

  // Tab 4: Per-user audit
  const [usersList, setUsersList] = useState<UserItem[]>([]);
  const [selectedUser, setSelectedUser] = useState<UserItem | null>(null);
  const [userActivities, setUserActivities] = useState<UserActivity[]>([]);
  const [userSearch, setUserSearch] = useState('');
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [searchingUsers, setSearchingUsers] = useState(false);
  const userPickerRef = useRef<HTMLDivElement>(null);

  const loadStaffLogs = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    const res = await adminApi.getAuditLogs(token, {
      page: staffPage,
      page_size: 25,
      action: staffActionFilter || undefined,
      search: staffSearch.trim() || undefined,
    });
    if (res.data) {
      setStaffLogs(res.data.logs || []);
      setStaffTotalPages(res.data.total_pages || 1);
      setStaffTotalCount(res.data.total_count || 0);
    }
    setLoading(false);
  }, [token, staffPage, staffActionFilter, staffSearch]);

  const loadSystemLogs = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    const res = await adminApi.getLogs(token, { limit: 50 });
    if (res.data) {
      const data = res.data as { logs: APILog[] };
      setSystemLogs(data.logs || []);
    }
    setLoading(false);
  }, [token]);

  const loadLoginSessions = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    const usersRes = await adminApi.getUsers(token, { limit: 20 });
    if (usersRes.data) {
      const data = usersRes.data as { users: UserItem[] };
      const allActivities: UserActivity[] = [];

      for (const u of (data.users || []).slice(0, 8)) {
        const actRes = await adminApi.getUserActivity(u.id, token, 10);
        if (actRes.data) {
          const actData = actRes.data as { activities: UserActivity[] };
          (actData.activities || []).forEach((a) => {
            allActivities.push({ ...a, user_email: u.email, user_username: u.username });
          });
        }
      }

      allActivities.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      setLoginActivities(allActivities);
      setLoginLoaded(true);
    }
    setLoading(false);
  }, [token]);

  const loadUsersForAudit = useCallback(async () => {
    if (!token) return;
    setSearchingUsers(true);
    const res = await adminApi.getUsers(token, { limit: 50 });
    if (res.data) {
      const data = res.data as { users: UserItem[] };
      setUsersList(data.users || []);
    }
    setSearchingUsers(false);
  }, [token]);

  const fetchSingleUserAudit = useCallback(
    async (userId: string) => {
      if (!token || !userId) return;
      setLoading(true);
      const res = await adminApi.getUserActivity(userId, token, 100);
      if (res.data) {
        const data = res.data as { activities: UserActivity[] };
        setUserActivities(data.activities || []);
      }
      setLoading(false);
    },
    [token]
  );

  // Fetch when the active tab changes (staff audit has its own filter/page effect).
  useEffect(() => {
    if (!token) return;
    if (activeTab === 'system') loadSystemLogs();
    else if (activeTab === 'logins') loadLoginSessions();
    else if (activeTab === 'user') {
      loadUsersForAudit();
      if (selectedUser) fetchSingleUserAudit(selectedUser.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, activeTab]);

  // Re-query staff logs when the server-side filter or page changes.
  useEffect(() => {
    if (!token || activeTab !== 'staff_audit') return;
    loadStaffLogs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, staffActionFilter, staffPage]);

  // Live debounced user search.
  useEffect(() => {
    if (!token || activeTab !== 'user') return;
    const timer = setTimeout(async () => {
      setSearchingUsers(true);
      try {
        const res = await adminApi.getUsers(token, { search: userSearch.trim() || undefined, limit: 50 });
        if (res.data) {
          const data = res.data as { users: UserItem[] };
          setUsersList(data.users || []);
        }
      } catch (err) {
        console.error('Failed to search users:', err);
      } finally {
        setSearchingUsers(false);
      }
    }, 220);
    return () => clearTimeout(timer);
  }, [userSearch, token, activeTab]);

  // Close the user picker on outside click / Escape.
  useEffect(() => {
    if (!userDropdownOpen) return;
    const onDown = (event: MouseEvent) => {
      if (userPickerRef.current && !userPickerRef.current.contains(event.target as Node)) {
        setUserDropdownOpen(false);
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setUserDropdownOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [userDropdownOpen]);

  const handleSelectUser = (user: UserItem) => {
    setSelectedUser(user);
    setUserSearch(user.email);
    setUserDropdownOpen(false);
    fetchSingleUserAudit(user.id);
  };

  const submitStaffSearch = () => {
    if (staffPage === 1) loadStaffLogs();
    else setStaffPage(1);
  };

  const findings = systemLogs.filter((l) => isLogError(l)).length;
  const activeFilterLabel = ACTION_PILLS.find((p) => p.value === staffActionFilter)?.label || 'All operations';

  return (
    <div className="space-y-6 pb-12 text-slate-900 dark:text-[#eef1f7]">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-[28px] dark:text-[#eef1f7]">
            Security &amp; Audit Hub
          </h1>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-500 sm:text-sm dark:text-[#8a94a8]">
            Immutable trails for staff financial operations, provider API traffic, and customer session activity.
          </p>
        </div>
        <Link
          href="/admin/logs"
          className={`inline-flex h-9 shrink-0 items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 sm:self-auto dark:border-white/9 dark:bg-white/4 dark:text-[#c3cbdb] dark:hover:bg-white/8 dark:hover:text-white ${FOCUS}`}
        >
          <Activity size={14} strokeWidth={2} aria-hidden="true" />
          System logs
        </Link>
      </div>

      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Audit sections"
        className="flex w-full gap-1 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-1.5 scrollbar-none dark:border-white/[0.07] dark:bg-[#0d111c] sm:w-fit"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const selected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              type="button"
              aria-selected={selected}
              aria-controls={`audit-panel-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex h-9 shrink-0 items-center gap-2 rounded-xl px-3.5 text-xs font-semibold transition-colors cursor-pointer ${FOCUS} ${
                selected
                  ? 'bg-primary text-white shadow-sm dark:bg-[#3d6bff]'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-[#9aa3b5] dark:hover:bg-white/5 dark:hover:text-white'
              }`}
            >
              <Icon size={14} strokeWidth={2} aria-hidden="true" />
              <span className="hidden sm:inline">{tab.label}</span>
              <span className="sm:hidden">{tab.short}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1 — Staff & admin operations */}
      {activeTab === 'staff_audit' && (
        <section id="audit-panel-staff_audit" role="tabpanel" aria-label="Staff and admin operations" className={`${CARD} overflow-hidden`}>
          <div className="space-y-4 border-b border-slate-100 p-4 sm:p-5 dark:border-white/6">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="-mx-1 flex items-center gap-1.5 overflow-x-auto px-1 pb-1 scrollbar-none" role="group" aria-label="Filter by action type">
                {ACTION_PILLS.map((pill) => {
                  const selected = staffActionFilter === pill.value;
                  return (
                    <button
                      key={pill.value || 'all'}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => {
                        setStaffActionFilter(pill.value);
                        setStaffPage(1);
                      }}
                      className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors cursor-pointer ${FOCUS} ${
                        selected
                          ? 'border-transparent bg-slate-900 text-white dark:bg-white dark:text-[#0a0e19]'
                          : 'border-slate-200 bg-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900 dark:border-white/8 dark:text-[#9aa3b5] dark:hover:border-white/20 dark:hover:text-white'
                      }`}
                    >
                      {pill.label}
                    </button>
                  );
                })}
              </div>

              <form
                className="flex w-full items-center gap-2 lg:w-auto"
                onSubmit={(e) => {
                  e.preventDefault();
                  submitStaffSearch();
                }}
              >
                <label htmlFor="staff-audit-search" className="sr-only">
                  Search staff audit logs
                </label>
                <div className="relative min-w-0 flex-1 lg:w-64 lg:flex-none">
                  <Search
                    size={14}
                    strokeWidth={2}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-[#6b7686]"
                    aria-hidden="true"
                  />
                  <input
                    id="staff-audit-search"
                    type="search"
                    value={staffSearch}
                    onChange={(e) => setStaffSearch(e.target.value)}
                    placeholder="Search actor, target, description…"
                    className={`h-9 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 transition-colors focus:border-primary focus:bg-white focus:outline-none focus:ring-4 focus:ring-primary/10 dark:border-white/9 dark:bg-white/3 dark:text-[#eef1f7] dark:placeholder:text-[#5f687c] dark:focus:border-[#6fa8ff] dark:focus:bg-white/5 dark:focus:ring-[#6fa8ff]/15 ${FOCUS}`}
                  />
                </div>
                <button
                  type="submit"
                  className={`inline-flex h-9 shrink-0 items-center rounded-xl bg-primary px-3.5 text-xs font-semibold text-white transition-colors hover:bg-primary-hover dark:bg-[#3d6bff] dark:hover:bg-[#4a76ff] cursor-pointer ${FOCUS}`}
                >
                  Search
                </button>
              </form>
            </div>
          </div>

          <div className="p-4 sm:p-5">
            {loading ? (
              <SkeletonRows cols={6} />
            ) : staffLogs.length === 0 ? (
              <EmptyState
                icon={ShieldCheck}
                title="No staff audit records"
                hint={
                  staffActionFilter || staffSearch.trim()
                    ? `Nothing matches “${activeFilterLabel}”${staffSearch.trim() ? ` and “${staffSearch.trim()}”` : ''}. Try clearing the filter.`
                    : 'Actions taken by staff and admins — balance adjustments, price edits, role changes — will appear here automatically.'
                }
                action={
                  (staffActionFilter || staffSearch.trim()) && (
                    <button
                      type="button"
                      onClick={() => {
                        setStaffActionFilter('');
                        setStaffSearch('');
                        setStaffPage(1);
                      }}
                      className={`mt-1 inline-flex h-8 items-center rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-white/9 dark:text-[#c3cbdb] dark:hover:bg-white/6 cursor-pointer ${FOCUS}`}
                    >
                      Clear filter
                    </button>
                  )
                }
              />
            ) : (
              <>
                {/* Desktop table */}
                <div className="hidden overflow-hidden rounded-xl border border-slate-200 lg:block dark:border-white/[0.07]">
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-245 table-fixed text-left text-xs">
                      <colgroup>
                        <col className="w-29" />
                        <col className="w-50" />
                        <col className="w-52.5" />
                        <col className="w-37.5" />
                        <col />
                        <col className="w-26" />
                        <col className="w-23" />
                      </colgroup>
                      <thead className="border-b border-slate-200 bg-slate-50/80 dark:border-white/[0.07] dark:bg-white/2">
                        <tr>
                          <th className={TH}>Timestamp</th>
                          <th className={TH}>Action</th>
                          <th className={TH}>Actor</th>
                          <th className={TH}>Target</th>
                          <th className={TH}>Description</th>
                          <th className={TH}>IP address</th>
                          <th className={`${TH} text-right`}>Details</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-white/6">
                        {staffLogs.map((log) => {
                          const tone = ACTION_TONES[log.action] || NEUTRAL_TONE;
                          return (
                            <tr key={log.id} className="transition-colors hover:bg-slate-50/70 dark:hover:bg-white/2.5">
                              <td className={`${TD} whitespace-nowrap font-mono text-[11px] tabular-nums text-slate-500 dark:text-[#8a94a8]`}>
                                {formatDate(log.created_at)}
                              </td>
                              <td className={`${TD} overflow-hidden`}>
                                <span className={`inline-flex max-w-full items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium ${tone.chip}`}>
                                  <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${tone.dot}`} aria-hidden="true" />
                                  <span className="truncate">{log.action_display}</span>
                                </span>
                              </td>
                              <td className={`${TD} overflow-hidden`}>
                                <ActorCell actor={log.actor} />
                              </td>
                              <td className={`${TD} overflow-hidden`}>
                                <span className="block truncate font-mono text-[11px] text-slate-600 dark:text-[#a6b0c3]" title={`${log.target_model} #${log.target_id}`}>
                                  {log.target_model}
                                  <span className="text-slate-400 dark:text-[#6b7686]"> #{log.target_id.slice(0, 8)}</span>
                                </span>
                              </td>
                              <td className={`${TD} overflow-hidden`}>
                                <span className="block truncate text-slate-700 dark:text-[#c3cbdb]" title={log.description}>
                                  {log.description || '—'}
                                </span>
                              </td>
                              <td className={`${TD} overflow-hidden whitespace-nowrap font-mono text-[11px] text-slate-500 dark:text-[#8a94a8]`}>
                                {log.ip_address || '—'}
                              </td>
                              <td className={`${TD} whitespace-nowrap text-right`}>
                                <button
                                  type="button"
                                  onClick={() => setSelectedStaffLog(log)}
                                  className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-2 text-xs font-semibold text-primary transition-colors hover:bg-blue-50 dark:text-[#7fb0ff] dark:hover:bg-[#3d6bff]/12 cursor-pointer ${FOCUS}`}
                                >
                                  <Eye size={13} strokeWidth={2} aria-hidden="true" />
                                  View
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Mobile cards */}
                <ul className="space-y-2.5 lg:hidden">
                  {staffLogs.map((log) => {
                    const tone = ACTION_TONES[log.action] || NEUTRAL_TONE;
                    return (
                      <li key={log.id} className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 dark:border-white/[0.07] dark:bg-[#121828]/60">
                        <div className="flex items-start justify-between gap-2">
                          <span className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium ${tone.chip}`}>
                            <span className={`h-1.5 w-1.5 rounded-full ${tone.dot}`} aria-hidden="true" />
                            {log.action_display}
                          </span>
                          <span className="shrink-0 font-mono text-[10px] tabular-nums text-slate-500 dark:text-[#8a94a8]">
                            {formatDate(log.created_at)}
                          </span>
                        </div>
                        <p className="mt-2.5 wrap-break-word text-xs leading-relaxed text-slate-700 dark:text-[#c3cbdb]">
                          {log.description || 'No description provided.'}
                        </p>
                        <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 border-t border-slate-200 pt-2.5 text-[11px] dark:border-white/[0.07]">
                          <div className="min-w-0">
                            <dt className="text-slate-400 dark:text-[#6b7686]">Actor</dt>
                            <dd className="mt-0.5 truncate font-medium text-slate-900 dark:text-[#eef1f7]">
                              {log.actor ? log.actor.email : 'System automated'}
                            </dd>
                          </div>
                          <div className="min-w-0">
                            <dt className="text-slate-400 dark:text-[#6b7686]">Target</dt>
                            <dd className="mt-0.5 truncate font-mono text-slate-700 dark:text-[#c3cbdb]">
                              {log.target_model} #{log.target_id.slice(0, 8)}
                            </dd>
                          </div>
                        </dl>
                        <div className="mt-3 flex items-center justify-between gap-2">
                          <span className="truncate font-mono text-[10px] text-slate-400 dark:text-[#6b7686]">
                            {log.ip_address || 'no IP'}
                          </span>
                          <button
                            type="button"
                            onClick={() => setSelectedStaffLog(log)}
                            className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-primary transition-colors hover:bg-blue-50 dark:border-white/9 dark:bg-white/4 dark:text-[#7fb0ff] dark:hover:bg-[#3d6bff]/12 cursor-pointer ${FOCUS}`}
                          >
                            <Eye size={13} strokeWidth={2} aria-hidden="true" />
                            Inspect
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
          </div>

          {staffTotalPages > 1 && (
            <div className="flex flex-col gap-2 border-t border-slate-100 px-4 py-3 text-xs text-slate-600 sm:flex-row sm:items-center sm:justify-between sm:px-5 dark:border-white/6 dark:text-[#a6b0c3]">
              <span className="tabular-nums">
                Page <strong className="font-semibold text-slate-900 dark:text-[#eef1f7]">{staffPage}</strong> of{' '}
                <strong className="font-semibold text-slate-900 dark:text-[#eef1f7]">{staffTotalPages}</strong>
                <span className="text-slate-400 dark:text-[#6b7686]"> · {staffTotalCount} actions</span>
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setStaffPage((p) => Math.max(1, p - 1))}
                  disabled={staffPage === 1}
                  className={`inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 font-medium transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/9 dark:bg-white/4 dark:hover:bg-white/8 cursor-pointer ${FOCUS}`}
                >
                  <ChevronLeft size={14} strokeWidth={2} aria-hidden="true" />
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() => setStaffPage((p) => Math.min(staffTotalPages, p + 1))}
                  disabled={staffPage === staffTotalPages}
                  className={`inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 font-medium transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/9 dark:bg-white/4 dark:hover:bg-white/8 cursor-pointer ${FOCUS}`}
                >
                  Next
                  <ChevronRight size={14} strokeWidth={2} aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {/* Tab 2 — System API logs */}
      {activeTab === 'system' && (
        <section id="audit-panel-system" role="tabpanel" aria-label="System API logs" className={`${CARD} overflow-hidden`}>
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-3.5 sm:px-5 dark:border-white/6">
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-[#eef1f7]">Provider API traffic</h2>
              <p className="mt-0.5 text-[11px] text-slate-500 dark:text-[#8a94a8]">
                {systemLogs.length} recent requests
                {findings > 0 && (
                  <span className="text-rose-600 dark:text-[#ff8c84]"> · {findings} failed</span>
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={loadSystemLogs}
              disabled={loading}
              className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50 dark:border-white/9 dark:bg-white/4 dark:text-[#c3cbdb] dark:hover:bg-white/8 cursor-pointer ${FOCUS}`}
            >
              <RefreshCw size={13} strokeWidth={2} className={loading ? 'animate-spin' : ''} aria-hidden="true" />
              Refresh
            </button>
          </div>

          <div className="p-4 sm:p-5">
            {loading ? (
              <SkeletonRows cols={5} />
            ) : systemLogs.length === 0 ? (
              <EmptyState
                icon={Activity}
                title="No provider traffic recorded"
                hint="Requests to SMM providers appear here as soon as orders begin syncing."
              />
            ) : (
              <>
                {/* Desktop table */}
                <div className="hidden overflow-hidden rounded-xl border border-slate-200 lg:block dark:border-white/[0.07]">
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-220 table-fixed text-left text-xs">
                      <colgroup>
                        <col className="w-29" />
                        <col className="w-27.5" />
                        <col className="w-47.5" />
                        <col className="w-26" />
                        <col className="w-23" />
                        <col />
                        <col className="w-22" />
                      </colgroup>
                      <thead className="border-b border-slate-200 bg-slate-50/80 dark:border-white/[0.07] dark:bg-white/2">
                        <tr>
                          <th className={TH}>Timestamp</th>
                          <th className={TH}>Action</th>
                          <th className={TH}>Customer</th>
                          <th className={TH}>Response</th>
                          <th className={TH}>Duration</th>
                          <th className={TH}>Error / note</th>
                          <th className={`${TH} text-right`}>Payload</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-white/6">
                        {systemLogs.map((log) => {
                          const failed = isLogError(log);
                          return (
                            <tr key={log.id} className="transition-colors hover:bg-slate-50/70 dark:hover:bg-white/2.5">
                              <td className={`${TD} whitespace-nowrap font-mono text-[11px] tabular-nums text-slate-500 dark:text-[#8a94a8]`}>
                                {formatDate(log.created_at)}
                              </td>
                              <td className={`${TD} overflow-hidden whitespace-nowrap font-mono text-[11px] font-medium text-slate-900 dark:text-[#eef1f7]`}>
                                {log.action}
                              </td>
                              <td className={`${TD} overflow-hidden`}>
                                <span className="block truncate text-slate-600 dark:text-[#a6b0c3]" title={log.user_email || undefined}>
                                  {log.user_email || 'System'}
                                </span>
                              </td>
                              <td className={`${TD} whitespace-nowrap`}>
                                <span
                                  className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold tabular-nums ${
                                    failed
                                      ? 'border-rose-200 bg-rose-50 text-rose-700 dark:border-[#ff5a52]/25 dark:bg-[#ff5a52]/10 dark:text-[#ffb3ad]'
                                      : 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-[#3ee6b4]/25 dark:bg-[#3ee6b4]/10 dark:text-[#7ff0cd]'
                                  }`}
                                >
                                  {failed ? <XCircle size={11} strokeWidth={2.2} aria-hidden="true" /> : <CheckCircle2 size={11} strokeWidth={2.2} aria-hidden="true" />}
                                  {log.response_code ?? 'ERR'}
                                </span>
                              </td>
                              <td className={`${TD} whitespace-nowrap font-mono text-[11px] tabular-nums text-slate-500 dark:text-[#8a94a8]`}>
                                {log.duration_ms !== null ? `${log.duration_ms}ms` : '—'}
                              </td>
                              <td className={`${TD} overflow-hidden`}>
                                <span className="block truncate text-slate-600 dark:text-[#a6b0c3]" title={log.error}>
                                  {log.error || '—'}
                                </span>
                              </td>
                              <td className={`${TD} whitespace-nowrap text-right`}>
                                <button
                                  type="button"
                                  onClick={() => setSelectedLog(log)}
                                  className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-2 text-xs font-semibold text-primary transition-colors hover:bg-blue-50 dark:text-[#7fb0ff] dark:hover:bg-[#3d6bff]/12 cursor-pointer ${FOCUS}`}
                                >
                                  <Eye size={13} strokeWidth={2} aria-hidden="true" />
                                  View
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Mobile cards */}
                <ul className="space-y-2.5 lg:hidden">
                  {systemLogs.map((log) => {
                    const failed = isLogError(log);
                    return (
                      <li key={log.id} className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 text-xs dark:border-white/[0.07] dark:bg-[#121828]/60">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate font-mono text-xs font-semibold text-slate-900 dark:text-[#eef1f7]">{log.action}</p>
                            <p className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-[#8a94a8]">
                              {log.user_email || 'System'}
                              {log.duration_ms !== null && <span className="font-mono"> · {log.duration_ms}ms</span>}
                            </p>
                          </div>
                          <span
                            className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold ${
                              failed
                                ? 'border-rose-200 bg-rose-50 text-rose-700 dark:border-[#ff5a52]/25 dark:bg-[#ff5a52]/10 dark:text-[#ffb3ad]'
                                : 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-[#3ee6b4]/25 dark:bg-[#3ee6b4]/10 dark:text-[#7ff0cd]'
                            }`}
                          >
                            {failed ? <XCircle size={11} strokeWidth={2.2} aria-hidden="true" /> : <CheckCircle2 size={11} strokeWidth={2.2} aria-hidden="true" />}
                            {log.response_code ?? 'ERR'}
                          </span>
                        </div>
                        {log.error && (
                          <p className="mt-2.5 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-2 text-[11px] leading-relaxed text-rose-700 dark:border-[#ff5a52]/25 dark:bg-[#ff5a52]/10 dark:text-[#ffb3ad]">
                            {log.error}
                          </p>
                        )}
                        <div className="mt-3 flex items-center justify-between gap-2">
                          <span className="font-mono text-[10px] tabular-nums text-slate-400 dark:text-[#6b7686]">
                            {formatDate(log.created_at)}
                          </span>
                          <button
                            type="button"
                            onClick={() => setSelectedLog(log)}
                            className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-primary transition-colors hover:bg-blue-50 dark:border-white/9 dark:bg-white/4 dark:text-[#7fb0ff] dark:hover:bg-[#3d6bff]/12 cursor-pointer ${FOCUS}`}
                          >
                            <Eye size={13} strokeWidth={2} aria-hidden="true" />
                            Inspect
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
          </div>
        </section>
      )}

      {/* Tab 3 — Logins & sessions */}
      {activeTab === 'logins' && (
        <section id="audit-panel-logins" role="tabpanel" aria-label="User login and sessions" className={`${CARD} overflow-hidden`}>
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-3.5 sm:px-5 dark:border-white/6">
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-[#eef1f7]">Session &amp; navigation events</h2>
              <p className="mt-0.5 text-[11px] text-slate-500 dark:text-[#8a94a8]">
                Latest activity across the 8 most recently active accounts
              </p>
            </div>
            <button
              type="button"
              onClick={loadLoginSessions}
              disabled={loading}
              className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50 dark:border-white/9 dark:bg-white/4 dark:text-[#c3cbdb] dark:hover:bg-white/8 cursor-pointer ${FOCUS}`}
            >
              <RefreshCw size={13} strokeWidth={2} className={loading ? 'animate-spin' : ''} aria-hidden="true" />
              Refresh
            </button>
          </div>

          <div className="p-4 sm:p-5">
            {loading ? (
              <div className="space-y-2.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="h-18.5 rounded-xl skeleton" />
                ))}
              </div>
            ) : loginActivities.length === 0 ? (
              <EmptyState
                icon={KeyRound}
                title="No session activity yet"
                hint={
                  loginLoaded
                    ? 'Activity events appear here as customers sign in and navigate the app.'
                    : 'Refresh to pull the latest login and navigation events.'
                }
              />
            ) : (
              <ul className="max-h-140 space-y-2 overflow-y-auto pr-1">
                {loginActivities.map((act) => (
                  <ActivityRow key={act.id} activity={act} tone="emerald" />
                ))}
              </ul>
            )}
          </div>
        </section>
      )}

      {/* Tab 4 — Per-user activity */}
      {activeTab === 'user' && (
        <section id="audit-panel-user" role="tabpanel" aria-label="Per-user activity" className={`${CARD} overflow-hidden`}>
          <div className="space-y-4 border-b border-slate-100 p-4 sm:p-5 dark:border-white/6">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-[#eef1f7]">Per-user activity forensics</h2>
              <p className="mt-0.5 text-[11px] text-slate-500 dark:text-[#8a94a8]">
                Select a customer account to inspect their click and page-visit timeline.
              </p>
            </div>

            <div ref={userPickerRef} className="relative w-full sm:max-w-md">
              <label htmlFor="audit-user-search" className="sr-only">
                Search customer by email
              </label>
              <Search
                size={14}
                strokeWidth={2}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-[#6b7686]"
                aria-hidden="true"
              />
              <input
                id="audit-user-search"
                type="text"
                role="combobox"
                aria-expanded={userDropdownOpen}
                aria-controls="audit-user-listbox"
                autoComplete="off"
                value={userSearch}
                onChange={(e) => {
                  setUserSearch(e.target.value);
                  setUserDropdownOpen(true);
                }}
                onFocus={() => setUserDropdownOpen(true)}
                placeholder="Type customer email to inspect…"
                className={`h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 transition-colors focus:border-primary focus:bg-white focus:outline-none focus:ring-4 focus:ring-primary/10 dark:border-white/9 dark:bg-white/3 dark:text-[#eef1f7] dark:placeholder:text-[#5f687c] dark:focus:border-[#6fa8ff] dark:focus:bg-white/5 dark:focus:ring-[#6fa8ff]/15 ${FOCUS}`}
              />

              {userDropdownOpen && (
                <div
                  id="audit-user-listbox"
                  role="listbox"
                  className="absolute left-0 right-0 top-full z-30 mt-1.5 max-h-60 overflow-y-auto rounded-xl border border-slate-200 bg-white py-1 shadow-[0_18px_44px_-14px_rgba(15,23,42,0.25)] dark:border-white/9 dark:bg-[#0d111c] dark:shadow-[0_24px_54px_-18px_rgba(0,0,0,0.8)]"
                >
                  {searchingUsers ? (
                    <div className="space-y-1.5 p-2">
                      {Array.from({ length: 3 }).map((_, i) => (
                        <div key={i} className="h-8 rounded-lg skeleton" />
                      ))}
                    </div>
                  ) : usersList.length > 0 ? (
                    usersList.map((u) => {
                      const selected = selectedUser?.id === u.id;
                      const name = [u.first_name, u.last_name].filter(Boolean).join(' ') || u.username || 'Customer';
                      return (
                        <button
                          key={u.id}
                          type="button"
                          role="option"
                          aria-selected={selected}
                          onClick={() => handleSelectUser(u)}
                          className={`flex w-full items-center justify-between gap-3 px-3.5 py-2 text-left text-xs transition-colors cursor-pointer ${
                            selected
                              ? 'bg-blue-50 text-primary dark:bg-[#3d6bff]/12 dark:text-[#9cc2ff]'
                              : 'text-slate-700 hover:bg-slate-50 dark:text-[#c3cbdb] dark:hover:bg-white/5'
                          }`}
                        >
                          <span className="flex min-w-0 items-center gap-2.5">
                            <span
                              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-slate-100 text-[10px] font-semibold text-slate-600 dark:bg-white/6 dark:text-[#a6b0c3]"
                              aria-hidden="true"
                            >
                              {(name[0] || 'U').toUpperCase()}
                            </span>
                            <span className="min-w-0">
                              <span className="block truncate font-medium text-slate-900 dark:text-[#eef1f7]">{u.email}</span>
                              <span className="block truncate text-[10px] text-slate-400 dark:text-[#6b7686]">{name}</span>
                            </span>
                          </span>
                          <span className="shrink-0 font-mono text-[10px] text-slate-400 dark:text-[#6b7686]">
                            {u.id.slice(0, 8)}
                          </span>
                        </button>
                      );
                    })
                  ) : (
                    <div className="px-4 py-5 text-center text-xs text-slate-500 dark:text-[#8a94a8]">
                      No users match “{userSearch.trim()}”.
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="p-4 sm:p-5">
            {!selectedUser ? (
              <EmptyState
                icon={UserRound}
                title="No account selected"
                hint="Search for a customer above to load their last 100 recorded events."
              />
            ) : (
              <div className="space-y-3">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-semibold text-slate-900 dark:text-[#eef1f7]">
                      {selectedUser.email}
                    </h3>
                    <p className="mt-0.5 text-[11px] text-slate-500 dark:text-[#8a94a8]">
                      Last 100 interaction events
                      {userActivities.length > 0 && <> · {userActivities.length} recorded</>}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => fetchSingleUserAudit(selectedUser.id)}
                    disabled={loading}
                    title="Reload activity"
                    aria-label="Reload user activity"
                    className={`inline-flex h-8 shrink-0 items-center gap-1.5 self-start rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50 sm:self-auto dark:border-white/9 dark:bg-white/4 dark:text-[#c3cbdb] dark:hover:bg-white/8 cursor-pointer ${FOCUS}`}
                  >
                    <RefreshCw size={13} strokeWidth={2} className={loading ? 'animate-spin' : ''} aria-hidden="true" />
                    Reload
                  </button>
                </div>

                {loading ? (
                  <div className="space-y-2.5">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <div key={i} className="h-18.5 rounded-xl skeleton" />
                    ))}
                  </div>
                ) : userActivities.length > 0 ? (
                  <ul className="max-h-140 space-y-2 overflow-y-auto pr-1">
                    {userActivities.map((act) => (
                      <ActivityRow key={act.id} activity={{ ...act, user_email: undefined }} tone="blue" />
                    ))}
                  </ul>
                ) : (
                  <EmptyState
                    icon={Activity}
                    title="No recorded events"
                    hint="This account has no activity events yet. Events are recorded when the customer uses the dashboard."
                  />
                )}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Staff audit detail modal */}
      <Modal
        open={!!selectedStaffLog}
        onClose={() => setSelectedStaffLog(null)}
        labelledBy="audit-staff-modal-title"
        panelClassName="w-full max-w-xl max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-2xl border border-white/9 bg-[#0d111c] p-5 sm:p-6 text-[#eef1f7] shadow-[0_32px_80px_-24px_rgba(0,0,0,0.85)]"
      >
        {selectedStaffLog && (
          <>
            <div className="pr-10">
              <h2 id="audit-staff-modal-title" className="text-base font-semibold text-white">
                Staff audit record
              </h2>
              <p className="mt-0.5 font-mono text-[11px] text-[#6b7686]">ID {selectedStaffLog.id}</p>
            </div>

            <div className="mt-4 divide-y divide-white/6 rounded-xl border border-white/[0.07] bg-white/2 px-3.5">
              <DetailRow label="Action">
                <span className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium ${(ACTION_TONES[selectedStaffLog.action] || NEUTRAL_TONE).chip}`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${(ACTION_TONES[selectedStaffLog.action] || NEUTRAL_TONE).dot}`} aria-hidden="true" />
                  {selectedStaffLog.action_display}
                </span>
              </DetailRow>
              <DetailRow label="Actor">{selectedStaffLog.actor ? selectedStaffLog.actor.email : 'System automated'}</DetailRow>
              <DetailRow label="Target">
                <span className="font-mono text-[11px]">
                  {selectedStaffLog.target_model} #{selectedStaffLog.target_id}
                </span>
              </DetailRow>
              <DetailRow label="IP address">
                <span className="font-mono text-[11px]">{selectedStaffLog.ip_address || '—'}</span>
              </DetailRow>
              <DetailRow label="Recorded">{formatDate(selectedStaffLog.created_at)}</DetailRow>
              <DetailRow label="Description">{selectedStaffLog.description || 'No description provided.'}</DetailRow>
            </div>

            <div className="mt-4">
              <p className="mb-1.5 text-[11px] font-semibold text-[#a6b0c3]">Changes &amp; mutation payload</p>
              <pre className="max-h-56 overflow-auto rounded-xl border border-white/[0.07] bg-[#070a12] p-3.5 font-mono text-[11px] leading-relaxed text-[#c3cbdb]">
                {JSON.stringify(selectedStaffLog.changes ?? {}, null, 2)}
              </pre>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedStaffLog(null)}
                className={`inline-flex h-9 items-center rounded-xl bg-white/6 px-4 text-xs font-semibold text-[#eef1f7] transition-colors hover:bg-white/10 cursor-pointer ${FOCUS}`}
              >
                Close
              </button>
            </div>
          </>
        )}
      </Modal>

      {/* System API log detail modal */}
      <Modal
        open={!!selectedLog}
        onClose={() => setSelectedLog(null)}
        labelledBy="audit-log-modal-title"
        panelClassName="w-full max-w-xl max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-2xl border border-white/9 bg-[#0d111c] p-5 sm:p-6 text-[#eef1f7] shadow-[0_32px_80px_-24px_rgba(0,0,0,0.85)]"
      >
        {selectedLog && (
          <>
            <div className="pr-10">
              <h2 id="audit-log-modal-title" className="text-base font-semibold text-white">
                API log detail
              </h2>
              <p className="mt-0.5 font-mono text-[11px] text-[#6b7686]">Request #{selectedLog.id}</p>
            </div>

            <div className="mt-4 divide-y divide-white/6 rounded-xl border border-white/[0.07] bg-white/2 px-3.5">
              <DetailRow label="Action">
                <span className="font-mono text-[11px]">{selectedLog.action}</span>
              </DetailRow>
              <DetailRow label="Customer">{selectedLog.user_email || 'System'}</DetailRow>
              <DetailRow label="Response">
                {isLogError(selectedLog) ? (
                  <span className="inline-flex items-center gap-1 text-rose-600 dark:text-[#ff8c84]">
                    <AlertTriangle size={12} strokeWidth={2.2} aria-hidden="true" />
                    {selectedLog.response_code ?? 'Error'}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-[#7ff0cd]">
                    <CheckCircle2 size={12} strokeWidth={2.2} aria-hidden="true" />
                    {selectedLog.response_code ?? 'OK'}
                  </span>
                )}
              </DetailRow>
              <DetailRow label="Duration">
                <span className="font-mono text-[11px] tabular-nums">
                  {selectedLog.duration_ms !== null ? `${selectedLog.duration_ms}ms` : '—'}
                </span>
              </DetailRow>
              <DetailRow label="Recorded">{formatDate(selectedLog.created_at)}</DetailRow>
              {selectedLog.error && (
                <DetailRow label="Error">
                  <span className="text-rose-600 dark:text-[#ff8c84]">{selectedLog.error}</span>
                </DetailRow>
              )}
            </div>

            {selectedLog.request_data && (
              <div className="mt-4">
                <p className="mb-1.5 text-[11px] font-semibold text-[#a6b0c3]">Request payload</p>
                <pre className="max-h-48 overflow-auto rounded-xl border border-white/[0.07] bg-[#070a12] p-3.5 font-mono text-[11px] leading-relaxed text-[#c3cbdb]">
                  {JSON.stringify(selectedLog.request_data, null, 2)}
                </pre>
              </div>
            )}
            {selectedLog.response_data && (
              <div className="mt-4">
                <p className="mb-1.5 text-[11px] font-semibold text-[#a6b0c3]">Response payload</p>
                <pre className="max-h-48 overflow-auto rounded-xl border border-white/[0.07] bg-[#070a12] p-3.5 font-mono text-[11px] leading-relaxed text-[#c3cbdb]">
                  {JSON.stringify(selectedLog.response_data, null, 2)}
                </pre>
              </div>
            )}

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedLog(null)}
                className={`inline-flex h-9 items-center rounded-xl bg-white/6 px-4 text-xs font-semibold text-[#eef1f7] transition-colors hover:bg-white/10 cursor-pointer ${FOCUS}`}
              >
                Close
              </button>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}

function isLogError(log: APILog): boolean {
  if (log.error) return true;
  if (log.response_code === null) return true;
  return log.response_code < 200 || log.response_code >= 400;
}
