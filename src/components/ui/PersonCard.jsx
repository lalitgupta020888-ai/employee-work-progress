import { KeyIcon, MailIcon, IdIcon, UserIcon } from './Icons';
import { initialsOf } from './AppShell';

const AVATAR_TONES = [
  'bg-brand-100 text-brand-700',
  'bg-emerald-100 text-emerald-700',
  'bg-amber-100 text-amber-700',
  'bg-sky-100 text-sky-700',
  'bg-rose-100 text-rose-700',
  'bg-violet-100 text-violet-700',
];

export const toneFor = (seed = '') => {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) hash = (hash * 31 + seed.charCodeAt(i)) % 997;
  return AVATAR_TONES[hash % AVATAR_TONES.length];
};

/** Directory row for a provisioned account (manager or employee). */
const PersonCard = ({ person, meta, onResetPassword }) => (
  <article className="surface-interactive flex flex-wrap items-center gap-4 p-4 sm:p-5">
    <span
      className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl text-sm font-bold ${toneFor(
        person.name || person.username
      )}`}
    >
      {initialsOf(person.name)}
    </span>

    <div className="min-w-0 flex-1">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="truncate text-[0.95rem] font-bold text-ink-900">{person.name}</h3>
        {person.department && <span className="badge-neutral !py-0.5">{person.department}</span>}
      </div>

      <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-500">
        <span className="inline-flex items-center gap-1.5">
          <UserIcon className="h-3.5 w-3.5 text-ink-400" />@{person.username}
        </span>
        {person.employeeId && (
          <span className="inline-flex items-center gap-1.5">
            <IdIcon className="h-3.5 w-3.5 text-ink-400" />
            {person.employeeId}
          </span>
        )}
        {person.email && (
          <span className="inline-flex min-w-0 items-center gap-1.5">
            <MailIcon className="h-3.5 w-3.5 shrink-0 text-ink-400" />
            <span className="truncate">{person.email}</span>
          </span>
        )}
      </div>
    </div>

    {meta && (
      <div className="text-right">
        <p className="font-display text-xl font-extrabold tabular-nums leading-none text-ink-900">
          {meta.value}
        </p>
        <p className="mt-1 text-[0.7rem] font-medium uppercase tracking-[0.1em] text-ink-400">
          {meta.label}
        </p>
      </div>
    )}

    {onResetPassword && (
      <button
        onClick={() => onResetPassword(person)}
        className="btn-secondary !px-3 !py-2 text-xs"
        title={`Reset password for ${person.name}`}
      >
        <KeyIcon className="h-4 w-4" />
        <span className="hidden sm:inline">Reset password</span>
      </button>
    )}
  </article>
);

export default PersonCard;
