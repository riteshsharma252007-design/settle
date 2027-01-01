import { ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import AppLogo from '../components/AppLogo.jsx';
import PrimaryButton from '../components/PrimaryButton.jsx';
import Screen from '../components/Screen.jsx';

export default function ResumePage() {
  const navigate = useNavigate();
  const { onboardingStep, logout } = useAuth();

  return (
    <Screen className="justify-center gap-6">
      <AppLogo />
      <h1 className="text-2xl font-bold">Your progress is saved</h1>
      <p className="text-ink-muted">You can carry on whenever you like.</p>
      <PrimaryButton
        type="button"
        icon={ArrowRight}
        onClick={() => navigate(`/onboarding/${onboardingStep}`)}
      >
        Continue your profile
      </PrimaryButton>
      <button type="button" onClick={logout} className="h-11 font-semibold text-ink-muted">
        Log out
      </button>
    </Screen>
  );
}