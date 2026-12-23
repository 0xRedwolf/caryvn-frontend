'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import AuthShell from '@/components/auth/AuthShell';

function scorePassword(password: string): number {
  if (!password) return 0;
  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password) && /[^A-Za-z0-9]/.test(password)) score += 1;
  return Math.min(4, score);
}

const STRENGTH_LABEL = ['', 'Weak', 'Fair', 'Good', 'Strong'];

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    email: '',
    username: '',
    password: '',
    password2: '',
    first_name: '',
    last_name: '',
  });
  const [showPassword1, setShowPassword1] = useState(false);
  const [showPassword2, setShowPassword2] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const router = useRouter();

  const strength = useMemo(() => scorePassword(formData.password), [formData.password]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.password2) {
      setError('Passwords do not match. Please verify both fields.');
      return;
    }

    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    setLoading(true);
    const result = await register(formData);

    if (result.success) {
      router.push('/dashboard');
    } else {
      setError(result.error || 'Registration failed. Please review your details.');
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
          <span aria-hidden="true">·</span>
          <span className="cv-mono text-[10px] uppercase tracking-[0.08em]">24/7 support</span>
        </span>
      }
    >
      <h1>Create your account</h1>
      <p className="cv-auth-sub">Join Caryvn to start boosting your social presence.</p>

      {error && (
        <div className="cv-notice cv-notice-error mb-5" role="alert">
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label htmlFor="first_name" className="cv-field-label">
              First name
            </label>
            <input
              id="first_name"
              name="first_name"
              type="text"
              value={formData.first_name}
              onChange={handleChange}
              autoComplete="given-name"
              placeholder="John"
              className="cv-field"
            />
          </div>
          <div>
            <label htmlFor="last_name" className="cv-field-label">
              Last name
            </label>
            <input
              id="last_name"
              name="last_name"
              type="text"
              value={formData.last_name}
              onChange={handleChange}
              autoComplete="family-name"
              placeholder="Doe"
              className="cv-field"
            />
          </div>
        </div>

        <div>
          <label htmlFor="email" className="cv-field-label">
            Email address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            required
            autoComplete="email"
            placeholder="you@example.com"
            className="cv-field"
          />
        </div>

        <div>
          <label htmlFor="username" className="cv-field-label">
            Username
          </label>
          <div className="relative">
            <span
              className="absolute left-3.5 top-1/2 -translate-y-1/2 cv-mono text-xs select-none"
              style={{ color: 'var(--cv-faint)' }}
              aria-hidden="true"
            >
              @
            </span>
            <input
              id="username"
              name="username"
              type="text"
              value={formData.username}
              onChange={handleChange}
              required
              autoComplete="username"
              placeholder="choose_username"
              className="cv-field"
              style={{ paddingLeft: 30 }}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label htmlFor="password" className="cv-field-label">
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPassword1 ? 'text' : 'password'}
                value={formData.password}
                onChange={handleChange}
                required
                autoComplete="new-password"
                placeholder="••••••••"
                className="cv-field"
                style={{ paddingRight: 40 }}
              />
              <button
                type="button"
                onClick={() => setShowPassword1(!showPassword1)}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-lg cursor-pointer transition-colors hover:bg-white/[0.06]"
                style={{ color: 'var(--cv-muted)' }}
                aria-label={showPassword1 ? 'Hide password' : 'Show password'}
              >
                {showPassword1 ? <EyeOff size={15} strokeWidth={2} /> : <Eye size={15} strokeWidth={2} />}
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="password2" className="cv-field-label">
              Confirm password
            </label>
            <div className="relative">
              <input
                id="password2"
                name="password2"
                type={showPassword2 ? 'text' : 'password'}
                value={formData.password2}
                onChange={handleChange}
                required
                autoComplete="new-password"
                placeholder="••••••••"
                className="cv-field"
                style={{ paddingRight: 40 }}
              />
              <button
                type="button"
                onClick={() => setShowPassword2(!showPassword2)}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-lg cursor-pointer transition-colors hover:bg-white/[0.06]"
                style={{ color: 'var(--cv-muted)' }}
                aria-label={showPassword2 ? 'Hide password' : 'Show password'}
              >
                {showPassword2 ? <EyeOff size={15} strokeWidth={2} /> : <Eye size={15} strokeWidth={2} />}
              </button>
            </div>
          </div>
        </div>

        <div>
          <div className="cv-pw-meter" data-score={strength} aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
          </div>
          <p className="cv-small" style={{ fontSize: '0.75rem', marginTop: 6 }}>
            {formData.password
              ? `${STRENGTH_LABEL[strength]} · at least 8 characters`
              : 'Must be at least 8 characters long'}
          </p>
        </div>

        <div className="flex items-start gap-2.5 pt-1">
          <input
            type="checkbox"
            id="terms"
            required
            className="w-4 h-4 mt-0.5 cursor-pointer"
            style={{ accentColor: 'var(--cv-accent)' }}
          />
          <label htmlFor="terms" className="text-xs leading-snug cursor-pointer select-none" style={{ color: 'var(--cv-muted)' }}>
            I agree to the <Link href="/terms">Terms of Service</Link> and{' '}
            <Link href="/privacy">Privacy Policy</Link>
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
              <span>Creating account...</span>
            </>
          ) : (
            <>
              <span>Create account</span>
              <ArrowRight size={17} strokeWidth={2.2} aria-hidden="true" />
            </>
          )}
        </button>
      </form>

      <div className="cv-auth-switch">
        Already have an account? <Link href="/login">Login</Link>
      </div>
    </AuthShell>
  );
}
