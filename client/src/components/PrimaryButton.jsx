import { Loader2 } from 'lucide-react';

// The coral call to action from the design: full width, 56px tall, bold label.
// While loading it is disabled so a double tap cannot send the form twice.
export default function PrimaryButton({
  children,
  icon: Icon,
  loading = false,
  disabled = false,
  type = 'submit',
  ...buttonProps
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading}
      className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-accent-500 text-[17px] font-bold text-white shadow-lg shadow-accent-500/30 outline-none focus-visible:ring-2 focus-visible:ring-primary-700 focus-visible:ring-offset-2 disabled:opacity-60"
      {...buttonProps}
    >
      {loading ? (
        <Loader2 aria-hidden="true" className="h-5 w-5 animate-spin motion-reduce:animate-none" />
      ) : null}
      <span>{loading ? 'Please wait...' : children}</span>
      {!loading && Icon ? <Icon aria-hidden="true" className="h-5 w-5" /> : null}
    </button>
  );
}