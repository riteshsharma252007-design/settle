import { AlertCircle, Info } from 'lucide-react';

// A message box for problems with the whole form ("error") or a gentle notice ("info").
export default function Alert({ variant = 'error', children }) {
  const isInfo = variant === 'info';
  const Icon = isInfo ? Info : AlertCircle;

  return (
    <div
      role={isInfo ? 'status' : 'alert'}
      className={`flex items-start gap-3 rounded-xl p-3 text-sm font-medium text-ink ${
        isInfo ? 'bg-primary-100' : 'bg-danger-bg'
      }`}
    >
      <Icon
        aria-hidden="true"
        className={`mt-0.5 h-5 w-5 shrink-0 ${isInfo ? 'text-primary-700' : 'text-danger'}`}
      />
      <div>{children}</div>
    </div>
  );
}