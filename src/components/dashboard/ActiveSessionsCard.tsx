'use client';

import { useState, useEffect, useCallback } from 'react';
import { Laptop, LogOut, Monitor, Smartphone, Tablet } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { authApi, UserSessionItem } from '@/lib/api';

const FOCUS =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3d6bff]/50 dark:focus-visible:ring-[#6fa8ff]/50';

export default function ActiveSessionsCard() {
  const { token } = useAuth();
  const [sessions, setSessions] = useState<UserSessionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [relativeNow, setRelativeNow] = useState<number>(() => Date.now());

  const fetchSessions = useCallback(async (showSpinner = false) => {
    if (!token) return;
    if (showSpinner) setLoading(true);
    const res = await authApi.getSessions(token);
    if (res.data?.sessions) {
      setSessions(res.data.sessions);
      setRelativeNow(Date.now());
    }
    setLoading(false);
  }, [token]);

  useEffect(() => {
    let active = true;
    (async () => {
      if (!token) return;
      const res = await authApi.getSessions(token);
      if (!active) return;
      if (res.data?.sessions) {
        setSessions(res.data.sessions);
        setRelativeNow(Date.now());
      }
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [token]);

  const handleRevokeOtherSessions = async () => {
    if (!token) return;
    const current = sessions.find((s) => s.is_current);
    setActionLoading(true);
    setNotice(null);
    const res = await authApi.revokeOtherSessions(current?.id, token);
    if (res.data) {
      setNotice({ type: 'success', text: 'All other devices have been logged out.' });
      await fetchSessions(true);
    } else {
      setNotice({ type: 'error', text: res.error || 'Failed to revoke other sessions' });
    }
    setActionLoading(false);
  };

  const handleRevokeSingle = async (sessionId: string) => {
    if (!token) return;
    setActionLoading(true);
    setNotice(null);
    const res = await authApi.revokeSession(sessionId, token);
    if (res.data) {
      setNotice({ type: 'success', text: 'Device session logged out successfully.' });
      await fetchSessions(true);
    } else {
      setNotice({ type: 'error', text: res.error || 'Failed to revoke session' });
    }
    setActionLoading(false);
  };

  const renderDeviceIcon = (deviceType: string) => {
    const dt = deviceType.toLowerCase();
    if (dt === 'mobile') return <Smartphone size={17} strokeWidth={1.8} aria-hidden="true" />;
    if (dt === 'tablet') return <Tablet size={17} strokeWidth={1.8} aria-hidden="true" />;
    if (dt === 'desktop') return <Monitor size={17} strokeWidth={1.8} aria-hidden="true" />;
    return <Laptop size={17} strokeWidth={1.8} aria-hidden="true" />;
  };

  const formatRelativeTime = (isoString: string | null) => {
    if (!isoString) return 'Active recently';
    const date = new Date(isoString);
    const diffSec = Math.floor((relativeNow - date.getTime()) / 1000);
    if (diffSec < 60) return 'Active just now';
    if (diffSec < 3600) return `Active ${Math.floor(diffSec / 60)}m ago`;
    if (diffSec < 86400) return `Active ${Math.floor(diffSec / 3600)}h ago`;
    return `Active on ${date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`;
  };

  const hasOtherSessions = sessions.filter((s) => !s.is_current).length > 0;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-white/[0.07] dark:bg-[#0d111c]">
      <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-white/6">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-[#eef1f7]">Active devices &amp; security</h2>
            <span className="rounded-full border border-slate-200 bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-slate-600 dark:border-white/8 dark:bg-white/5 dark:text-[#a6b0c3]">
              {sessions.length} active
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-[#8a94a8]">
            Devices currently signed in to your account. Revoke anything you do not recognise.
          </p>
        </div>

        {hasOtherSessions && (
          <button
            type="button"
            onClick={handleRevokeOtherSessions}
            disabled={actionLoading}
            className={`inline-flex h-8 shrink-0 items-center gap-1.5 self-start rounded-lg border border-rose-200 bg-rose-50 px-2.5 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100 disabled:opacity-50 sm:self-auto dark:border-[#ff5a52]/25 dark:bg-[#ff5a52]/10 dark:text-[#ffb3ad] dark:hover:bg-[#ff5a52]/18 cursor-pointer ${FOCUS}`}
          >
            <LogOut size={13} strokeWidth={2} aria-hidden="true" />
            Log out other devices
          </button>
        )}
      </div>

      {notice && (
        <div
          role="status"
          className={`mx-5 mt-4 rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
            notice.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-[#3ee6b4]/25 dark:bg-[#3ee6b4]/10 dark:text-[#7ff0cd]'
              : 'border-rose-200 bg-rose-50 text-rose-800 dark:border-[#ff5a52]/25 dark:bg-[#ff5a52]/10 dark:text-[#ffb3ad]'
          }`}
        >
          {notice.text}
        </div>
      )}

      <div className="p-5">
        {loading ? (
          <div className="space-y-2.5">
            {[1, 2].map((i) => (
              <div key={i} className="h-18 rounded-xl skeleton" />
            ))}
          </div>
        ) : sessions.length === 0 ? (
          <p className="py-6 text-center text-xs text-slate-500 dark:text-[#8a94a8]">No active session records found.</p>
        ) : (
          <ul className="space-y-2.5">
            {sessions.map((sess) => (
              <li
                key={sess.id}
                className={`flex flex-col gap-3 rounded-xl border p-3.5 sm:flex-row sm:items-center sm:justify-between ${
                  sess.is_current
                    ? 'border-emerald-200/80 bg-emerald-50/50 dark:border-[#3ee6b4]/25 dark:bg-[#3ee6b4]/[0.06]'
                    : 'border-slate-200 bg-slate-50/60 dark:border-white/[0.07] dark:bg-[#121828]/60'
                }`}
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                      sess.is_current
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-[#3ee6b4]/15 dark:text-[#3ee6b4]'
                        : 'border border-slate-200 bg-white text-slate-500 dark:border-white/8 dark:bg-white/4 dark:text-[#a6b0c3]'
                    }`}
                    aria-hidden="true"
                  >
                    {renderDeviceIcon(sess.device_type)}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="truncate text-[13px] font-semibold text-slate-900 dark:text-[#eef1f7]">
                        {sess.browser} on {sess.os}
                      </span>
                      {sess.is_current && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-emerald-700 dark:border-[#3ee6b4]/25 dark:bg-[#3ee6b4]/10 dark:text-[#3ee6b4]">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 dark:bg-[#3ee6b4]" aria-hidden="true" />
                          This device
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-[#8a94a8]">
                      <span className="capitalize">{sess.device_type}</span>
                      <span className="mx-1.5 opacity-50">·</span>
                      <span className="font-mono">{sess.ip_address || 'Unknown IP'}</span>
                      {sess.location && (
                        <>
                          <span className="mx-1.5 opacity-50">·</span>
                          {sess.location}
                        </>
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 border-t border-slate-200/70 pt-2.5 sm:border-t-0 sm:pt-0 dark:border-white/6">
                  <span className="whitespace-nowrap text-[11px] font-medium text-slate-500 dark:text-[#8a94a8]">
                    {sess.is_current ? 'Active now' : formatRelativeTime(sess.last_active_at)}
                  </span>
                  {!sess.is_current && (
                    <button
                      type="button"
                      onClick={() => handleRevokeSingle(sess.id)}
                      disabled={actionLoading}
                      className={`inline-flex h-8 shrink-0 items-center rounded-lg border border-rose-200 bg-white px-2.5 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-50 disabled:opacity-50 dark:border-[#ff5a52]/25 dark:bg-transparent dark:text-[#ffb3ad] dark:hover:bg-[#ff5a52]/10 cursor-pointer ${FOCUS}`}
                    >
                      Revoke
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
