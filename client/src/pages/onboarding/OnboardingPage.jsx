import { useQuery } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';
import { fetchProfile, PROFILE_KEY } from '../../api/profile.js';
import { useAuth } from '../../auth/AuthContext.jsx';
import LoadFailedScreen from '../../components/LoadFailedScreen.jsx';
import LoadingScreen from '../../components/LoadingScreen.jsx';
import Screen from '../../components/Screen.jsx';
import StepHeader from '../../components/StepHeader.jsx';
import Step1Basics from './Step1Basics.jsx';
import Step2Search from './Step2Search.jsx';
import Step3Rhythm from './Step3Rhythm.jsx';
import Step4Habits from './Step4Habits.jsx';

const STEP_NAMES = ['About You', 'Search Criteria', 'Daily Rhythm', 'Habits', 'Introduce Yourself'];

export default function OnboardingPage() {
  const step = Number(useParams().step);
  const navigate = useNavigate();
  const { logout } = useAuth();
  const profile = useQuery({ queryKey: PROFILE_KEY, queryFn: fetchProfile });

  if (!profile.data) {
    return profile.isPending ? <LoadingScreen /> : <LoadFailedScreen onRetry={profile.refetch} />;
  }

    const header = {
    step,
    name: STEP_NAMES[step - 1],
    onBack: step > 1 ? () => navigate(`/onboarding/${step - 1}`) : undefined,
  };

  return (
    <Screen className="gap-6">
          {step === 1 && <Step1Basics profile={profile.data} header={header} />}
      {step === 2 && <Step2Search profile={profile.data} header={header} />}
            {step === 3 && <Step3Rhythm profile={profile.data} header={header} />}
                  {step === 4 && <Step4Habits profile={profile.data} header={header} />}
      {step > 4 && (
        <>
          <StepHeader {...header} />
          <p className="text-ink-muted">Step {step} is built next.</p>
        </>
      )}

      <button type="button" onClick={logout} className="h-11 text-sm font-semibold text-ink-muted">
        Log out
      </button>
    </Screen>
  );
}