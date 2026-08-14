import { CheckIcon, ClockIcon } from './Icons';

const initialsOf = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase() || '?';

/** Deterministic avatar tint so each employee keeps a stable colour. */
const AVATAR_TONES = [
  'bg-brand-100 text-brand-700',
  'bg-emerald-100 text-emerald-700',
  'bg-amber-100 text-amber-700',
  'bg-sky-100 text-sky-700',
  'bg-rose-100 text-rose-700',
  'bg-violet-100 text-violet-700',
];

const toneFor = (seed = '') => {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) hash = (hash * 31 + seed.charCodeAt(i)) % 997;
  return AVATAR_TONES[hash % AVATAR_TONES.length];
};

const relativeTime = (iso) => {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return '';
  const diff = Date.now() - then;
  const minutes = Math.round(diff / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(iso).toLocaleDateString();
};

const SubmissionCard = ({ submission, reportsTo }) => {
  const {
    employeeName,
    employeeIdNumber,
    department,
    tasksCompleted = [],
    workDescription,
    additionalNotes,
    submittedAt,
  } = submission;

  return (
    <article className="surface-interactive group relative overflow-hidden p-5 sm:p-6">
      {/* Accent rail reveals on hover */}
      <span
        className="absolute inset-y-0 left-0 w-[3px] origin-top scale-y-0 bg-brand-gradient transition-transform duration-300 group-hover:scale-y-100"
        aria-hidden="true"
      />

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3.5">
          <span
            className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl text-sm font-bold ${toneFor(
              employeeName || employeeIdNumber || ''
            )}`}
          >
            {initialsOf(employeeName)}
          </span>
          <div className="min-w-0">
            <h3 className="truncate text-base font-bold text-ink-900">{employeeName}</h3>
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-500">
              <span className="font-medium tabular-nums">ID {employeeIdNumber}</span>
              <span className="text-ink-300" aria-hidden="true">
                •
              </span>
              <span className="badge-neutral !py-0.5">{department}</span>
              {reportsTo && (
                <>
                  <span className="text-ink-300" aria-hidden="true">
                    •
                  </span>
                  <span className="truncate">Reports to {reportsTo}</span>
                </>
              )}
            </div>
          </div>
        </div>

        <div
          className="flex items-center gap-1.5 text-xs text-ink-400"
          title={new Date(submittedAt).toLocaleString()}
        >
          <ClockIcon className="h-4 w-4" />
          <time dateTime={submittedAt}>{relativeTime(submittedAt)}</time>
        </div>
      </header>

      {tasksCompleted.length > 0 && (
        <div className="mt-5">
          <p className="mb-2 text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-ink-400">
            Tasks completed
          </p>
          <div className="flex flex-wrap gap-1.5">
            {tasksCompleted.map((task, index) => (
              <span key={index} className="badge-brand">
                <CheckIcon className="h-3.5 w-3.5" />
                {task}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="mt-5 rounded-xl bg-ink-50/80 p-4 ring-1 ring-inset ring-ink-900/[0.04]">
        <p className="mb-1.5 text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-ink-400">
          Work description
        </p>
        <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink-700">
          {workDescription}
        </p>

        {additionalNotes && (
          <>
            <p className="mb-1.5 mt-4 text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-ink-400">
              Additional notes
            </p>
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink-600">
              {additionalNotes}
            </p>
          </>
        )}
      </div>
    </article>
  );
};

export default SubmissionCard;
