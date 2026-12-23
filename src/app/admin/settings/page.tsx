'use client';

import { useState, useEffect, useRef } from 'react';
import {
  BellRing,
  Bitcoin,
  Download,
  Landmark,
  QrCode,
  Save,
  Send,
  ShieldCheck,
  WalletCards,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { adminApi } from '@/lib/api';
import {
  AdminPageHeader,
  AdminSkeleton,
  adminCard,
  adminField,
  adminFocus,
  adminGhostBtn,
  adminLabel,
  adminPrimaryBtn,
} from '@/components/admin/ui/Kit';

interface SiteSettings {
  show_inactive_services: boolean;
  manual_bank_name: string;
  manual_account_name: string;
  manual_account_number: string;
  binance_pay_id: string;
  binance_pay_qr: string | null;
  crypto_usdt_trc20: string;
  crypto_usdt_bep20: string;
  crypto_sol: string;
  squad_enabled: boolean;
  nexapay_enabled: boolean;
  manual_bank_enabled: boolean;
  crypto_enabled: boolean;
  provider_balance_alert_threshold: string;
}

type Message = { type: '' | 'success' | 'error'; text: string };

const EMPTY_MESSAGE: Message = { type: '', text: '' };

function Notice({ message }: { message: Message }) {
  if (!message.text) return null;
  return (
    <div
      role="status"
      className={`rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
        message.type === 'error'
          ? 'border-rose-200 bg-rose-50 text-rose-700 dark:border-[#ff5a52]/25 dark:bg-[#ff5a52]/10 dark:text-[#ffb3ad]'
          : 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-[#3ee6b4]/25 dark:bg-[#3ee6b4]/10 dark:text-[#7ff0cd]'
      }`}
    >
      {message.text}
    </div>
  );
}

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <label className="relative inline-flex shrink-0 cursor-pointer items-center">
      <input type="checkbox" className="peer sr-only" checked={checked} onChange={onChange} aria-label={label} />
      <span
        className={`flex h-6 w-11 items-center rounded-full px-0.5 transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-[#3d6bff]/40 ${
          checked ? 'bg-primary justify-end dark:bg-[#3d6bff]' : 'bg-slate-300 justify-start dark:bg-white/[0.14]'
        }`}
      >
        <span className="h-5 w-5 rounded-full bg-white shadow-sm transition-transform" />
      </span>
    </label>
  );
}

