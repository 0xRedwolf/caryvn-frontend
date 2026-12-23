'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Eye, EyeOff, LockKeyhole, User } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import AuthShell from '@/components/auth/AuthShell';

export default function LoginPage() {
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await login(loginIdentifier, password, remember);

    if (result.success) {
      router.push('/dashboard');
    } else {
      setError(result.error || 'Login failed. Please check your credentials.');
    }

    setLoading(false);
  };

  return (
    <AuthShell
      footer={
        <span className="inline-flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
          <span className="cv-mono text-[10px] uppercase tracking-[0.08em]">256-bit SSL encrypted</span>
          <span aria-hidden="true">·</span>
          <span className="cv-mono text-[10px] uppercase tracking-[0.08em]">Instant activation</span>
        </span>
      }
    >
      <h1>Welcome back</h1>
      <p className="cv-auth-sub">Log in to manage your orders, services and wallet.</p>

      {error && (
        <div className="cv-notice cv-notice-error mb-5" role="alert">
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="login" className="cv-field-label">
            Username or email
          </label>
          <div className="relative">
            <User
              size={16}
              strokeWidth={2}
              aria-hidden="true"
              className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: 'var(--cv-faint)' }}
            />
            <input
              id="login"
              type="text"
              value={loginIdentifier}
              onChange={(e) => setLoginIdentifier(e.target.value)}
              required
              autoComplete="username"
              placeholder="Enter username or email"
              className="cv-field"
              style={{ paddingLeft: 40 }}
            />
          </div>
        </div>

        <div>
          <div className="cv-auth-row" style={{ marginBottom: 8 }}>
            <label htmlFor="password" className="cv-field-label" style={{ marginBottom: 0 }}>
              Password
            </label>
            <Link href="/forgot-password" style={{ fontSize: '0.75rem', fontWeight: 600 }}>
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <LockKeyhole
              size={16}
              strokeWidth={2}
              aria-hidden="true"
              className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: 'var(--cv-faint)' }}
            />
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              placeholder="••••••••"
              className="cv-field"
              style={{ paddingLeft: 40, paddingRight: 44 }}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-lg cursor-pointer transition-colors hover:bg-white/[0.06]"
              style={{ color: 'var(--cv-muted)' }}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              title={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={16} strokeWidth={2} /> : <Eye size={16} strokeWidth={2} />}
            </button>
          </div>
        </div>

        <div className="cv-auth-row" style={{ paddingTop: 4 }}>
          <label className="cv-auth-check">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
            />
            <span>Remember this device</span>
          </label>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="cv-btn cv-btn-primary w-full mt-2 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {loading ? (
            <>
              <span
                className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"
                aria-hidden="true"
              />
              <span>Signing in...</span>
            </>
          ) : (
            <>
              <span>Login to Caryvn</span>
              <ArrowRight size={17} strokeWidth={2.2} aria-hidden="true" />
            </>
          )}
        </button>
      </form>

      <div className="cv-auth-switch">
        Don&apos;t have an account?{' '}
        <Link href="/register">Create an account</Link>
      </div>
    </AuthShell>
  );
}
