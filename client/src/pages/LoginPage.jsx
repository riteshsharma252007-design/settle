import { ArrowRight, Lock, Mail } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ApiError } from '../api/client.js';
import { useAuth } from '../auth/AuthContext.jsx';
import Alert from '../components/Alert.jsx';
import AppLogo from '../components/AppLogo.jsx';
import PrimaryButton from '../components/PrimaryButton.jsx';
import Screen from '../components/Screen.jsx';
import TextField from '../components/TextField.jsx';
import { validateEmail, validateLoginPassword } from '../lib/validation.js';

const CHECKS = {
  email: (values) => validateEmail(values.email),
  password: (values) => validateLoginPassword(values.password),
};

export default function LoginPage() {
  const { login, sessionExpired } = useAuth();

  const [values, setValues] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function setValue(field, value) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError('');

    const found = {};
    for (const field of Object.keys(CHECKS)) {
      const message = CHECKS[field](values);
      if (message) found[field] = message;
    }
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      await login({ email: values.email.trim(), password: values.password });
      // The router moves this person on by itself (see the Welcome screen).
    } catch (err) {
      setSubmitting(false);
      if (err instanceof ApiError && err.fields) {
        setErrors(err.fields);
      } else {
        // For a wrong password or an unknown email the server says the same
        // thing on purpose: 'Incorrect email or password'.
        setFormError(err.message || 'Something went wrong. Please try again.');
      }
    }
  }

  return (
    <Screen className="gap-6">
      <AppLogo />

      <h1 className="text-[28px] leading-tight font-bold">Welcome back</h1>

      <form onSubmit={handleSubmit} noValidate className="rounded-[20px] bg-surface p-4 shadow-sm">
        <div className="flex flex-col gap-4">
          {sessionExpired && <Alert variant="info">Please log in again.</Alert>}
          {formError && <Alert>{formError}</Alert>}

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
            error={errors.email}
          />

          <TextField
            label="Password"
            icon={Lock}
            type="password"
            name="password"
            placeholder="Your password"
            autoComplete="current-password"
            value={values.password}
            onChange={(event) => setValue('password', event.target.value)}
            error={errors.password}
          />

          <PrimaryButton icon={ArrowRight} loading={submitting}>
            Log in
          </PrimaryButton>

          <p className="text-center text-[15px]">
            New to Settle?{' '}
            <Link to="/welcome" className="font-semibold text-primary-700 underline">
              Create an account
            </Link>
          </p>
        </div>
      </form>
    </Screen>
  );
}