import { useEffect, useRef, useState } from 'react';
import { LogoMark, LogoutIcon, LockIcon, BuildingIcon, ChevronDownIcon } from './Icons';

export const initialsOf = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase() || '?';

/**
 * Application chrome shared by every authenticated screen: sticky glass topbar,
 * organisation identity, role pill, account menu and page header.
 */
const AppShell = ({
  user,
  roleLabel,
  title,
  subtitle,
  actions = null,
  toolbar = null,
  onLogout,
  onChangePassword,
  width = 'max-w-7xl',
  children,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return undefined;

    const onPointerDown = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) setMenuOpen(false);
    };
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };

    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  return (
    <div className="min-h-screen bg-ink-50">
      <div
        className="pointer-events-none fixed inset-0 -z-10 bg-mesh-light opacity-70"
        aria-hidden="true"
      />

      <header className="glass-nav safe-top sticky top-0 z-40">
        <div className={`${width} mx-auto px-4 sm:px-6 lg:px-8`}>
          <div className="flex h-16 items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-gradient text-white shadow-glow">
                <LogoMark className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="truncate font-display text-[0.95rem] font-bold leading-tight text-ink-900">
                  {user?.orgName}
                </p>
                <p className="truncate text-[0.7rem] font-medium uppercase tracking-[0.14em] text-ink-400">
                  {roleLabel}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              {actions}

              <div className="hidden h-8 w-px bg-ink-200 sm:block" aria-hidden="true" />

              <div className="relative" ref={menuRef}>
                <button
                  onClick={() => setMenuOpen((open) => !open)}
                  className="flex items-center gap-2.5 rounded-xl py-1 pl-1 pr-2 transition-colors hover:bg-ink-100/80"
                  aria-haspopup="menu"
                  aria-expanded={menuOpen}
                >
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-ink-900 text-xs font-bold text-white ring-2 ring-white">
                    {initialsOf(user?.name)}
                  </span>
                  <span className="hidden text-left leading-tight sm:block">
                    <span className="block text-sm font-semibold text-ink-900">{user?.name}</span>
                    <span className="block text-xs text-ink-400">@{user?.username}</span>
                  </span>
                  <ChevronDownIcon
                    className={`hidden h-4 w-4 text-ink-400 transition-transform sm:block ${
                      menuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {menuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-64 animate-scale-in overflow-hidden rounded-2xl bg-white shadow-float ring-1 ring-ink-900/10"
                  >
                    <div className="border-b border-ink-100 px-4 py-3.5">
                      <p className="text-sm font-semibold text-ink-900">{user?.name}</p>
                      <p className="truncate text-xs text-ink-500">
                        {user?.email || `@${user?.username}`}
                      </p>
                      <p className="mt-2 flex items-center gap-1.5 text-xs text-ink-400">
                        <BuildingIcon className="h-3.5 w-3.5" />
                        <span className="truncate">{user?.orgName}</span>
                      </p>
                    </div>

                    <div className="p-1.5">
                      {onChangePassword && (
                        <button
                          role="menuitem"
                          onClick={() => {
                            setMenuOpen(false);
                            onChangePassword();
                          }}
                          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-ink-700 transition-colors hover:bg-ink-100"
                        >
                          <LockIcon className="h-[1.15rem] w-[1.15rem] text-ink-400" />
                          Change password
                        </button>
                      )}
                      <button
                        role="menuitem"
                        onClick={onLogout}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50"
                      >
                        <LogoutIcon className="h-[1.15rem] w-[1.15rem]" />
                        Sign out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className={`${width} mx-auto px-4 pb-16 pt-8 sm:px-6 lg:px-8`}>
        {(title || subtitle) && (
          <div className="mb-6 animate-fade-up">
            {title && (
              <h1 className="text-balance text-2xl font-bold text-ink-900 sm:text-[1.75rem]">
                {title}
              </h1>
            )}
            {subtitle && <p className="mt-1.5 text-sm text-ink-500">{subtitle}</p>}
          </div>
        )}
        {toolbar}
        {children}
      </main>
    </div>
  );
};

export default AppShell;
