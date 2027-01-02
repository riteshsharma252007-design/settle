import { ArrowRight, Cigarette, PawPrint } from 'lucide-react';
import { useState } from 'react';
import PrimaryButton from '../../components/PrimaryButton.jsx';
import StepHeader from '../../components/StepHeader.jsx';
import ToggleRow from '../../components/ToggleRow.jsx';
import VisibilityTag from '../../components/VisibilityTag.jsx';
import WhyWeAsk from '../../components/WhyWeAsk.jsx';
import { useSaveStep } from '../../hooks/useSaveStep.js';

const DIETS = [
  ['vegetarian', 'Vegetarian'],
  ['non_vegetarian', 'Non-vegetarian'],
  ['eggetarian', 'Eggetarian'],
  ['vegan', 'Vegan'],
  ['flexible', 'Flexible'],
];

const WORK_MODES = [
  ['work_from_home', 'Work from home'],
  ['hybrid', 'Hybrid'],
  ['office', 'Office'],
  ['studying', 'Studying'],
];

function OptionalSelect({ label, options, value, onChange }) {
  return (
    <label className="block text-sm font-semibold">
      {label} (optional)
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1 h-12 w-full rounded-2xl bg-field px-3 font-normal"
      >
        <option value="">Not set</option>
        {options.map(([code, text]) => (
          <option key={code} value={code}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );
}

export default function Step4Habits({ profile, header }) {
  const [smokes, setSmokes] = useState(profile.smokes ?? false);
  const [hasPets, setHasPets] = useState(profile.hasPets ?? false);
  const [okWithSmokers, setOkWithSmokers] = useState(profile.okWithSmokers ?? false);
  const [okWithPets, setOkWithPets] = useState(profile.okWithPets ?? true);
  const [diet, setDiet] = useState(profile.diet ?? '');
  const [workMode, setWorkMode] = useState(profile.workMode ?? '');
  const { save, saveAndExit, saving, error } = useSaveStep(4);

  const answers = {
    smokes,
    hasPets,
    okWithSmokers,
    okWithPets,
    diet: diet || null,
    workMode: workMode || null,
  };

  function handleSubmit(event) {
    event.preventDefault();
    save(answers);
  }

  return (
    <div className="space-y-6">
      <StepHeader {...header} onSaveExit={saving ? undefined : () => saveAndExit(answers)} />

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <p className="text-xs font-bold tracking-widest text-primary-700">
            LIFESTYLE &amp; COMPATIBILITY
          </p>
          <h1 className="text-[26px] font-bold">Set your living habits &amp; boundaries</h1>
          <p className="text-sm text-ink-muted">
            Be 100% honest. Finding the right fit prevents awkward roommate disputes later.
          </p>
        </div>

        <section className="space-y-4 rounded-[20px] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold">YOUR OWN HABITS</span>
            <VisibilityTag isPublic />
          </div>
          <div>
            <h2 className="font-bold">About your habits</h2>
            <p className="text-sm text-ink-muted">
              This displays directly on your public compatibility profile.
            </p>
          </div>
          <ToggleRow
            icon={Cigarette}
            title="I smoke"
            tag={smokes ? 'Smoker' : 'Non-smoker'}
            helper="Cigarettes, vape, or social smoking"
            checked={smokes}
            onChange={setSmokes}
          />
          <ToggleRow
            icon={PawPrint}
            title="I have pets"
            tag={hasPets ? 'Has pets' : 'No pets'}
            helper="Moving in with a companion animal"
            checked={hasPets}
            onChange={setHasPets}
          />
          <p className="text-xs font-bold">LIFESTYLE PREFERENCES</p>
          <OptionalSelect label="Diet" options={DIETS} value={diet} onChange={setDiet} />
          <OptionalSelect label="Work" options={WORK_MODES} value={workMode} onChange={setWorkMode} />
        </section>

        <section className="space-y-4 rounded-[20px] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-red-100 px-2 py-1 text-xs font-bold text-danger">
              STRICT DEALBREAKERS
            </span>
            <VisibilityTag isPublic={false} />
          </div>
          <div className="rounded-xl bg-primary-100 p-3 text-sm">
            <p className="font-bold">Automatic discovery filter enabled</p>
            <p>
              Profiles mismatching your dealbreakers will be hidden from your feed, and your profile
              won’t show to them either.
            </p>
          </div>
          <ToggleRow
            icon={Cigarette}
            title="Okay living with a smoker?"
            tag={okWithSmokers ? 'Smokers are fine' : 'Strictly non-smoking flatmates only'}
            tone={okWithSmokers ? 'neutral' : 'bad'}
            helper="Allow profiles with I smoke to appear in matches"
            checked={okWithSmokers}
            onChange={setOkWithSmokers}
          />
          <ToggleRow
            icon={PawPrint}
            title="Okay living with pets?"
            tag={okWithPets ? 'Pet-friendly flatmates welcome' : 'No pets in the flat'}
            tone={okWithPets ? 'good' : 'bad'}
            helper="Allow flatmates with indoor cats or dogs"
            checked={okWithPets}
            onChange={setOkWithPets}
          />
          <WhyWeAsk>Clear boundaries up front help keep a shared home peaceful.</WhyWeAsk>
        </section>

        <p className="rounded-xl bg-primary-100 p-3 text-sm">
          We only show people who fit your dealbreakers.
        </p>

        {error && (
          <p role="alert" className="text-sm font-medium text-danger">
            {error.message}
          </p>
        )}

        <PrimaryButton icon={ArrowRight} loading={saving}>
          Continue to Profile Details
        </PrimaryButton>
        <p className="text-center text-xs text-ink-muted">
          Step 4 of 5 • Dealbreakers remain private &amp; unshared
        </p>
      </form>
    </div>
  );
}