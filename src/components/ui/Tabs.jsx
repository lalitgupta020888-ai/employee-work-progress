/** Segmented tab bar with a pill indicator and optional per-tab counts. */
const Tabs = ({ tabs, active, onChange }) => (
  <div
    role="tablist"
    className="mb-6 inline-flex w-full gap-1 overflow-x-auto rounded-2xl bg-white p-1.5 shadow-card ring-1 ring-ink-900/[0.06] sm:w-auto"
  >
    {tabs.map((tab) => {
      const selected = tab.id === active;
      const Icon = tab.icon;

      return (
        <button
          key={tab.id}
          role="tab"
          aria-selected={selected}
          onClick={() => onChange(tab.id)}
          className={`flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-200 sm:flex-none ${
            selected
              ? 'bg-brand-gradient text-white shadow-glow'
              : 'text-ink-500 hover:bg-ink-100 hover:text-ink-900'
          }`}
        >
          {Icon && <Icon className="h-[1.15rem] w-[1.15rem]" />}
          {tab.label}
          {typeof tab.count === 'number' && (
            <span
              className={`rounded-md px-1.5 py-0.5 text-[0.7rem] font-bold tabular-nums ${
                selected ? 'bg-white/20 text-white' : 'bg-ink-100 text-ink-500'
              }`}
            >
              {tab.count}
            </span>
          )}
        </button>
      );
    })}
  </div>
);

export default Tabs;
