'use client';

import { useState, useEffect } from 'react';
import { AlertTriangle, ChevronDown, ScrollText, Trash2, X } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { adminApi } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import Modal from '@/components/ui/Modal';
import {
  AdminEmpty,
  AdminPageHeader,
  AdminSkeleton,
  adminCard,
  adminFocus,
  adminGhostBtn,
} from '@/components/admin/ui/Kit';

interface ApiLog {
  id: number;
  action: string;
  request_data: unknown;
  response_data: unknown;
  response_code: number | null;
  error: string;
  duration_ms: number | null;
  user_email?: string | null;
  created_at: string;
}

function isLogSuccess(log: ApiLog) {
  if (log.error) return false;
  return log.response_code === null || (log.response_code >= 200 && log.response_code < 400);
}

const actionFilters = ['All', 'services', 'add', 'status', 'balance'];

const modalPanel =
  'max-h-[calc(100dvh-2rem)] w-full overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 text-slate-900 shadow-[0_32px_80px_-24px_rgba(15,23,42,0.4)] sm:p-6 dark:border-white/9 dark:bg-[#0d111c] dark:text-[#eef1f7] dark:shadow-[0_32px_80px_-24px_rgba(0,0,0,0.85)]';
const roseBtn =
  'inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl bg-rose-600 px-3.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#ff5a52] dark:hover:bg-[#ff6e67]';
const OK_CHIP =
  'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-[#3ee6b4]/25 dark:bg-[#3ee6b4]/10 dark:text-[#7ff0cd]';
const ERR_CHIP =
  'border-rose-200 bg-rose-50 text-rose-700 dark:border-[#ff5a52]/25 dark:bg-[#ff5a52]/10 dark:text-[#ff7f76]';

