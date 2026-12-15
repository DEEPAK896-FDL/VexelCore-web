import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { AuthBrandPanel } from '../components/auth/AuthBrandPanel';
import { Logo } from '../components/ui/Logo';
import { loginSchema } from '../lib/api/auth';
import { useDocumentMeta } from '../lib/hooks/useDocumentMeta';
import { useAuthStore } from '../lib/store/authStore';
import type { z } from 'zod';

type LoginValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  useDocumentMeta({
    title: 'Sign in',
    description: 'Sign in to the VexelCore evaluation workspace.',
  });

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const nextPath = searchParams.get('next') || '/app';
  const { login, loginAsGuestEvaluator, isLoading } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (values: LoginValues) => {
    setFormError(null);
    try {
      await login(values);
      navigate(nextPath, { replace: true });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to sign in');
    }
  };

  const handleGuest = async () => {
    setFormError(null);
    await loginAsGuestEvaluator();
    navigate(nextPath, { replace: true });
  };

  return (
    <div className="grid min-h-screen bg-canvas lg:grid-cols-2">
      <div className="flex flex-col justify-between px-6 py-8 sm:px-12 lg:px-16">
        <Logo />

        <div className="mx-auto my-10 w-full max-w-md">
          <h1 className="font-display text-3xl font-bold text-heading">Sign in to VexelCore</h1>
          <p className="mt-2 text-sm text-body">
            Access the scanner, attack simulator, bank console, and SDK configuration tools.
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
              <label htmlFor="login-email" className="block text-sm font-medium text-heading">
                Work email
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                placeholder="analyst@bank.com"
                {...register('email')}
                className="mt-1.5 h-11 w-full rounded-btn border border-border bg-surface px-3.5 text-sm text-heading"
              />
              {errors.email && (
                <p className="mt-1 text-xs text-alert">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="login-password" className="block text-sm font-medium text-heading">
                Password
              </label>
              <div className="relative mt-1.5">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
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
              Sign in
            </button>
          </form>

          <div className="mt-4">
            <button
              type="button"
              onClick={handleGuest}
              disabled={isLoading}
              className="inline-flex h-[44px] w-full items-center justify-center rounded-btn border border-border bg-surface text-sm font-medium text-heading transition-colors hover:bg-canvas"
            >
              Continue as guest evaluator
            </button>
          </div>

          <p className="mt-5 text-xs text-muted">
            Demo sign-in: accounts exist only in this browser until the production backend is
            connected.
          </p>

          <p className="mt-6 text-sm text-body">
            New to VexelCore?{' '}
            <Link to="/signup" className="font-medium text-accent hover:underline">
              Create an account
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
