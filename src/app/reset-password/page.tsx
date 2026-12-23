'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { authApi } from '@/lib/api';
import AuthShell from '@/components/auth/AuthShell';

function ResetPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const uid = searchParams.get('uid');
  const token = searchParams.get('token');
  const hasLink = Boolean(uid && token);

  useEffect(() => {
    if (!hasLink) {
      setMessage({ type: 'error', text: 'Invalid reset link. Please request a new one.' });
    }
  }, [hasLink]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uid || !token) return;

    if (password !== confirmPassword) {
      setMessage({ type: 'error', text: 'Passwords do not match' });
      return;
    }

    if (password.length < 8) {
      setMessage({ type: 'error', text: 'Password must be at least 8 characters long' });
      return;
    }

    setLoading(true);
    setMessage(null);

    try {
      const result = await authApi.confirmPasswordReset({
        uid,
        token,
        new_password: password,
      });

      if (result.error) {
        setMessage({ type: 'error', text: result.error });
      } else {
        setMessage({ type: 'success', text: 'Password reset successful! Redirecting to login...' });
        setTimeout(() => {
          router.push('/login');
        }, 3000);
      }
    } catch {
      setMessage({ type: 'error', text: 'An unexpected error occurred. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell footer={<span className="cv-mono text-[10px] uppercase tracking-[0.08em]">Secure password reset</span>}>
      <h1>Set new password</h1>
      <p className="cv-auth-sub">Please enter and confirm your new password below.</p>

      {message && (
        <div
          className={`cv-notice mb-5 ${message.type === 'success' ? 'cv-notice-success' : 'cv-notice-error'}`}
          role={message.type === 'error' ? 'alert' : 'status'}
        >
          <span>{message.text}</span>
        </div>
      )}

      {hasLink ? (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="password" className="cv-field-label">
              New password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              required
              autoComplete="new-password"
              className="cv-field"
            />
          </div>

          <div>
            <label htmlFor="confirmPassword" className="cv-field-label">
              Confirm new password
            </label>
            <input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Repeat new password"
              required
              autoComplete="new-password"
              className="cv-field"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="cv-btn cv-btn-primary w-full disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <span
                  className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"
                  aria-hidden="true"
                />
                <span>Resetting...</span>
              </>
            ) : (
              <>
                <span>Reset password</span>
                <ArrowRight size={17} strokeWidth={2.2} aria-hidden="true" />
              </>
            )}
          </button>
        </form>
      ) : (
        <Link href="/forgot-password" className="cv-btn cv-btn-primary w-full">
          Request new link
          <ArrowRight size={17} strokeWidth={2.2} aria-hidden="true" />
        </Link>
      )}

      <div className="cv-auth-switch">
        <Link href="/login">Back to login</Link>
      </div>
    </AuthShell>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="cv-landing min-h-screen flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-[#3d6bff] border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <ResetPasswordContent />
    </Suspense>
  );
}
