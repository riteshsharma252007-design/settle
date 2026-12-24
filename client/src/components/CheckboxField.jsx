import { useId } from 'react';

export default function CheckboxField({ label, error, ...inputProps }) {
  const id = useId();
  const messageId = `${id}-message`;

  return (
    <div>
      {/* The whole row is the label, so the large text is also tappable. */}
      <label htmlFor={id} className="flex min-h-11 cursor-pointer items-center gap-3">
        <input
          id={id}
          type="checkbox"
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={error ? messageId : undefined}
          className="h-5 w-5 shrink-0 accent-primary-700"
          {...inputProps}
        />
        <span className="text-[15px] font-medium">{label}</span>
      </label>
      {error && (
        <p id={messageId} className="mt-1 text-sm font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}