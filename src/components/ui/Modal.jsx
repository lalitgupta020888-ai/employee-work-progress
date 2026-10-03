import { useEffect } from 'react';
import { CloseIcon } from './Icons';

/**
 * Dialog with backdrop blur, escape-to-close and body scroll lock. On phones it
 * rises from the bottom as a sheet; on wider screens it sits centred.
 */
const Modal = ({ open, onClose, title, description, icon: IconComponent, children }) => {
  useEffect(() => {
    if (!open) return undefined;

    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    const previousOverflow = document.body.style.overflow;

    document.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
      <div
        className="absolute inset-0 animate-fade-in bg-ink-950/50 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="relative flex max-h-[92vh] w-full max-w-lg animate-sheet-up flex-col overflow-hidden rounded-t-3xl bg-white sm:max-h-[90vh] sm:animate-scale-in sm:rounded-2xl shadow-float ring-1 ring-ink-900/10"
      >
        <span className="mx-auto mt-2.5 h-1.5 w-10 shrink-0 rounded-full bg-ink-200 sm:hidden" aria-hidden="true" />

        <div className="flex items-start justify-between gap-4 border-b border-ink-100 px-6 py-5">
          <div className="flex items-start gap-3.5">
            {IconComponent && (
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-inset ring-brand-100">
                <IconComponent className="h-5 w-5" />
              </span>
            )}
            <div>
              <h2 className="text-lg font-bold text-ink-900">{title}</h2>
              {description && <p className="mt-0.5 text-sm text-ink-500">{description}</p>}
            </div>
          </div>
          <button onClick={onClose} className="btn-ghost -mr-2 px-2 py-2" aria-label="Close dialog">
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>

        <div className="safe-bottom overflow-y-auto px-6 py-5">{children}</div>
      </div>
    </div>
  );
};

export default Modal;
