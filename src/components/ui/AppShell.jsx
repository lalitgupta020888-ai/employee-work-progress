import { LogoMark, LogoutIcon } from './Icons';

const initialsOf = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase() || '?';

/**
 * Application chrome shared by every authenticated screen:
 * sticky glass topbar, brand identity, role pill, user cluster and page header.
 */
const AppShell = ({
  user,
  roleLabel,
  title,
  subtitle,
  actions = null,
  onLogout,
  width = 'max-w-7xl',
  children,
}) => (
  <div className="min-h-screen bg-ink-50">
    {/* Ambient backdrop */}
    <div
      className="pointer-events-none fixed inset-0 -z-10 bg-mesh-light opacity-70"
      aria-hidden="true"
    />

    <header className="glass-nav sticky top-0 z-40">
      <div className={`${width} mx-auto px-4 sm:px-6 lg:px-8`}>
        <div className="flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-gradient text-white shadow-glow">
              <LogoMark className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="font-display text-[0.95rem] font-bold leading-tight text-ink-900">
                Work<span className="text-brand-600">Pulse</span>
              </p>
              <p className="truncate text-[0.7rem] font-medium uppercase tracking-[0.14em] text-ink-400">
                {roleLabel}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {actions}

            <div className="hidden h-8 w-px bg-ink-200 sm:block" aria-hidden="true" />

            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-ink-900 text-xs font-bold text-white ring-2 ring-white">
                {initialsOf(user?.name)}
              </span>
              <div className="hidden leading-tight sm:block">
                <p className="text-sm font-semibold text-ink-900">{user?.name}</p>
                <p className="text-xs text-ink-400">@{user?.username}</p>
              </div>
            </div>

            <button
              onClick={onLogout}
              className="btn-ghost px-2.5"
              title="Sign out"
              aria-label="Sign out"
            >
              <LogoutIcon className="h-[1.15rem] w-[1.15rem]" />
              <span className="hidden md:inline">Sign out</span>
            </button>
          </div>
        </div>
      </div>
    </header>

    <main className={`${width} mx-auto px-4 pb-16 pt-8 sm:px-6 lg:px-8`}>
      {(title || subtitle) && (
        <div className="mb-7 animate-fade-up">
          {title && (
            <h1 className="text-balance text-2xl font-bold text-ink-900 sm:text-[1.75rem]">
              {title}
            </h1>
          )}
          {subtitle && <p className="mt-1.5 text-sm text-ink-500">{subtitle}</p>}
        </div>
      )}
      {children}
    </main>
  </div>
);

export default AppShell;
