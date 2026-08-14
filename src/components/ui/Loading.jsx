import { LogoMark, AlertIcon } from './Icons';

/** Inline spinner sized to its context. */
export const Spinner = ({ className = 'h-5 w-5' }) => (
  <svg className={`animate-spin ${className}`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2.5" opacity=".2" />
    <path
      d="M21 12a9 9 0 0 0-9-9"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
    />
  </svg>
);

/** Full-page splash shown while the session is being restored. */
export const FullPageLoader = ({ label = 'Loading your workspace…' }) => (
  <div className="grid min-h-screen place-items-center bg-ink-50">
    <div className="pointer-events-none fixed inset-0 bg-mesh-light opacity-70" aria-hidden="true" />
    <div className="relative flex flex-col items-center gap-4">
      <span className="grid h-12 w-12 animate-pulse place-items-center rounded-2xl bg-brand-gradient text-white shadow-glow">
        <LogoMark className="h-6 w-6" />
      </span>
      <p className="flex items-center gap-2 text-sm font-medium text-ink-500">
        <Spinner className="h-4 w-4" />
        {label}
      </p>
    </div>
  </div>
);

/** Placeholder cards that keep dashboard layout stable while data loads. */
export const SkeletonList = ({ count = 3 }) => (
  <div className="grid gap-4" aria-busy="true" aria-label="Loading">
    {Array.from({ length: count }).map((_, index) => (
      <div key={index} className="surface p-5">
        <div className="flex items-center gap-3.5">
          <div className="h-11 w-11 animate-pulse rounded-xl bg-ink-100" />
          <div className="flex-1 space-y-2">
            <div className="h-3.5 w-40 animate-pulse rounded bg-ink-100" />
            <div className="h-3 w-24 animate-pulse rounded bg-ink-100" />
          </div>
        </div>
        <div className="mt-5 space-y-2">
          <div className="h-3 w-full animate-pulse rounded bg-ink-100" />
          <div className="h-3 w-4/5 animate-pulse rounded bg-ink-100" />
        </div>
      </div>
    ))}
  </div>
);

/** Error panel with a retry affordance. */
export const ErrorState = ({ message, onRetry }) => (
  <div className="surface animate-fade-up px-6 py-14 text-center">
    <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-rose-50 text-rose-500 ring-1 ring-inset ring-rose-100">
      <AlertIcon className="h-7 w-7" />
    </span>
    <h3 className="mt-5 text-lg font-bold text-ink-900">Could not load this page</h3>
    <p className="mx-auto mt-2 max-w-sm text-balance text-sm leading-relaxed text-ink-500">
      {message}
    </p>
    {onRetry && (
      <button className="btn-secondary mt-6" onClick={onRetry}>
        Try again
      </button>
    )}
  </div>
);
