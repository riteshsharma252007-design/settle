import { useIsMutating } from '@tanstack/react-query';
import { ShieldCheck, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import PhotoUploader from '../../components/PhotoUploader.jsx';
import PrimaryButton from '../../components/PrimaryButton.jsx';
import StepHeader from '../../components/StepHeader.jsx';
import TextField from '../../components/TextField.jsx';
import { useSaveStep } from '../../hooks/useSaveStep.js';
import { ageOn, yearsAgo } from '../../lib/dates.js';

const SUGGESTIONS = ['Morning person', 'Board games', 'Filter coffee lover', 'Quiet evenings'];
const MAX_TAGS = 6;
const MAX_BIO = 200;

export default function Step5Introduce({ profile, header }) {
  const [dateOfBirth, setDateOfBirth] = useState(profile.dateOfBirth ?? '');
  const [occupation, setOccupation] = useState(profile.occupation ?? '');
  const [workplace, setWorkplace] = useState(profile.workplace ?? '');
  const [bio, setBio] = useState(profile.bio ?? '');
  const [tags, setTags] = useState(profile.tags);
  const { save, saveAndExit, saving, error, fields } = useSaveStep(5);
  const uploading = useIsMutating({ mutationKey: ['photo'] }) > 0;

  const tooLong = bio.length > MAX_BIO;
  const answers = { dateOfBirth, occupation, workplace, bio, tags };

  function handleSubmit(event) {
    event.preventDefault();
    save(answers);
  }

  return (
    <div className="space-y-4">
      <StepHeader {...header} onSaveExit={saving ? undefined : () => saveAndExit(answers)} />

      <div>
        <span className="rounded-full bg-accent-100 px-2 py-1 text-xs font-bold">FINAL TOUCH</span>
        <h1 className="mt-2 text-[26px] font-bold">Introduce yourself to future flatmates</h1>
        <p className="text-sm text-ink-muted">
          A clear photo and an honest bio help people trust you.
        </p>
      </div>

      <PhotoUploader photoUrl={profile.photoUrl} error={fields.photo} />

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <section className="space-y-4 rounded-[20px] bg-white p-4 shadow-sm">
          {dateOfBirth && (
            <span className="inline-block rounded-full bg-green-100 px-2 py-1 text-xs font-bold text-green-800">
              {ageOn(dateOfBirth)} years old
            </span>
          )}
          <TextField
            label="Date of Birth"
            type="date"
            max={yearsAgo(18)}
            value={dateOfBirth}
            onChange={(event) => setDateOfBirth(event.target.value)}
            helper="Used to calculate your age badge. You must be 18+ to use Settle."
            error={fields.dateOfBirth}
          />
          <TextField
            label="Job title"
            value={occupation}
            onChange={(event) => setOccupation(event.target.value)}
            helper="Helps potential flatmates understand your commute schedule and rhythm."
            error={fields.occupation}
          />
          <TextField
            label="Company (optional)"
            value={workplace}
            onChange={(event) => setWorkplace(event.target.value)}
            helper="Shown only after a match."
            error={fields.workplace}
          />

          <div>
            <label htmlFor="bio" className="mb-1.5 block text-sm font-semibold">
              About You (Lifestyle, Habits, Quirks)
            </label>
            <textarea
              id="bio"
              rows={4}
              value={bio}
              onChange={(event) => setBio(event.target.value)}
              className="w-full rounded-2xl bg-field p-4"
            />
            <p className={`text-right text-xs ${tooLong ? 'text-danger' : 'text-ink-muted'}`}>
              {bio.length} / {MAX_BIO}
            </p>
            <p className="text-sm text-ink-muted">
              Keep it natural. Mention your routine, dietary vibe, or favorite weekend unwind.
            </p>
            {fields.bio && <p className="text-sm text-danger">{fields.bio}</p>}
          </div>

          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <button
                key={tag}
                type="button"
                aria-label={`Remove ${tag}`}
                onClick={() => setTags(tags.filter((item) => item !== tag))}
                className="min-h-11 rounded-full bg-primary-100 px-4 text-sm font-semibold text-primary-700"
              >
                {tag} ×
              </button>
            ))}
          </div>
          <p className="text-sm font-semibold">Quick suggestions to add:</p>
          <div className="flex flex-wrap gap-2">
            {SUGGESTIONS.filter((tag) => !tags.includes(tag)).map((tag) => (
              <button
                key={tag}
                type="button"
                disabled={tags.length >= MAX_TAGS}
                onClick={() => setTags([...tags, tag])}
                className="min-h-11 rounded-full bg-field px-4 text-sm disabled:opacity-50"
              >
                + {tag}
              </button>
            ))}
          </div>
          {fields.tags && <p className="text-sm text-danger">{fields.tags}</p>}
        </section>

        <div className="flex gap-3 rounded-[20px] bg-white p-4 shadow-sm">
          <ShieldCheck aria-hidden="true" className="h-6 w-6 shrink-0 text-primary-700" />
          <div>
            <p className="font-bold">Your privacy is safeguarded</p>
            <p className="text-sm text-ink-muted">
              Your exact address and contact details are never shown to other users.
            </p>
          </div>
        </div>

        {error && (
          <p role="alert" className="text-sm font-medium text-danger">
            {error.message}
          </p>
        )}

        <PrimaryButton icon={Sparkles} loading={saving} disabled={tooLong || uploading}>
          Finish &amp; See My Matches
        </PrimaryButton>
        <p className="text-center text-xs text-ink-muted">
          By continuing, you agree to the Settle{' '}
          <Link to="/legal/terms" className="underline">Terms of Service</Link> and{' '}
          <Link to="/legal/privacy" className="underline">Privacy Policy</Link>.
        </p>
      </form>
    </div>
  );
}