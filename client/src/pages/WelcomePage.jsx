import {
  ArrowRight,
  Check,
  Lock,
  Mail,
  MapPin,
  ShieldCheck,
  SlidersHorizontal,
  Sofa,
} from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ApiError } from '../api/client.js';
import { useAuth } from '../auth/AuthContext.jsx';
import Alert from '../components/Alert.jsx';
import AppLogo from '../components/AppLogo.jsx';
import CheckboxField from '../components/CheckboxField.jsx';
import PrimaryButton from '../components/PrimaryButton.jsx';
import Screen from '../components/Screen.jsx';
import TextField from '../components/TextField.jsx';
import { LIVE_CITIES } from '../lib/constants.js';
import { validateAge, validateEmail, validateNewPassword } from '../lib/validation.js';

// One checker per field. Each gets all the values and returns a message or ''.
const CHECKS = {
  email: (values) => validateEmail(values.email),
  password: (values) => validateNewPassword(values.password),
  confirmAge: (values) => validateAge(values.confirmAge),
};

// One line of "The Settle Safety Standard".
// One line of "The Settle Safety Standard".
function SafetyRow({ icon, title, subtitle, tint }) {
  // JSX only treats a capitalised name as a component, so copy the prop into one.
  const Icon = icon;

  return (
    <li className="flex items-center gap-3">
      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tint}`}>
        <Icon aria-hidden="true" className="h-5 w-5 text-primary-700" />
      </span>
      <span>
        <span className="block font-semibold">{title}</span>
        <span className="block text-sm text-ink-muted">{subtitle}</span>
      </span>
    </li>
  );
}
export default function WelcomePage() {
  const { register } = useAuth();

  const [values, setValues] = useState({ email: '', password: '', confirmAge: false });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Typing changes the value and removes that field's old error.
  function setValue(field, value) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  // Leaving a field checks it, but only if the person typed something
  // (we do not scold a field they simply walked past).
  function checkOnBlur(field) {
    if (values[field] === '') return;
    setErrors((current) => ({ ...current, [field]: CHECKS[field](values) || undefined }));
  }

  async function handleSubmit(event) {
    event.preventDefault(); // stop the browser reloading the page
    setFormError(null);

    const found = {};
    for (const field of Object.keys(CHECKS)) {
      const message = CHECKS[field](values);
      if (message) found[field] = message;
    }
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      await register({
        email: values.email.trim(),
        password: values.password,
        confirmAge: values.confirmAge,
      });
      // Nothing more to do: the account is now in the auth cache, and the router
      // sends this person to onboarding by itself.
    } catch (err) {
      setSubmitting(false);
      if (err instanceof ApiError && err.fields) {
        setErrors(err.fields); // the server's messages, under the right inputs
      } else if (err instanceof ApiError && err.status === 409) {
        setFormError({ emailTaken: true });
      } else {
        setFormError({ message: err.message || 'Something went wrong. Please try again.' });
      }
    }
  }

  return (
    <Screen className="gap-6">
      <AppLogo />

      <div className="text-center">
        <h1 className="text-[28px] leading-tight font-bold">
          Find a flatmate you can actually live with
        </h1>
        <p className="mt-2 text-[15px] text-ink-muted">
          Lifestyle compatibility and trust-first flatmates, now live in {LIVE_CITIES.join(', ')}.
        </p>
      </div>

      {/* A placeholder until the sofa illustration from the design is exported. */}
      <div className="relative flex h-48 items-center justify-center overflow-hidden rounded-2xl bg-linear-to-br from-primary-100 to-accent-100">
        <Sofa aria-hidden="true" className="h-20 w-20 text-primary-700" />
        <div className="absolute inset-x-3 bottom-3 flex flex-wrap items-center gap-2">
          <span className="flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1.5 text-xs font-semibold">
            <Check aria-hidden="true" className="h-3.5 w-3.5 text-primary-700" />
            Chat opens after a mutual like
          </span>
          <span className="flex items-center gap-1.5 rounded-full bg-success-bg px-3 py-1.5 text-xs font-semibold">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-success" />
            {LIVE_CITIES.join(', ')}
          </span>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate className="rounded-[20px] bg-surface p-4 shadow-sm">
        <div className="flex flex-col gap-4">
          {formError?.emailTaken && (
            <Alert>
              An account with this email already exists.{' '}
              <Link to="/login" className="font-bold text-primary-700 underline">
                Log in?
              </Link>
            </Alert>
          )}
          {formError?.message && <Alert>{formError.message}</Alert>}

          <TextField
            label="Email address"
            icon={Mail}
            type="email"
            name="email"
            placeholder="name@example.com"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            value={values.email}
            onChange={(event) => setValue('email', event.target.value)}
            onBlur={() => checkOnBlur('email')}
            error={errors.email}
          />

          <TextField
            label="Password"
            icon={Lock}
            type="password"
            name="password"
            placeholder="Create a strong password"
            autoComplete="new-password"
            value={values.password}
            onChange={(event) => setValue('password', event.target.value)}
            onBlur={() => checkOnBlur('password')}
            helper="At least 8 characters"
            error={errors.password}
          />

          <CheckboxField
            label="I am 18 or older"
            name="confirmAge"
            checked={values.confirmAge}
            onChange={(event) => setValue('confirmAge', event.target.checked)}
            error={errors.confirmAge}
          />

          <PrimaryButton icon={ArrowRight} loading={submitting}>
            Create Account
          </PrimaryButton>

          <p className="text-center text-[15px]">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-primary-700 underline">
              Log in
            </Link>
          </p>
        </div>
      </form>

      <section aria-labelledby="safety-heading" className="flex flex-col gap-4">
        <h2
          id="safety-heading"
          className="flex items-center gap-2 text-xs font-bold tracking-widest text-primary-700 uppercase"
        >
          <ShieldCheck aria-hidden="true" className="h-4 w-4" />
          The Settle Safety Standard
        </h2>
        <ul className="flex flex-col gap-4">
          <SafetyRow
            icon={SlidersHorizontal}
            title="Lifestyle-matched"
            subtitle="Sleep, cleanliness & habits align"
            tint="bg-primary-100"
          />
          <SafetyRow
            icon={ShieldCheck}
            title="Safety built in"
            subtitle="Block and report anytime"
            tint="bg-success-bg"
          />
          <SafetyRow
            icon={MapPin}
            title="Meet before you move in"
            subtitle="Chat first, then meet in a public place"
            tint="bg-accent-100"
          />
        </ul>
      </section>

      <footer className="flex flex-col items-center gap-3 pb-4 text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-100 px-3 py-1 text-xs font-semibold text-primary-700">
          <ShieldCheck aria-hidden="true" className="h-3.5 w-3.5" />
          18+ only
        </span>
        <p className="text-sm text-ink-muted">
          By continuing, you agree to Settle{' '}
          <Link to="/legal/terms" className="font-semibold text-primary-700 underline">
            Terms of Service
          </Link>{' '}
          &amp;{' '}
          <Link to="/legal/privacy" className="font-semibold text-primary-700 underline">
            Privacy Policy
          </Link>
          . 18+ only.
        </p>
      </footer>
    </Screen>
  );
}