export default function AdminLogsPage() {
  const { token } = useAuth();
  const [logs, setLogs] = useState<ApiLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionFilter, setActionFilter] = useState('All');
  const [expandedLog, setExpandedLog] = useState<number | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);
  const [deleteLoading, setDeleteLoading] = useState<number | null>(null);

  useEffect(() => {
    if (token) {
      loadLogs();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, actionFilter]);

  async function loadLogs() {
    if (!token) return;
    setLoading(true);

    const result = await adminApi.getLogs(token, {
      action: actionFilter === 'All' ? undefined : actionFilter,
      limit: 100,
    });

    if (result.data) {
      const data = result.data as { logs: ApiLog[] };
      setLogs(data.logs || []);
    }
    setLoading(false);
  }

  const handleDelete = async (logId: number) => {
    if (!token) return;
    setDeleteLoading(logId);
    const result = await adminApi.deleteLog(logId, token);
    setDeleteLoading(null);
    setDeleteConfirm(null);
    if (result.data) {
      setLogs((prev) => prev.filter((l) => l.id !== logId));
    }
  };

  const formatJson = (data: unknown) => {
    try {
      if (typeof data === 'string') {
        return JSON.stringify(JSON.parse(data), null, 2);
      }
      return JSON.stringify(data, null, 2);
    } catch {
      return String(data);
    }
  };

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="API logs"
        description="Monitor upstream SMM provider requests, response codes, and latencies."
        actions={
          <button type="button" onClick={loadLogs} className={`${adminGhostBtn} ${adminFocus}`}>
            Refresh
          </button>
        }
      />

      <div className="flex flex-wrap gap-1.5">
        {actionFilters.map((action) => {
          const selected = actionFilter === action;
          return (
            <button
              key={action}
              type="button"
              aria-pressed={selected}
              onClick={() => setActionFilter(action)}
              className={`inline-flex h-8 shrink-0 cursor-pointer items-center rounded-lg px-3 text-[11px] font-semibold capitalize transition-colors ${adminFocus} ${
                selected
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-[#0a0e19]'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:border-white/8 dark:bg-white/3 dark:text-[#9aa3b5] dark:hover:bg-white/[0.07] dark:hover:text-white'
              }`}
            >
              {action}
            </button>
          );
        })}
      </div>

      {loading ? (
        <AdminSkeleton rows={5} className="h-16" />
      ) : logs.length === 0 ? (
        <div className={`${adminCard} p-5`}>
          <AdminEmpty
            icon={ScrollText}
            title="No API logs found"
            hint="No upstream requests have been recorded for this action filter yet."
          />
        </div>
      ) : (
        <div className="space-y-2.5">
          {logs.map((log) => {
            const ok = isLogSuccess(log);
            const expanded = expandedLog === log.id;
            return (
              <div
                key={log.id}
                className={`${adminCard} overflow-hidden ${expanded ? 'border-primary/30 dark:border-[#3d6bff]/35' : ''}`}
              >
                <div
                  role="button"
                  tabIndex={0}
                  aria-expanded={expanded}
                  onClick={() => setExpandedLog(expanded ? null : log.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setExpandedLog(expanded ? null : log.id);
                    }
                  }}
                  className={`flex cursor-pointer items-center justify-between gap-3 p-3.5 transition-colors hover:bg-slate-50/70 dark:hover:bg-white/2 ${adminFocus}`}
                >
                  <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1.5">
                    <span className={`h-2 w-2 shrink-0 rounded-full ${ok ? 'bg-emerald-500 dark:bg-[#3ee6b4]' : 'bg-rose-500 dark:bg-[#ff5a52]'}`} />
                    <span className="font-mono text-xs font-semibold uppercase tracking-[0.06em] text-slate-900 dark:text-[#eef1f7]">
                      {log.action}
                    </span>
                    <span className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold tabular-nums ${ok ? OK_CHIP : ERR_CHIP}`}>
                      {log.response_code ?? 'ERR'}
                    </span>
                    <span className="font-mono text-[11px] tabular-nums text-slate-500 dark:text-[#8a94a8]">
                      {log.duration_ms !== null ? `${log.duration_ms}ms` : '—'}
                    </span>
                    {log.error && (
                      <span className="hidden max-w-56 truncate text-[11px] text-rose-600 md:inline dark:text-[#ff7f76]" title={log.error}>
                        {log.error}
                      </span>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="hidden text-[11px] text-slate-500 sm:inline dark:text-[#8a94a8]">{formatDate(log.created_at)}</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeleteConfirm(log.id);
                      }}
                      aria-label="Delete log"
                      title="Delete log"
                      className={`${adminFocus} inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:text-[#8a94a8] dark:hover:bg-[#ff5a52]/10 dark:hover:text-[#ff7f76]`}
                    >
                      <Trash2 size={14} strokeWidth={2} aria-hidden="true" />
                    </button>
                    <ChevronDown
                      size={16}
                      strokeWidth={2}
                      aria-hidden="true"
                      className={`text-slate-400 transition-transform dark:text-[#8a94a8] ${expanded ? 'rotate-180' : ''}`}
                    />
                  </div>
                </div>

                {expanded && (
                  <div className="space-y-3 border-t border-slate-100 p-4 dark:border-white/6">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 sm:hidden dark:text-[#8a94a8]">
                      {formatDate(log.created_at)}
                    </div>
                    <div>
                      <p className="mb-1.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-500 dark:text-[#8a94a8]">
                        Request
                      </p>
                      <pre className="max-h-64 overflow-auto rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-[11px] leading-relaxed text-slate-700 dark:border-white/[0.07] dark:bg-[#121828]/80 dark:text-[#c3cbdb]">
                        {formatJson(log.request_data)}
                      </pre>
                    </div>
                    <div>
                      <p className="mb-1.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-500 dark:text-[#8a94a8]">
                        Response
                      </p>
                      <pre className="max-h-64 overflow-auto rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-[11px] leading-relaxed text-slate-700 dark:border-white/[0.07] dark:bg-[#121828]/80 dark:text-[#c3cbdb]">
                        {formatJson(log.response_data)}
                      </pre>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={deleteConfirm !== null}
        onClose={() => setDeleteConfirm(null)}
        labelledBy="delete-log-title"
        showClose={false}
        panelClassName={`${modalPanel} max-w-sm`}
      >
        <div className="mb-5 flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-600 dark:border-[#ff5a52]/25 dark:bg-[#ff5a52]/10 dark:text-[#ff7f76]">
            <AlertTriangle size={18} strokeWidth={2} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 id="delete-log-title" className="text-sm font-semibold text-slate-900 dark:text-[#eef1f7]">
              Delete log entry?
            </h2>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-500 dark:text-[#8a94a8]">
              This permanently removes the API request and response record.
            </p>
          </div>
        </div>
        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={() => setDeleteConfirm(null)}
            disabled={deleteLoading !== null}
            className={`${adminGhostBtn} h-10 flex-1 ${adminFocus}`}
          >
            <X size={14} strokeWidth={2.2} aria-hidden="true" />
            Cancel
          </button>
          <button
            type="button"
            onClick={() => deleteConfirm !== null && handleDelete(deleteConfirm)}
            disabled={deleteLoading !== null}
            className={`${roseBtn} flex-1 ${adminFocus}`}
          >
            <Trash2 size={14} strokeWidth={2} aria-hidden="true" />
            {deleteLoading !== null ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      </Modal>
    </div>
  );
}
