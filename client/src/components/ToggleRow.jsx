const TONES = {
  neutral: 'bg-field text-ink',
  good: 'bg-green-100 text-green-800',
  bad: 'bg-red-100 text-danger',
};

export default function ToggleRow({ icon: Icon, title, tag, tone = 'neutral', helper, checked, onChange }) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-100">
        {Icon && <Icon aria-hidden="true" className="h-5 w-5" />}
      </span>
      <div className="flex-1">
        <p className="font-bold">{title}</p>
        <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${TONES[tone]}`}>
          {tag}
        </span>
        <p className="text-sm text-ink-muted">{helper}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={title}
        onClick={() => onChange(!checked)}
        className={`flex h-11 w-16 shrink-0 items-center rounded-full p-1 ${
          checked ? 'justify-end bg-primary-700' : 'justify-start bg-gray-300'
        }`}
      >
        <span className="h-9 w-9 rounded-full bg-white shadow" />
      </button>
    </div>
  );
}