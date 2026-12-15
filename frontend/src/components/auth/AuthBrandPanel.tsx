import { HeroAnimatedPhone } from '../phone/HeroAnimatedPhone';
import { Logo } from '../ui/Logo';

export function AuthBrandPanel() {
  return (
    <div className="midnight-dot-grid hidden flex-col justify-between border-l border-white/10 p-10 text-slate-300 lg:flex">
      <div className="flex items-center justify-between">
        <Logo dark />
        <span className="rounded border border-white/15 bg-white/5 px-2.5 py-1 font-mono text-[11px] text-slate-300">
          Simulated
        </span>
      </div>

      <div className="my-8 flex flex-col items-center">
        <HeroAnimatedPhone dark />
      </div>

      <div className="border-t border-white/10 pt-5">
        <p className="font-display text-lg font-semibold text-white">
          Pre-transaction protection inside the banking app.
        </p>
        <p className="mt-1 text-sm text-slate-300">
          Inspect coercive smishing detection, OS posture checks, and zero-PII risk vectors.
        </p>
      </div>
    </div>
  );
}
