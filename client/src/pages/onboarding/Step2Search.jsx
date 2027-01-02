import { useQuery } from '@tanstack/react-query';
import { ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { fetchLocalities } from '../../api/profile.js';
import LocalityPicker from '../../components/LocalityPicker.jsx';
import PrimaryButton from '../../components/PrimaryButton.jsx';
import RadioCardGroup from '../../components/RadioCardGroup.jsx';
import RangeSlider from '../../components/RangeSlider.jsx';
import StepHeader from '../../components/StepHeader.jsx';
import WhyWeAsk from '../../components/WhyWeAsk.jsx';
import { useSaveStep } from '../../hooks/useSaveStep.js';
import { daysFromToday, firstOfNextMonth, oneYearFromToday } from '../../lib/dates.js';

const LOWEST = 3000;
const HIGHEST = 30000;

const PRESETS = [
  { label: 'Student (₹8k–₹14k)', low: 8000, high: 14000 },
  { label: 'Young Pro (₹15k–₹25k)', low: 15000, high: 25000 },
  { label: 'Premium / Gated (₹25k+)', low: 25000, high: HIGHEST },
];

const rupees = (value) => `₹${value.toLocaleString('en-IN')}${value >= HIGHEST ? '+' : ''}`;

export default function Step2Search({ profile, header }) {
  const [budget, setBudget] = useState({
    low: profile.budgetMin ?? 14000,
    high: profile.budgetMax ?? 22000,
  });
  const [localityIds, setLocalityIds] = useState(profile.localities.map((area) => area.id));
  const [moveInDate, setMoveInDate] = useState(profile.moveInDate ?? firstOfNextMonth());
  const { save, saveAndExit, saving, error, fields } = useSaveStep(2);

  const localities = useQuery({ queryKey: ['localities'], queryFn: fetchLocalities });
  const areas = (localities.data ?? []).filter((area) => area.city === profile.city);

  const moveOptions = [
    { value: daysFromToday(7), label: 'Immediately', hint: 'Ready to move within 7 days' },
    { value: firstOfNextMonth(), label: 'Within 1 Month', hint: 'Around 1st of next month' },
    { value: daysFromToday(60), label: 'Flexible / Browsing', hint: 'Looking 60+ days ahead' },
  ];

  const answers = { budgetMin: budget.low, budgetMax: budget.high, localityIds, moveInDate };

  function handleSubmit(event) {
    event.preventDefault();
    save(answers);
  }

  return (
    <div className="space-y-6">
      <StepHeader {...header} onSaveExit={saving ? undefined : () => saveAndExit(answers)} />

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <p className="text-xs font-bold tracking-widest text-primary-700">PREFERENCES</p>
          <h1 className="text-[26px] font-bold">Where &amp; how much do you want to spend?</h1>
          <p className="text-sm text-ink-muted">
            We only match you with flatmates whose budgets overlap and who want to live in the same
            neighborhoods.
          </p>
        </div>

        <section className="space-y-3 rounded-[20px] bg-white p-4 shadow-sm">
          <h2 className="font-bold">Monthly rent budget</h2>
          <p className="text-sm text-ink-muted">Per person share</p>
          <div className="rounded-xl bg-primary-100 p-3">
            <p className="text-xs font-bold">TARGET WINDOW</p>
            <p className="text-2xl font-bold text-primary-700">
              {rupees(budget.low)} – {rupees(budget.high)} /mo
            </p>
          </div>
          <RangeSlider
            min={LOWEST}
            max={HIGHEST}
            step={500}
            low={budget.low}
            high={budget.high}
            onChange={(low, high) => setBudget({ low, high })}
          />
          <div className="flex justify-between text-xs text-ink-muted">
            <span>Min ₹3,000</span>
            <span>Max ₹30,000+</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                aria-pressed={budget.low === preset.low && budget.high === preset.high}
                onClick={() => setBudget({ low: preset.low, high: preset.high })}
                className="min-h-11 rounded-full bg-field px-4 text-sm aria-pressed:bg-primary-100 aria-pressed:text-primary-700"
              >
                {preset.label}
              </button>
            ))}
          </div>
          {(fields.budgetMin || fields.budgetMax) && (
            <p className="text-sm text-danger">{fields.budgetMin ?? fields.budgetMax}</p>
          )}
          <WhyWeAsk>
            A realistic range means we only show people whose budgets overlap with yours.
          </WhyWeAsk>
        </section>

        <section className="space-y-3 rounded-[20px] bg-white p-4 shadow-sm">
          <h2 className="font-bold">Where in {profile.city}?</h2>
          <p className="text-sm text-ink-muted">Pick 2–3 areas for best matches</p>
          <LocalityPicker
            areas={areas}
            selectedIds={localityIds}
            onChange={setLocalityIds}
            error={fields.localityIds}
          />
          <WhyWeAsk>We only show people who share at least one of your areas.</WhyWeAsk>
        </section>

        <section className="space-y-3 rounded-[20px] bg-white p-4 shadow-sm">
          <RadioCardGroup
            legend="When are you moving in?"
            name="move-in"
            options={moveOptions}
            value={moveInDate}
            onChange={setMoveInDate}
          />
          <label htmlFor="move-in-date" className="block text-sm font-semibold">
            Target lease start date
          </label>
          <input
            id="move-in-date"
            type="date"
            min={daysFromToday(0)}
            max={oneYearFromToday()}
            value={moveInDate}
            onChange={(event) => setMoveInDate(event.target.value)}
            className="h-12 w-full rounded-2xl bg-field px-4"
          />
          {fields.moveInDate && <p className="text-sm text-danger">{fields.moveInDate}</p>}
          <WhyWeAsk>Similar move-in dates help you both avoid paying double rent.</WhyWeAsk>
        </section>

        {error && (
          <p role="alert" className="text-sm font-medium text-danger">
            {error.message}
          </p>
        )}

        <PrimaryButton icon={ArrowRight} loading={saving}>
          Continue to Lifestyle Habits
        </PrimaryButton>
        <p className="text-center text-xs text-ink-muted">
          You can change these anytime in profile settings
        </p>
      </form>
    </div>
  );
}