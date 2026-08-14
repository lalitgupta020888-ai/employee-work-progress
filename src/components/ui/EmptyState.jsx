import { InboxIcon } from './Icons';

const EmptyState = ({
  icon: IconComponent = InboxIcon,
  title = 'Nothing here yet',
  description,
  action = null,
}) => (
  <div className="surface animate-fade-up px-6 py-16 text-center">
    <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-ink-100 text-ink-400 ring-1 ring-inset ring-ink-200/70">
      <IconComponent className="h-7 w-7" />
    </span>
    <h3 className="mt-5 text-lg font-bold text-ink-900">{title}</h3>
    {description && (
      <p className="mx-auto mt-2 max-w-sm text-balance text-sm leading-relaxed text-ink-500">
        {description}
      </p>
    )}
    {action && <div className="mt-6 flex justify-center">{action}</div>}
  </div>
);

export default EmptyState;
