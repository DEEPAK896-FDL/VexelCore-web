import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2 } from 'lucide-react';
import { z } from 'zod';
import { vexelApi } from '../lib/api/client';
import { useDocumentMeta } from '../lib/hooks/useDocumentMeta';
import { useToastStore } from '../lib/store/toastStore';

const pilotSchema = z.object({
  name: z.string().min(2, 'Please enter your full name'),
  workEmail: z.string().email('Please enter a valid work email'),
  organisation: z.string().min(2, 'Please enter your bank or organisation name'),
  role: z.string().min(2, 'Please enter your role'),
  platform: z.enum(['Android', 'iOS', 'Both']),
  mauRange: z.string().min(1, 'Select monthly active users range'),
  message: z.string().min(10, 'Please share a brief note on your pilot scope'),
});

type PilotFormValues = z.infer<typeof pilotSchema>;

export default function PilotPage() {
  useDocumentMeta({
    title: 'Request a Pilot — VexelCore',
    description:
      'Request sandbox SDK credentials and schedule a technical evaluation with the VexelCore team.',
  });

  const pushToast = useToastStore((s) => s.pushToast);
  const [submittedNote, setSubmittedNote] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PilotFormValues>({
    resolver: zodResolver(pilotSchema),
    defaultValues: {
      platform: 'Both',
      mauRange: '1M – 5M',
    },
  });

  const onSubmit = async (values: PilotFormValues) => {
    const res = await vexelApi.submitPilotRequest(values);
    setSubmittedNote(res.message);
    pushToast({
      title: res.message,
      description: `Reference ID: ${res.id}`,
      tone: 'success',
    });
    reset();
  };

  return (
    <div className="section-band bg-canvas">
      <div className="mx-auto max-w-content px-4 sm:px-6">
        <div className="mx-auto max-w-2xl">
          <span className="font-mono text-xs font-semibold uppercase tracking-wider text-accent">
            Pilot onboarding
          </span>
          <h1 className="mt-2 font-display text-3xl font-bold text-heading sm:text-4xl">
            Request a Pilot
          </h1>
          <p className="mt-2 text-body">
            Phase 1 prototype stores your request locally in browser storage. Phase 2 will submit
            directly to the VexelCore onboarding API.
          </p>

          {submittedNote && (
            <div
              className="mt-6 flex items-center gap-3 rounded-card border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-950"
              role="status"
            >
              <CheckCircle2 className="h-5 w-5 shrink-0 text-success" />
              <span>{submittedNote}</span>
            </div>
          )}

          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="mt-8 space-y-5 rounded-card border border-border bg-surface p-6 shadow-card"
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="pilot-name" className="block text-sm font-medium text-heading">
                  Full name
                </label>
                <input
                  id="pilot-name"
                  type="text"
                  {...register('name')}
                  className="mt-1.5 h-11 w-full rounded-btn border border-border bg-canvas px-3.5 text-sm text-heading"
                />
                {errors.name && (
                  <p className="mt-1 text-xs text-alert">{errors.name.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="pilot-email" className="block text-sm font-medium text-heading">
                  Work email
                </label>
                <input
                  id="pilot-email"
                  type="email"
                  {...register('workEmail')}
                  className="mt-1.5 h-11 w-full rounded-btn border border-border bg-canvas px-3.5 text-sm text-heading"
                />
                {errors.workEmail && (
                  <p className="mt-1 text-xs text-alert">{errors.workEmail.message}</p>
                )}
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="pilot-org" className="block text-sm font-medium text-heading">
                  Organisation
                </label>
                <input
                  id="pilot-org"
                  type="text"
                  {...register('organisation')}
                  className="mt-1.5 h-11 w-full rounded-btn border border-border bg-canvas px-3.5 text-sm text-heading"
                />
                {errors.organisation && (
                  <p className="mt-1 text-xs text-alert">{errors.organisation.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="pilot-role" className="block text-sm font-medium text-heading">
                  Role
                </label>
                <input
                  id="pilot-role"
                  type="text"
                  placeholder="e.g. CISO, Head of Fraud"
                  {...register('role')}
                  className="mt-1.5 h-11 w-full rounded-btn border border-border bg-canvas px-3.5 text-sm text-heading"
                />
                {errors.role && (
                  <p className="mt-1 text-xs text-alert">{errors.role.message}</p>
                )}
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="pilot-platform" className="block text-sm font-medium text-heading">
                  Platform
                </label>
                <select
                  id="pilot-platform"
                  {...register('platform')}
                  className="mt-1.5 h-11 w-full rounded-btn border border-border bg-canvas px-3.5 text-sm text-heading"
                >
                  <option value="Android">Android</option>
                  <option value="iOS">iOS</option>
                  <option value="Both">Both (Android &amp; iOS)</option>
                </select>
              </div>

              <div>
                <label htmlFor="pilot-mau" className="block text-sm font-medium text-heading">
                  Monthly active users
                </label>
                <select
                  id="pilot-mau"
                  {...register('mauRange')}
                  className="mt-1.5 h-11 w-full rounded-btn border border-border bg-canvas px-3.5 text-sm text-heading"
                >
                  <option value="< 1M">&lt; 1M</option>
                  <option value="1M – 5M">1M – 5M</option>
                  <option value="5M – 25M">5M – 25M</option>
                  <option value="25M+">25M+</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="pilot-message" className="block text-sm font-medium text-heading">
                Pilot scope &amp; payment rails
              </label>
              <textarea
                id="pilot-message"
                rows={4}
                placeholder="Tell us about your UPI / mobile banking flow and target timeline…"
                {...register('message')}
                className="mt-1.5 w-full rounded-btn border border-border bg-canvas p-3.5 text-sm text-heading"
              />
              {errors.message && (
                <p className="mt-1 text-xs text-alert">{errors.message.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex h-[44px] items-center justify-center rounded-btn bg-primary px-6 text-sm font-medium text-white transition-colors hover:bg-primary-hover disabled:opacity-60"
            >
              {isSubmitting ? 'Submitting…' : 'Submit pilot request'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
