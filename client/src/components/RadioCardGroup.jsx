export default function RadioCardGroup({ legend, name, options, value, onChange, error }) {
  return (
    <fieldset className="space-y-2">
      <legend className="mb-2 text-sm font-semibold">{legend}</legend>
      {options.map((option) => (
        <label
          key={option.value}
          className={`flex min-h-12 cursor-pointer items-center justify-between rounded-2xl border-2 px-4 ${
            value === option.value ? 'border-primary-700 bg-primary-100' : 'border-transparent bg-field'
          }`}
        >
                   <span className="py-2">
            <span className="block font-semibold">{option.label}</span>
            {option.hint && <span className="block text-sm text-ink-muted">{option.hint}</span>}
          </span>
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={value === option.value}
            onChange={() => onChange(option.value)}
            className="h-5 w-5 accent-primary-700"
          />
        </label>
      ))}
      {error && <p className="text-sm font-medium text-danger">{error}</p>}
    </fieldset>
  );
}