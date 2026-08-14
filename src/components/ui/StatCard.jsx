const TONES = {
  brand: 'bg-brand-50 text-brand-600 ring-brand-100',
  emerald: 'bg-emerald-50 text-emerald-600 ring-emerald-100',
  amber: 'bg-amber-50 text-amber-600 ring-amber-100',
  sky: 'bg-sky-50 text-sky-600 ring-sky-100',
};

/** Compact KPI tile: label, large value, supporting caption and a tinted icon. */
const StatCard = ({ label, value, caption, icon: IconComponent, tone = 'brand' }) => (
  <div className="surface-interactive group relative overflow-hidden p-5">
    <div
      className="pointer-events-none absolute -right-8 -top-10 h-24 w-24 rounded-full bg-brand-500/[0.05] transition-transform duration-500 group-hover:scale-125"
      aria-hidden="true"
    />
    <div className="relative flex items-start justify-between gap-4">
      <div className="min-w-0">
        <p className="text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-ink-400">
          {label}
        </p>
        <p className="mt-2 font-display text-3xl font-extrabold tabular-nums leading-none text-ink-900">
          {value}
        </p>
        {caption && <p className="mt-2 truncate text-xs text-ink-500">{caption}</p>}
      </div>
      {IconComponent && (
        <span
          className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ring-1 ring-inset ${TONES[tone] ?? TONES.brand}`}
        >
          <IconComponent className="h-5 w-5" />
        </span>
      )}
    </div>
  </div>
);

export default StatCard;
