import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Eye, EyeOff, KeyRound, Lock, ShieldCheck } from 'lucide-react';
import type { AuthStatusResponse } from '../../types/site';

interface AdminLoginProps {
  authStatus: AuthStatusResponse;
  onAuthenticated: (token: string, username: string) => void;
  onNavigateHome: () => void;
}

export function AdminLogin({
  authStatus,
  onAuthenticated,
  onNavigateHome,
}: AdminLoginProps) {
  const isSetup = authStatus.mode === 'unclaimed';

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showRecovery, setShowRecovery] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (isSetup) {
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
      if (password.length < 8) {
        setError('Password must be at least 8 characters long.');
        return;
      }
    }

    setSubmitting(true);
    try {
      const endpoint = isSetup ? '/api/auth/setup' : '/api/auth/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password }),
      });
      const data = (await res.json()) as {
        token?: string;
        username?: string;
        error?: string;
      };

      if (!res.ok || !data.token) {
        setError(data.error || 'Authentication failed.');
        return;
      }

      onAuthenticated(data.token, data.username || username.trim());
    } catch {
      setError('Unable to reach authentication server.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="cyber-data-grid relative flex min-h-screen items-center justify-center bg-[#050507] px-6 py-16">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 35%, rgba(var(--empire-accent-soft-rgb), 0.16), transparent 62%)',
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="cyber-panel cyber-reticle relative z-10 w-full max-w-md rounded-xl p-7 sm:p-9"
      >
        <button
          type="button"
          onClick={onNavigateHome}
          className="mb-6 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-slate-400 transition-colors hover:text-white cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-[var(--empire-accent-light)]" />
          <span>Back to Public Portfolio</span>
        </button>

        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-red-500/35 bg-[#12080A] text-[var(--empire-accent-light)]">
            {isSetup ? <KeyRound className="h-5 w-5" /> : <Lock className="h-5 w-5" />}
          </div>
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[var(--empire-accent-light)]">
              Private Access
            </p>
            <h1 className="font-display text-xl sm:text-2xl font-semibold tracking-wide text-white">
              {isSetup ? 'Claim Admin Account' : 'Admin Portal Sign In'}
            </h1>
          </div>
        </div>

        <p className="mt-4 text-xs sm:text-sm leading-relaxed text-slate-400">
          {isSetup
            ? 'No admin credentials are configured yet. Create your private username and password once to lock and unlock the Dark Empire command portal.'
            : 'Enter your authorized administrator credentials to manage content and inspect live visitor analytics.'}
        </p>

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
          <div>
            <label
              htmlFor="admin-username"
              className="block font-mono text-[11px] uppercase tracking-wider text-slate-300 mb-1.5"
            >
              Username
            </label>
            <input
              id="admin-username"
              type="text"
              required
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter admin username"
              className="w-full rounded-lg border border-white/15 bg-[#050507] px-4 py-2.5 text-sm text-white placeholder:text-slate-600 focus:border-[var(--empire-accent-light)] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block font-mono text-[11px] uppercase tracking-wider text-slate-300 mb-1.5"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete={isSetup ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={isSetup ? 'Minimum 8 characters' : 'Enter password'}
                className="w-full rounded-lg border border-white/15 bg-[#050507] px-4 py-2.5 pr-11 text-sm text-white placeholder:text-slate-600 focus:border-[var(--empire-accent-light)] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:text-white cursor-pointer"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {isSetup && (
            <div>
              <label
                htmlFor="admin-confirm"
                className="block font-mono text-[11px] uppercase tracking-wider text-slate-300 mb-1.5"
              >
                Confirm Password
              </label>
              <input
                id="admin-confirm"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                className="w-full rounded-lg border border-white/15 bg-[#050507] px-4 py-2.5 text-sm text-white placeholder:text-slate-600 focus:border-[var(--empire-accent-light)] focus:outline-none"
              />
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-500/45 bg-[#1B090C] px-4 py-3 text-xs text-red-200"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            style={{
              backgroundColor: 'var(--empire-accent)',
            }}
            className="mt-2 inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg px-5 py-3 font-mono text-xs uppercase tracking-[0.16em] font-semibold text-white transition-all hover:brightness-115 disabled:opacity-50 cursor-pointer"
          >
            <ShieldCheck className="h-4 w-4" />
            <span>
              {submitting
                ? 'Verifying...'
                : isSetup
                ? 'Create Admin Access'
                : 'Sign In to Portal'}
            </span>
          </button>
        </form>

        {!isSetup && (
          <div className="mt-5 border-t border-white/10 pt-4">
            <button
              type="button"
              onClick={() => setShowRecovery((prev) => !prev)}
              className="font-mono text-[11px] text-slate-400 transition-colors hover:text-[var(--empire-accent-light)] cursor-pointer"
            >
              {showRecovery ? 'Hide recovery steps' : 'Forgot username or password?'}
            </button>

            {showRecovery && (
              <div className="mt-3 rounded-lg border border-white/10 bg-[#050507] p-4 text-xs leading-relaxed text-slate-300 space-y-2">
                {authStatus.mode === 'env' ? (
                  <>
                    <p>
                      Open <strong>Settings &gt; Secrets</strong> (or <strong>Environment Variables</strong> on Vercel) and set a new{' '}
                      <code className="font-mono text-white">ADMIN_USERNAME</code> and{' '}
                      <code className="font-mono text-white">ADMIN_PASSWORD</code>, then reload the app.
                    </p>
                    <p className="text-[11px] text-slate-400">
                      If you only set a password without a username, the default username is{' '}
                      <code className="font-mono text-slate-200">admin</code>. Removing{' '}
                      <code className="font-mono text-slate-200">ADMIN_PASSWORD</code> re-enables the in-app setup form.
                    </p>
                  </>
                ) : (
                  <p>
                    To reset a forgotten local admin login, add a new{' '}
                    <code className="font-mono text-white">ADMIN_USERNAME</code> and{' '}
                    <code className="font-mono text-white">ADMIN_PASSWORD</code> in{' '}
                    <strong>Settings &gt; Secrets</strong> (which immediately overrides local credentials).
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </motion.div>
    </div>
  );
}
