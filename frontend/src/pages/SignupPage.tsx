import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router';
import { AuthBrandPanel } from '../components/auth/AuthBrandPanel';
import { Logo } from '../components/ui/Logo';
import { signupSchema } from '../lib/api/auth';
import { useDocumentMeta } from '../lib/hooks/useDocumentMeta';
import { useAuthStore } from '../lib/store/authStore';
import type { z } from 'zod';

type SignupValues = z.infer<typeof signupSchema>;

function passwordStrength(pw: string): { label: string; score: number; color: string } {
  let score = 0;
  if (pw.length >= 8) score += 1;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 1;
  if (/[0-9]/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;

  if (score <= 1) return { label: 'Weak', score: 25, color: 'bg-alert' };
  if (score === 2) return { label: 'Fair', score: 50, color: 'bg-warning' };
  if (score === 3) return { label: 'Good', score: 75, color: 'bg-accent' };
  return { label: 'Strong', score: 100, color: 'bg-success' };
}

export default function SignupPage() {
  useDocumentMeta({
    title: 'Create account',
    description: 'Create an evaluation account for VexelCore.',
  });

  const navigate = useNavigate();
  const { signup, loginAsGuestEvaluator, isLoading } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    watch,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      role: 'bank_analyst',
    },
  });

  const passwordVal = watch('password') ?? '';
  const strength = passwordStrength(passwordVal);

  const onSubmit = async (values: SignupValues) => {
    setFormError(null);
    try {
      await signup(values);
      navigate('/app', { replace: true });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to create account');
    }
  };

  const handleGuest = async () => {
    setFormError(null);
    await loginAsGuestEvaluator();
    navigate('/app', { replace: true });
  };

  return (
    <div className="grid min-h-screen bg-canvas lg:grid-cols-2">
      <div className="flex flex-col justify-between px-6 py-8 sm:px-12 lg:px-16">
        <Logo />

        <div className="mx-auto my-8 w-full max-w-md">
          <h1 className="font-display text-3xl font-bold text-heading">Create your account</h1>
          <p className="mt-2 text-sm text-body">
            Choose a role to tailor your VexelCore workspace.
          </p>

          {formError && (
            <div
              role="alert"
              className="mt-4 rounded-btn border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-alert"
            >
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-4">
            <div>
              <label htmlFor="signup-name" className="block text-sm font-medium text-heading">
                Full name
              </label>
              <input
                id="signup-name"
                type="text"
                autoComplete="name"
                placeholder="Aditi Rao"
                {...register('name')}
                className="mt-1.5 h-11 w-full rounded-btn border border-border bg-surface px-3.5 text-sm text-heading"
              />
              {errors.name && <p className="mt-1 text-xs text-alert">{errors.name.message}</p>}
            </div>

            <div>
              <label htmlFor="signup-email" className="block text-sm font-medium text-heading">
                Work email
              </label>
              <input
                id="signup-email"
                type="email"
                autoComplete="email"
                placeholder="aditi@bank.com"
                {...register('email')}
                className="mt-1.5 h-11 w-full rounded-btn border border-border bg-surface px-3.5 text-sm text-heading"
              />
              {errors.email && (
                <p className="mt-1 text-xs text-alert">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="signup-role" className="block text-sm font-medium text-heading">
                Role
              </label>
              <select
                id="signup-role"
                {...register('role')}
                className="mt-1.5 h-11 w-full rounded-btn border border-border bg-surface px-3.5 text-sm text-heading"
              >
                <option value="bank_analyst">Bank Fraud Analyst</option>
                <option value="developer">Mobile Engineering Lead</option>
                <option value="evaluator">Evaluator / Judge</option>
              </select>
            </div>

            <div>
              <label htmlFor="signup-password" className="block text-sm font-medium text-heading">
                Password
              </label>
              <div className="relative mt-1.5">
                <input
                  id="signup-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  {...register('password')}
                  className="h-11 w-full rounded-btn border border-border bg-surface pl-3.5 pr-10 text-sm text-heading"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-muted hover:text-heading"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {passwordVal.length > 0 && (
                <div className="mt-2">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                    <div
                      className={`h-full transition-all ${strength.color}`}
                      style={{ width: `${strength.score}%` }}
                    />
                  </div>
                  <p className="mt-1 font-mono text-[11px] text-muted">
                    Strength: {strength.label}
                  </p>
                </div>
              )}
              {errors.password && (
                <p className="mt-1 text-xs text-alert">{errors.password.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex h-[44px] w-full items-center justify-center gap-2 rounded-btn bg-primary text-sm font-medium text-white transition-colors hover:bg-primary-hover disabled:opacity-60"
            >
              {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
              Create account
            </button>
          </form>

          <div className="mt-3">
            <button
              type="button"
              onClick={handleGuest}
              disabled={isLoading}
              className="inline-flex h-[44px] w-full items-center justify-center rounded-btn border border-border bg-surface text-sm font-medium text-heading transition-colors hover:bg-canvas"
            >
              Continue as guest evaluator
            </button>
          </div>

          <p className="mt-4 text-xs text-muted">
            Demo sign-in: accounts exist only in this browser until the production backend is
            connected.
          </p>

          <p className="mt-5 text-sm text-body">
            Already have an account?{' '}
            <Link to="/login" className="font-medium text-accent hover:underline">
              Sign in
            </Link>
          </p>
        </div>

        <p className="text-xs text-muted">
          <Link to="/" className="hover:text-heading">
            ← Back to overview
          </Link>
        </p>
      </div>

      <AuthBrandPanel />
    </div>
  );
}
