import { CheckCircleIcon, AlertIcon } from './Icons';

/** Inline status message. `message` is `{ type: 'success' | 'error', text }`. */
const Alert = ({ message, className = '' }) => {
  if (!message?.text) return null;

  const success = message.type === 'success';
  const Icon = success ? CheckCircleIcon : AlertIcon;

  return (
    <div
      className={`${success ? 'alert-success' : 'alert-error'} animate-fade-in ${className}`}
      role={success ? 'status' : 'alert'}
    >
      <Icon className="mt-px h-[1.15rem] w-[1.15rem] shrink-0" />
      <span>{message.text}</span>
    </div>
  );
};

export default Alert;
