import { ArrowRight, Moon, Sun } from 'lucide-react';
import { useState } from 'react';
import LevelSelector from '../../components/LevelSelector.jsx';
import PrimaryButton from '../../components/PrimaryButton.jsx';
import RadioCardGroup from '../../components/RadioCardGroup.jsx';
import StepHeader from '../../components/StepHeader.jsx';
import TimeTile from '../../components/TimeTile.jsx';
import WhyWeAsk from '../../components/WhyWeAsk.jsx';
import { useSaveStep } from '../../hooks/useSaveStep.js';

const GUESTS = [
  { value: 'rarely', label: 'Rarely', hint: 'Quiet sanctuary — mostly alone time, prior notice needed for guests.' },
  { value: 'sometimes', label: 'Sometimes', hint: 'Weekend hangouts, study/work sessions with advance heads-up.' },
  { value: 'often', label: 'Often', hint: 'Social home — friends over frequently, love hosting dinners and game nights.' },
];

const toMinutes = (time) => {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
};

export default function Step3Rhythm({ profile, header }) {
  const [bedtime, setBedtime] = useState(profile.bedtime ?? '23:00');
  const [wakeTime, setWakeTime] = useState(profile.wakeTime ?? '07:00');
  const [cleanliness, setCleanliness] = useState(profile.cleanliness ?? 4);
  const [guestFrequency, setGuestFrequency] = useState(profile.guestFrequency ?? 'sometimes');
  const { save, saveAndExit, saving, error, fields } = useSaveStep(3);

  const restHours =
    bedtime && wakeTime
      ? Math.round(((toMinutes(wakeTime) - toMinutes(bedtime) + 1440) % 1440) / 6) / 10
      : null;

  const answers = { bedtime, wakeTime, cleanliness, guestFrequency };

  function handleSubmit(event) {
    event.preventDefault();
    save(answers);
  }

  return (
    <div className="space-y-6">
      <StepHeader {...header} onSaveExit={saving ? undefined : () => saveAndExit(answers)} />

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <p className="text-xs font-bold tracking-widest text-primary-700">DAILY RHYTHM &amp; HABITS</p>
          <h1 className="text-[26px] font-bold">When do your days start &amp; end?</h1>
          <p className="text-sm text-ink-muted">We compare your sleep times when scoring each match.</p>
        </div>

        <section className="space-y-3 rounded-[20px] bg-white p-4 shadow-sm">
          <div className="grid grid-cols-2 gap-2">
            <TimeTile
              title="Bedtime"
              icon={Moon}
              value={bedtime}
              chips={['22:00', '23:00', '00:00', '01:00']}
              onChange={setBedtime}
              error={fields.bedtime}
            />
            <TimeTile
              title="Wake-up"
              icon={Sun}
              value={wakeTime}
              chips={['06:00', '07:00', '08:00', '09:00']}
              onChange={setWakeTime}
              error={fields.wakeTime}
            />
          </div>
          {restHours !== null && (
            <p className="flex justify-between rounded-xl bg-primary-100 p-3 text-sm font-semibold">
              <span>{restHours} hrs rest window</span>
              {restHours >= 7 && restHours <= 9 && <span>Ideal sync</span>}
            </p>
          )}
        </section>

        <section className="space-y-3 rounded-[20px] bg-white p-4 shadow-sm">
          <h2 className="font-bold">How clean do you keep common areas?</h2>
          <LevelSelector value={cleanliness} onChange={setCleanliness} />
          <WhyWeAsk>Similar cleaning habits make shared spaces easier.</WhyWeAsk>
        </section>

        <section className="space-y-3 rounded-[20px] bg-white p-4 shadow-sm">
          <RadioCardGroup
            legend="How often do you have guests or friends over?"
            name="guests"
            options={GUESTS}
            value={guestFrequency}
            onChange={setGuestFrequency}
            error={fields.guestFrequency}
          />
          <p className="text-sm text-ink-muted">Keep house boundaries clear before you move in together.</p>
        </section>

        <p className="rounded-xl bg-primary-100 p-3 text-sm">
          The closer your sleep and wake times, the higher your match score.
        </p>

        {error && <p role="alert" className="text-sm font-medium text-danger">{error.message}</p>}

        <PrimaryButton icon={ArrowRight} loading={saving}>
          Continue to Lifestyle &amp; Dealbreakers
        </PrimaryButton>
        <p className="text-center text-xs text-ink-muted">Step 3 of 5 • You can adjust preferences anytime</p>
      </form>
    </div>
  );
}