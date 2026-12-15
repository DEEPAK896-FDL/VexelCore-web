import { Link } from 'react-router';
import { useDocumentMeta } from '../lib/hooks/useDocumentMeta';

export default function NotFoundPage() {
  useDocumentMeta({
    title: 'Page Not Found — VexelCore',
    description: 'The requested page could not be found.',
  });

  return (
    <div className="section-band bg-canvas">
      <div className="mx-auto max-w-content px-4 text-center sm:px-6">
        <p className="font-mono text-xs font-semibold uppercase tracking-wider text-accent">404</p>
        <h1 className="mt-2 font-display text-3xl font-bold text-heading sm:text-4xl">
          Page not found
        </h1>
        <p className="mt-3 text-body">
          The route you requested does not exist in this VexelCore prototype.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            to="/"
            className="inline-flex h-[44px] items-center rounded-btn bg-primary px-5 text-sm font-medium text-white hover:bg-primary-hover"
          >
            Back to Home
          </Link>
          <Link
            to="/live-demo"
            className="inline-flex h-[44px] items-center rounded-btn border border-border bg-canvas px-5 text-sm font-medium text-heading hover:bg-surface"
          >
            Open Live Demo
          </Link>
        </div>
      </div>
    </div>
  );
}