function SectionHeading({
  icon: Icon,
  title,
  description,
  tone = 'blue',
}: {
  icon: typeof Landmark;
  title: string;
  description: string;
  tone?: 'blue' | 'amber' | 'rose' | 'mint';
}) {
  const toneMap = {
    blue: 'border-blue-200 bg-blue-50 text-primary dark:border-[#3d6bff]/25 dark:bg-[#3d6bff]/12 dark:text-[#8ab4ff]',
    amber: 'border-amber-200 bg-amber-50 text-amber-600 dark:border-[#ffcf6b]/25 dark:bg-[#ffcf6b]/10 dark:text-[#ffcf6b]',
    rose: 'border-rose-200 bg-rose-50 text-rose-600 dark:border-[#ff5a52]/25 dark:bg-[#ff5a52]/10 dark:text-[#ff7f76]',
    mint: 'border-emerald-200 bg-emerald-50 text-emerald-600 dark:border-[#3ee6b4]/25 dark:bg-[#3ee6b4]/10 dark:text-[#3ee6b4]',
  }[tone];
  return (
    <div className="flex items-start gap-3">
      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${toneMap}`}>
        <Icon size={16} strokeWidth={2} aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-[#eef1f7]">{title}</h2>
        <p className="mt-0.5 text-xs leading-relaxed text-slate-500 dark:text-[#8a94a8]">{description}</p>
      </div>
    </div>
  );
}

const PAYMENT_METHODS: Array<{
  field: 'squad_enabled' | 'nexapay_enabled' | 'manual_bank_enabled' | 'crypto_enabled';
  title: string;
  description: string;
}> = [
  {
    field: 'squad_enabled',
    title: 'Squad (automatic / card)',
    description: 'Online card payments processed instantly via Squad.',
  },
  {
    field: 'nexapay_enabled',
    title: 'NexaPay (automatic / virtual bank account)',
    description: 'Automated bank transfer with dynamic virtual accounts via NexaPay.',
  },
  {
    field: 'manual_bank_enabled',
    title: 'Manual bank transfer',
    description: 'Users transfer manually and upload a payment proof for admin review.',
  },
  {
    field: 'crypto_enabled',
    title: 'Crypto (Binance Pay / on-chain)',
    description: 'Users deposit using Binance Pay or on-chain wallets (USDT, SOL).',
  },
];

export default function AdminSettingsPage() {
  const { token } = useAuth();
  const [loading, setLoading] = useState(true);
  const [savingBank, setSavingBank] = useState(false);
  const [savingCrypto, setSavingCrypto] = useState(false);
  const [savingAlerts, setSavingAlerts] = useState(false);
  const [testingAlert, setTestingAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState<Message>(EMPTY_MESSAGE);
  const [exportingUsers, setExportingUsers] = useState(false);
  const [settings, setSettings] = useState<SiteSettings>({
    show_inactive_services: false,
    manual_bank_name: '',
    manual_account_name: '',
    manual_account_number: '',
    binance_pay_id: '',
    binance_pay_qr: null,
    crypto_usdt_trc20: '',
    crypto_usdt_bep20: '',
    crypto_sol: '',
    squad_enabled: true,
    nexapay_enabled: true,
    manual_bank_enabled: true,
    crypto_enabled: true,
    provider_balance_alert_threshold: '15.00',
  });
  const [bankMessage, setBankMessage] = useState<Message>(EMPTY_MESSAGE);
  const [cryptoMessage, setCryptoMessage] = useState<Message>(EMPTY_MESSAGE);
  const [qrFile, setQrFile] = useState<File | null>(null);
  const qrInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (token) loadSettings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  async function loadSettings() {
    setLoading(true);
    const res = await adminApi.getSiteSettings(token!);
    if (res.data) {
      const data = res.data as Partial<SiteSettings>;
      setSettings({
        show_inactive_services: data.show_inactive_services || false,
        manual_bank_name: data.manual_bank_name || '',
        manual_account_name: data.manual_account_name || '',
        manual_account_number: data.manual_account_number || '',
        binance_pay_id: data.binance_pay_id || '',
        binance_pay_qr: data.binance_pay_qr || null,
        crypto_usdt_trc20: data.crypto_usdt_trc20 || '',
        crypto_usdt_bep20: data.crypto_usdt_bep20 || '',
        crypto_sol: data.crypto_sol || '',
        squad_enabled: data.squad_enabled !== false,
        nexapay_enabled: data.nexapay_enabled !== false,
        manual_bank_enabled: data.manual_bank_enabled !== false,
        crypto_enabled: data.crypto_enabled !== false,
        provider_balance_alert_threshold:
          (data as unknown as { provider_balance_alert_threshold?: string }).provider_balance_alert_threshold || '15.00',
      });
    }
    setLoading(false);
  }

  const handleSaveBank = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setSavingBank(true);
    setBankMessage(EMPTY_MESSAGE);
    const payload = {
      manual_bank_name: settings.manual_bank_name,
      manual_account_name: settings.manual_account_name,
      manual_account_number: settings.manual_account_number,
    };
    const res = await adminApi.updateSiteSettings(payload, token);
    setSavingBank(false);
    if (res.error) {
      setBankMessage({ type: 'error', text: res.error });
    } else {
      setBankMessage({ type: 'success', text: 'Bank details saved successfully' });
      setTimeout(() => setBankMessage(EMPTY_MESSAGE), 3000);
    }
  };

  const handleSaveCrypto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setSavingCrypto(true);
    setCryptoMessage(EMPTY_MESSAGE);

    const formData = new FormData();
    formData.append('binance_pay_id', settings.binance_pay_id);
    formData.append('crypto_usdt_trc20', settings.crypto_usdt_trc20);
    formData.append('crypto_usdt_bep20', settings.crypto_usdt_bep20);
    formData.append('crypto_sol', settings.crypto_sol);
    if (qrFile) {
      formData.append('binance_pay_qr', qrFile);
    }

    const res = await adminApi.updateCryptoSettings(formData, token);
    setSavingCrypto(false);
    if (res.error) {
      setCryptoMessage({ type: 'error', text: res.error });
    } else {
      setCryptoMessage({ type: 'success', text: 'Crypto settings saved successfully' });
      const data = res.data as Partial<SiteSettings>;
      if (data?.binance_pay_qr) {
        setSettings((prev) => ({ ...prev, binance_pay_qr: data.binance_pay_qr! }));
      }
      setQrFile(null);
      setTimeout(() => setCryptoMessage(EMPTY_MESSAGE), 3000);
    }
  };

  const toggleShowInactive = async () => {
    if (!token) return;
    const res = await adminApi.toggleShowInactiveServices(token);
    if (!res.error) {
      setSettings({ ...settings, show_inactive_services: !settings.show_inactive_services });
    }
  };

  const togglePaymentMethod = async (
    field: 'squad_enabled' | 'nexapay_enabled' | 'manual_bank_enabled' | 'crypto_enabled'
  ) => {
    if (!token) return;
    const newValue = !settings[field];
    const res = await adminApi.updateSiteSettings({ [field]: newValue }, token);
    if (!res.error) {
      setSettings((prev) => ({ ...prev, [field]: newValue }));
    }
  };

  const handleSaveAlertThreshold = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setSavingAlerts(true);
    setAlertMessage(EMPTY_MESSAGE);
    const res = await adminApi.updateSiteSettings(
      { provider_balance_alert_threshold: settings.provider_balance_alert_threshold },
      token
    );
    setSavingAlerts(false);
    if (res.error) {
      setAlertMessage({ type: 'error', text: res.error });
    } else {
      setAlertMessage({ type: 'success', text: 'Alert threshold updated successfully!' });
      setTimeout(() => setAlertMessage(EMPTY_MESSAGE), 4000);
    }
  };

  const handleTriggerTestAlert = async () => {
    if (!token) return;
    setTestingAlert(true);
    try {
      const res = await adminApi.triggerTestNotification(token);
      if (res.data) {
        if (typeof window !== 'undefined' && 'Notification' in window) {
          if (Notification.permission === 'granted') {
            new Notification('Test Alert: Low Balance at Provider', {
              body: 'Test notification triggered successfully! Browser desktop alerts are functioning properly.',
              icon: '/favicon.ico',
            });
          } else if (Notification.permission === 'default') {
            await Notification.requestPermission();
          }
        }
        setAlertMessage({
          type: 'success',
          text: 'Test alert generated! Check the top bell icon or desktop notifications.',
        });
        setTimeout(() => setAlertMessage(EMPTY_MESSAGE), 5000);
      }
    } catch {
      setAlertMessage({ type: 'error', text: 'Failed to generate test notification.' });
    }
    setTestingAlert(false);
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl space-y-5">
        <AdminPageHeader title="Site settings" description="Manage global application configurations." />
        <AdminSkeleton rows={4} className="h-40" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <AdminPageHeader
        title="Site settings"
        description="Manage global payment, deposit, and notification configurations."
        actions={
          <button
            type="button"
            onClick={async () => {
              if (!token) return;
              setExportingUsers(true);
              await adminApi.exportUsersCSV(token);
              setExportingUsers(false);
            }}
            disabled={exportingUsers}
            className={`${adminGhostBtn} ${adminFocus}`}
            title="Export users as CSV"
          >
            {exportingUsers ? (
              <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
            ) : (
              <Download size={14} strokeWidth={2.1} aria-hidden="true" />
            )}
            {exportingUsers ? 'Exporting…' : 'Export users (CSV)'}
          </button>
        }
      />

      <section className={`${adminCard} overflow-hidden`}>
        <div className="border-b border-slate-100 p-5 dark:border-white/6">
          <SectionHeading
            icon={Landmark}
            title="Manual bank deposit"
            description="Bank account users transfer to when using manual bank deposit."
          />
        </div>
        <form onSubmit={handleSaveBank} className="space-y-4 p-5">
          <Notice message={bankMessage} />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label htmlFor="bank-name" className={adminLabel}>Bank name</label>
              <input
                id="bank-name"
                type="text"
                className={adminField}
                placeholder="e.g. Opay, Moniepoint"
                value={settings.manual_bank_name}
                onChange={(e) => setSettings({ ...settings, manual_bank_name: e.target.value })}
              />
            </div>
            <div>
              <label htmlFor="bank-account-number" className={adminLabel}>Account number</label>
              <input
                id="bank-account-number"
                type="text"
                className={`${adminField} font-mono`}
                placeholder="0123456789"
                value={settings.manual_account_number}
                onChange={(e) => setSettings({ ...settings, manual_account_number: e.target.value })}
              />
            </div>
            <div className="md:col-span-2">
              <label htmlFor="bank-account-name" className={adminLabel}>Account name</label>
              <input
                id="bank-account-name"
                type="text"
                className={adminField}
                placeholder="John Doe"
                value={settings.manual_account_name}
                onChange={(e) => setSettings({ ...settings, manual_account_name: e.target.value })}
              />
            </div>
          </div>
          <div className="border-t border-slate-100 pt-4 dark:border-white/6">
            <button type="submit" disabled={savingBank} className={`${adminPrimaryBtn} ${adminFocus}`}>
              <Save size={14} strokeWidth={2.1} aria-hidden="true" />
              {savingBank ? 'Saving…' : 'Save bank details'}
            </button>
          </div>
        </form>
      </section>

      <section className={`${adminCard} overflow-hidden`}>
        <div className="border-b border-slate-100 p-5 dark:border-white/6">
          <SectionHeading
            icon={Bitcoin}
            title="Crypto deposit configuration"
            description="Binance Pay ID and on-chain wallet addresses shown to users."
            tone="amber"
          />
        </div>
        <form onSubmit={handleSaveCrypto} className="space-y-6 p-5">
          <Notice message={cryptoMessage} />

          <div>
            <h3 className="mb-3 flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-500 dark:text-[#8a94a8]">
              <span className="inline-block h-2 w-2 rounded-full bg-amber-400" />
              Binance Pay
            </h3>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label htmlFor="binance-pay-id" className={adminLabel}>Binance Pay ID</label>
                <input
                  id="binance-pay-id"
                  type="text"
                  className={`${adminField} font-mono`}
                  placeholder="e.g. 123456789"
                  value={settings.binance_pay_id}
                  onChange={(e) => setSettings({ ...settings, binance_pay_id: e.target.value })}
                />
              </div>
              <div>
                <span className={adminLabel}>QR code image</span>
                <input
                  type="file"
                  ref={qrInputRef}
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) setQrFile(f);
                  }}
                />
                <button
                  type="button"
                  onClick={() => qrInputRef.current?.click()}
                  className={`${adminFocus} flex w-full cursor-pointer items-center gap-2.5 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-left transition-colors hover:border-amber-400/60 dark:border-white/12 dark:bg-[#121828]/60 dark:hover:border-[#ffcf6b]/40`}
                >
                  <QrCode size={16} strokeWidth={1.9} aria-hidden="true" className="shrink-0 text-slate-400 dark:text-[#8a94a8]" />
                  <span className="min-w-0 flex-1 truncate text-xs">
                    {qrFile ? (
                      <span className="font-semibold text-slate-900 dark:text-[#eef1f7]">
                        {qrFile.name} <span className="font-normal text-slate-400 dark:text-[#6b7386]">— click to change</span>
                      </span>
                    ) : settings.binance_pay_qr ? (
                      <span className="font-semibold text-emerald-600 dark:text-[#3ee6b4]">
                        QR uploaded <span className="font-normal text-slate-400 dark:text-[#6b7386]">— click to replace</span>
                      </span>
                    ) : (
                      <span className="text-slate-500 dark:text-[#8a94a8]">Click to upload QR image</span>
                    )}
                  </span>
                </button>
              </div>
            </div>
          </div>

          <div>
            <h3 className="mb-3 flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-500 dark:text-[#8a94a8]">
              <span className="inline-block h-2 w-2 rounded-full bg-cyan-400" />
              On-chain wallet addresses
            </h3>
            <div className="space-y-4">
              <div>
                <label htmlFor="crypto-trc20" className={adminLabel}>USDT · TRC20 (Tron) address</label>
                <input
                  id="crypto-trc20"
                  type="text"
                  className={`${adminField} font-mono`}
                  placeholder="TXxxx..."
                  value={settings.crypto_usdt_trc20}
                  onChange={(e) => setSettings({ ...settings, crypto_usdt_trc20: e.target.value })}
                />
              </div>
              <div>
                <label htmlFor="crypto-bep20" className={adminLabel}>USDT · BEP20 (BSC) address</label>
                <input
                  id="crypto-bep20"
                  type="text"
                  className={`${adminField} font-mono`}
                  placeholder="0xxxx..."
                  value={settings.crypto_usdt_bep20}
                  onChange={(e) => setSettings({ ...settings, crypto_usdt_bep20: e.target.value })}
                />
              </div>
              <div>
                <label htmlFor="crypto-sol" className={adminLabel}>USDC (Solana) address</label>
                <input
                  id="crypto-sol"
                  type="text"
                  className={`${adminField} font-mono`}
                  placeholder="USDC Solana address..."
                  value={settings.crypto_sol}
                  onChange={(e) => setSettings({ ...settings, crypto_sol: e.target.value })}
                />
              </div>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4 dark:border-white/6">
            <button type="submit" disabled={savingCrypto} className={`${adminPrimaryBtn} ${adminFocus}`}>
              <Save size={14} strokeWidth={2.1} aria-hidden="true" />
              {savingCrypto ? 'Saving…' : 'Save crypto details'}
            </button>
          </div>
        </form>
      </section>

      <section className={`${adminCard} flex items-center justify-between gap-4 p-5`}>
        <div className="flex min-w-0 items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 text-slate-600 dark:border-white/8 dark:bg-white/5 dark:text-[#a6b0c3]">
            <ShieldCheck size={16} strokeWidth={2} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-[#eef1f7]">Show inactive services</h2>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-500 dark:text-[#8a94a8]">
              Allow regular users to see deactivated SMM services.
            </p>
          </div>
        </div>
        <Toggle checked={settings.show_inactive_services} onChange={toggleShowInactive} label="Show inactive services" />
      </section>

      <section className={`${adminCard} overflow-hidden`}>
        <div className="border-b border-slate-100 p-5 dark:border-white/6">
          <SectionHeading
            icon={WalletCards}
            title="Payment methods"
            description="Enable or disable payment methods available to users on the wallet top-up page."
          />
        </div>
        <div className="divide-y divide-slate-100 dark:divide-white/5">
          {PAYMENT_METHODS.map((method) => {
            const enabled = settings[method.field];
            return (
              <div key={method.field} className="flex items-center justify-between gap-4 p-5">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-900 dark:text-[#eef1f7]">{method.title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-500 dark:text-[#8a94a8]">{method.description}</p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span
                    className={`hidden rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] sm:inline-flex ${
                      enabled
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-[#3ee6b4]/25 dark:bg-[#3ee6b4]/10 dark:text-[#7ff0cd]'
                        : 'border-rose-200 bg-rose-50 text-rose-700 dark:border-[#ff5a52]/25 dark:bg-[#ff5a52]/10 dark:text-[#ff7f76]'
                    }`}
                  >
                    {enabled ? 'Enabled' : 'Disabled'}
                  </span>
                  <Toggle
                    checked={enabled}
                    onChange={() => togglePaymentMethod(method.field)}
                    label={`Toggle ${method.title}`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className={`${adminCard} overflow-hidden`}>
        <div className="border-b border-slate-100 p-5 dark:border-white/6">
          <SectionHeading
            icon={BellRing}
            title="Provider low-balance alerts"
            description="Receive in-app alerts and native desktop notifications before orders from connected resellers and users fail."
            tone="rose"
          />
        </div>
        <form onSubmit={handleSaveAlertThreshold} className="space-y-4 p-5">
          <Notice message={alertMessage} />

          <div>
            <label htmlFor="alert-threshold" className={adminLabel}>Alert trigger threshold (USD)</label>
            <div className="flex max-w-xs items-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50 transition-colors focus-within:border-primary focus-within:bg-white focus-within:ring-4 focus-within:ring-primary/10 dark:border-white/9 dark:bg-white/3 dark:focus-within:border-[#6fa8ff] dark:focus-within:ring-[#6fa8ff]/15">
              <span className="shrink-0 select-none pl-3.5 pr-2 text-sm font-semibold text-slate-500 dark:text-[#8a94a8]">$</span>
              <input
                id="alert-threshold"
                type="number"
                step="0.01"
                min="1"
                className="w-full bg-transparent py-2.5 pr-2 text-center font-mono text-sm font-semibold tabular-nums text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-[#eef1f7] dark:placeholder:text-[#5f687c]"
                placeholder="15.00"
                value={settings.provider_balance_alert_threshold}
                onChange={(e) => setSettings({ ...settings, provider_balance_alert_threshold: e.target.value })}
              />
              <span className="shrink-0 select-none pl-1 pr-3.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-400 dark:text-[#6b7386]">
                USD
              </span>
            </div>
            <p className="mt-2 max-w-lg text-xs leading-relaxed text-slate-500 dark:text-[#8a94a8]">
              When any active upstream provider&apos;s balance drops below this amount, your admin panel will trigger a desktop
              notification and display a prominent warning banner.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-white/6">
            <button
              type="button"
              onClick={handleTriggerTestAlert}
              disabled={testingAlert}
              className={`${adminGhostBtn} ${adminFocus}`}
            >
              {testingAlert ? (
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
              ) : (
                <Send size={13} strokeWidth={2.1} aria-hidden="true" />
              )}
              {testingAlert ? 'Testing…' : 'Send test notification'}
            </button>
            <button type="submit" disabled={savingAlerts} className={`${adminPrimaryBtn} ${adminFocus}`}>
              <Save size={14} strokeWidth={2.1} aria-hidden="true" />
              {savingAlerts ? 'Saving…' : 'Save alert'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
