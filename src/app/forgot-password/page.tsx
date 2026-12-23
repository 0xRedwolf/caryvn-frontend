'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Mail } from 'lucide-react';
import { authApi } from '@/lib/api';
import AuthShell from '@/components/auth/AuthShell';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    setMessage(null);

    try {
      const result = await authApi.requestPasswordReset(email);
      if (result.error) {
        setMessage({ type: 'error', text: result.error });
      } else {
        setMessage({
          type: 'success',
          text: 'If that email exists, a reset link has been sent. Please check your inbox.',
        });
        setEmail('');
      }
    } catch {
      setMessage({ type: 'error', text: 'An unexpected error occurred. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell footer={<span className="cv-mono text-[10px] uppercase tracking-[0.08em]">Secure password reset</span>}>
      <h1>Forgot password</h1>
      <p className="cv-auth-sub">
        Enter your email address and we&apos;ll send you a link to reset your password.
      </p>

      {message && (
        <div
          className={`cv-notice mb-5 ${message.type === 'success' ? 'cv-notice-success' : 'cv-notice-error'}`}
          role={message.type === 'error' ? 'alert' : 'status'}
        >
          <span>{message.text}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="email" className="cv-field-label">
            Email address
          </label>
          <div className="relative">
            <Mail
              size={16}
              strokeWidth={2}
              aria-hidden="true"
              className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: 'var(--cv-faint)' }}
            />
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              required
              autoComplete="email"
              className="cv-field"
              style={{ paddingLeft: 40 }}
            />
          </div>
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
              <span>Sending...</span>
            </>
          ) : (
            <>
              <span>Send reset link</span>
              <ArrowRight size={17} strokeWidth={2.2} aria-hidden="true" />
            </>
          )}
        </button>
      </form>

      <div className="cv-auth-switch">
        Remembered it? <Link href="/login">Back to login</Link>
      </div>
    </AuthShell>
  );
}
