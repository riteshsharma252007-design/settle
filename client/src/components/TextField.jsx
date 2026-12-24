import { Eye, EyeOff } from 'lucide-react';
import { useId, useState } from 'react';

// A labelled input with an optional icon, helper text, error text and (for
// passwords) a show/hide button. Everything else (value, onChange, name,
// placeholder...) is passed straight through to the <input>.
export default function TextField({
  label,
  icon: Icon,
  type = 'text',
  error,
  helper,
  ...inputProps
}) {
  const id = useId();
  const [revealed, setRevealed] = useState(false);
  const isPassword = type === 'password';

  const messageId = `${id}-message`;
  const hasMessage = Boolean(error || helper);

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">
        {label}
      </label>

      <div className="relative">
        {Icon && (
          <Icon
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-ink-muted"
          />
        )}

        <input
          id={id}
          type={isPassword && revealed ? 'text' : type}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={hasMessage ? messageId : undefined}
          className={`h-14 w-full rounded-2xl bg-field text-[16px] text-ink ring-2 outline-none placeholder:text-ink-muted ${
            Icon ? 'pl-12' : 'pl-4'
          } ${isPassword ? 'pr-14' : 'pr-4'} ${
            error ? 'ring-danger' : 'ring-transparent focus-visible:ring-primary-700'
          }`}
          {...inputProps}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setRevealed((current) => !current)}
            aria-label={revealed ? 'Hide password' : 'Show password'}
            aria-pressed={revealed}
            className="absolute top-1/2 right-1 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-xl text-ink-muted outline-none focus-visible:ring-2 focus-visible:ring-primary-700"
          >
            {revealed ? (
              <EyeOff aria-hidden="true" className="h-5 w-5" />
            ) : (
              <Eye aria-hidden="true" className="h-5 w-5" />
            )}
          </button>
        )}
      </div>

      {hasMessage && (
        <p
          id={messageId}
          className={`mt-1.5 text-sm ${error ? 'font-medium text-danger' : 'text-ink-muted'}`}
        >
          {error || helper}
        </p>
      )}
    </div>
  );
}