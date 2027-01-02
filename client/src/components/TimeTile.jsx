// "23:00" -> "11:00 PM"
function label(time) {
  if (!time) return '--:--';
  const [hours, minutes] = time.split(':').map(Number);
  const suffix = hours >= 12 ? 'PM' : 'AM';
  return `${hours % 12 || 12}:${String(minutes).padStart(2, '0')} ${suffix}`;
}

export default function TimeTile({ title, icon: Icon, value, chips, onChange, error }) {
  return (
    <div className="space-y-2 rounded-2xl bg-field p-3">
          <p className="flex items-center gap-2 text-sm font-semibold">
            {Icon && <Icon aria-hidden="true" className="h-5 w-5" />}
        {title}
      </p>
      <p className="text-2xl font-bold">{label(value)}</p>
      <div className="grid grid-cols-2 gap-1">
        {chips.map((chip) => (
          <button
            key={chip}
            type="button"
            aria-pressed={value === chip}
            onClick={() => onChange(chip)}
            className="min-h-11 rounded-full bg-white text-xs aria-pressed:bg-primary-700 aria-pressed:text-white"
          >
            {label(chip)}
          </button>
        ))}
      </div>
      <input
        type="time"
        aria-label={`${title}: another time`}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-11 w-full rounded-xl bg-white px-2 text-sm"
      />
      {error && <p className="text-sm text-danger">{error}</p>}
    </div>
  );
}