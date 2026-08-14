import { useField } from 'formik';
import { AlertIcon } from './Icons';

/**
 * Formik-bound field with label, optional leading icon, and inline validation styling.
 * `as` accepts 'input' (default), 'select' or 'textarea'.
 */
const FormField = ({
  name,
  label,
  as = 'input',
  icon: IconComponent,
  hint,
  required = false,
  children,
  className = '',
  ...props
}) => {
  const [field, meta] = useField({ name, type: props.type });
  const invalid = Boolean(meta.touched && meta.error);
  const id = props.id || name;

  const baseClass = as === 'select' ? 'select' : as === 'textarea' ? 'textarea' : 'input';
  const controlClass = [
    baseClass,
    invalid ? 'input-error' : '',
    IconComponent && as === 'input' ? 'pl-10' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const control =
    as === 'select' ? (
      <select id={id} {...field} {...props} className={controlClass}>
        {children}
      </select>
    ) : as === 'textarea' ? (
      <textarea id={id} {...field} {...props} className={controlClass} />
    ) : (
      <input id={id} {...field} {...props} className={controlClass} />
    );

  return (
    <div>
      {label && (
        <label htmlFor={id} className="label">
          {label}
          {required && <span className="ml-0.5 text-brand-500">*</span>}
          {hint && <span className="hint ml-2">{hint}</span>}
        </label>
      )}

      <div className="relative">
        {IconComponent && as === 'input' && (
          <span className="pointer-events-none absolute inset-y-0 left-0 grid w-10 place-items-center text-ink-400">
            <IconComponent className="h-[1.15rem] w-[1.15rem]" />
          </span>
        )}
        {control}
      </div>

      {invalid && (
        <p className="field-error">
          <AlertIcon className="h-3.5 w-3.5 shrink-0" />
          {meta.error}
        </p>
      )}
    </div>
  );
};

export default FormField;
