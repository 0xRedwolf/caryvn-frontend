'use client';

import { useState } from 'react';
import { Check, Copy, Code2, KeyRound, RefreshCw, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { authApi } from '@/lib/api';
import { copyToClipboard } from '@/lib/utils';
import ActiveSessionsCard from '@/components/dashboard/ActiveSessionsCard';

const RESELLER_ENDPOINT = 'https://api.caryvn.com/api/v2/';

const CARD = 'rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-white/[0.07] dark:bg-[#0d111c]';
const CARD_HEAD = 'flex items-start gap-3 border-b border-slate-100 px-5 py-4 dark:border-white/6';
const ICON_TILE =
  'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-primary dark:bg-[#3d6bff]/15 dark:text-[#8ab4ff]';
const LABEL = 'mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-500 dark:text-[#8a94a8]';
const FIELD =
  'h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-primary focus:bg-white focus:outline-none focus:ring-4 focus:ring-primary/10 dark:border-white/9 dark:bg-white/3 dark:text-[#eef1f7] dark:placeholder:text-[#5f687c] dark:focus:border-[#6fa8ff] dark:focus:bg-white/5 dark:focus:ring-[#6fa8ff]/15';
const BTN_PRIMARY =
  'inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-xs font-semibold text-white transition-colors hover:bg-primary-hover cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#3d6bff] dark:hover:bg-[#4a76ff]';
const BTN_GHOST =
  'inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/9 dark:bg-white/4 dark:text-[#c3cbdb] dark:hover:bg-white/8';
const TH = 'px-4 py-2.5 text-left font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500 dark:text-[#8a94a8]';

export default function SettingsPage() {
  const { user, token, refreshUser } = useAuth();
  const [profile, setProfile] = useState({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    username: user?.username || '',
  });
  const [passwords, setPasswords] = useState({
    old_password: '',
    new_password: '',
    confirm_password: '',
  });
  const [profileSaving, setProfileSaving] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [apiKeyGenerating, setApiKeyGenerating] = useState(false);
  const [localApiKey, setLocalApiKey] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: '' | 'success' | 'error'; text: string }>({ type: '', text: '' });
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const showCopied = (field: string) => {
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setProfileSaving(true);
    setNotice({ type: '', text: '' });
    const result = await authApi.updateProfile(profile, token);
    if (result.data) {
      await refreshUser();
      setNotice({ type: 'success', text: 'Profile updated successfully' });
    } else {
      setNotice({ type: 'error', text: result.error || 'Failed to update profile' });
    }
    setProfileSaving(false);
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    if (passwords.new_password !== passwords.confirm_password) {
      setNotice({ type: 'error', text: 'Passwords do not match' });
      return;
    }
    setPasswordSaving(true);
    setNotice({ type: '', text: '' });
    const result = await authApi.changePassword(
      { old_password: passwords.old_password, new_password: passwords.new_password },
      token
    );
    if (result.data) {
      setPasswords({ old_password: '', new_password: '', confirm_password: '' });
      setNotice({ type: 'success', text: 'Password changed successfully' });
    } else {
      setNotice({ type: 'error', text: result.error || 'Failed to change password' });
    }
    setPasswordSaving(false);
  };

  const handleGenerateApiKey = async () => {
    if (!token) return;
    setApiKeyGenerating(true);
    const result = await authApi.generateApiKey(token);
    if (result.data) {
      const data = result.data as { api_key?: string };
      if (data.api_key) setLocalApiKey(data.api_key);
      await refreshUser();
      setNotice({ type: 'success', text: 'API key generated. Copy it below.' });
    } else {
      setNotice({ type: 'error', text: result.error || 'Failed to generate API key' });
    }
    setApiKeyGenerating(false);
  };

  const activeKey = user?.api_key || localApiKey;

  const handleCopyApiKey = async () => {
    if (!activeKey) return;
    const success = await copyToClipboard(activeKey);
    if (success) showCopied('apikey');
  };

  const handleCopyText = async (text: string, field: string) => {
    await copyToClipboard(text);
    showCopied(field);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-12 text-slate-900 dark:text-[#eef1f7]">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-[28px]">Settings &amp; security</h1>
        <p className="mt-1 text-xs text-slate-500 sm:text-sm dark:text-[#8a94a8]">
          Manage your profile, password, active sessions, and developer API access.
        </p>
      </div>

      {notice.text && (
        <div
          role="status"
          className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-xs font-medium ${
            notice.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-[#3ee6b4]/25 dark:bg-[#3ee6b4]/10 dark:text-[#7ff0cd]'
              : 'border-rose-200 bg-rose-50 text-rose-800 dark:border-[#ff5a52]/25 dark:bg-[#ff5a52]/10 dark:text-[#ffb3ad]'
          }`}
        >
          {notice.type === 'success' ? (
            <Check size={15} strokeWidth={2.2} className="mt-0.5 shrink-0" aria-hidden="true" />
          ) : (
            <ShieldCheck size={15} strokeWidth={2.2} className="mt-0.5 shrink-0" aria-hidden="true" />
          )}
          <span>{notice.text}</span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Profile */}
        <section className={CARD}>
          <div className={CARD_HEAD}>
            <span className={ICON_TILE}>
              <ShieldCheck size={17} strokeWidth={1.9} aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-sm font-semibold">Profile information</h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-[#8a94a8]">Name shown on your account and orders.</p>
            </div>
          </div>
          <form onSubmit={handleProfileSubmit} className="space-y-4 p-5">
            <div>
              <label htmlFor="settings-email" className={LABEL}>Email address</label>
              <input
                id="settings-email"
                type="email"
                value={user?.email || ''}
                disabled
                className={`${FIELD} cursor-not-allowed opacity-70`}
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="settings-first" className={LABEL}>First name</label>
                <input
                  id="settings-first"
                  type="text"
                  value={profile.first_name}
                  onChange={(e) => setProfile({ ...profile, first_name: e.target.value })}
                  className={FIELD}
                />
              </div>
              <div>
                <label htmlFor="settings-last" className={LABEL}>Last name</label>
                <input
                  id="settings-last"
                  type="text"
                  value={profile.last_name}
                  onChange={(e) => setProfile({ ...profile, last_name: e.target.value })}
                  className={FIELD}
                />
              </div>
            </div>
            <div>
              <label htmlFor="settings-username" className={LABEL}>Username</label>
              <input
                id="settings-username"
                type="text"
                value={profile.username}
                onChange={(e) => setProfile({ ...profile, username: e.target.value })}
                className={FIELD}
              />
            </div>
            <div className="pt-1">
              <button type="submit" disabled={profileSaving} className={BTN_PRIMARY}>
                {profileSaving ? 'Saving…' : 'Save profile'}
              </button>
            </div>
          </form>
        </section>

        {/* Password */}
        <section className={CARD}>
          <div className={CARD_HEAD}>
            <span className={ICON_TILE}>
              <KeyRound size={17} strokeWidth={1.9} aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-sm font-semibold">Change password</h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-[#8a94a8]">Use at least 8 characters with a mix of letters and numbers.</p>
            </div>
          </div>
          <form onSubmit={handlePasswordSubmit} className="space-y-4 p-5">
            <div>
              <label htmlFor="settings-old-pw" className={LABEL}>Current password</label>
              <input
                id="settings-old-pw"
                type="password"
                autoComplete="current-password"
                value={passwords.old_password}
                onChange={(e) => setPasswords({ ...passwords, old_password: e.target.value })}
                required
                className={FIELD}
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="settings-new-pw" className={LABEL}>New password</label>
                <input
                  id="settings-new-pw"
                  type="password"
                  autoComplete="new-password"
                  value={passwords.new_password}
                  onChange={(e) => setPasswords({ ...passwords, new_password: e.target.value })}
                  required
                  className={FIELD}
                />
              </div>
              <div>
                <label htmlFor="settings-confirm-pw" className={LABEL}>Confirm new password</label>
                <input
                  id="settings-confirm-pw"
                  type="password"
                  autoComplete="new-password"
                  value={passwords.confirm_password}
                  onChange={(e) => setPasswords({ ...passwords, confirm_password: e.target.value })}
                  required
                  className={FIELD}
                />
              </div>
            </div>
            <div className="pt-1">
              <button type="submit" disabled={passwordSaving} className={BTN_PRIMARY}>
                {passwordSaving ? 'Updating…' : 'Update password'}
              </button>
            </div>
          </form>
        </section>
      </div>

      {/* Sessions */}
      <ActiveSessionsCard />

      {/* API key */}
      <section className={CARD}>
        <div className={`${CARD_HEAD} flex-wrap items-center justify-between`}>
          <div className="flex items-start gap-3">
            <span className={ICON_TILE}>
              <Code2 size={17} strokeWidth={1.9} aria-hidden="true" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-semibold">Developer API key</h2>
                <span className="rounded-md border border-blue-200 bg-blue-50 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-blue-700 dark:border-[#3d6bff]/25 dark:bg-[#3d6bff]/12 dark:text-[#9cc2ff]">
                  REST API
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-[#8a94a8]">
                Use this key to place orders, check status and rent numbers programmatically.
              </p>
            </div>
          </div>
        </div>
        <div className="p-5">
          {activeKey ? (
            <div className="max-w-2xl space-y-3">
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  value={activeKey}
                  readOnly
                  onClick={handleCopyApiKey}
                  aria-label="API key"
                  title="Click to copy"
                  className="h-11 min-w-0 flex-1 cursor-pointer select-all rounded-xl border border-slate-200 bg-slate-50 px-3.5 font-mono text-xs text-slate-800 dark:border-white/9 dark:bg-white/3 dark:text-[#dde3ee]"
                />
                <button type="button" onClick={handleCopyApiKey} className={`${BTN_GHOST} shrink-0`}>
                  {copiedField === 'apikey' ? (
                    <>
                      <Check size={14} strokeWidth={2.4} className="text-emerald-600 dark:text-[#3ee6b4]" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy size={14} strokeWidth={2} aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-[#8a94a8]">Click the field or the button to copy your key.</p>
              <button type="button" onClick={handleGenerateApiKey} disabled={apiKeyGenerating} className={BTN_GHOST}>
                <RefreshCw size={13} strokeWidth={2} className={apiKeyGenerating ? 'animate-spin' : ''} aria-hidden="true" />
                {apiKeyGenerating ? 'Regenerating…' : 'Regenerate API key'}
              </button>
            </div>
          ) : (
            <button type="button" onClick={handleGenerateApiKey} disabled={apiKeyGenerating} className={BTN_PRIMARY}>
              {apiKeyGenerating ? 'Generating…' : 'Generate API key'}
            </button>
          )}
        </div>
      </section>

      {/* Reseller spec */}
      {activeKey && (
        <section className={CARD}>
          <div className={CARD_HEAD}>
            <span className={ICON_TILE}>
              <Code2 size={17} strokeWidth={1.9} aria-hidden="true" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-semibold">Reseller API specs</h2>
                <span className="rounded-md border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-600 dark:border-white/9 dark:bg-white/5 dark:text-[#a6b0c3]">
                  SMM Panel API v2
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-[#8a94a8]">
                Integrate Caryvn as an upstream provider for your own panel or scripts.
              </p>
            </div>
          </div>
          <div className="space-y-6 p-5">
            <div className="max-w-2xl">
              <p className={LABEL}>Endpoint URL</p>
              <div className="flex flex-col gap-2 sm:flex-row">
                <code className="flex min-w-0 flex-1 items-center rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 font-mono text-xs break-all text-slate-800 dark:border-white/9 dark:bg-white/3 dark:text-[#dde3ee]">
                  POST {RESELLER_ENDPOINT}
                </code>
                <button type="button" onClick={() => handleCopyText(RESELLER_ENDPOINT, 'endpoint')} className={`${BTN_GHOST} shrink-0`}>
                  {copiedField === 'endpoint' ? 'Copied' : 'Copy'}
                </button>
              </div>
              <p className="mt-2 text-[11px] text-slate-500 dark:text-[#8a94a8]">
                Content-Type:{' '}
                <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] text-slate-700 dark:bg-white/6 dark:text-[#c3cbdb]">
                  application/x-www-form-urlencoded
                </code>
              </p>
            </div>

            <div>
              <p className={`${LABEL} mb-2.5`}>Supported actions</p>
              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-white/[0.07]">
                <table className="w-full min-w-130 text-left text-xs">
                  <thead className="border-b border-slate-200 bg-slate-50/80 dark:border-white/[0.07] dark:bg-white/2">
                    <tr>
                      <th className={TH}>action=</th>
                      <th className={TH}>Required params</th>
                      <th className={TH}>Returns</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-white/6">
                    {[
                      { action: 'services', params: '—', returns: 'Array of active services' },
                      { action: 'add', params: 'service, link, quantity', returns: '{ order: 123 }' },
                      { action: 'status', params: 'order', returns: 'Order status object' },
                      { action: 'balance', params: '—', returns: '{ balance, currency }' },
                      { action: 'refill', params: 'order', returns: '{ refill: id }' },
                    ].map((row) => (
                      <tr key={row.action} className="hover:bg-slate-50/70 dark:hover:bg-white/2.5">
                        <td className="px-4 py-3">
                          <code className="rounded-md border border-blue-200 bg-blue-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-blue-700 dark:border-[#3d6bff]/25 dark:bg-[#3d6bff]/12 dark:text-[#9cc2ff]">
                            {row.action}
                          </code>
                        </td>
                        <td className="px-4 py-3 font-mono text-[11px] text-slate-600 dark:text-[#a6b0c3]">{row.params}</td>
                        <td className="px-4 py-3 text-slate-600 dark:text-[#a6b0c3]">{row.returns}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="max-w-2xl">
              <p className={`${LABEL} mb-2`}>cURL integration example</p>
              <div className="group relative">
                <pre className="overflow-x-auto whitespace-pre rounded-xl border border-white/[0.07] bg-[#070a12] p-4 font-mono text-[11px] leading-relaxed text-[#c3cbdb]">{`curl -X POST ${RESELLER_ENDPOINT} \\
  -d "key=${activeKey}" \\
  -d "action=add" \\
  -d "service=1" \\
  -d "link=https://instagram.com/yourpage" \\
  -d "quantity=1000"`}</pre>
                <button
                  type="button"
                  onClick={() =>
                    handleCopyText(
                      `curl -X POST ${RESELLER_ENDPOINT} \\\n  -d "key=${activeKey}" \\\n  -d "action=add" \\\n  -d "service=1" \\\n  -d "link=https://instagram.com/yourpage" \\\n  -d "quantity=1000"`,
                      'curl'
                    )
                  }
                  className="absolute top-2.5 right-2.5 rounded-lg border border-white/10 bg-white/6 px-2.5 py-1.5 text-[11px] font-semibold text-[#dde3ee] transition-colors hover:bg-white/12 cursor-pointer"
                >
                  {copiedField === 'curl' ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
