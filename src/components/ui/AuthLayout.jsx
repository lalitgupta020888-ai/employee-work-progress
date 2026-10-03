import { LogoMark, SparkIcon } from './Icons';

/**
 * Split-screen shell shared by sign-in and organisation registration:
 * dark brand storytelling panel on the left, form panel on the right.
 */
const AuthLayout = ({ eyebrow, headline, highlight, blurb, highlights = [], children, wide = false }) => (
  <div className={`safe-top min-h-screen lg:grid ${wide ? 'lg:grid-cols-[0.9fr_1fr]' : 'lg:grid-cols-[1.05fr_1fr]'}`}>
    <aside className="relative hidden overflow-hidden bg-ink-950 px-12 py-14 text-white lg:flex lg:flex-col lg:justify-between">
      <div
        className="pointer-events-none absolute inset-0 opacity-90"
        style={{
          backgroundImage:
            'radial-gradient(at 20% 15%, rgb(79 70 229 / .55) 0px, transparent 55%), radial-gradient(at 85% 25%, rgb(124 58 237 / .40) 0px, transparent 50%), radial-gradient(at 60% 95%, rgb(14 165 233 / .28) 0px, transparent 55%)'
        }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            'linear-gradient(rgb(255 255 255) 1px, transparent 1px), linear-gradient(90deg, rgb(255 255 255) 1px, transparent 1px)',
          backgroundSize: '48px 48px'
        }}
        aria-hidden="true"
      />

      <div className="relative flex items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-xl bg-white/10 ring-1 ring-inset ring-white/20 backdrop-blur">
          <LogoMark className="h-6 w-6" />
        </span>
        <span className="font-display text-lg font-extrabold tracking-tight">
          Work<span className="text-brand-300">Pulse</span>
        </span>
      </div>

      <div className="relative max-w-lg">
        {eyebrow && (
          <span className="badge inline-flex bg-white/10 text-white/85 ring-1 ring-inset ring-white/15 backdrop-blur">
            <SparkIcon className="h-3.5 w-3.5" />
            {eyebrow}
          </span>
        )}

        <h1 className="mt-6 text-balance font-display text-[2.5rem] font-extrabold leading-[1.1] text-white">
          {headline}
          {highlight && (
            <>
              <br />
              <span className="bg-gradient-to-r from-brand-300 via-violet-300 to-sky-300 bg-clip-text text-transparent">
                {highlight}
              </span>
            </>
          )}
        </h1>

        {blurb && (
          <p className="mt-4 max-w-md text-[0.95rem] leading-relaxed text-white/65">{blurb}</p>
        )}

        {highlights.length > 0 && (
          <ul className="mt-10 space-y-5">
            {highlights.map(({ icon: Icon, title, body }) => (
              <li key={title} className="flex gap-4">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/10 text-brand-200 ring-1 ring-inset ring-white/15">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-white">{title}</p>
                  <p className="mt-0.5 text-sm leading-relaxed text-white/55">{body}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <p className="relative text-xs text-white/35">
        © {new Date().getFullYear()} WorkPulse · Multi-organisation work tracking
      </p>
    </aside>

    <main className="relative flex min-h-screen items-center justify-center bg-ink-50 px-4 py-12 sm:px-8">
      <div className="pointer-events-none absolute inset-0 bg-mesh-light opacity-80 lg:hidden" aria-hidden="true" />

      <div className={`relative w-full animate-fade-up ${wide ? 'max-w-2xl' : 'max-w-[26rem]'}`}>
        <div className="mb-8 flex flex-col items-center text-center lg:hidden">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-gradient text-white shadow-glow">
            <LogoMark className="h-6 w-6" />
          </span>
          <p className="mt-3 font-display text-lg font-extrabold text-ink-900">
            Work<span className="text-brand-600">Pulse</span>
          </p>
        </div>

        {children}
      </div>
    </main>
  </div>
);

export default AuthLayout;
