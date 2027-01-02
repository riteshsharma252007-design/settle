export default function RangeSlider({ min, max, step, low, high, onChange }) {
  const percent = (value) => ((value - min) / (max - min)) * 100;
  const inputClass = 'range-thumb absolute inset-0 h-11 w-full';

  return (
    <div className="relative h-11">
      <div className="absolute inset-x-0 top-5 h-1.5 rounded-full bg-field" />
      <div
        className="absolute top-5 h-1.5 rounded-full bg-primary-700"
        style={{ left: `${percent(low)}%`, right: `${100 - percent(high)}%` }}
      />
      <input
        type="range"
        aria-label="Minimum budget"
        min={min}
        max={max}
        step={step}
        value={low}
        onChange={(event) => onChange(Math.min(Number(event.target.value), high), high)}
        className={`${inputClass} ${low > (min + max) / 2 ? 'z-10' : ''}`}
      />
      <input
        type="range"
        aria-label="Maximum budget"
        min={min}
        max={max}
        step={step}
        value={high}
        onChange={(event) => onChange(low, Math.max(Number(event.target.value), low))}
        className={inputClass}
      />
    </div>
  );
}