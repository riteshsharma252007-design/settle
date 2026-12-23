import { useParams } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import AppLogo from '../components/AppLogo.jsx';
import Screen from '../components/Screen.jsx';

// PLACEHOLDER: the real onboarding form is built in milestone M3.
export default function OnboardingPlaceholderPage() {
  const { step } = useParams();
  const { user, logout } = useAuth();

  return (
    <Screen className="gap-4">
      <AppLogo />
      <h1 className="text-2xl font-bold">Onboarding step {step} of 5</h1>
      <p className="text-ink-muted">Signed in as {user.email}. The real form arrives in M3.</p>
      <button
        type="button"
        onClick={logout}
        className="h-12 rounded-2xl bg-field px-6 font-semibold"
      >
        Log out
      </button>
    </Screen>
  );
}