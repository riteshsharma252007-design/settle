import { useQuery } from '@tanstack/react-query';
import { ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { fetchLocalities } from '../../api/profile.js';
import PrimaryButton from '../../components/PrimaryButton.jsx';
import RadioCardGroup from '../../components/RadioCardGroup.jsx';
import StepHeader from '../../components/StepHeader.jsx';
import TextField from '../../components/TextField.jsx';
import { useSaveStep } from '../../hooks/useSaveStep.js';

const GENDERS = [
  { value: 'woman', label: 'Woman' },
  { value: 'man', label: 'Man' },
  { value: 'non_binary', label: 'Non-binary' },
  { value: 'prefer_not_to_say', label: 'Prefer not to say' },
];

const PREFERENCES = [
  { value: 'anyone', label: 'Anyone' },
  { value: 'women_only', label: 'Women only' },
  { value: 'men_only', label: 'Men only' },
];

export default function Step1Basics({ profile, header }) {
  const [fullName, setFullName] = useState(profile.fullName ?? '');
  const [gender, setGender] = useState(profile.gender ?? '');
  const [preference, setPreference] = useState(profile.flatmateGenderPref ?? 'anyone');
  const [city, setCity] = useState(profile.city ?? '');
  const { save, saveAndExit, saving, error, fields } = useSaveStep(1);

  // Cities come from the data, never hard-coded (PRD assumption A2).
  const localities = useQuery({ queryKey: ['localities'], queryFn: fetchLocalities });
  const cities = [...new Set((localities.data ?? []).map((locality) => locality.city))];

  const answers = { fullName, gender, flatmateGenderPref: preference, city };

  function handleSubmit(event) {
    event.preventDefault();
    save(answers);
  }

  return (
    <div className="space-y-6">
      <StepHeader {...header} onSaveExit={saving ? undefined : () => saveAndExit(answers)} />

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        <div>
          <p className="text-xs font-bold tracking-widest text-primary-700">ABOUT YOU</p>
          <h1 className="text-[26px] font-bold">Let’s start with the basics</h1>
        </div>

        <TextField
          label="Full name"
          value={fullName}
          onChange={(event) => setFullName(event.target.value)}
          autoComplete="name"
          error={fields.fullName}
        />

        <RadioCardGroup
          legend="Gender"
          name="gender"
          options={GENDERS}
          value={gender}
          onChange={setGender}
          error={fields.gender}
        />

        <div className="space-y-2">
          <RadioCardGroup
            legend="I would like to live with (private)"
            name="preference"
            options={PREFERENCES}
            value={preference}
            onChange={setPreference}
            error={fields.flatmateGenderPref}
          />
          <p className="rounded-xl bg-primary-100 p-3 text-sm">
            <strong>Why we ask:</strong> Some people feel safer sharing with a certain gender. This
            is never shown to others.
          </p>
        </div>

        <div>
          <label htmlFor="city" className="mb-1.5 block text-sm font-semibold">
            City
          </label>
          <select
            id="city"
            value={city}
            onChange={(event) => setCity(event.target.value)}
            className="h-14 w-full rounded-2xl bg-field px-4"
          >
            <option value="">Choose your city</option>
            {cities.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
          <p className={`mt-1.5 text-sm ${fields.city ? 'text-danger' : 'text-ink-muted'}`}>
            {fields.city ?? 'More cities coming'}
          </p>
        </div>

        {error && (
          <p role="alert" className="text-sm font-medium text-danger">
            {error.message}
          </p>
        )}

        <PrimaryButton icon={ArrowRight} loading={saving}>
          Continue to Search Criteria
        </PrimaryButton>
      </form>
    </div>
  );
}