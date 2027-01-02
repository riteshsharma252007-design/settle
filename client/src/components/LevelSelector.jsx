import { Brush, Coffee, Shirt, Sparkles, Star } from 'lucide-react';

const LEVELS = [
  { name: 'Relaxed', icon: Coffee, text: 'Cleans when it gets bad; fine with a lived-in look.' },
  { name: 'Casual', icon: Shirt, text: 'Weekly clean-ups; dishes done within a day or two.' },
  {
    name: 'Moderate',
    icon: Brush,
    text: 'Regular tidying; dishes done the same day; chores shared on a rota.',
  },
  {
    name: 'Tidy',
    icon: Sparkles,
    text: 'Daily quick wipe-downs, shared maid schedule, no overnight dirty dishes in sink.',
  },
  {
    name: 'Spotless',
    icon: Star,
    text: 'Everything in its place, daily cleaning, strict rules for shared spaces.',
  },
];

export default function LevelSelector({ value, onChange }) {
  const chosen = LEVELS[value - 1];

  return (
    <div className="space-y-3">
      <div className="flex justify-between">
        {LEVELS.map(({ name, icon: Icon }, index) => (
          <label
            key={name}
            className="flex cursor-pointer flex-col items-center gap-1 rounded-xl p-1 text-xs has-focus-visible:ring-2"
          >
            <input
              type="radio"
              name="cleanliness"
              className="sr-only"
              checked={value === index + 1}
              onChange={() => onChange(index + 1)}
            />
            <span
              className={`flex h-11 w-11 items-center justify-center rounded-full ${
                value === index + 1 ? 'bg-primary-700 text-white' : 'bg-field'
              }`}
            >
              {Icon && <Icon aria-hidden="true" className="h-5 w-5" />}
            </span>
            {name}
          </label>
        ))}
      </div>
      <div className="flex gap-1" aria-hidden="true">
        {LEVELS.map(({ name }, index) => (
          <span
            key={name}
            className={`h-1.5 flex-1 rounded-full ${index < value ? 'bg-primary-700' : 'bg-field'}`}
          />
        ))}
      </div>
      <div className="rounded-xl bg-primary-100 p-3 text-sm">
        <p className="font-bold">
          Level {value}: {chosen.name}
        </p>
        <p>{chosen.text}</p>
      </div>
    </div>
  );
}
